#!/usr/bin/env python3
"""Fetch a web page (plain HTTP or headless Chromium) and print a JSON summary."""
import argparse
import json
import sys
import time
from urllib.parse import urljoin, urlparse

try:
    import requests
    from bs4 import BeautifulSoup
except ImportError:
    sys.exit("Missing dependencies: pip install requests beautifulsoup4")

UA = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0 Safari/537.36"
)


def fetch_http(url, timeout):
    t0 = time.time()
    r = requests.get(url, headers={"User-Agent": UA}, timeout=timeout, allow_redirects=True)
    return r.text, r.url, r.status_code, int((time.time() - t0) * 1000)


NODE_RENDER = r"""
const { chromium } = require('playwright');
(async () => {
  const [url, timeout, shot, ua] = process.argv.slice(1);
  const b = await chromium.launch();
  const p = await b.newPage({ userAgent: ua, viewport: { width: 1366, height: 900 } });
  const r = await p.goto(url, { waitUntil: 'domcontentloaded', timeout: +timeout * 1000 });
  try { await p.waitForLoadState('networkidle', { timeout: 8000 }); } catch (e) {}
  if (shot) await p.screenshot({ path: shot, fullPage: true });
  process.stdout.write(JSON.stringify({ html: await p.content(), url: p.url(), status: r ? r.status() : null }));
  await b.close();
})().catch(e => { process.stderr.write(String(e)); process.exit(1); });
"""


def fetch_browser_node(url, timeout, screenshot=None):
    import subprocess

    t0 = time.time()
    proc = subprocess.run(
        ["node", "-e", NODE_RENDER, url, str(timeout), screenshot or "", UA],
        capture_output=True, text=True, timeout=timeout + 30,
    )
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.strip()[:500] or "node render failed")
    d = json.loads(proc.stdout)
    return d["html"], d["url"], d["status"], int((time.time() - t0) * 1000)


def fetch_browser(url, timeout, screenshot=None):
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return fetch_browser_node(url, timeout, screenshot)

    t0 = time.time()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(user_agent=UA, viewport={"width": 1366, "height": 900})
        resp = page.goto(url, wait_until="domcontentloaded", timeout=timeout * 1000)
        try:
            page.wait_for_load_state("networkidle", timeout=8000)
        except Exception:
            pass
        if screenshot:
            page.screenshot(path=screenshot, full_page=True)
        html, final = page.content(), page.url
        status = resp.status if resp else None
        browser.close()
    return html, final, status, int((time.time() - t0) * 1000)


def meta(soup, **attrs):
    tag = soup.find("meta", attrs=attrs)
    return tag.get("content", "").strip() if tag else None


def analyze(html, base_url, max_text):
    soup = BeautifulSoup(html, "html.parser")
    out = {}
    out["title"] = soup.title.get_text(strip=True) if soup.title else None
    out["meta_description"] = meta(soup, name="description")
    html_tag = soup.find("html")
    out["lang"] = html_tag.get("lang") if html_tag else None
    canon = soup.find("link", rel="canonical")
    out["canonical"] = canon.get("href") if canon else None
    out["robots"] = meta(soup, name="robots")
    out["open_graph"] = {
        m["property"]: m.get("content", "")
        for m in soup.find_all("meta", property=True)
        if m["property"].startswith("og:")
    }
    out["twitter"] = {
        m["name"]: m.get("content", "")
        for m in soup.find_all("meta", attrs={"name": True})
        if m["name"].startswith("twitter:")
    }

    sd_types = []
    for s in soup.find_all("script", type="application/ld+json"):
        try:
            data = json.loads(s.string or "")
            items = data if isinstance(data, list) else data.get("@graph", [data])
            for it in items:
                if isinstance(it, dict) and "@type" in it:
                    sd_types.append(it["@type"])
        except Exception:
            continue
    out["structured_data_types"] = sd_types

    out["scripts_count"] = len(soup.find_all("script"))
    out["stylesheets_count"] = len(soup.find_all("link", rel="stylesheet"))
    out["forms_count"] = len(soup.find_all("form"))
    has_viewport = soup.find("meta", attrs={"name": "viewport"}) is not None

    headings = {}
    for lvl in ("h1", "h2", "h3"):
        headings[lvl] = [h.get_text(" ", strip=True)[:150] for h in soup.find_all(lvl)][:20]
    out["headings"] = headings

    host = urlparse(base_url).netloc
    internal, external = [], []
    for a in soup.find_all("a", href=True):
        href = a["href"].strip()
        if href.startswith(("#", "mailto:", "tel:", "javascript:")):
            continue
        full = urljoin(base_url, href)
        (internal if urlparse(full).netloc == host else external).append(
            {"text": a.get_text(" ", strip=True)[:80], "href": full}
        )
    out["links"] = {
        "internal_count": len(internal),
        "external_count": len(external),
        "internal_sample": internal[:25],
        "external_sample": external[:15],
    }

    imgs = soup.find_all("img")
    no_alt = [i for i in imgs if not (i.get("alt") or "").strip()]
    out["images"] = {
        "count": len(imgs),
        "missing_alt": len(no_alt),
        "sample": [
            {"src": urljoin(base_url, i.get("src") or i.get("data-src") or ""), "alt": i.get("alt")}
            for i in imgs[:15]
        ],
    }

    for t in soup(["script", "style", "noscript", "svg", "template"]):
        t.decompose()
    text = " ".join(soup.get_text(" ", strip=True).split())
    out["word_count"] = len(text.split())
    out["text_excerpt"] = text[:max_text]

    issues = []
    if not out["title"]:
        issues.append("Missing <title>")
    elif len(out["title"]) > 60:
        issues.append(f"Title long ({len(out['title'])} chars)")
    if not out["meta_description"]:
        issues.append("Missing meta description")
    elif len(out["meta_description"]) > 160:
        issues.append(f"Meta description long ({len(out['meta_description'])} chars)")
    if len(headings["h1"]) == 0:
        issues.append("No H1")
    elif len(headings["h1"]) > 1:
        issues.append(f"Multiple H1 ({len(headings['h1'])})")
    if not out["lang"]:
        issues.append("Missing <html lang>")
    if not out["open_graph"]:
        issues.append("No Open Graph tags")
    if no_alt:
        issues.append(f"{len(no_alt)} images without alt")
    if not has_viewport:
        issues.append("No viewport meta (mobile)")
    if out["word_count"] < 100:
        issues.append("Very little visible text (JS-rendered? try --browser)")
    out["issues"] = issues
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("url")
    ap.add_argument("--browser", action="store_true")
    ap.add_argument("--screenshot")
    ap.add_argument("--max-text", type=int, default=3000)
    ap.add_argument("--timeout", type=int, default=30)
    a = ap.parse_args()

    url = a.url if "://" in a.url else "https://" + a.url
    result = {"url": url, "mode": "browser" if a.browser else "http"}
    try:
        if a.browser:
            html, final, status, ms = fetch_browser(url, a.timeout, a.screenshot)
        else:
            html, final, status, ms = fetch_http(url, a.timeout)
        result.update(final_url=final, status=status, load_ms=ms)
        result.update(analyze(html, final, a.max_text))
        if a.screenshot and a.browser:
            result["screenshot"] = a.screenshot
    except Exception as e:
        result["error"] = f"{type(e).__name__}: {e}"
    print(json.dumps(result, ensure_ascii=False, indent=2))
    sys.exit(1 if "error" in result else 0)


if __name__ == "__main__":
    main()

// Renders every .asset in assets.html to ../export/<id>.png at exact pixel size.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const OUT = path.join(__dirname, "..", "export");
const TRANSPARENT = new Set(["watermark", "wordmark"]);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 2800, height: 1600 }, deviceScaleFactor: 1 });
  await page.goto("file://" + path.join(__dirname, "assets.html"));
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: "body{background:transparent!important}" });
  const ids = await page.$$eval(".asset", els => els.map(e => e.id));
  for (const id of ids) {
    const el = await page.$("#" + id);
    await el.screenshot({ path: path.join(OUT, id + ".png"), omitBackground: TRANSPARENT.has(id) });
    console.log("rendered", id);
  }
  await browser.close();
})();

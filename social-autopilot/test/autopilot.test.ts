import { test } from "node:test";
import assert from "node:assert/strict";
import { dueItems, validate } from "../src/queue.ts";
import { runQueue } from "../src/runner.ts";
import { InstagramPublisher } from "../src/instagram.ts";
import { TikTokPublisher } from "../src/tiktok.ts";
import type { FetchLike, Publisher, QueueItem } from "../src/types.ts";

const mk = (over: Partial<QueueItem> = {}): QueueItem => ({
  id: "a",
  platform: "instagram",
  videoUrl: "https://cdn.example.com/a.mp4",
  caption: "hello #ai",
  scheduledAt: "2026-12-10T10:00:00Z",
  status: "pending",
  attempts: 0,
  ...over,
});
const now = new Date("2026-12-10T12:00:00Z");
const base = { now, maxPerRun: 5, maxAttempts: 3, dryRun: false, save() {}, log() {} };

test("dueItems: only pending items whose time came, oldest first, capped", () => {
  const items = [
    mk({ id: "late", scheduledAt: "2026-12-10T11:00:00Z" }),
    mk({ id: "early", scheduledAt: "2026-12-10T09:00:00Z" }),
    mk({ id: "future", scheduledAt: "2026-12-11T09:00:00Z" }),
    mk({ id: "done", status: "posted" }),
  ];
  assert.deepEqual(dueItems(items, now, 5).map((i) => i.id), ["early", "late"]);
  assert.deepEqual(dueItems(items, now, 1).map((i) => i.id), ["early"]);
});

test("validate rejects bad input", () => {
  assert.throws(() => validate(mk({ videoUrl: "http://x/a.mp4" })), /https/);
  assert.throws(() => validate(mk({ caption: "" })), /caption/);
  assert.throws(() => validate(mk({ scheduledAt: "nope" })), /scheduledAt/);
});

test("success marks posted; failure retries then fails permanently", async () => {
  const ok: Publisher = { publish: async () => ({ postId: "p1" }) };
  const bad: Publisher = { publish: async () => { throw new Error("boom"); } };

  const a = [mk()];
  const s1 = await runQueue({ ...base, items: a, publishers: { instagram: ok } });
  assert.equal(a[0].status, "posted");
  assert.equal(a[0].postId, "p1");
  assert.deepEqual(s1.posted, ["a"]);

  const b = [mk()];
  await runQueue({ ...base, items: b, publishers: { instagram: bad } });
  assert.equal(b[0].status, "pending");
  assert.equal(b[0].attempts, 1);
  await runQueue({ ...base, items: b, publishers: { instagram: bad } });
  const s3 = await runQueue({ ...base, items: b, publishers: { instagram: bad } });
  assert.equal(b[0].status, "failed");
  assert.deepEqual(s3.failed, ["a"]);
  assert.match(b[0].error ?? "", /boom/);
});

test("dry run and missing credentials never publish or change state", async () => {
  let calls = 0;
  const p: Publisher = { publish: async () => { calls++; return { postId: "x" }; } };
  const a = [mk()];
  await runQueue({ ...base, items: a, publishers: { instagram: p }, dryRun: true });
  await runQueue({ ...base, items: a, publishers: {} });
  assert.equal(calls, 0);
  assert.equal(a[0].status, "pending");
  assert.equal(a[0].attempts, 0);
});

test("items stuck in publishing are never retried", async () => {
  let calls = 0;
  const p: Publisher = { publish: async () => { calls++; return { postId: "x" }; } };
  const a = [mk({ status: "publishing", attempts: 1 })];
  await runQueue({ ...base, items: a, publishers: { instagram: p } });
  assert.equal(calls, 0);
});

test("Instagram: container -> poll -> publish", async () => {
  const seen: string[] = [];
  let polls = 0;
  const f: FetchLike = async (url, init) => {
    seen.push(`${init?.method} ${url.split("?")[0]}`);
    const json = url.endsWith("/media")
      ? { id: "c1" }
      : url.includes("/c1")
        ? { status_code: ++polls < 2 ? "IN_PROGRESS" : "FINISHED" }
        : { id: "m9" };
    return { ok: true, status: 200, json: async () => json, text: async () => "" };
  };
  const ig = new InstagramPublisher({ userId: "U1", accessToken: "T", fetch: f, pollMs: 0 });
  const r = await ig.publish(mk());
  assert.equal(r.postId, "m9");
  assert.deepEqual(seen, [
    "POST https://graph.facebook.com/v21.0/U1/media",
    "GET https://graph.facebook.com/v21.0/c1",
    "GET https://graph.facebook.com/v21.0/c1",
    "POST https://graph.facebook.com/v21.0/U1/media_publish",
  ]);
});

test("Instagram: API error surfaces", async () => {
  const f: FetchLike = async () => ({ ok: false, status: 400, json: async () => ({ error: "bad" }), text: async () => "" });
  const ig = new InstagramPublisher({ userId: "U1", accessToken: "T", fetch: f });
  await assert.rejects(ig.publish(mk()), /Instagram API 400/);
});

test("TikTok: init -> status -> post id, defaults to SELF_ONLY", async () => {
  const bodies: any[] = [];
  let polls = 0;
  const f: FetchLike = async (url, init) => {
    bodies.push(JSON.parse(init!.body!));
    const data = url.endsWith("/video/init/")
      ? { publish_id: "pub1" }
      : { status: ++polls < 2 ? "PROCESSING_DOWNLOAD" : "PUBLISH_COMPLETE", publicaly_available_post_id: ["777"] };
    return { ok: true, status: 200, json: async () => ({ data, error: { code: "ok" } }), text: async () => "" };
  };
  const tt = new TikTokPublisher({ accessToken: "T", fetch: f, pollMs: 0 });
  const r = await tt.publish(mk({ platform: "tiktok" }));
  assert.equal(r.postId, "777");
  assert.equal(bodies[0].post_info.privacy_level, "SELF_ONLY");
  assert.equal(bodies[0].source_info.source, "PULL_FROM_URL");
});

test("TikTok: failed status throws", async () => {
  const f: FetchLike = async (url) => ({
    ok: true,
    status: 200,
    json: async () => ({ data: url.endsWith("/video/init/") ? { publish_id: "p" } : { status: "FAILED", fail_reason: "nope" }, error: { code: "ok" } }),
    text: async () => "",
  });
  const tt = new TikTokPublisher({ accessToken: "T", fetch: f, pollMs: 0 });
  await assert.rejects(tt.publish(mk({ platform: "tiktok" })), /nope/);
});

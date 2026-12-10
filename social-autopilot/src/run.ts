import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { loadQueue, saveQueue } from "./queue.ts";
import { runQueue } from "./runner.ts";
import { InstagramPublisher } from "./instagram.ts";
import { TikTokPublisher } from "./tiktok.ts";
import type { Platform, Publisher } from "./types.ts";

const here = dirname(fileURLToPath(import.meta.url));
const queuePath = process.env.QUEUE_PATH ?? join(here, "..", "queue.json");
const env = process.env;

const publishers: Partial<Record<Platform, Publisher>> = {};
if (env.IG_USER_ID && env.IG_ACCESS_TOKEN) {
  publishers.instagram = new InstagramPublisher({ userId: env.IG_USER_ID, accessToken: env.IG_ACCESS_TOKEN });
}
if (env.TIKTOK_ACCESS_TOKEN) {
  publishers.tiktok = new TikTokPublisher({
    accessToken: env.TIKTOK_ACCESS_TOKEN,
    privacyLevel: (env.TIKTOK_PRIVACY as "SELF_ONLY" | "PUBLIC_TO_EVERYONE" | undefined) ?? "SELF_ONLY",
  });
}

const items = loadQueue(queuePath);
const summary = await runQueue({
  items,
  now: new Date(),
  publishers,
  maxPerRun: Number(env.MAX_POSTS_PER_RUN ?? 2),
  maxAttempts: Number(env.MAX_ATTEMPTS ?? 3),
  dryRun: env.DRY_RUN === "1",
  save: (all) => saveQueue(queuePath, all),
  log: (m) => console.log(m),
});

console.log(JSON.stringify(summary));
// Non-zero exit makes GitHub email you when something permanently failed.
if (summary.failed.length > 0) process.exit(1);

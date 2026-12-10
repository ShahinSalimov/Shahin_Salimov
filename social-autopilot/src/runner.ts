import { dueItems } from "./queue.ts";
import type { Platform, Publisher, QueueItem } from "./types.ts";

export interface RunOptions {
  items: QueueItem[];
  now: Date;
  publishers: Partial<Record<Platform, Publisher>>;
  maxPerRun: number;
  maxAttempts: number;
  dryRun: boolean;
  /** Called after every state change so a crash never loses progress. */
  save: (items: QueueItem[]) => void;
  log: (msg: string) => void;
}

export interface RunSummary {
  posted: string[];
  retry: string[];
  failed: string[];
  skipped: string[];
}

export async function runQueue(o: RunOptions): Promise<RunSummary> {
  const s: RunSummary = { posted: [], retry: [], failed: [], skipped: [] };

  // An item left in "publishing" means a previous run died mid-post.
  // Never retry it automatically: it may already be live (duplicate risk).
  for (const stuck of o.items.filter((i) => i.status === "publishing")) {
    o.log(`WARN ${stuck.id}: stuck in "publishing". Check the account, then set status manually.`);
  }

  for (const item of dueItems(o.items, o.now, o.maxPerRun)) {
    const pub = o.publishers[item.platform];
    if (!pub) {
      o.log(`SKIP ${item.id}: no credentials for ${item.platform}`);
      s.skipped.push(item.id);
      continue;
    }
    if (o.dryRun) {
      o.log(`DRY-RUN ${item.id}: would post to ${item.platform}`);
      s.skipped.push(item.id);
      continue;
    }

    item.status = "publishing";
    item.attempts += 1;
    o.save(o.items);
    try {
      const r = await pub.publish(item);
      item.status = "posted";
      item.postId = r.postId;
      item.postedAt = o.now.toISOString();
      item.error = undefined;
      s.posted.push(item.id);
      o.log(`OK ${item.id}: posted to ${item.platform} (${r.postId})`);
    } catch (e) {
      item.error = e instanceof Error ? e.message : String(e);
      if (item.attempts >= o.maxAttempts) {
        item.status = "failed";
        s.failed.push(item.id);
      } else {
        item.status = "pending";
        s.retry.push(item.id);
      }
      o.log(`ERR ${item.id}: ${item.error}`);
    }
    o.save(o.items);
  }
  return s;
}

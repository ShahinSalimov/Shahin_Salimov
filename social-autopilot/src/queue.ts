import { readFileSync, writeFileSync } from "node:fs";
import type { QueueItem } from "./types.ts";

export function loadQueue(path: string): QueueItem[] {
  const raw = JSON.parse(readFileSync(path, "utf8"));
  if (!Array.isArray(raw)) throw new Error(`${path} must contain a JSON array`);
  const ids = new Set<string>();
  for (const item of raw as QueueItem[]) {
    validate(item);
    if (ids.has(item.id)) throw new Error(`Duplicate id: ${item.id}`);
    ids.add(item.id);
  }
  return raw as QueueItem[];
}

export function saveQueue(path: string, items: QueueItem[]): void {
  writeFileSync(path, JSON.stringify(items, null, 2) + "\n");
}

export function validate(item: QueueItem): void {
  const where = `item "${item?.id ?? "?"}"`;
  if (!item.id) throw new Error("Every item needs an id");
  if (item.platform !== "instagram" && item.platform !== "tiktok") {
    throw new Error(`${where}: platform must be "instagram" or "tiktok"`);
  }
  if (!/^https:\/\//.test(item.videoUrl)) throw new Error(`${where}: videoUrl must be an https link`);
  if (!item.caption) throw new Error(`${where}: caption is empty`);
  if (Number.isNaN(Date.parse(item.scheduledAt))) throw new Error(`${where}: scheduledAt is not a valid date`);
}

/** Pending items whose time has come, oldest first, capped at `limit`. */
export function dueItems(items: QueueItem[], now: Date, limit: number): QueueItem[] {
  return items
    .filter((i) => i.status === "pending" && Date.parse(i.scheduledAt) <= now.getTime())
    .sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt))
    .slice(0, limit);
}

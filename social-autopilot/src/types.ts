export type Platform = "instagram" | "tiktok";

export type Status = "pending" | "publishing" | "posted" | "failed";

export interface QueueItem {
  id: string;
  platform: Platform;
  /** Publicly reachable direct link to the .mp4 file. */
  videoUrl: string;
  caption: string;
  /** ISO 8601 with offset, e.g. 2026-12-11T19:00:00+04:00 */
  scheduledAt: string;
  status: Status;
  attempts: number;
  postId?: string;
  postedAt?: string;
  error?: string;
}

export interface PublishResult {
  postId: string;
}

export interface Publisher {
  publish(item: QueueItem): Promise<PublishResult>;
}

export type FetchLike = (
  input: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string },
) => Promise<{ ok: boolean; status: number; json(): Promise<unknown>; text(): Promise<string> }>;

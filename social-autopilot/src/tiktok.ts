import type { FetchLike, Publisher, QueueItem, PublishResult } from "./types.ts";

interface Opts {
  accessToken: string;
  /** Unaudited TikTok apps may only post as SELF_ONLY. */
  privacyLevel?: "SELF_ONLY" | "PUBLIC_TO_EVERYONE" | "MUTUAL_FOLLOW_FRIENDS" | "FOLLOWER_OF_CREATOR";
  fetch?: FetchLike;
  pollMs?: number;
  maxPolls?: number;
}

const API = "https://open.tiktokapis.com/v2/post/publish";

/** Publishes a video through the TikTok Content Posting API using PULL_FROM_URL. */
export class TikTokPublisher implements Publisher {
  private o: Opts;
  private f: FetchLike;
  constructor(o: Opts) {
    this.o = o;
    this.f = o.fetch ?? (fetch as unknown as FetchLike);
  }

  private async post(path: string, body: unknown) {
    const res = await this.f(`${API}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.o.accessToken}`,
        "Content-Type": "application/json; charset=UTF-8",
      },
      body: JSON.stringify(body),
    });
    const data = (await res.json()) as { data?: Record<string, unknown>; error?: { code?: string; message?: string } };
    if (!res.ok || (data.error?.code && data.error.code !== "ok")) {
      throw new Error(`TikTok API ${res.status}: ${JSON.stringify(data.error ?? data)}`);
    }
    return data.data ?? {};
  }

  async publish(item: QueueItem): Promise<PublishResult> {
    const init = await this.post("/video/init/", {
      post_info: {
        title: item.caption.slice(0, 2200),
        privacy_level: this.o.privacyLevel ?? "SELF_ONLY",
        disable_comment: false,
      },
      source_info: { source: "PULL_FROM_URL", video_url: item.videoUrl },
    });
    const publishId = String(init.publish_id);

    const maxPolls = this.o.maxPolls ?? 30;
    for (let i = 0; i < maxPolls; i++) {
      const st = await this.post("/status/fetch/", { publish_id: publishId });
      if (st.status === "PUBLISH_COMPLETE") {
        const ids = st.publicaly_available_post_id as unknown[] | undefined;
        return { postId: ids?.[0] ? String(ids[0]) : publishId };
      }
      if (st.status === "FAILED") throw new Error(`TikTok publish failed: ${String(st.fail_reason ?? "unknown")}`);
      if (i === maxPolls - 1) throw new Error("TikTok publish not finished in time");
      await new Promise((r) => setTimeout(r, this.o.pollMs ?? 10_000));
    }
    return { postId: publishId };
  }
}

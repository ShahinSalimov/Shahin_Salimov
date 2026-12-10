import type { FetchLike, Publisher, QueueItem, PublishResult } from "./types.ts";

interface Opts {
  userId: string;
  accessToken: string;
  version?: string;
  fetch?: FetchLike;
  pollMs?: number;
  maxPolls?: number;
}

/** Publishes a Reel through the Instagram Graph API (container -> poll -> publish). */
export class InstagramPublisher implements Publisher {
  private o: Opts;
  private f: FetchLike;
  private base: string;
  constructor(o: Opts) {
    this.o = o;
    this.f = o.fetch ?? (fetch as unknown as FetchLike);
    this.base = `https://graph.facebook.com/${o.version ?? "v21.0"}`;
  }

  private async call(path: string, method: "GET" | "POST", params: Record<string, string>) {
    const qs = new URLSearchParams({ ...params, access_token: this.o.accessToken }).toString();
    const url = method === "GET" ? `${this.base}${path}?${qs}` : `${this.base}${path}`;
    const res = await this.f(url, {
      method,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: method === "POST" ? qs : undefined,
    });
    const data = (await res.json()) as Record<string, unknown>;
    if (!res.ok) throw new Error(`Instagram API ${res.status}: ${JSON.stringify(data)}`);
    return data;
  }

  async publish(item: QueueItem): Promise<PublishResult> {
    const created = await this.call(`/${this.o.userId}/media`, "POST", {
      media_type: "REELS",
      video_url: item.videoUrl,
      caption: item.caption,
    });
    const containerId = String(created.id);

    const maxPolls = this.o.maxPolls ?? 30;
    for (let i = 0; i < maxPolls; i++) {
      const st = await this.call(`/${containerId}`, "GET", { fields: "status_code" });
      if (st.status_code === "FINISHED") break;
      if (st.status_code === "ERROR" || st.status_code === "EXPIRED") {
        throw new Error(`Instagram container ${st.status_code}`);
      }
      if (i === maxPolls - 1) throw new Error("Instagram container not ready in time");
      await new Promise((r) => setTimeout(r, this.o.pollMs ?? 10_000));
    }

    const pub = await this.call(`/${this.o.userId}/media_publish`, "POST", { creation_id: containerId });
    return { postId: String(pub.id) };
  }
}

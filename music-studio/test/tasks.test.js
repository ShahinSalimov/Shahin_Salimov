import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTask } from "../lib/tasks.js";

process.env.NODE_ENV = "test";
const { normalizeResult } = await import("../server.js");

test("arrange → add-instrumental payload", () => {
  const t = buildTask("arrange", { uploadUrl: "https://x.kie.ai/a.mp3", title: "Sənin üçün", style: "pop", styleWeight: "0.657" });
  assert.equal(t.model, "ai-music-api/add-instrumental");
  assert.equal(t.input.upload_url, "https://x.kie.ai/a.mp3");
  assert.equal(t.input.tags, "pop");
  assert.equal(t.input.model, "V6");
  assert.equal(t.input.style_weight, 0.66);
  assert.ok(t.input.negative_tags);
});

test("song: instrumental-da lyrics və vocal_gender göndərilmir", () => {
  const t = buildTask("song", { title: "A", style: "rock", lyrics: "la la", vocalGender: "m", instrumental: true, duration: "500" });
  assert.equal(t.input.custom_mode, true);
  assert.equal(t.input.lyrics, undefined);
  assert.equal(t.input.vocal_gender, undefined);
  assert.equal(t.input.duration, undefined); // 360-dan çox
});

test("validasiya xətaları", () => {
  assert.throws(() => buildTask("arrange", { uploadUrl: "http://evil", title: "a", style: "b" }), /URL/);
  assert.throws(() => buildTask("song", { title: "", style: "x" }), /boş/);
  assert.throws(() => buildTask("lyrics", { prompt: "x".repeat(201) }), /200/);
  assert.throws(() => buildTask("__proto__", {}), /Naməlum/);
  assert.throws(() => buildTask("toString", {}), /Naməlum/);
});

test("stems: AI trek üçün task_id + audio_id, fayl üçün audio_url", () => {
  assert.deepEqual(buildTask("stems", { taskId: "t1", audioId: "a1" }).input, { task_id: "t1", audio_id: "a1", type: "separate_vocal" });
  assert.equal(buildTask("stems", { audioUrl: "https://f.redpandaai.co/x.wav", type: "split_stem" }).input.type, "split_stem");
});

test("normalizeResult: musiqi, stem və söz cavabları", () => {
  const music = normalizeResult({ data: [{ id: "1", title: "T", audio_url: "https://a/1.mp3", duration: 120 }] });
  assert.equal(music.tracks[0].url, "https://a/1.mp3");
  const stems = normalizeResult({ resultUrls: ["https://a/x_Vocals.mp3"], resultObject: { origin_data: [{ id: "s1", stem_name: "Vocals" }] } });
  assert.equal(stems.files[0].name, "x_Vocals.mp3");
  assert.equal(stems.stemIds[0].id, "s1");
  const lyr = normalizeResult({ resultObject: { lyricsData: [{ title: "L", text: "abc" }, { text: "" }] } });
  assert.equal(lyr.lyrics.length, 1);
});

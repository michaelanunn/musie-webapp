import { render, cleanup, waitFor } from "@testing-library/react";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { FeedMedia } from "./FeedMedia";
import type { Post } from "@/hooks/use-posts";

beforeEach(() => { vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const post = { kind: "video", video_url: "/test.mp4", piece: { title: "Test" } } as Post;
it("attempts focused playback unmuted when sound starts on", async () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  const { container } = render(<FeedMedia post={post} focused soundOn onSoundChange={vi.fn()} onPlay={vi.fn()} />);
  await waitFor(() => expect(play).toHaveBeenCalled());
  expect(container.querySelector("video")!.muted).toBe(false);
});
it("requests silent fallback only when the browser blocks audible autoplay", async () => {
  vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(new DOMException("Blocked", "NotAllowedError"));
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  const change = vi.fn();
  render(<FeedMedia post={post} focused soundOn onSoundChange={change} onPlay={vi.fn()} />);
  await waitFor(() => expect(change).toHaveBeenCalledWith(false));
});
it("pauses an unfocused post rather than playing it", () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  render(<FeedMedia post={post} focused={false} soundOn onSoundChange={vi.fn()} onPlay={vi.fn()} />);
  expect(pause).toHaveBeenCalled();
  expect(play).not.toHaveBeenCalled();
});
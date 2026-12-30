import { useEffect, useState, type RefObject } from "react";
import { pickFocused } from "@/lib/feed";

const TOP_BAR = 60;
const BOTTOM_NAV = 64;

/** Follows scrolling and says which `[data-post-id]` inside the container is in focus. */
export const useFocusedPost = (container: RefObject<HTMLElement>, ready: boolean) => {
  const [focused, setFocused] = useState<string | null>(null);
  useEffect(() => {
    const root = container.current;
    if (!ready || !root) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (document.hidden) { setFocused(null); return; }
      const boxes = Array.from(root.querySelectorAll<HTMLElement>("[data-post-id]"), (element) => {
        const { top, bottom } = element.getBoundingClientRect();
        return { id: element.dataset.postId!, top, bottom };
      });
      setFocused(pickFocused(boxes, TOP_BAR, window.innerHeight - BOTTOM_NAV));
    };
    const schedule = () => { frame ||= requestAnimationFrame(measure); };
    // Videos change height once loaded, which moves posts without any scrolling.
    const sizes = new ResizeObserver(schedule);
    sizes.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Hidden pages don't draw frames, so leaving the tab has to pause straight away.
    document.addEventListener("visibilitychange", measure);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", measure);
    };
  }, [container, ready]);
  return [focused, setFocused] as const;
};

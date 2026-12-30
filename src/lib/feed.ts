export interface Box { id: string; top: number; bottom: number }

/**
 * Which post is in focus on screen: the one showing the most of itself, and on a tie the one nearest the middle.
 * Nothing is in focus until at least half of it can be seen.
 */
export const pickFocused = (boxes: Box[], top: number, bottom: number): string | null => {
  const middle = (top + bottom) / 2;
  let best: { id: string; shown: number; distance: number } | null = null;
  for (const box of boxes) {
    const height = Math.min(box.bottom - box.top, bottom - top);
    if (height <= 0) continue;
    const shown = Math.round((Math.max(0, Math.min(box.bottom, bottom) - Math.max(box.top, top)) / height) * 100);
    const distance = Math.abs((box.top + box.bottom) / 2 - middle);
    if (shown >= 50 && (!best || shown > best.shown || (shown === best.shown && distance < best.distance))) best = { id: box.id, shown, distance };
  }
  return best?.id ?? null;
};

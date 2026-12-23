/**
 * Lets a mouse drag a sideways strip whose scrollbar is hidden. Touch scrolls it natively.
 * A drag must not count as a click on whatever lies under the mouse when it is let go.
 */
export function dragScroll(strip: HTMLElement): void {
  let from: { x: number; left: number } | null = null;
  let dragged = false;
  strip.addEventListener('pointerdown', (e) => {
    dragged = false;
    if (e.pointerType !== 'mouse' || strip.scrollWidth <= strip.clientWidth) return; // nothing to scroll: a shaky press is still a click
    from = { x: e.clientX, left: strip.scrollLeft };
  });
  strip.addEventListener('pointermove', (e) => {
    if (!from) return;
    if (Math.abs(e.clientX - from.x) > 5) dragged = true;
    if (dragged) strip.scrollLeft = from.left - (e.clientX - from.x);
  });
  const stop = (): void => { from = null; };
  strip.addEventListener('pointerup', stop);
  strip.addEventListener('pointerleave', stop);
  strip.addEventListener('click', (e) => { if (dragged && e.detail) { e.preventDefault(); e.stopPropagation(); } }, true); // detail 0: Enter on the keyboard
}

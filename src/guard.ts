/** The end screen comes under the finger of a child who is still tapping: a press this soon after it is not for its buttons. */
const END_MS = 1500;
/** And one who goes on hammering, or holds a key, has to stop first. */
const PAUSE_MS = 600;

/** Keeps an end screen from being pressed away by mistake, by finger, mouse or key. Call what it returns when the screen shows. */
export function guardEnd(end: HTMLElement): () => void {
  let shown = Infinity;
  let last = -Infinity;
  let meant = false;
  const ready = (now: number): boolean => now - shown > END_MS && now - last > PAUSE_MS;
  const down = (e: Event): void => {
    if (!end.isConnected) return stop();
    const now = performance.now();
    meant = ready(now) && !(e as KeyboardEvent).repeat;
    last = now;
  };
  const up = (): void => { last = performance.now(); };
  const stop = (): void => {
    for (const type of ['keydown', 'pointerdown']) document.removeEventListener(type, down, true);
    for (const type of ['keyup', 'pointerup']) document.removeEventListener(type, up, true);
  };
  for (const type of ['keydown', 'pointerdown']) document.addEventListener(type, down, true);
  for (const type of ['keyup', 'pointerup']) document.addEventListener(type, up, true);
  end.addEventListener('click', (e) => {
    const now = performance.now();
    // A screen reader's click comes without a press.
    if (!meant && !ready(now)) { e.preventDefault(); e.stopPropagation(); last = now; }
  }, true);
  return () => { shown = performance.now(); };
}

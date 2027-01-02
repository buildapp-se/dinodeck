/** The end screen comes under the finger of a child who is still tapping: a press that began sooner than this after it is not for its buttons. */
export const LOCK_MS = 700;
/** A click comes this soon after the press it belongs to. */
const CLICK_MS = 400;

/** Keeps an end screen from being pressed away before it is seen, by finger, mouse or key. Call what it returns when the screen shows.
 *  The lock is as long however much the child taps, and .locked dims the buttons meanwhile. */
export function guardEnd(end: HTMLElement): () => void {
  let opens = Infinity;
  /** The last press began before the lock was over, and when it ended. */
  let early = false;
  let ended = -Infinity;
  const down = (e: Event): void => {
    if (!end.isConnected) return stop();
    if ((e as KeyboardEvent).repeat) return; // a held key is still the press it began as
    early = performance.now() < opens;
    ended = Infinity;
  };
  const up = (): void => { ended = performance.now(); };
  const stop = (): void => {
    for (const type of ['keydown', 'pointerdown']) document.removeEventListener(type, down, true);
    for (const type of ['keyup', 'pointerup', 'pointercancel']) document.removeEventListener(type, up, true);
  };
  for (const type of ['keydown', 'pointerdown']) document.addEventListener(type, down, true);
  for (const type of ['keyup', 'pointerup', 'pointercancel']) document.addEventListener(type, up, true);
  end.addEventListener('click', (e) => {
    const now = performance.now();
    // A screen reader's click comes without a press.
    if (now < opens || (early && now - ended < CLICK_MS)) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  return () => {
    opens = performance.now() + LOCK_MS;
    early = true; // one that is still down began before
    end.classList.add('locked');
    setTimeout(() => end.classList.remove('locked'), LOCK_MS);
  };
}

/** Does it once it has been called twice: for what waits for two things, whichever comes last. */
export function both(then: () => void): () => void {
  let n = 0;
  return () => { if (++n === 2) then(); };
}

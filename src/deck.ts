// Swipe and tap handling for the top card. Ported from Sipdeck's attachDrag/flyOff,
// which is proven on real phones: Pointer Events, transform only, 35 % or a flick commits.

export interface TapPoint {
  /** The element under the finger when it went down. */
  target: Element;
  x: number;
  y: number;
}

export interface DragHandlers {
  /** A press that never moved. `at` is where it landed; without it the tap came from the keyboard or a button. */
  tap(at?: TapPoint): void;
  /** Called the moment the card is committed, before it has finished flying. 1 = right. */
  swipe(dir: 1 | -1): void;
}

/** What an arrow key does, wherever the focus is: the same as the arrows on the screen, and up for the heart. */
export const keyMove = (key: string): 'next' | 'prev' | 'save' | null =>
  key === 'ArrowRight' ? 'next' : key === 'ArrowLeft' ? 'prev' : key === 'ArrowUp' ? 'save' : null;

const FLICK = 0.6; // px per ms

export function flyOff(card: HTMLElement, dir: 1 | -1, on: DragHandlers, dy = 0, dx = 0, vx = 0): void {
  if (card.dataset.leaving) return;
  card.dataset.leaving = 'true';
  card.inert = true;
  const x = (window.innerWidth + card.offsetWidth) * dir;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A drag keeps the finger's speed; buttons and keys get a fixed 320 ms.
  const ms = reduced ? 0 : vx ? Math.max(180, Math.min(360, Math.abs(x - dx) / Math.max(Math.abs(vx), 0.8))) : 320;
  // A flick keeps its speed from the first frame; ease-in would make the card hesitate after the finger let go.
  card.style.transition = `transform ${Math.round(ms)}ms ${vx ? 'cubic-bezier(.2,.6,.4,1)' : 'cubic-bezier(.4,0,.2,1)'}`;
  card.style.transform = `translate(${x}px, ${dy * 0.4}px) rotate(${dir * Math.min(30, 12 + Math.abs(vx) * 10)}deg)`;
  on.swipe(dir);
  // transitionend never fires at 0 ms or in a hidden tab, so a timer is the backstop.
  const finish = () => card.remove();
  card.addEventListener('transitionend', (e) => e.target === card && finish(), { once: true });
  setTimeout(finish, ms + 80);
}

export function attachDrag(card: HTMLElement, on: DragHandlers): void {
  const cue = (name: string) => card.querySelector<HTMLElement>(name);
  const save = cue('.cue-save');
  const skip = cue('.cue-skip');
  /** How far it is dragged, as a share of what commits the card: the heart (right) or the next sign (left) grows with it. A card that cannot be saved only has the next sign. */
  const showCues = (p: number) => {
    const shown = p > 0 && save ? save : skip;
    for (const el of [save, skip]) el?.style.setProperty('--p', el === shown ? String(Math.min(1, Math.abs(p))) : '0');
    card.classList.toggle('pulled', Math.abs(p) > 0.1); // the egg steps aside for the heart
  };
  const threshold = () => card.offsetWidth * 0.35;
  let dragging = false;
  // The finger that came down last steers. A palm or a second finger on the card must not: its moves would count as a flick.
  let finger = -1;
  let moved = false;
  // Kept from pointerdown: once the card has captured the pointer, later events all name the card as target.
  let downTarget: Element = card;
  let startX = 0, startY = 0, dx = 0, dy = 0, lastX = 0, lastT = 0, vx = 0;

  card.addEventListener('keydown', (e) => {
    if (e.target !== card) return;
    if (e.key === 'Enter' || e.key === ' ') e.preventDefault();
    if (e.repeat) return; // a key held down is one press, or it saves every card in the deck
    if (e.key === 'Enter' || e.key === ' ') on.tap();
  });

  card.addEventListener('pointerdown', (e) => {
    const target = e.target as Element;
    if (e.button) return; // a right click opens the browser's menu, it does not turn the card
    if (target.closest('a, button')) return; // controls on the card are dead zones
    if (!target.closest('.scroll')) e.preventDefault(); // let the back of the card scroll
    dragging = true;
    finger = e.pointerId;
    moved = false;
    downTarget = target;
    startX = lastX = e.clientX;
    startY = e.clientY;
    dx = dy = vx = 0;
    lastT = e.timeStamp;
    try { card.setPointerCapture(e.pointerId); } catch { /* capture is nice-to-have */ }
    card.style.transition = 'none';
  });

  card.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== finger) return;
    dx = e.clientX - startX;
    dy = e.clientY - startY;
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) moved = true;
    const dt = e.timeStamp - lastT;
    if (dt > 0) { vx = (e.clientX - lastX) / dt; lastX = e.clientX; lastT = e.timeStamp; }
    card.style.transform = `translate(${dx}px, ${dy * 0.4}px) rotate(${dx * Math.min(0.04, 14 / card.offsetWidth)}deg)`; // a wide card turns less, or its heart leaves the screen
    showCues(dx / threshold());
  });

  card.addEventListener('pointerup', (e) => {
    if (!dragging || e.pointerId !== finger) return;
    dragging = false;
    const flick = Math.abs(vx) > FLICK && vx * dx > 0;
    if (Math.abs(dx) > threshold() || flick) {
      showCues(Math.sign(dx)); // a quick flick shows it too
      flyOff(card, dx > 0 ? 1 : -1, on, dy, dx, vx);
      return;
    }
    showCues(0);
    card.style.transition = '';
    card.style.transform = '';
    if (!moved && !(e.target as Element).closest('a, button')) on.tap({ target: downTarget, x: e.clientX, y: e.clientY });
  });

  card.addEventListener('pointercancel', (e) => {
    if (e.pointerId !== finger) return;
    dragging = false;
    card.style.transition = '';
    card.style.transform = '';
    showCues(0);
  });
  card.addEventListener('dragstart', (e) => e.preventDefault());
}

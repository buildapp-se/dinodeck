/** Where a picture drawn with `object-fit: contain` lies in its box, in px from the box's top left. `px` and `py` are its object-position, 0 to 1. */
export function drawnIn(boxW: number, boxH: number, naturalW: number, naturalH: number, px: number, py: number): { x: number; y: number; w: number; h: number } | null {
  if (naturalW <= 0 || naturalH <= 0) return null; // not loaded: there is no picture to hit
  const scale = Math.min(boxW / naturalW, boxH / naturalH);
  const [w, h] = [naturalW * scale, naturalH * scale];
  return { x: (boxW - w) * px, y: (boxH - h) * py, w, h };
}

/** True when something solid lies within `r` of x, y. All three in cells of the `w` wide grid of alpha values. */
export function nearSolid(alpha: ArrayLike<number>, w: number, x: number, y: number, r: number): boolean {
  const h = alpha.length / w;
  for (let row = Math.max(0, Math.floor(y - r)); row <= Math.min(h - 1, y + r); row++) {
    for (let col = Math.max(0, Math.floor(x - r)); col <= Math.min(w - 1, x + r); col++) {
      if (alpha[row * w + col]! > 60 && Math.hypot(col + 0.5 - x, row + 0.5 - y) <= r + 0.5) return true;
    }
  }
  return false;
}

const GRID = 96;
/** How far beside the animal a finger may land, in px on the screen: room for thin legs and tails. */
const SLACK = 12;
const shapes = new Map<string, { alpha: Uint8ClampedArray; w: number }>();

function shapeOf(img: HTMLImageElement): { alpha: Uint8ClampedArray; w: number } {
  let s = shapes.get(img.src);
  if (!s) {
    const canvas = Object.assign(document.createElement('canvas'), { width: GRID, height: Math.max(1, Math.round((GRID * img.naturalHeight) / img.naturalWidth)) });
    const g = canvas.getContext('2d', { willReadFrequently: true });
    if (!g) throw new Error('No canvas');
    g.drawImage(img, 0, 0, canvas.width, canvas.height);
    s = { alpha: g.getImageData(0, 0, canvas.width, canvas.height).data.filter((_, i) => i % 4 === 3), w: GRID };
    shapes.set(img.src, s);
  }
  return s;
}

/** The height of the animal's back, neck or head at `x` across its picture, both 0 to 1 from the top left. */
export function topOf(img: HTMLImageElement, x: number): number {
  const { alpha, w } = shapeOf(img);
  const col = Math.min(w - 1, Math.max(0, Math.floor(x * w)));
  const rows = alpha.length / w;
  for (let row = 0; row < rows; row++) if (alpha[row * w + col]! > 128) return row / rows;
  return 1;
}

/** True when a press lands on the animal itself, not on the empty part of its picture. Reads padding and place from the style, so moving the picture moves this too. `flip`: the picture is turned the other way. */
export function onAnimal(img: HTMLImageElement, clientX: number, clientY: number, { flip = false, slack = SLACK } = {}): boolean {
  const box = img.getBoundingClientRect();
  if (flip) clientX = box.left + box.right - clientX;
  const css = getComputedStyle(img);
  const [top, right, bottom, left] = [css.paddingTop, css.paddingRight, css.paddingBottom, css.paddingLeft].map(parseFloat) as [number, number, number, number];
  const [px, py] = css.objectPosition.split(' ').map((v) => parseFloat(v) / 100) as [number, number];
  const at = drawnIn(box.width - left - right, box.height - top - bottom, img.naturalWidth, img.naturalHeight, px, py);
  if (!at) return false;
  const shape = shapeOf(img);
  const cell = shape.w / at.w;
  return nearSolid(shape.alpha, shape.w, (clientX - box.left - left - at.x) * cell, (clientY - box.top - top - at.y) * cell, slack * cell);
}

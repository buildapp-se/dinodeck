import type { Dino } from './dinos.ts';
import type { Look } from './feed.ts';
import { topOf } from './picture.ts';

/** What an animal keeps from a run with a well-timed jump in it: a flower, or the leaf of a ginkgo before the Cretaceous. Flowers are as new as the butterflies. */
const CHARM = {
  flower: '<g fill="var(--petal)" stroke="#2e2a20" stroke-opacity=".3" stroke-width="1"><ellipse cx="20" cy="9" rx="7" ry="8.500"/><ellipse cx="20" cy="9" rx="7" ry="8.500" transform="rotate(72 20 20)"/><ellipse cx="20" cy="9" rx="7" ry="8.500" transform="rotate(144 20 20)"/><ellipse cx="20" cy="9" rx="7" ry="8.500" transform="rotate(216 20 20)"/><ellipse cx="20" cy="9" rx="7" ry="8.500" transform="rotate(288 20 20)"/></g><circle cx="20" cy="20" r="5.500" fill="#fff3c4" stroke="#b9772a" stroke-width="1.500"/>',
  leaf: '<path d="M20 38q1-9 0-14Q9 26 2 15 5 5 15 3q4 1 5 7 1-6 5-7 10 2 13 12-7 11-18 9" fill="var(--petal)" stroke="#2e2a20" stroke-opacity=".4" stroke-width="1.200" stroke-linejoin="round"/><path d="M20 23L8 11M20 23L15 7M20 23L25 7M20 23L32 11" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.200" stroke-linecap="round"/>',
};
const PETALS = ['#ff6f9f', '#ffd23f', '#7d8cf2', '#ff8a4c', '#fffaf0'] as const;
/** One of each colour. */
export const MOST_WORN = PETALS.length;
export const charmOf = (d: Pick<Dino, 'period'>): keyof typeof CHARM => (d.period === 'cretaceous' ? 'flower' : 'leaf');
/** The colour of the nth flower, and gold for one who has them all. */
export const petalOf = (n: number): string => PETALS[n] ?? '#ffcf33';
/** Without a colour of its own it takes --petal from the page. */
export const charmSvg = (d: Pick<Dino, 'period'>, petal = 'var(--petal)'): string => `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 40 40">${CHARM[charmOf(d)].replace('var(--petal)', petal)}</svg>`;

/** And once it has a flower of each colour: an insect, which goes with the animal from then on. */
export const MOST = MOST_WORN + 1;
export const buddyOf = (d: Pick<Dino, 'period'>): 'butterfly' | 'dragonfly' => (d.period === 'cretaceous' ? 'butterfly' : 'dragonfly');
const BUDDY = {
  butterfly: '<g fill="#b07cc4" stroke="#3a2440" stroke-width="1.500" stroke-linejoin="round"><path d="M20 19Q15 5 4 4 0 14 7 20q6 3 13 1zM20 19Q25 5 36 4q4 10-3 16-6 3-13 1z"/><path d="M19 21Q9 21 7 27q0 8 6 8 6-2 7-12zM21 21q10 0 12 6 0 8-6 8-6-2-7-12z"/></g><path d="M20 12v19M20 12q-1-5-4-6M20 12q1-5 4-6" fill="none" stroke="#3a2440" stroke-width="2" stroke-linecap="round"/>',
  dragonfly: '<g fill="#c9a2dc" stroke="#3a2440" stroke-width="1.300" stroke-linejoin="round"><path d="M20 15Q10 6 3 8q-3 5 4 7 7 2 13 2zM20 15Q30 6 37 8q3 5-4 7-7 2-13 2z"/><path d="M20 18Q9 18 4 23q-1 5 5 4 7-2 11-7zM20 18q11 0 16 5 1 5-5 4-7-2-11-7z"/></g><path d="M20 13v24" fill="none" stroke="#6b5138" stroke-width="2.800" stroke-linecap="round"/><circle cx="20" cy="10" r="3.400" fill="#6b5138"/>',
};
/** The nth thing it gets, from 0. */
export const giftSvg = (d: Pick<Dino, 'period'>, n: number, petal?: string): string => (n < MOST_WORN ? charmSvg(d, petal) : `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 40 40">${BUDDY[buddyOf(d)]}</svg>`);

/** Who to run with when this one has it all: the one that is nearest to having it too, from the same time when there is a choice. */
export const nextToRun = <T extends Pick<Dino, 'id' | 'period'>>(d: Pick<Dino, 'id' | 'period'>, all: readonly T[], has: (id: string) => number): T | undefined =>
  all.filter((x) => x.id !== d.id && has(x.id) < MOST).sort((a, b) => has(b.id) - has(a.id) || Number(b.period === d.period) - Number(a.period === d.period))[0];

/** They hang in a row from its head along its neck and back: the middle of each in x and the line of the back there, as shares of the picture. */
export const charmsOn = (img: HTMLImageElement, look: Look, n: number): { x: number; y: number; petal: string }[] =>
  PETALS.slice(0, n).map((petal, i) => { const x = Math.min(0.9, look.eye.x + 0.1 + 0.12 * i); return { x, y: topOf(img, x), petal }; });

/** Pictures with the flowers painted on, by how many and the picture's own address. */
const made = new Map<string, string>();
const dressed = new Set<string>();
/** Paints the flowers on a picture in the scene, where it is turned, rocked and hidden by others: they have to be in the picture itself. Without them if that fails. */
export function wear(img: HTMLImageElement, d: Dino, n: number, look: () => Look): void {
  if (!n) return;
  const put = (): void => {
    const from = img.src;
    if (dressed.has(from)) return;
    const url = made.get(`${n} ${from}`);
    if (url) {
      img.dataset.cute = from.includes('/cute/') ? '1' : ''; // the new address no longer says it
      img.src = url;
    } else if (img.complete && img.naturalWidth) void paint(img, d, n, look()).then((fresh) => { dressed.add(fresh); made.set(`${n} ${from}`, fresh); if (img.src === from) put(); }, () => {});
  };
  img.addEventListener('load', put);
  put();
}
async function paint(img: HTMLImageElement, d: Dino, n: number, look: Look): Promise<string> {
  const canvas = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight });
  const g = canvas.getContext('2d');
  if (!g) throw new Error('No canvas');
  g.drawImage(img, 0, 0);
  const size = 0.19 * canvas.width; // as .worn i in style.css
  const draw = async (svg: string, x: number, y: number, size: number): Promise<void> => {
    const one = new Image();
    one.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    await one.decode();
    g.drawImage(one, x * canvas.width - size / 2, Math.max(0, y * canvas.height - size), size, size); // whole, also on the very top of the picture
  };
  for (const { x, y, petal } of charmsOn(img, look, n)) await draw(charmSvg(d, petal), x, y + (0.22 * size) / canvas.height, size);
  if (n >= MOST) await draw(giftSvg(d, MOST_WORN), 0.85, topOf(img, 0.85) - (1.1 * size) / canvas.height, 1.35 * size); // in the air over its tail
  return new Promise((done, fail) => canvas.toBlob((blob) => (blob ? done(URL.createObjectURL(blob)) : fail(new Error('No picture'))), 'image/webp', 0.9));
}

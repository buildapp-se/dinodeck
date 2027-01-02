// What came after the dinosaurs: the last stretch of the timeline, painted, and the asteroid, the dust and the night,
// drawn here as flat shapes with brush strokes clipped inside them, so they sit beside the paintings.
// Facts and sources: docs/research/after-dinosaurs.md.

import type { UiKey } from './text.ts';

/** The same numbers every time: a drawing that differs between two visits would look like a fault. */
function dice(seed: number): () => number {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

/** A shape with short brush strokes inside it, `lean` degrees from straight down. */
function fur(id: string, d: string, base: string, tones: readonly string[], [x, y, w, h]: readonly [number, number, number, number], o: { n?: number; len?: number; lean?: number; width?: number; flat?: true } = {}): string {
  const { n = 90, len = 11, lean = 15, width = 1.5 } = o;
  const r = dice(id.length * 977 + Math.round(w * 31 + h));
  const strokes = tones.map((tone) => {
    let path = '';
    for (let i = 0; i < n; i++) {
      const a = ((lean + (r() - 0.5) * 40) * Math.PI) / 180;
      const l = len * (0.6 + r() * 0.8);
      path += `M${(x + r() * w).toFixed(1)} ${(y + r() * h).toFixed(1)}q${(Math.sin(a) * l * 0.3 + 1).toFixed(1)} ${(l * 0.5).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)} ${(Math.cos(a) * l).toFixed(1)}`;
    }
    return `<path d="${path}" fill="none" stroke="${tone}" stroke-width="${width}" stroke-linecap="round"/>`;
  });
  // Light from above: the same shape again, dark along its lower edge.
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><linearGradient id="${id}-s" x2="0" y2="1"><stop offset=".1" stop-color="#fff3d0" stop-opacity=".22"/><stop offset=".45" stop-color="#2e1a0c" stop-opacity="0"/><stop offset="1" stop-color="#2e1a0c" stop-opacity=".42"/></linearGradient><path d="${d}" fill="${base}"/><g clip-path="url(#${id})">${strokes.join('')}</g>${o.flat ? '' : `<path d="${d}" fill="url(#${id}-s)"/>`}`;
}
const svg = (w: number, h: number, body: string): string => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;

/** A painting (tools/make-pictures.py). */
const painted = (name: string, cls = ''): string => `<img${cls && ` class="${cls}"`} src="img/thing/${name}.webp" alt="" draggable="false">`;

/** A big stone with craters and a glowing tail: it comes from the upper right. */
export const ASTEROID = svg(200, 130, `
  <path d="M60 104C90 60 150 30 198 2 170 46 124 92 84 118z" fill="#f3c463" opacity=".55"/><path d="M58 98c26-34 70-60 112-78-26 36-58 68-90 92z" fill="#f7dc90" opacity=".85"/>
  ${fur('as', 'M28 74c8-12 26-16 40-8 14 6 22 20 16 34-6 16-24 24-40 18-18-4-28-26-16-44z', '#7b6a5c', ['#8f7e6e', '#625347'], [20, 60, 70, 62], { n: 60, len: 7, lean: 50 })}
  <ellipse cx="44" cy="84" rx="8" ry="6" fill="#564a40"/><ellipse cx="66" cy="96" rx="6" ry="5" fill="#564a40"/><ellipse cx="46" cy="106" rx="5" ry="4" fill="#564a40"/><ellipse cx="63" cy="77" rx="4" ry="3" fill="#564a40"/>`);

/** Dust rolling in over the horizon: a low, wide bank. Never a column with a cap, which would be another kind of picture. */
export const DUST = svg(300, 110, fur('du', 'M0 110c-4-24 6-38 24-38 2-20 24-28 40-18 8-22 36-28 52-12 12-24 48-26 60-2 16-14 40-8 46 12 18-8 38 2 38 22 22-2 40 14 40 36z', '#a98565', ['#b59272', '#99775a', '#c2a281'], [0, 14, 300, 96], { n: 190, len: 14, lean: 70, width: 2.2 })).replace('<svg', '<svg preserveAspectRatio="none"');

/** A small brown bird pecking for seeds. */
export const BIRD = painted('small-bird');

/** Three toes, as in the footprints that cross a folded stretch. */
export const TRACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="7" cy="12" r="5"/><ellipse cx="15.5" cy="12" rx="7.5" ry="2.7"/><ellipse cx="12.5" cy="6" rx="6.5" ry="2.5" transform="rotate(-38 12.5 6)"/><ellipse cx="12.5" cy="18" rx="6.5" ry="2.5" transform="rotate(38 12.5 18)"/></g></svg>';

export interface Stop {
  /** Its picture's place in style.css and its spoken line. */
  key: string;
  /** Name, date and one sentence, in src/text.ts. */
  text: readonly [UiKey, UiKey, UiKey];
  /** Million years ago: when the first of them lived. */
  mya: number;
  art: string;
}
/** True steps from the asteroid to the child who holds the screen. */
export const STOPS: readonly Stop[] = [
  { key: 'penguins', text: ['penguins', 'penguinsDate', 'penguinsSay'], mya: 62, art: painted('penguins') },
  { key: 'sabre', text: ['sabre', 'sabreDate', 'sabreSay'], mya: 2.5, art: painted('sabre') },
  { key: 'mammoth', text: ['mammoth', 'mammothDate', 'mammothSay'], mya: 0.8, art: painted('mammoth') },
  { key: 'people', text: ['people', 'peopleDate', 'peopleSay'], mya: 0.3, art: painted('people') },
  { key: 'child', text: ['child', 'childDate', 'childSay'], mya: 0, art: painted('house', 'home-pic') + painted('child-today') + '<img class="toy" src="img/cute/triceratops.webp" alt="">' },
];

/** The moon that says it will soon be night. */
export const MOON = svg(48, 48, `<circle cx="24" cy="24" r="23" fill="#26335f"/><circle cx="24" cy="25" r="14" fill="#ffe08a"/><circle cx="31" cy="20" r="2.4" fill="#f0c65e"/><circle cx="19" cy="34" r="1.8" fill="#f0c65e"/><path d="M16 25q2.5 2.4 5 0M26 25q2.5 2.4 5 0M21 31q2.5 2 5 0" fill="none" stroke="#6b4a1c" stroke-width="1.7" stroke-linecap="round"/><path d="M9 11l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM39 6l.8 1.6 1.6.8-1.6.8L39 10.800l-.8-1.600-1.600-.8 1.600-.8z" fill="#fff3c4"/>`);

/** A dinosaur asleep: curled up with its tail around it and its eyes shut. The same pose in both styles. */
export function sleeper(cute: boolean): string {
  const [base, tones, belly, plate] = cute
    ? ['#3fb5a3', ['#58c9b8', '#2f9c8c'], '#e9f3c9', '#f2a65a'] as const
    : ['#7c7a48', ['#93905a', '#5f5d33', '#a39a62'], '#c9bd8c', '#a4572f'] as const;
  const plates = [[132, 88, -40], [158, 68, -26], [188, 58, -10], [220, 60, 8], [250, 72, 26], [275, 94, 42], [293, 118, 54]]
    .map(([x, y, a], i) => `<path d="M-14 9Q-10-14 0-${[16, 22, 26, 26, 22, 17, 12][i]} 10-14 14 9z" transform="translate(${x} ${y}) rotate(${a})" fill="${plate}" stroke="#2e1a0c" stroke-opacity=".3"/>`).join('');
  // The cute one has a bigger head, like the cute cards.
  const head = cute ? 'M8 138C4 108 34 92 66 94c26 0 46 14 48 36 2 20-10 32-34 32H38c-20 0-28-10-30-24z' : 'M12 146c-2-14 14-22 36-24 16-12 44-14 58 0 12 12 8 30-4 36-8 5-22 4-36 4H34c-14 0-21-6-22-16z';
  return svg(364, 176, `
    <ellipse cx="186" cy="163" rx="172" ry="10" fill="#0d1430" opacity=".5"/>
    ${fur('zt', 'M280 104c40 2 78 24 76 44-2 14-34 18-70 16-20-1-34-4-34-4s60 2 70-8c6-8-14-16-44-12z', base, tones, [240, 100, 120, 66], { n: 46, len: 10, lean: 70, width: 2 })}
    ${plates}
    ${fur('zb', 'M84 160c2-24 8-34 20-46 20-32 52-50 96-50 56 0 96 36 100 78 1 14-10 20-28 20H84z', base, tones, [76, 60, 232, 106], { n: 110, len: 12, width: 2 })}
    ${fur('zl', 'M214 162c-10-28 6-54 34-54 26 0 42 22 38 42-2 8-10 12-22 12z', base, tones, [206, 104, 84, 60], { n: 34, len: 10, width: 2 })}
    <path d="M204 163q-2-13 14-13h32q10 2 9 13z" fill="${belly}"/><path d="M214 162v-6M224 162v-7M234 162v-6" stroke="#2a1a10" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
    ${fur('zh', head, base, tones, [4, 90, 112, 74], { n: 56, len: 9, width: 2 })}
    <path d="M112 163q-2-12 12-12h26q9 2 8 12z" fill="${belly}"/><path d="M121 162v-5M130 162v-6M139 162v-5" stroke="#2a1a10" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
    ${cute
      ? '<path d="M56 126q12 12 26 1" fill="none" stroke="#21170f" stroke-width="4" stroke-linecap="round"/><path d="M58 130l-4 5M69 134v6M80 130l4 5" stroke="#21170f" stroke-width="2.2" stroke-linecap="round"/><path d="M18 143q14 9 32 3" fill="none" stroke="#21170f" stroke-width="2.4" stroke-linecap="round"/><circle cx="17" cy="127" r="2.2" fill="#21170f"/><ellipse cx="88" cy="146" rx="9" ry="5.500" fill="#f08a7a" opacity=".65"/>'
      : '<path d="M62 132q9 7 18 0" fill="none" stroke="#21170f" stroke-width="3" stroke-linecap="round"/><path d="M57 126q12-7 25-1" fill="none" stroke="#21170f" stroke-width="2" stroke-linecap="round" opacity=".5"/><path d="M16 151q26 5 54-1" fill="none" stroke="#21170f" stroke-width="2" stroke-linecap="round"/><circle cx="22" cy="138" r="2" fill="#21170f"/>'}`);
}

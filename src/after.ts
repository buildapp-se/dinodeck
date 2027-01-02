// What came after the dinosaurs, drawn here as small SVGs: the last stretch of the timeline and the asteroid.
// Flat shapes with brush strokes clipped inside them, so they sit beside the painted animals.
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
const eye = (x: number, y: number, r = 2.6): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="#21170f"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`;

const MAMMOTH = svg(250, 200, `
  ${fur('mh', 'M176 112c-2 24-1 52-3 80h25c2-24 8-44 14-66zM122 116c0 26 2 52 0 76h23c2-26 4-46 6-70z', '#4a2d1a', ['#5d3b23', '#38210f'], [118, 108, 100, 84])}
  ${fur('mb', 'M58 66c2-24 18-44 38-45 12 0 18 9 24 12 12-10 30-8 44 1 30 10 58 28 66 58 5 20 2 40-4 54-6-4-8-2-12 4-8-6-14-4-20 4-8-8-16-4-22 4-10-8-20-4-26 3-10-7-18-4-26 4-8-10-20-12-28-20C72 138 54 100 58 66z', '#754a2b', ['#8f5f39', '#5d3a20', '#a5744a'], [52, 18, 184, 140], { n: 190, len: 17 })}
  ${fur('ml', 'M88 120c0 26 4 50 1 72h27c2-22 3-46 8-66zM200 112c2 30 2 54 2 80h25c0-28 4-52 5-80z', '#67401f', ['#7d5230', '#4f2f18'], [84, 112, 150, 80], { n: 120, flat: true })}
  <path d="M89 185q13-5 27 0v7H89zM202 185q12-5 25 0v7h-25z" fill="#3b2413"/>
  <path d="M92 190q3-5 6 0M101 190q3-5 6 0M206 190q3-5 6 0M215 190q3-5 6 0" fill="none" stroke="#cdb894" stroke-width="2"/>
  ${fur('mt', 'M66 62c-16 6-24 24-26 44-1 18-1 34-8 44-3 4-8 3-9 7-1 5 3 8 8 8 12 0 18-10 20-24 2-16 6-28 18-40z', '#6d4426', ['#87583a', '#53331b'], [20, 62, 52, 104], { n: 50, len: 8 })}
  <path d="M70 110c-8 26-26 44-46 42-16-2-22-18-18-36 3 14 10 22 20 21 14-2 24-16 30-34z" fill="#efe2c2" stroke="#a8946b" stroke-width="1.5"/>
  <path d="M64 122c-8 18-22 27-38 25" fill="none" stroke="#cdb98c" stroke-width="2.5"/>
  ${fur('me', 'M92 64c14-4 24 6 22 22-2 14-12 22-20 18-8-6-12-34-2-40z', '#5b381e', ['#75492a', '#432712'], [84, 60, 32, 46], { n: 30, len: 9 })}
  ${eye(69, 82)}<path d="M63 76q6-5 12-1" fill="none" stroke="#432712" stroke-width="2"/>
  <path d="M231 92c9 10 9 26 5 40" fill="none" stroke="#5d3a20" stroke-width="5" stroke-linecap="round"/>`);

const SABRE = svg(250, 170, `
  ${fur('sb', 'M100 92c2 24 8 42 2 66l-12 6h26c8-20 10-40 16-60zM172 92c8 22 22 34 16 66l-9 6h25c8-26 4-50 4-70z', '#9a6c38', ['#87592b', '#ad8048'], [88, 90, 122, 76])}
  ${fur('sa', 'M30 48c4-16 24-26 42-20 14-8 32-8 48-2 26 10 66 4 92 22 14 10 20 24 18 42-4 16-16 22-30 20-24-10-46-8-66-2-18 8-42 8-54-2-8-8-10-16-18-22-12 4-26 2-32-8-4-10-4-18 0-28z', '#c8975a', ['#b38044', '#dcb47c', '#a8743a'], [28, 24, 204, 88], { n: 130, len: 8, lean: 65, width: 1.3 })}
  ${fur('sl', 'M76 78c0 30 8 48 2 76l-12 10h28c8-20 12-40 26-62 4-20-26-44-44-24zM184 66c-12 24 4 40 16 52 6 10 4 24 2 36l-10 10h27c8-18 4-32 2-46 8-14 14-28 8-46-10-16-34-20-45-6z', '#c29052', ['#ad7c3f', '#d6ad74'], [66, 62, 166, 102], { n: 90, len: 8 })}
  <path d="M226 66c12 2 18 10 15 22" fill="none" stroke="#b38044" stroke-width="8" stroke-linecap="round"/>
  <path d="M110 46q5 4 2 8M132 42q6 4 3 9M152 48q6 3 4 8M172 46q6 4 3 9M194 52q6 4 3 9M122 66q5 4 2 8M144 68q6 4 3 8M168 68q6 4 3 8M190 74q5 4 2 8" fill="none" stroke="#83561f" stroke-width="4" stroke-linecap="round" opacity=".55"/>
  <path d="M58 32c0-10 8-16 15-14 4 6 3 14-2 19z" fill="#b38044"/><path d="M62 32c1-6 5-9 8-9 2 4 1 8-2 11z" fill="#6f4520"/>
  <path d="M30 62c6-4 18-4 26 0 2 8-4 16-14 17-10 0-15-8-12-17z" fill="#efdcb5"/>
  <path d="M27 58c4-4 10-4 13 0-1 5-4 7-7 7s-5-3-6-7z" fill="#5a3320"/>
  <path d="M33 66c5 4 14 5 23 0" fill="none" stroke="#5a3320" stroke-width="2" stroke-linecap="round"/>
  <path d="M39 68c-1 14 0 25 5 34 3-10 4-22 3-33zM50 68c0 11 1 20 5 27 2-9 2-18 1-28z" fill="#fffaf0" stroke="#a8946b" stroke-width="1.3"/>
  ${eye(51, 48)}<path d="M44 43q7-5 14 0" fill="none" stroke="#6f4520" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M66 163h6M74 163h5M196 163h6M205 163h5" stroke="#5a3320" stroke-width="2"/>`);

const penguin = (id: string, flip: string): string => `<g transform="${flip}">
  <path d="M44 150c-8 2-14 6-16 10h24zM64 150c-4 3-8 6-9 10h24z" fill="#3d3a35"/>
  ${fur(id, 'M40 26c10-12 26-8 28 6 1 10-2 16 4 28 12 20 18 42 12 66-3 14-12 24-24 28-12 2-22-4-26-16-6-22-2-44 4-62 4-12 2-18-2-26-3-8-2-16 4-24z', '#33414d', ['#435563', '#25313b', '#566a78'], [26, 18, 62, 138], { n: 80, len: 9 })}
  <path d="M44 42c6 4 12 6 12 16-2 16-12 30-12 52 0 18 6 32 16 40-14 2-24-6-27-18-5-24 1-44 7-62 3-10 5-18 4-28z" fill="#f4ecda"/>
  <path d="M42 28L6 36c10 4 24 4 36 2z" fill="#c9702c"/><path d="M8 36l34-3" stroke="#7d3f14" stroke-width="1.5"/>
  ${fur(`${id}w`, 'M66 66c10 12 18 32 14 56-2 6-6 8-8 4-8-18-14-38-12-54 1-6 3-8 6-6z', '#26323c', ['#3b4c59', '#1b252d'], [58, 62, 26, 66], { n: 30, len: 8 })}
  ${eye(50, 30, 2.8)}</g>`;
const PENGUINS = svg(190, 166, penguin('pa', '') + penguin('pb', 'translate(186 24) scale(-.84 .84)'));

const SKIN = '#8a5533';
const face = (x: number, y: number): string => `<circle cx="${x - 4}" cy="${y}" r="1.5" fill="#21140b"/><circle cx="${x + 4}" cy="${y}" r="1.5" fill="#21140b"/><path d="M${x - 4} ${y + 5}q4 4 8 0" fill="none" stroke="#4a2513" stroke-width="1.6" stroke-linecap="round"/>`;
const PEOPLE = svg(250, 190, `
  <path d="M44 42v144" stroke="#6b4623" stroke-width="4" stroke-linecap="round"/><path d="M44 24l6 20H38z" fill="#8d8a84"/>
  <path d="M66 128l-4 54M84 128l5 54" stroke="${SKIN}" stroke-width="11" stroke-linecap="round"/><path d="M54 184h13M85 184h13" stroke="${SKIN}" stroke-width="7" stroke-linecap="round"/>
  <path d="M62 76L45 100M90 76l16 26" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/>
  ${fur('ha', 'M58 68c10-5 24-5 34 0 4 24 6 48 6 72l-8-5-7 6-8-6-8 6-7-6-7 5c0-26 2-50 5-72z', '#a87746', ['#8d5f33', '#c29361'], [50, 64, 50, 78], { n: 50, len: 9 })}
  <circle cx="75" cy="50" r="15" fill="${SKIN}"/><path d="M58 54c-5-26 10-34 19-32 14 0 20 14 15 32-3-8-6-12-10-14-8 4-16 4-20 4-2 2-3 6-4 10z" fill="#1f1510"/>${face(75, 53)}
  <path d="M206 134l-4 46M222 134l3 46" stroke="#9a6340" stroke-width="10" stroke-linecap="round"/><path d="M194 183h12M221 183h12" stroke="#9a6340" stroke-width="7" stroke-linecap="round"/>
  <path d="M200 92l-20 22M228 90l10 30" stroke="#9a6340" stroke-width="8.5" stroke-linecap="round"/>
  ${fur('hb', 'M197 84c10-4 24-4 33 0 3 20 7 40 8 60l-8-4-8 6-8-6-8 6-8-6-7 4c0-20 3-42 6-60z', '#7d5230', ['#67401f', '#96683f'], [190, 80, 50, 66], { n: 46, len: 9 })}
  <circle cx="214" cy="66" r="14.5" fill="#9a6340"/><path d="M197 78c-4-32 8-40 18-39 14 0 20 14 17 40-4-4-5-14-7-22-8 3-16 3-22 1-2 6-3 14-6 20z" fill="#2a1a10"/>${face(214, 68)}
  <path d="M134 150l-3 32M147 150l4 32" stroke="${SKIN}" stroke-width="8" stroke-linecap="round"/><path d="M125 184h9M148 184h9" stroke="${SKIN}" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M131 124l-22-16M150 124l10 16" stroke="${SKIN}" stroke-width="6.5" stroke-linecap="round"/>
  ${fur('hc', 'M128 118c8-4 18-4 25 0 3 14 4 26 5 38l-6-3-6 5-6-5-6 5-9-2c0-14 1-26 3-38z', '#b98a55', ['#9c6f3f', '#d0a874'], [124, 114, 36, 46], { n: 34, len: 7 })}
  <circle cx="141" cy="102" r="13" fill="${SKIN}"/><path d="M127 104c-4-20 6-27 14-26 11 0 17 11 13 26-2-6-4-10-7-12-6 3-12 3-16 3-2 2-3 5-4 9z" fill="#1f1510"/>${face(141, 105)}`);

const FIRE = '<g class="fire"><path d="M20 2c4 16 20 22 16 40-2 12-26 14-32 2-5-12 8-16 8-28 4 4 4 8 4 12 6-6 6-16 4-26z" fill="#e0782a"/><path d="M20 22c2 9 10 12 8 22-2 7-14 7-17 0-2-7 5-9 5-15 2 2 2 4 2 6 2-3 3-8 2-13z" fill="#f6cf62"/></g><path d="M2 54l36-8M2 46l36 8" stroke="#5d3a20" stroke-width="6" stroke-linecap="round"/>';

const CHILD = svg(110, 170, `
  <path d="M46 118l-3 42M64 118l4 42" stroke="#2d5f8a" stroke-width="14" stroke-linecap="round"/><path d="M33 163h16M62 163h16" stroke="#c2412d" stroke-width="9" stroke-linecap="round"/>
  <path d="M37 78L14 52" stroke="#e8b48c" stroke-width="9" stroke-linecap="round"/><path d="M38 79L26 65" stroke="#e3a43c" stroke-width="13" stroke-linecap="round"/>
  <path d="M73 79l14 30" stroke="#e8b48c" stroke-width="9" stroke-linecap="round"/><path d="M73 79l6 14" stroke="#e3a43c" stroke-width="13" stroke-linecap="round"/>
  ${fur('ca', 'M36 72c12-6 27-6 38 0 2 18 3 34 3 52-14 4-30 4-44 0 0-18 1-34 3-52z', '#e3a43c', ['#eebb63', '#cf8e28'], [32, 66, 48, 60], { n: 40, len: 8 })}
  <path d="M43 102c2-8 9-12 17-10l7-5-1 8c3 5 1 11-4 13v5h-4v-4h-7v4h-4v-6c-2-1-4-2-4-5z" fill="#2f5a3c"/>
  <circle cx="55" cy="46" r="18" fill="#f0c19b"/><path d="M36 50c-5-28 10-36 21-35 16 0 24 14 17 36-3-8-5-12-9-15-9 4-18 4-23 4-3 2-5 6-6 10z" fill="#7a4a22"/>
  <circle cx="48" cy="49" r="2" fill="#21140b"/><circle cx="62" cy="49" r="2" fill="#21140b"/><path d="M48 56q7 6 14 0" fill="none" stroke="#8a3a22" stroke-width="2.2" stroke-linecap="round"/><path d="M42 54h3M66 54h3" stroke="#e08a6c" stroke-width="3.5" stroke-linecap="round"/>`);
const HOUSE = svg(150, 130, `
  ${fur('hr', 'M8 62L74 10l68 52z', '#4e5560', ['#5f6873', '#3d434c'], [4, 6, 142, 58], { n: 90, len: 9, lean: 50 })}
  ${fur('hw', 'M20 60h110v66H20z', '#b5402c', ['#a23522', '#c4523d'], [18, 56, 114, 72], { n: 80, len: 14, lean: 0 })}
  <path d="M20 60v66M130 60v66M16 126h118" stroke="#fffaf0" stroke-width="5"/>
  <path d="M62 84h26v42H62z" fill="#2f5a3c" stroke="#fffaf0" stroke-width="4"/><circle cx="82" cy="106" r="2" fill="#e3a43c"/>
  <path d="M30 78h20v22H30zM100 78h20v22h-20z" fill="#f6e3a0" stroke="#fffaf0" stroke-width="4"/><path d="M40 78v22M30 89h20M110 78v22M100 89h20" stroke="#fffaf0" stroke-width="2.5"/>`);

/** A big stone with craters and a glowing tail: it comes from the upper right. */
export const ASTEROID = svg(200, 130, `
  <path d="M60 104C90 60 150 30 198 2 170 46 124 92 84 118z" fill="#f3c463" opacity=".55"/><path d="M58 98c26-34 70-60 112-78-26 36-58 68-90 92z" fill="#f7dc90" opacity=".85"/>
  ${fur('as', 'M28 74c8-12 26-16 40-8 14 6 22 20 16 34-6 16-24 24-40 18-18-4-28-26-16-44z', '#7b6a5c', ['#8f7e6e', '#625347'], [20, 60, 70, 62], { n: 60, len: 7, lean: 50 })}
  <ellipse cx="44" cy="84" rx="8" ry="6" fill="#564a40"/><ellipse cx="66" cy="96" rx="6" ry="5" fill="#564a40"/><ellipse cx="46" cy="106" rx="5" ry="4" fill="#564a40"/><ellipse cx="63" cy="77" rx="4" ry="3" fill="#564a40"/>`);

/** Dust rolling in over the horizon: a low, wide bank. Never a column with a cap, which would be another kind of picture. */
export const DUST = svg(300, 110, fur('du', 'M0 110c-4-24 6-38 24-38 2-20 24-28 40-18 8-22 36-28 52-12 12-24 48-26 60-2 16-14 40-8 46 12 18-8 38 2 38 22 22-2 40 14 40 36z', '#a98565', ['#b59272', '#99775a', '#c2a281'], [0, 14, 300, 96], { n: 190, len: 14, lean: 70, width: 2.2 })).replace('<svg', '<svg preserveAspectRatio="none"');

/** A small brown bird pecking for seeds. */
export const BIRD = svg(80, 64, `
  <path d="M38 48l-3 13M46 48l2 13M30 61h9M44 61h9" stroke="#6b4623" stroke-width="2.2" stroke-linecap="round"/>
  ${fur('bd', 'M14 24c2-10 16-13 22-4 6 4 12 6 20 8l20-4c-6 8-14 12-20 14-4 10-16 14-26 10C20 44 18 34 14 24z', '#9a6c3e', ['#80552b', '#b88a58'], [12, 10, 66, 42], { n: 50, len: 6, lean: 65 })}
  <path d="M20 32c4 12 14 16 24 14-6 4-14 4-18 0-4-4-6-8-6-14z" fill="#efdcb5"/><path d="M15 21L3 26l12 3z" fill="#4d4338"/>${eye(23, 21, 2)}`);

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
  { key: 'penguins', text: ['penguins', 'penguinsDate', 'penguinsSay'], mya: 62, art: PENGUINS },
  { key: 'sabre', text: ['sabre', 'sabreDate', 'sabreSay'], mya: 2.5, art: SABRE },
  { key: 'mammoth', text: ['mammoth', 'mammothDate', 'mammothSay'], mya: 0.8, art: MAMMOTH },
  { key: 'people', text: ['people', 'peopleDate', 'peopleSay'], mya: 0.3, art: `${PEOPLE}<svg class="camp" viewBox="0 0 40 60" aria-hidden="true">${FIRE}</svg>` },
  { key: 'child', text: ['child', 'childDate', 'childSay'], mya: 0, art: `<span class="home-pic">${HOUSE}</span>${CHILD}<img class="toy" src="img/cute/triceratops.webp" alt="">` },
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

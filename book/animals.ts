// What is written for the book and not for the app: which animals, in what order, which two facts, and the child's own task.
// Everything else (name, pronunciation, sizes, the facts themselves) is read from src/.
// A new animal in the book is one more entry here.

export interface Page {
  id: string;
  /** Places in the card's `facts`. */
  facts: [number, number];
  /** Read aloud to a 4-year-old: what to draw, in one or two sentences. */
  task: string;
  /** SVG in millimetres, 199 wide and 138 high, on the empty half of the left page. `small` is the drawing with thicker lines, for under 120 mm: thin ones would print below KDP's 0.3 mm. */
  art: (a: Record<'line' | 'small' | 'outline', Draw>) => string;
}
/** A drawing with its top left corner at x, y. The height follows. */
export type Draw = (x: number, y: number, width: number) => string;

const GROUND = 'fill="none" stroke="#000" stroke-width="1" stroke-linecap="round"';

export const PAGES: Page[] = [
  {
    id: 'tyrannosaurus-rex',
    facts: [0, 2],
    task: 'Hoppsan! Svansen är borta. Rita en ny svans åt Tyrannosaurus rex!',
    // The tail is painted over with paper: the back and the belly end as two open lines to carry on from.
    art: ({ line }) => `${line(2, 18, 176)}<path d="M110 0H199V83H118V58L110 52Z" fill="#fff"/>`,
  },
  {
    id: 'triceratops',
    facts: [0, 2],
    task: 'Ingen vet vilka färger Triceratops hade. Hitta på ett eget mönster! Ränder? Prickar? Något annat?',
    art: ({ line, outline }) =>
      `<clipPath id="eye"><circle cx="40.5" cy="45" r="6"/></clipPath>${outline(8, 4, 182)}<g clip-path="url(#eye)">${line(8, 4, 182)}</g>`,
  },
  {
    id: 'brachiosaurus',
    facts: [0, 2],
    task: 'Brachiosaurus är hungrig! Rita ett högt träd med massor av blad.',
    art: ({ small }) => `${small(88, 22, 110)}<path d="M2 131C40 128 70 133 104 131S170 129 197 131" ${GROUND}/>`,
  },
  {
    id: 'pteranodon',
    facts: [0, 1],
    task: 'I ägget ligger en liten Pteranodon. Hur ser den ut, tror du? Rita ungen!',
    art: ({ small }) => `${small(124, 2, 74)}<path d="M66 3C98 3 120 52 120 84C120 116 96 135 66 135S12 116 12 84C12 52 34 3 66 3Z" ${GROUND.replace('"1"', '"1.3"')}/>`,
  },
  {
    id: 'mosasaurus',
    facts: [0, 1],
    task: 'Rita havet runt Mosasaurus! Vilka simmar där? Vad växer på botten?',
    art: ({ small }) =>
      `<path d="M2 10q8 -8 16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0" ${GROUND}/>${small(54, 44, 92)}<path d="M2 130C30 120 48 134 78 131S120 122 146 128S180 134 197 126" ${GROUND}/>`,
  },
];

/**
 * The sum between a child and what only a grown-up should do: beyond the tables the challenges practise, easy on paper or in an adult's head.
 * The same one until it is answered, also when the box is closed and opened again, and a pause after every second wrong answer.
 */
export interface Gate { a: number; b: number; wrong: number; until: number }

export const GATE_PAUSE_MS = 10_000;

export const newGate = (rand: () => number): Gate => ({ a: 14 + Math.floor(rand() * 6), b: 6 + Math.floor(rand() * 4), wrong: 0, until: 0 });

/** `now` in ms. An answer during the pause is not looked at. */
export function tryGate(g: Gate, answer: number, now: number): 'right' | 'wrong' | 'wait' {
  if (now < g.until) return 'wait';
  if (answer === g.a * g.b) return 'right';
  if (++g.wrong % 2) return 'wrong';
  g.until = now + GATE_PAUSE_MS;
  return 'wait';
}

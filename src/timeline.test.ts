import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DINOS } from './catalog.ts';
import type { Dino } from './dinos.ts';
import { busiest, BOUNDS, FOLD_W, foldGaps, myaAt, xAt, MAX_PX_PER_MYA, layoutTimelineCompact, maxShift, midMya, xOf, labelAt } from './timeline.ts';

test('every animal sits inside the period its card names', () => {
  for (const d of DINOS) {
    const [from, to] = BOUNDS[d.period];
    assert.ok(d.fromMya >= d.toMya, `${d.id}: fromMya is the older end`);
    assert.ok(midMya(d) <= from && midMya(d) >= to, `${d.id}: ${midMya(d)} is outside ${d.period}`);
  }
});

test('T. rex lived closer to today than to Stegosaurus', () => {
  const rex = DINOS.find((d) => d.id === 'tyrannosaurus-rex')!;
  const stego = DINOS.find((d) => d.id === 'stegosaurus')!;
  assert.ok(rex.toMya < stego.toMya - rex.fromMya);
  assert.ok(xOf(0, 20) - xOf(rex.toMya, 20) < xOf(rex.fromMya, 20) - xOf(stego.toMya, 20));
});

test('compact timeline fits phone and tablet rows without overlap or crossing the asteroid', () => {
  // Phone, short phone (timelineView drops to four rows) and tablet. Same scale ceiling as timelineView.
  for (const [px, width, lanes] of [[18, 104, 5], [18, 104, 4], [18, 104, 3], [14, 112, 4], [18, 166, 5]] as const) {
    let placed: ReturnType<typeof layoutTimelineCompact> | null = null;
    let chosenScale = px;
    let lastError = '';
    for (let scale = px; scale <= MAX_PX_PER_MYA * Math.max(1, width / 112); scale += 2) {
      try { placed = layoutTimelineCompact(DINOS, scale, width, lanes); chosenScale = scale; break; } catch (error) { lastError = String(error); }
    }
    assert.ok(placed, `no layout with ${lanes} rows from ${px} to ${MAX_PX_PER_MYA} px: ${lastError}`);
    assert.equal(placed.items.length, DINOS.length);
    const placedIds = new Set(placed.items.map((item) => item.id));
    for (const d of DINOS) assert.ok(placedIds.has(d.id), `missing ${d.id}`);
    for (let lane = 0; lane < lanes; lane++) {
      const row = placed.items.filter((item) => item.lane === lane).sort((a, b) => a.x - b.x);
      for (let i = 1; i < row.length; i++) assert.ok(row[i]!.x - row[i - 1]!.x >= width + 6);
    }
    for (const item of placed.items) {
      const d = DINOS.find((animal) => animal.id === item.id)!;
      assert.ok(Math.abs(item.x - xOf(midMya(d), chosenScale)) <= maxShift(lanes, width), `${d.id} moved more than ${maxShift(lanes, width)} px`);
      if (d.toMya === 66) assert.ok(item.x + width / 2 <= xOf(66, chosenScale) - 8);
    }
  }
});

test('non-Cretaceous periods allow cards up to period boundary without asteroid margin', () => {
  // In Jurassic, rightEdge is xOf(145, px) with no 8px asteroid margin subtracted.
  const dino = { id: 'jurassic-edge', period: 'jurassic', fromMya: 145, toMya: 145 } as Dino;
  const px = 10;
  const w = 40;
  const placed = layoutTimelineCompact([dino], px, w, 1);
  assert.equal(placed.items[0]!.x, xOf(145, px) - w / 2);
  assert.equal(placed.items[0]!.x + w / 2, xOf(145, px));
});

test('respects period left boundary', () => {
  // Card touching leftEdge exactly (x - itemW / 2 === leftEdge) is permitted:
  // For Triassic, leftEdge is xOf(252, 1) = 0.
  // desired = 20, itemW = 40 -> x = 20, x - itemW / 2 = 0 === leftEdge.
  const touchingDino = { id: 'touch', period: 'triassic', fromMya: 232, toMya: 232 } as Dino;
  const placed = layoutTimelineCompact([touchingDino], 1, 40, 1);
  assert.equal(placed.items[0]!.x - 40 / 2, 0);

  // Card whose left edge would cross left boundary (x - itemW / 2 < leftEdge) is rejected.
  const crossingDino = { id: 'cross', period: 'triassic', fromMya: 245, toMya: 245 } as Dino;
  assert.throws(
    () => layoutTimelineCompact([crossingDino], 1, 40, 1),
    (err: unknown) => {
      assert.ok(err instanceof Error);
      assert.equal((err as Error).name, 'Error');
      assert.equal((err as Error).message, 'Timeline has no room for cross at 1 px/million years');
      return true;
    }
  );
});

test('allows shift up to exactly 60 px and rejects shifts exceeding 60 px', () => {
  // Cretaceous boundary with 104px card:
  // rightEdge is xOf(66, px) - 8. Max center x is desired - 8 - 52 = desired - 60.
  // Shift is exactly 60px, which is within the allowed tolerance (shift <= 60).
  const boundaryDino = { id: 'boundary-dino', period: 'cretaceous', fromMya: 66, toMya: 66 } as Dino;
  const placed = layoutTimelineCompact([boundaryDino], 20, 104, 1);
  assert.equal(Math.abs(placed.items[0]!.x - xOf(66, 20)), 60);

  // When shift would exceed 60px (e.g. card width 106 -> shift = 8 + 53 = 61px), it is rejected.
  assert.throws(
    () => layoutTimelineCompact([boundaryDino], 20, 106, 1),
    (err: unknown) => {
      assert.ok(err instanceof Error);
      assert.equal((err as Error).name, 'Error');
      assert.equal((err as Error).message, 'Timeline has no room for boundary-dino at 20 px/million years');
      return true;
    }
  );
});

test('lane selection minimizes shift, and among equal rows a walker stands on the ground and a flyer is in the sky', () => {
  // Two animals with identical desired time in Jurassic:
  // First animal finds shift 0 in all lanes, so it picks the lowest but one (the lowest is over the painting's edge).
  // Second animal finds that lane shifted by 46px, but the other free with shift 0.
  const d1 = { id: 'd1', period: 'jurassic', fromMya: 160, toMya: 160 } as Dino;
  const d2 = { id: 'd2', period: 'jurassic', fromMya: 160, toMya: 160 } as Dino;
  const placed = layoutTimelineCompact([d1, d2], 10, 40, 2);
  assert.deepEqual(placed.items, [
    { id: 'd1', x: 920, lane: 0 },
    { id: 'd2', x: 920, lane: 1 },
  ]);
  const flyer = { ...d1, id: 'f', group: 'pterosaur' } as Dino;
  assert.deepEqual(layoutTimelineCompact([d1, flyer], 10, 40, 4).items.map((i) => i.lane), [2, 0]);
});

test('throws descriptive error when timeline has no room for an animal', () => {
  const dino = { id: 'triceratops-test', period: 'triassic', fromMya: 252, toMya: 252 } as Dino;
  assert.throws(
    () => layoutTimelineCompact([dino], 10, 104, 1),
    (err: unknown) => {
      assert.ok(err instanceof Error);
      assert.equal((err as Error).name, 'Error');
      assert.equal((err as Error).message, 'Timeline has no room for triceratops-test at 10 px/million years');
      return true;
    }
  );
});

test('the timeline opens where the child has most animals, and among equals where there is most to see', () => {
  const at = (x: number, open: boolean) => ({ x, open });
  assert.equal(busiest([at(0, true), at(500, true), at(560, true), at(900, false), at(910, false), at(920, false)], 100), 530);
  assert.equal(busiest([at(0, true), at(500, true), at(540, false)], 100), 520);
});

test('the folded strip leaves no wide empty stretch, keeps the order and never folds across a border', () => {
  for (const [px, w, lanes] of [[56, 104, 5], [52, 104, 4], [56, 112, 4]] as const) {
    const even = layoutTimelineCompact(DINOS, px, w, lanes).items;
    const { items, folds, knots } = foldGaps(even, w, px);
    assert.deepEqual(items.map((i) => i.id), [...even].sort((a, b) => a.x - b.x).map((i) => i.id));
    const end = knots.at(-1)![1];
    let free = 0;
    for (const i of [...items, { x: end + w / 2 }]) {
      assert.ok(i.x - w / 2 - free < 280, `empty ${i.x - w / 2 - free} px before ${i.x}`);
      free = Math.max(free, i.x + w / 2);
    }
    for (const f of folds) {
      assert.ok(items.every((i) => i.x + w / 2 <= f.x || i.x - w / 2 >= f.x + f.w), 'a card under a fold');
      const [from, to] = [myaAt(knots, f.x), myaAt(knots, f.x + FOLD_W)];
      assert.ok(Math.abs(from - to - f.my) < 1e-6, 'a fold says the years it hides');
      assert.ok([201, 145, 66].every((b) => !(from > b && to < b)), 'a fold over a border');
    }
    // A card stands as far from its date as before.
    for (const i of items) assert.ok(Math.abs(i.x - xAt(knots, midMya(DINOS.find((d) => d.id === i.id)!))) <= maxShift(lanes) + 1e-6, i.id);
  }
});

test('a date and its place on the folded strip lead to each other', () => {
  const knots = [[252, 0], [200, 100], [150, 150], [66, 400], [66, 660], [0, 700]] as const;
  for (const m of [252, 226, 175, 100, 66]) assert.ok(Math.abs(myaAt(knots, xAt(knots, m)) - m) < 1e-9, String(m));
  assert.equal(xAt(knots, 66), 400);
  assert.equal(myaAt(knots, 500), 66); // the asteroid's own picture
  assert.equal(myaAt(knots, -20), 252);
  assert.equal(myaAt(knots, 9999), 0);
});

test('a label in time stands in its own period wherever it fits there, on either side of its dot, and never over the edge', () => {
  const era = [411, 678] as const; // the Jurassic on a laptop
  for (let dot = era[0]; dot <= era[1]; dot += 3) for (const w of [60, 145, 260, 300]) for (const beside of [undefined, 50]) {
    const x = labelAt(dot, w, era, 1055, beside);
    const where = `${dot} ${w} ${beside}: ${x}`;
    assert.ok(x >= 0 && x + w <= 1055, where);
    const fits = beside === undefined ? w <= era[1] - era[0] : dot - beside - w >= era[0] || dot + beside + w <= era[1];
    if (fits) assert.ok(x >= era[0] && x + w <= era[1], where);
    if (beside) assert.ok(x + w <= dot - beside + 30 || x >= dot + beside - 30, where); // hardly over the picture
    else assert.ok(x <= dot && x + w >= dot, where); // right under its dot
  }
});

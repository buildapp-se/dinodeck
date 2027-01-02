import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DINOS } from './catalog.ts';
import { eats } from './feed.ts';
import { GOAL, HIGH, JUMP_MS, REACH, canRun, cleared, foodFor, hopTo, jump, lesson, newRun, step, type Run } from './run.ts';
import { runFrame } from './runView.ts';

/** Seeded, so a failing course can be run again. */
const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

test('canRun and foodFor: every animal but those of the sea, each with food its card says it eats', () => {
  for (const d of DINOS) assert.equal(canRun(d), d.group !== 'marine', d.id);
  for (const d of DINOS.filter(canRun)) assert.ok(eats(d, foodFor(d)), d.id);
  const food = (id: string) => foodFor(DINOS.find((d) => d.id === id)!);
  assert.deepEqual(['triceratops', 'tyrannosaurus-rex', 'pteranodon'].map(food), ['plants', 'meat', 'fish']);
});

test('a jump: as high and as long whatever the frame rate, lands at exactly 0, no second one in the air', () => {
  for (const dts of [[16], [7], [50], [3, 41, 16, 50, 9]]) {
    const run = newRun(false, seeded(1));
    assert.ok(jump(run));
    let [ms, top] = [0, 0];
    for (let i = 0; run.h > 0 || run.v > 0; i++) {
      const dt = dts[i % dts.length]!;
      step(run, dt);
      ms += dt;
      top = Math.max(top, run.h);
      assert.ok(run.h >= 0 && run.h <= 1);
      if (run.h > 0) assert.equal(jump(run), false);
    }
    assert.equal(run.h, 0);
    assert.ok(ms >= JUMP_MS - 1e-6 && ms < JUMP_MS + 50 + 1e-6, `${dts}: ${ms}`);
    assert.ok(top > 0.98, `${dts}: ${top}`);
  }
});

test('a flying reptile flaps again in the air, never over the ceiling, and glides down', () => {
  const run = newRun(true, seeded(1));
  for (let i = 0; i < 100; i++) { assert.ok(jump(run)); step(run, 16); assert.ok(run.h <= 1); }
  for (let i = 0; i < 200; i++) step(run, 16);
  assert.equal(run.h, 0);
  jump(run);
  let top = 0;
  for (let i = 0; i < 100; i++) { step(run, 16); top = Math.max(top, run.h); }
  assert.ok(top > HIGH - REACH, 'one flap reaches the high food');
});

test('a tab that was hidden goes on where it was', () => {
  const run = newRun(false, seeded(1));
  step(run, 60_000);
  assert.equal(run.now, 50);
});

/** Runs to the end. `player`: jumps for high food and over mud, half a jump before it. */
function play(run: Run, player: boolean): { s: number; mud: number; missed: number } {
  let [ms, mud] = [0, 0];
  const seen = new Map(run.items.map((i) => [i.at, i]));
  while (run.eaten < GOAL && ms < 200_000) {
    if (player && run.items.some((i) => !i.done && i.kind !== 'low' && i.at > run.now && i.at - run.now < JUMP_MS / 2)) jump(run);
    mud += step(run, 16).filter((i) => i.kind === 'mud').length;
    for (const i of run.items) seen.set(i.at, i);
    ms += 16;
  }
  assert.equal(run.eaten, GOAL);
  return { s: ms / 1000, mud, missed: [...seen.values()].filter((i) => i.kind !== 'mud' && !i.done && i.at < run.now - 500).length };
}

test('food is caught from the first touch of the head until it has passed it, not only on the mouth', () => {
  for (const [off, caught] of [[280, true], [320, false], [-580, true], [-620, false]] as const) {
    const run = newRun(false, seeded(1));
    Object.assign(run, { near: [300, 600], now: 5000, items: [{ kind: 'low', at: 5000 + off }, { kind: 'mud', at: 20_000 }] });
    assert.equal(step(run, 0).length, caught ? 1 : 0, `${off} ms`);
    Object.assign(run.items[0]!, { kind: 'high', done: undefined });
    assert.equal(step(run, 0).length, 0, 'high food still takes a jump');
  }
});

test('1 000 courses: all of it can be reached, and the run ends without a single tap too', () => {
  for (let seed = 0; seed < 1000; seed++) for (const flies of [false, true]) {
    const good = play(newRun(flies, seeded(seed)), true);
    assert.equal(good.missed, 0, `seed ${seed}`);
    assert.equal(good.mud, 0, `seed ${seed}: clean when it jumps the puddles`);
    assert.ok(good.s > 16 && good.s < 30, `seed ${seed}: ${good.s} s`);
    const still = play(newRun(flies, seeded(seed)), false);
    assert.ok(still.s < 62, `seed ${seed}: ${still.s} s without a tap`);
  }
});

test('the course: time to land and jump again between any two, food in every three', () => {
  for (let seed = 0; seed < 200; seed++) {
    const run = newRun(false, seeded(seed));
    const all = new Map<number, string>();
    for (let i = 0; i < 4000; i++) { for (const x of run.items) all.set(x.at, x.kind); step(run, 16); }
    const [ats, kinds] = [[...all.keys()], [...all.values()]];
    ats.slice(1).forEach((at, i) => assert.ok(at - ats[i]! > 2 * JUMP_MS));
    kinds.slice(2).forEach((_, i) => assert.ok(kinds.slice(i, i + 3).some((k) => k !== 'mud')));
  }
});

test('the first jump: the second piece always hangs high, the lesson ends with the first jump, and dry feet are noticed once', () => {
  for (let seed = 0; seed < 50; seed++) {
    const run = newRun(false, seeded(seed));
    assert.deepEqual(run.items.slice(0, 2).map((i) => i.kind), ['low', 'high']);
    assert.equal(lesson(run)!.item, run.items[1]);
    jump(run);
    assert.equal(lesson(run), null);
  }
  for (const dry of [true, false]) {
    const run = newRun(false, seeded(1));
    Object.assign(run, { now: 5000, items: [{ kind: 'mud', at: 5000 + JUMP_MS / 2 }, { kind: 'low', at: 20_000 }] });
    if (dry) jump(run);
    let times = 0;
    for (let i = 0; i < 100; i++) { const before = run.now; step(run, 16); times += cleared(run, before).length; }
    assert.equal(times, dry ? 1 : 0);
  }
});

test('without motion: one tap, one piece, and the next one always lies ahead', () => {
  for (let seed = 0; seed < 200; seed++) {
    const run = newRun(false, seeded(seed));
    for (let n = 1; n <= GOAL; n++) {
      assert.notEqual(hopTo(run).kind, 'mud');
      assert.equal(run.eaten, n);
      assert.ok(run.items[0]!.kind !== 'mud' && Math.abs(run.items[0]!.at - run.now - 900) < 1e-6);
    }
  }
});

test('runFrame: head and feet inside the stage at the top of a jump, and the high food clear of the mouth, for every shape', () => {
  for (const [w, h] of [[296, 380], [369, 610], [748, 318], [1200, 560]] as const) for (const ratio of [0.25, 0.6, 1.5, 2.5]) for (const y of [0.02, 0.5, 0.9]) {
    const f = runFrame(w, h, { ratio, mouth: { x: 0, y } });
    const name = `${w}x${h} ${ratio} ${y}`;
    assert.ok(f.ground < h && f.ground - f.height - f.jump > 0, name);
    assert.ok(f.left >= 0 && f.left + f.width < w * 0.6, name);
    const high = f.mouthY - HIGH * f.jump;
    assert.ok(high - f.food / 2 > 0, `${name}: high food in the picture`);
    assert.ok(f.mouthY - high > f.food, `${name}: it does not touch a mouth on the ground`);
    assert.ok((w - f.mouthX) / f.speed > 1100, `${name}: seen in time`);
  }
});

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DINOS } from './catalog.ts';
import { eats } from './feed.ts';
import { CEILING, FILL, GOAL, HIGH, JUMP_MS, REACH, RIVER_MS, TOP, WHOLE, canRun, cleared, foodFor, fuller, gapNear, hopTo, hurry, jump, lesson, newRun, overRiver, planRun, step, timed, type Extras, type Run } from './run.ts';
import { runFrame } from './runView.ts';

/** Seeded, so a failing course can be run again. */
const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

/** Every kind of run is tried, a fifth as many times as with FULL=1 (25 s): that is for a change in src/run.ts. */
const some = (n: number): number => (process.env.FULL ? n : Math.ceil(n / 5));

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
    if (player && run.items.some((i) => !i.done && !['low', 'river'].includes(i.kind) && i.at > run.now && i.at - run.now < JUMP_MS / 2)) jump(run);
    mud += step(run, 16).filter((i) => i.kind === 'mud').length;
    for (const i of run.items) seen.set(i.at, i);
    ms += 16;
  }
  assert.equal(run.eaten, GOAL);
  return { s: ms / 1000, mud, missed: [...seen.values()].filter((i) => ['low', 'high', 'top'].includes(i.kind) && !i.done && i.at < run.now - 500).length };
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

const EXTRAS: readonly Extras[] = Array.from({ length: 12 }, (_, n) => planRun(n, seeded(n)));

test('courses: all of it can be reached with single jumps, and the run ends without a single tap too, whatever is new in it', () => {
  for (let seed = 0; seed < some(1000); seed++) for (const flies of [false, true]) {
    const has = EXTRAS[seed % EXTRAS.length]!;
    const good = play(newRun(flies, seeded(seed), has), true);
    assert.equal(good.missed, 0, `seed ${seed}`);
    assert.equal(good.mud, 0, `seed ${seed}: clean when it jumps the puddles`);
    assert.ok(good.s > 15 && good.s < 31, `seed ${seed}: ${good.s} s`);
    const still = play(newRun(flies, seeded(seed), has), false);
    assert.ok(still.s < 30, `seed ${seed}: ${still.s} s without a tap`);
  }
});

test('a child who only hammers is helped: no run takes much longer than a good one', () => {
  for (let seed = 0; seed < some(300); seed++) for (const flies of [false, true]) {
    const run = newRun(flies, seeded(seed), EXTRAS[seed % EXTRAS.length]!);
    let ms = 0;
    while (run.eaten < GOAL) { if (ms % 192 === 0) jump(run); step(run, 16); ms += 16; }
    assert.ok(ms < 32_000, `seed ${seed} ${flies}: ${ms}`);
  }
});

test('the golden piece: one in every run, for the jump that is at its top just there, and never for hammering', () => {
  const tries = (flies: boolean, off: number): boolean => {
    const run = Object.assign(newRun(flies, seeded(1)), { now: 5000, items: [{ kind: 'mud', at: 7000 }, { kind: 'gold', at: 7000 }, { kind: 'low', at: 20_000 }] }) as Run;
    const top = flies ? 0.7 * JUMP_MS : JUMP_MS / 2;
    while (run.now < 7000 - top + off) step(run, 16);
    jump(run);
    let got = false;
    while (run.now < 9000) got = step(run, 16).some((i) => i.kind === 'gold') || got;
    assert.equal(run.eaten + run.missed, 0, 'it is not counted, caught or not');
    return got;
  };
  for (const flies of [false, true]) assert.deepEqual([-400, -130, 0, 130, 400].map((off) => tries(flies, off)), [false, true, true, true, false], String(flies));

  for (let seed = 0; seed < some(300); seed++) for (const flies of [false, true]) {
    const has = EXTRAS[seed % EXTRAS.length]!;
    const top = (flies ? 0.7 : 0.5) * JUMP_MS;
    const good = newRun(flies, seeded(seed), has);
    let gold = 0;
    while (good.eaten < GOAL) {
      if (good.items.some((i) => !i.done && !['low', 'mud', 'log', 'river', 'trail'].includes(i.kind) && i.at > good.now && i.at - good.now < top && i.at - good.now >= top - 16)) jump(good);
      gold += step(good, 16).filter((i) => i.kind === 'gold').length;
    }
    assert.ok(gold > 0, `seed ${seed} ${flies}: a child with good timing gets one`);
    for (const beat of [192, 400, 608]) {
      const run = newRun(flies, seeded(seed), has);
      for (let ms = 0; run.eaten < GOAL; ms += 16) {
        if (ms % beat === 0) jump(run);
        assert.ok(!step(run, 16).some((i) => i.kind === 'gold') || run.clock < 1000, `seed ${seed}: every ${beat} ms`);
      }
    }
  }
});

test('the flower: nearly every run for a child who taps about when it should, every third for one who hammers or only watches, as what is filled stays', () => {
  /** What a run gives. `tap`: whether it taps now. */
  const filled = (run: Run, tap: (ms: number) => boolean): number => {
    let [fill, ms] = [0, 0];
    for (; run.eaten < GOAL; ms += 16) {
      if (tap(ms)) jump(run);
      const before = run.now;
      const met = step(run, 16);
      fill += met.some((i) => i.kind === 'gold') || run.trail.got >= WHOLE ? FILL : timed(run, before).length;
    }
    return fill;
  };
  const runs = 3 * some(67);
  for (const flies of [false, true]) for (const n of [0, 1, 4, 5, 8]) {
    /** The share of many runs in a row that gave a flower, and the most runs between two. */
    const flowers = (child: (run: Run, rnd: () => number) => (ms: number) => boolean): { share: number; wait: number } => {
      let [had, all, wait, since] = [0, 0, 0, 0];
      for (let seed = 0; seed < runs; seed++) {
        const run = newRun(flies, seeded(seed), EXTRAS[n]!);
        had = fuller(had, filled(run, child(run, seeded(seed * 31 + 5))));
        wait = Math.max(wait, ++since);
        if (had < FILL) continue;
        [had, since] = [0, 0];
        all++;
      }
      return { share: all / runs, wait };
    };
    // At most 0.1 s early or late for each thing, and one of 0.2 s.
    const child = (late: number) => flowers((run, rnd) => {
      const when = new Map<number, number>();
      return () => {
        const next = run.items.find((i) => ['high', 'top', 'mud', 'log'].includes(i.kind) && i.at > run.now && when.get(i.at) !== Infinity);
        if (!next) return false;
        if (!when.has(next.at)) when.set(next.at, (flies ? 0.7 : 0.5) * JUMP_MS + (rnd() - 0.5) * 2 * late);
        if (next.at - run.now > when.get(next.at)!) return false;
        when.set(next.at, Infinity);
        return true;
      };
    });
    const [good, fair] = [child(100), child(200)];
    assert.ok(good.share > 0.9 && fair.share > 0.7, `run ${n} ${flies}: ${JSON.stringify([good, fair])}`);
    for (const beat of [96, 192, 400, 608, 800]) {
      const mash = flowers(() => (ms) => ms % beat === 0);
      assert.ok(mash.share < 0.4 && mash.wait <= 3, `run ${n} ${flies}: every ${beat} ms: ${JSON.stringify(mash)}`);
    }
    assert.deepEqual(flowers(() => () => false), { share: 1 / 3, wait: 3 });
  }
});

test('hurry: the world goes faster while every jump is well timed, still leaves time for all of it, and is as before after one that is not', () => {
  for (let seed = 0; seed < 60; seed++) for (const flies of [false, true]) {
    const top = (flies ? 0.7 : 0.5) * JUMP_MS;
    /** `slip`: from then on (ms of running) it only hammers. */
    const go = (how: 'good' | 'mash' | 'still', slip = Infinity): { s: number; fast: number; after: number } => {
      const run = newRun(flies, seeded(seed), EXTRAS[seed % EXTRAS.length]!);
      let [ms, fast, after] = [0, 1, 1];
      for (; run.eaten < GOAL; ms += 16) {
        const pace = hurry(run);
        const due = run.items.some((i) => ['high', 'top', 'mud', 'log'].includes(i.kind) && i.at > run.now && i.at - run.now < top * pace && i.at - run.now >= (top - 16) * pace);
        if (how === 'mash' || run.now > slip ? ms % 192 === 0 : how === 'good' && due) jump(run);
        step(run, 16, pace);
        fast = Math.max(fast, hurry(run));
        if (run.now > slip + 1000) after = Math.max(after, hurry(run));
      }
      return { s: ms / 1000, fast, after };
    };
    const good = go('good');
    assert.ok(good.fast > 1.2 && good.s > 13 && good.s < 26, `seed ${seed} ${flies}: ${JSON.stringify(good)}`);
    assert.equal(go('good', 12_000).after, 1);
    for (const how of ['mash', 'still'] as const) assert.equal(go(how).fast, 1, how);
  }
});

test('planRun: one new thing in each of the first runs, and it comes right after the first jump', () => {
  assert.deepEqual(EXTRAS[0], {});
  for (let n = 1; n < 6; n++) {
    const before = Object.keys(Object.assign({}, ...EXTRAS.slice(0, n)));
    assert.equal(Object.keys(EXTRAS[n]!).filter((k) => !before.includes(k)).length, 1, `run ${n}`);
  }
  for (const e of EXTRAS.slice(6)) assert.ok(e.trail && (e.log || e.river) && (e.double || e.friend));
  for (let seed = 0; seed < 30; seed++) assert.deepEqual([{ log: true }, { river: true }, { double: true }].map((has) => newRun(false, seeded(seed), has).items[2]!.kind), ['log', 'river', 'top']);
});

test('a log is hopped over by itself, a river gets the feet wet once, and a second jump in the air goes higher, once', () => {
  const at = (kind: 'log' | 'river', has: Extras = {}): Run => Object.assign(newRun(false, seeded(1), has), { now: 5000, items: [{ kind, at: 6000 }, { kind: 'low', at: 20_000 }] });
  const run = at('log');
  let [met, top, over] = [0, 0, 1];
  while (run.now < 7000) { met += step(run, 16).length; top = Math.max(top, run.h); if (Math.abs(run.now - 6000) < 60) over = Math.min(over, run.h); }
  assert.ok(met === 1 && run.h === 0 && top < 0.6 && over > 0.2, `${met} ${top} ${over}`);

  const wet = at('river');
  let [splashes, ms] = [0, 0];
  while (wet.now < 7500) { splashes += step(wet, 16).length; if (overRiver(wet)) ms += 16; }
  assert.equal(splashes, 1);
  assert.ok(Math.abs(ms - RIVER_MS) < 40);

  const twice = newRun(false, seeded(1), { double: true });
  jump(twice);
  for (let i = 0; i < 20; i++) step(twice, 16);
  assert.ok(jump(twice));
  assert.equal(jump(twice), false, 'not a third time');
  let high = 0;
  while (twice.h > 0) { step(twice, 16); high = Math.max(high, twice.h); }
  assert.ok(high > TOP && high <= CEILING, String(high));
  assert.ok(jump(twice), 'on the ground again');
});

test('a trail hangs where the animal jumps: a jump a little early or late gets all of it, none at all costs nothing, and there is one in every run but the first', () => {
  for (const flies of [false, true]) for (const double of [false, true]) {
    const caught = (off: number): number => {
      const run = newRun(flies, seeded(3), { trail: true, double });
      while (!run.items.some((i) => i.kind === 'trail')) step(run, 16);
      Object.assign(run, { h: 0, v: 0, eaten: 0, missed: 0 });
      const pieces = run.items.filter((i) => i.kind === 'trail');
      assert.equal(pieces.length, 5);
      // The jump as it was drawn: from a fifth of it before the first piece.
      const start = pieces[0]!.at - (pieces[4]!.at - pieces[0]!.at) / 3 + off;
      let [second, got] = [false, 0];
      Object.assign(run, { items: [...pieces, { kind: 'low', at: 90_000 }], now: start - 200 });
      while (run.now < pieces[4]!.at + 300) {
        if (run.now >= start && run.now < start + 16) jump(run);
        if (double && !second && run.now >= start + 380) { second = true; jump(run); }
        got += step(run, 16).filter((i) => i.kind === 'trail').length;
      }
      assert.deepEqual([run.trail.got, run.eaten, run.missed], [got, 0, 0]);
      return got;
    };
    for (const off of [-100, 0, 100]) assert.ok(caught(off) >= WHOLE, `${flies} ${double} ${off}: ${caught(off)}`);
    assert.equal(caught(1e6), 0);
  }
  for (let seed = 0; seed < 60; seed++) {
    const run = newRun(false, seeded(seed), EXTRAS[seed % EXTRAS.length]!);
    while (run.now < 6000) step(run, 16);
    assert.equal(new Set([...run.items].filter((i) => i.kind === 'trail').map((i) => i.set)).size <= 1, true);
    const at = gapNear(run, 8600);
    assert.ok(run.items.every((i) => Math.abs(i.at - at) > 700), 'nobody stands behind a bite');
  }
});

test('the course: time to land and jump again between any two, food in every three', () => {
  for (let seed = 0; seed < 200; seed++) {
    const run = newRun(false, seeded(seed));
    const all = new Map<number, string>();
    for (let i = 0; i < 4000; i++) { for (const x of run.items) if (x.kind !== 'gold') all.set(x.at, x.kind); step(run, 16); }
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
    const f = runFrame(w, h, { ratio, mouth: { x: 0, y }, eye: { x: 0.1, y } });
    const name = `${w}x${h} ${ratio} ${y}`;
    assert.ok(f.ground < h && f.ground - f.height - CEILING * f.jump > 0, name);
    assert.ok(f.left >= 0 && f.left + f.width < w * 0.6, name);
    const high = f.mouthY - HIGH * f.jump;
    assert.ok(f.mouthY - TOP * f.jump - f.food / 2 > 0, `${name}: high food in the picture`);
    assert.ok(f.mouthY - high > f.food, `${name}: it does not touch a mouth on the ground`);
    assert.ok((w - f.mouthX) / f.speed > 1100, `${name}: seen in time`);
  }
});

test('a flower is for a jump that was waited for: no hammering, at any beat, ever catches a whole trail', () => {
  for (const flies of [false, true]) for (const has of [{ trail: true }, { trail: true, double: true }]) for (let seed = 0; seed < some(120); seed++) for (const beat of [96, 208, 320, 512, 640]) {
    const run = newRun(flies, seeded(seed), has);
    for (let ms = 0; run.eaten < GOAL; ms += 16) {
      if (ms % beat === 0) jump(run);
      step(run, 16);
      assert.ok(run.trail.got < WHOLE, `seed ${seed} ${flies}: every ${beat} ms`);
    }
  }
});

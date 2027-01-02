import assert from 'node:assert/strict';
import { mock, test, type TestContext } from 'node:test';
import { DINOS } from './catalog.ts';
import { RUNGS } from './challenge.ts';
import { renderLevelPicker, type ChallengeContext } from './challengeView.ts';

const g = globalThis as unknown as Record<string, unknown>;

/** A page that only knows the buttons in the last markup. */
function page() {
  let html = '';
  let buttons: (EventTarget & { dataset: Record<string, string>; disabled: boolean })[] = [];
  const stub = () => ({ textContent: '', innerHTML: '', classList: { add() {}, remove() {}, contains: () => false }, focus() {}, insertAdjacentHTML() {}, addEventListener() {} });
  const classes = () => { const on = new Set<string>(); return { add: (c: string) => void on.add(c), remove: (c: string) => void on.delete(c), contains: (c: string) => on.has(c) }; };
  const make = (dataset: Record<string, string>) => Object.assign(new EventTarget(), { textContent: '', innerHTML: '', classList: classes(), focus() {}, setAttribute() {}, insertAdjacentHTML() {} }, { dataset, disabled: false });
  const answers = { set innerHTML(v: string) { view.innerHTML = v; } };
  let field = Object.assign(new EventTarget(), { value: '', disabled: false, focus() {}, select() {} });
  const view = {
    get innerHTML() { return html; },
    set innerHTML(v: string) {
      html = v;
      if (v.includes('class="pad"')) field = Object.assign(new EventTarget(), { value: '', disabled: false, focus() {}, select() {} });
      buttons = [...[...v.matchAll(/<button[^>]*data-(level|i|key)="(\w+)"/g)].map((m) => make({ [m[1]!]: m[2]! })), ...(v.includes('go-on') ? [make({ go: '1' })] : [])];
    },
    querySelectorAll: (s: string) => buttons.filter((b) => /^\[data-(\w+)/.exec(s)?.[1]! in b.dataset && !(s.endsWith(':not(:disabled)') && b.disabled)),
    querySelector: (s: string) => (s === '[data-dig]' || s === '.rows-fig' || s === '.times-fig' ? null : s === '.go-on' ? buttons.find((b) => 'go' in b.dataset) : s === '.answers' ? answers : s === '.typed input' ? field : stub()),
  };
  const press = (key: string, value: string): void => void buttons.find((b) => b.dataset[key] === value)!.dispatchEvent(new Event('click'));
  /** The leftmost answer not yet tried. */
  const next = (): string | undefined => buttons.find((b) => 'i' in b.dataset && !b.disabled)?.dataset.i;
  return { view: view as unknown as HTMLElement, press, next, html: () => html };
}

const target = DINOS.find((m) => m.id === 'spinosaurus')!;
const starters = DINOS.filter((d) => d.starter);
/** A game with no picture loaded, so 6 to 7 years gets a sum every time and the test can work it out. */
function game(t: TestContext) {
  const before = { document: g.document, Image: g.Image, location: g.location, matchMedia: g.matchMedia };
  g.document = Object.assign(new EventTarget(), { querySelector: () => null });
  g.matchMedia = () => ({ matches: true });
  g.Image = class { src = ''; }; // never loads, never fails
  g.location = { hash: '#/utmaning' };
  mock.timers.enable({ apis: ['setTimeout'] });
  t.after(() => { Object.assign(g, before); mock.timers.reset(); });
  const p = page();
  const won: string[] = [];
  const kept: unknown[] = [];
  const rungs: number[] = [];
  const told: string[] = [];
  const silver: boolean[] = [];
  const ctx = {
    lang: 'sv', dinos: DINOS, matchPool: starters, target, wonCount: 0, rung: 0, gold: [], silver: [], toSilver: [], cardText: (_, s) => s, asked: [], artHtml: () => '', art: (id) => id, baby: (id) => id,
    oneMore() {}, onStar: (level, right) => kept.push([level, right]), onWin: (d, rung, good) => { won.push(d.id); rungs.push(rung); silver.push(good); }, onAnswer: (skill, atOnce) => told.push(`${skill} ${atOnce}`), roar() {}, chime() {}, say() {}, sayName() {}, speak: () => false, hasClip: () => false,
  } satisfies ChallengeContext;
  /** Presses the right answer, or a wrong one. */
  const answer = (right: boolean): void => {
    const sum = /(\d+) ([+−]) (\d+) = \?/.exec(p.html());
    assert.ok(sum, 'a sum is on the page');
    const value = sum[2] === '+' ? Number(sum[1]) + Number(sum[3]) : Number(sum[1]) - Number(sum[3]);
    p.press('i', [...p.html().matchAll(/data-i="(\d)">(\d+)</g)].find((m) => (Number(m[2]) === value) === right)![1]!);
  };
  const goOn = (): void => { mock.timers.tick(700); p.press('go', '1'); };
  return { ...p, ctx, won, kept, rungs, told, silver, answer, goOn };
}

test('a game starts while the pictures are still loading, and the win is saved on the fifth right answer', (t) => {
  const { view, press, html, ctx, won, kept, answer, goOn } = game(t);
  renderLevelPicker(view, ctx);
  press('level', 'mid');
  for (let i = 1; i <= 5; i++) {
    answer(true);
    assert.deepEqual(won, i === 5 ? ['spinosaurus'] : [], `after answer ${i}`);
    goOn();
  }
  assert.ok(html().includes('win-actions'), 'the win screen comes after the last explanation');
  assert.deepEqual(kept, [['mid', 1], ['mid', 2], ['mid', 3], ['mid', 4]], 'every star short of the win is saved');

  // The page was loaded again after three stars: the same age goes on from them, another age starts over.
  const lit = (): number => html().match(/class="on"/g)?.length ?? 0;
  const again = { ...ctx, begun: { level: 'mid', right: 3, slips: 0 } } satisfies ChallengeContext;
  for (const [level, stars] of [['mid', 3], ['small', 0]] as const) {
    renderLevelPicker(view, again);
    assert.equal(lit(), 3, 'the picker shows them');
    press('level', level);
    assert.equal(lit(), stars, level);
  }
});

test('the next question comes by itself for 6 to 7 years, and only once when the button is pressed as well', (t) => {
  const { view, press, html, ctx, answer, goOn } = game(t);
  renderLevelPicker(view, ctx);
  press('level', 'mid');
  answer(true);
  goOn();
  const shown = html();
  mock.timers.tick(6000);
  assert.equal(html(), shown, 'the timer of the explanation that was left does nothing');
  answer(true);
  mock.timers.tick(700);
  assert.ok(html().includes('go-on'));
  mock.timers.tick(5000);
  assert.ok(!html().includes('go-on') && html().includes('= ?'));
});

test('a round with at most one question missed gives a silver edge, also when it was left and gone on with; more misses win the card without a word about it', (t) => {
  const { view, press, html, ctx, won, silver, answer, goOn } = game(t);
  for (const [misses, before, want] of [[0, 0, true], [1, 0, true], [2, 0, false], [0, 2, false], [0, 1, true]] as const) {
    won.length = 0;
    renderLevelPicker(view, { ...ctx, begun: before ? { level: 'mid', right: 2, slips: before } : null });
    press('level', 'mid');
    // A missed one comes back later: answered right then, it is no second miss.
    for (let i = 0; !won.length; i++) { if (i < misses) answer(false); answer(true); goOn(); }
    assert.deepEqual([silver.at(-1), html().includes('silvered'), html().includes('silverkant')], [want, want, want], `${misses} missed, ${before} before`);
  }
});

test('a question answered after a miss comes back as a waiting star, nothing is lost, and a child who always guesses still wins', (t) => {
  const { view, press, html, ctx, won, kept, told, answer, goOn } = game(t);
  renderLevelPicker(view, ctx);
  press('level', 'mid');
  let questions = 0;
  while (!won.length) {
    assert.ok(++questions < 30, 'the round ends');
    answer(false);
    assert.match(html(), /= \?/, 'a miss stays on the question');
    answer(true);
    if (questions === 1) {
      assert.deepEqual(kept, [], 'no star yet');
      goOn();
      assert.equal(html().match(/class="back"/g)?.length, 1, 'but it is shown as waiting');
    } else goOn();
  }
  assert.equal(questions, 10, 'five questions, and each once more');
  assert.deepEqual(told, Array(10).fill('sums false'), 'ten different sums: two of a kind never follow each other, so here none comes straight back');
});

/** Answers one question from 8 years: types or picks the right answer, or with `guess` types two wrong numbers and picks from the left. Returns the misses. */
function big(p: ReturnType<typeof game>, guess: boolean): number {
  const sum = /(\d+) × (\d+) = \?/.exec(p.html());
  const needed = (/<ol class="slots".*?<\/ol>/.exec(p.html())?.[0].match(/<li>/g) ?? [0]).length; // animals to put in order, each pressed once
  let misses = 0;
  if (p.html().includes('class="pad"')) {
    if (!guess) { for (const n of String(Number(sum![1]) * Number(sum![2]))) p.press('key', n); p.press('key', 'ok'); mock.timers.tick(700); return 0; }
    for (; misses < 2; misses++) { p.press('key', '0'); p.press('key', 'ok'); }
    mock.timers.tick(700);
  }
  for (let i = 0; !p.html().includes('go-on'); i++) { assert.ok(i < 10); p.press('i', p.next()!); mock.timers.tick(700); misses++; }
  return misses - needed;
}

test('8 to 10: a child who only guesses meets no question more than twice, gets another instead, and the round ends, later the harder the rounds are', (t) => {
  const p = game(t);
  const { view, press, html, ctx, won, rungs } = p;
  let swapped = false;
  const tries = [0, 0, 0, 0, 0, 0];
  for (const rung of RUNGS) for (let round = 1; round <= 40; round++) {
    const before = won.length;
    renderLevelPicker(view, { ...ctx, rung });
    press('level', 'big');
    const met = new Map<string, number>();
    let questions = 0;
    while (won.length === before) {
      assert.ok(++questions <= 13, 'five questions and at most eight that come back');
      const q = /<h2[^>]*>(.*?)<\/h2>/.exec(html())![1]! + (html().includes('class="slots"') ? [...html().matchAll(/data-i[^]*?<\/button>/g)].map((m) => m[0].replace(/^[^>]*>/, '')).sort().join() : ''); // in order: which animals
      met.set(q, (met.get(q) ?? 0) + 1);
      tries[rung]! += 1 + big(p, true);
      swapped ||= html().includes('en annan fråga');
      press('go', '1');
    }
    assert.ok(Math.max(...met.values()) <= 2, [...met].join(' | '));
    if (questions > 7) assert.equal(rungs.at(-1), Math.max(0, rung - 1), 'after a hard round the next is easier');
  }
  if (process.env.SHARES) console.log(tries);
  assert.ok(swapped);
  assert.ok(tries[0]! < tries[1]! && tries[1]! < tries[2]! && tries.slice(3).every((n) => n > tries[1]!), `guessing wins no faster higher up: ${tries}`);
});

test('8 to 10: a round without a miss is told on the win and makes the next one harder, a round gone on with is not', (t) => {
  const p = game(t);
  const { view, press, html, ctx, rungs, won } = p;
  for (const [begun, rung, next, mark] of [[null, 2, 3, true], [{ level: 'big', right: 4, slips: 1 }, 2, 2, false]] as const) {
    // Sums only: everything else would have to be looked up.
    for (let tries = 0; ; tries++) {
      assert.ok(tries < 15000);
      const before = won.length;
      renderLevelPicker(view, { ...ctx, rung, begun });
      press('level', 'big');
      let slips = 0;
      while (won.length === before) {
        slips += big(p, !/× \d+ = \?/.test(html()));
        press('go', '1');
      }
      assert.equal(html().includes('Alla rätt'), mark && !slips);
      if (slips) continue;
      assert.equal(rungs.at(-1), next);
      break;
    }
  }
});

test('with the voices recorded, the question, the clue and the explanation are said, and the next question waits for the last word', (t) => {
  const { view, press, html, ctx, answer } = game(t);
  const said: string[] = [];
  let finish: (() => void) | undefined;
  renderLevelPicker(view, { ...ctx, hasClip: () => true, speak(lines, _alive, _part, done) { said.push(lines.map((x) => x.join(' ')).join('. ')); finish = done; return true; } });
  press('level', 'mid');
  mock.timers.tick(300);
  const [, a, op, b] = /(\d+) ([+−]) (\d+) = \?/.exec(html())!;
  const sum = `number-${a} ${op === '+' ? 'plus' : 'minus'} number-${b}`;
  assert.deepEqual(said, [`${sum}. sum`]);
  answer(false);
  assert.match(said[1]!, op === '+' ? /^clue-count/ : /^clue-left/);
  answer(true);
  mock.timers.tick(700);
  assert.equal(said[2], `${sum} is number-${op === '+' ? Number(a) + Number(b) : Number(a) - Number(b)}`);
  mock.timers.tick(6000);
  assert.ok(html().includes('go-on'), 'still talking');
  finish!();
  assert.ok(!html().includes('go-on'), 'then it goes on');
});

test('a sentence with one line missing is not said at all', (t) => {
  const { view, press, ctx, answer } = game(t);
  const said: unknown[] = [];
  const old: string[] = [];
  renderLevelPicker(view, { ...ctx, hasClip: (key) => key !== 'plus' && key !== 'minus' && !key.startsWith('clue'), speak(lines) { said.push(lines); return true; }, say: (key) => old.push(key) });
  press('level', 'mid');
  mock.timers.tick(300);
  answer(false);
  answer(true);
  mock.timers.tick(700);
  assert.deepEqual([said, old], [[], ['how-old', 'try-again']]);
});

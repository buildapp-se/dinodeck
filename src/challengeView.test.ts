import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { DINOS } from './catalog.ts';
import { renderLevelPicker, type ChallengeContext } from './challengeView.ts';

const g = globalThis as unknown as Record<string, unknown>;

/** A page that only knows the buttons in the last markup. `images` decides what every picture request does. */
function page() {
  let html = '';
  let buttons: (EventTarget & { dataset: Record<string, string>; disabled: boolean })[] = [];
  const make = (dataset: Record<string, string>) => Object.assign(new EventTarget(), { dataset, disabled: false, classList: { add() {} }, insertAdjacentHTML() {} });
  const view = {
    get innerHTML() { return html; },
    set innerHTML(v: string) { html = v; buttons = [...v.matchAll(/data-(level|i)="(\w+)"/g)].map((m) => make({ [m[1]!]: m[2]! })); },
    querySelectorAll: (s: string) => buttons.filter((b) => s.slice(6, -1) in b.dataset),
    querySelector: (s: string) => s === '[data-dig]' ? null : ({ textContent: '', classList: { add() {} } }),
  };
  const press = (key: string, value: string): void => void buttons.find((b) => b.dataset[key] === value)!.dispatchEvent(new Event('click'));
  return { view: view as unknown as HTMLElement, press, html: () => html };
}

test('a game starts while the pictures are still loading, and the win is saved on the fifth right answer', (ctx) => {
  const before = { Image: g.Image, location: g.location };
  g.Image = class { src = ''; }; // never loads, never fails
  g.location = { hash: '#/utmaning' };
  mock.timers.enable({ apis: ['setTimeout'] });
  ctx.after(() => { Object.assign(g, before); mock.timers.reset(); });
  const { view, press, html } = page();
  const won: string[] = [];
  const target = DINOS.find((m) => m.id === 'spinosaurus')!;
  renderLevelPicker(view, {
    lang: 'sv', dinos: DINOS, matchPool: DINOS, target, wonCount: 0, artHtml: () => '', art: (id) => id,
    oneMore() {}, onWin: (d) => won.push(d.id), roar() {}, chime() {}, say() {},
  } satisfies ChallengeContext);
  press('level', 'mid');
  for (let i = 1; i <= 5; i++) {
    const sum = /(\d+) ([+−]) (\d+) = \?/.exec(html());
    assert.ok(sum, `question ${i} is on the page`);
    const value = sum[2] === '+' ? Number(sum[1]) + Number(sum[3]) : Number(sum[1]) - Number(sum[3]);
    const option = [...html().matchAll(/data-i="(\d)">(\d+)</g)].find((m) => Number(m[2]) === value)!;
    press('i', option[1]!);
    assert.deepEqual(won, i === 5 ? ['spinosaurus'] : [], `after answer ${i}`);
    if (i < 5) mock.timers.tick(700);
  }
});

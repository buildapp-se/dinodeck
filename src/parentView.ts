import { SKILLS } from './challenge.ts';
import type { Lang } from './dinos.ts';
import { TIMERS, givesMore, howItGoes, isBackup, type State, type Timer } from './state.ts';
import { buildTime, t, type UiKey } from './text.ts';

export interface ParentContext {
  state: State;
  /** ISO time of the build. */
  build: string;
  /** How far the child has come, for the summary at the top. Names newest first. */
  progress: { won: number; toWin: number; hatched: number; babies: number; latest: string[]; week: string[] };
  /** The animals the child has open: only those can be printed, as on their own card. */
  printable: { id: string; name: string }[];
  print(ids: string[]): void;
  /** Each changes the state and saves it; the view then redraws itself. */
  toggleUnlock(): void;
  toggleMute(): void;
  toggleCute(): void;
  toggleLang(): void;
  /** Minutes of play left today, not rounded. */
  left: number;
  /** Also wakes the dinosaurs. */
  setTimer(minutes: Timer): void;
  /** The play time is used up and the dinosaurs sleep. */
  asleep: boolean;
  /** Asks a multiplication, and goes on when the answer is right. */
  gate(ask: UiKey, ok: UiKey, then: () => void): void;
  /** The whole saved state as text, for the save file. */
  backup(): string;
  /** How many won cards a save file holds, for the question before it replaces the collection. */
  wonIn(raw: string): number;
  /** Replaces the collection with a save file's (already checked with isBackup). */
  restore(raw: string): void;
  reset(): void;
}

const HOLD_MS = 3000;

/** A press that lasts three seconds: long enough that a small child does not get in by accident. */
export function attachHold(button: HTMLElement, onHeld: () => void, onShort: () => void): void {
  let timer = 0;
  const stop = (): boolean => {
    const was = timer !== 0;
    clearTimeout(timer);
    timer = 0;
    button.classList.remove('holding');
    return was;
  };
  const start = (): void => {
    if (timer) return;
    button.classList.add('holding');
    timer = window.setTimeout(() => { stop(); onHeld(); }, HOLD_MS);
  };
  button.addEventListener('pointerdown', start);
  button.addEventListener('pointerup', () => { if (stop()) onShort(); });
  button.addEventListener('pointerleave', stop);
  button.addEventListener('pointercancel', stop);
  button.addEventListener('blur', stop); // Tab or another window: the keyup goes elsewhere
  button.addEventListener('contextmenu', (e) => e.preventDefault()); // a long press on a phone opens a menu otherwise
  button.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) start(); });
  button.addEventListener('keyup', () => { if (stop()) onShort(); });
}

const meter = (n: number, of: number): string =>
  `<span class="collect" aria-hidden="true"><i style="width:${of ? Math.round((100 * n) / of) : 0}%"></i></span>`;

/** Names of animals, across the whole box. More than three are a number until asked for. */
function namesHtml(l: Lang, names: string[], none: string): string {
  if (!names.length) return `<dd>${none}</dd>`;
  const list = `<span lang="la">${names.join(', ')}</span>`;
  return names.length > 3 ? `<dd class="names"><details><summary>${names.length} (${t(l, 'showNames')})</summary>${list}</details></dd>` : `<dd class="names">${list}</dd>`;
}

/** What a parent wants to know at a glance: how many cards and babies, and which cards came last. */
function summaryHtml(ctx: ParentContext): string {
  const l = ctx.state.lang;
  const p = ctx.progress;
  return `
    <dl class="summary">
      <dt>${t(l, 'collected')}</dt><dd>${meter(p.won, p.toWin)} ${p.won} / ${p.toWin}</dd>
      <dt>${t(l, 'babiesHatched')}</dt><dd>${meter(p.hatched, p.babies)} ${p.hatched} / ${p.babies}</dd>
      <dt>${t(l, 'favorites')}</dt><dd>${ctx.state.favorites.length}</dd>
      <dt>${t(l, 'latestWon')}</dt>${namesHtml(l, p.latest, t(l, 'noneYet'))}
      <dt>${t(l, 'wonThisWeek')}</dt>${namesHtml(l, p.week, t(l, 'noneThisWeek'))}
    </dl>`;
}

/** One line for each thing the challenges practise, the best first. What has hardly been tried is left out. */
function skillsHtml(ctx: ParentContext): string {
  const l = ctx.state.lang;
  const rows = (['goesWell', 'goesSoSo', 'goesHard'] as const).flatMap((how) => SKILLS.filter((s) => howItGoes(ctx.state.practice[s]) === how).map((s) => `<dt>${t(l, s)}</dt><dd data-how="${how}">${t(l, how)}</dd>`));
  return `<h4>${t(l, 'howItGoes')}</h4>${rows.length ? `<dl class="summary skills">${rows.join('')}</dl>` : `<p class="source">${t(l, 'notYet')}</p>`}`;
}

/** Colouring pages for several animals at once. The child's favourites start ticked. */
function printPickHtml(ctx: ParentContext): string {
  const l = ctx.state.lang;
  const ticked = ctx.printable.filter((d) => ctx.state.favorites.includes(d.id)).length;
  return `
    <details class="print-pick">
      <summary class="row">${t(l, 'printMany')}</summary>
      <div class="pick-tools">
        <button type="button" class="chip" data-pick="all">${t(l, 'pickAll')}</button>
        <button type="button" class="chip" data-pick="none">${t(l, 'pickNone')}</button>
      </div>
      <ul class="pick-list">${ctx.printable
        .map((d) => `<li><label lang="la"><input type="checkbox" value="${d.id}"${ctx.state.favorites.includes(d.id) ? ' checked' : ''}>${d.name}</label></li>`)
        .join('')}</ul>
      <button type="button" class="big" data-act="print"${ticked ? '' : ' hidden'}>${t(l, 'print')} (${ticked})</button>
    </details>`;
}

export function renderParent(view: HTMLElement, ctx: ParentContext, note = ''): void {
  const { state } = ctx;
  const l = state.lang;
  // Play time first, and on a phone only that one open: what is opened stays open when a switch draws the view anew.
  const was = [...view.querySelectorAll<HTMLDetailsElement>('.groups > details')];
  const wide = matchMedia('(min-width: 760px)').matches;
  const part = (key: UiKey): string => {
    const before = was.find((d) => d.dataset.part === key);
    return `<details data-part="${key}"${(before ? before.open : wide || key === 'playTime') ? ' open' : ''}${key === 'forAdults' ? ' class="adults"' : ''}><summary><h3>${t(l, key)}</h3></summary>`;
  };
  view.innerHTML = `
    <section class="challenge parent">
      <header class="parent-top"><h2>${t(l, 'parent')}</h2><a class="big" href="#/">${t(l, 'done')}</a></header>
      <div class="groups">
      ${part('playTime')}
        ${ctx.asleep ? `<button type="button" class="row" data-timer="${state.timer}">${t(l, 'wake')} <span class="zz" aria-hidden="true">z z z</span></button>` : ''}
        <div class="row timer" role="group" aria-label="${t(l, 'playTime')}">
          <span class="seg">${TIMERS.map((m) => `<button type="button" data-timer="${m}" aria-pressed="${state.timer === m}">${m ? `${m} min` : t(l, 'timerOff')}</button>`).join('')}</span>
          ${state.timer ? `<p>${t(l, 'leftToday')}: ${Math.ceil(ctx.left)} ${t(l, 'ofMinutes')} ${state.timer} min</p>` : ''}
        </div>
        <p class="source">${t(l, 'playTimeHint')}</p>
      </details>
      ${part('soFar')}
        ${summaryHtml(ctx)}
        ${skillsHtml(ctx)}
      </details>
      ${part('settings')}
        <button type="button" class="row" data-act="unlock" role="switch" aria-checked="${state.unlockAll}">${t(l, 'unlockAll')} <span class="switch" aria-hidden="true"></span></button>
        <button type="button" class="row" data-act="mute" role="switch" aria-checked="${!state.muted}">${t(l, 'soundOn')} <span class="switch" aria-hidden="true"></span></button>
        <button type="button" class="row" data-act="cute" role="switch" aria-checked="${state.cute}">${t(l, 'cute')} <span class="switch" aria-hidden="true"></span></button>
        <button type="button" class="row" data-act="lang">${t(l, 'language')} <b>${t(l, 'thisLang')}</b></button>
      </details>
      ${part('forAdults')}
        <p>${t(l, 'noCatch')}</p>
        <dl>${([['3', '5', 'trainSmall'], ['6', '7', 'trainMid'], ['8', '10', 'trainBig']] as const).map(([from, to, key]) => `<dt>${from} ${t(l, 'to')} ${to} ${t(l, 'years')}</dt><dd>${t(l, key)}</dd>`).join('')}</dl>
      </details>
      ${part('onPaper')}
        <p class="source">${t(l, 'forPreschool')}</p>
        ${printPickHtml(ctx)}
      </details>
      ${part('collection')}
        <button type="button" class="row" data-act="save">${t(l, 'saveFile')}</button>
        <button type="button" class="row" data-act="load">${t(l, 'loadFile')}</button>
        <input type="file" accept="application/json,.json" hidden>
        <p class="hint" role="status">${note}</p>
        ${matchMedia('(display-mode: standalone)').matches ? '' : `<p class="source">${t(l, 'homeScreen')}</p>`}
        <button type="button" class="row danger" data-act="reset">${t(l, 'reset')}</button>
      </details>
      </div>
      <p class="source">${t(l, 'roarCredit')}</p>
      <p class="source"><a href="integritet.html">${t(l, 'privacy')}</a> · <a href="licenser.txt">${t(l, 'licences')}</a> · ${t(l, 'version')} ${buildTime(l, ctx.build)}</p>
    </section>`;

  const hint = view.querySelector<HTMLElement>('.hint')!;
  const file = view.querySelector<HTMLInputElement>('input[type="file"]')!;
  const load = view.querySelector<HTMLButtonElement>('[data-act="load"]')!;
  // A save file read and checked, waiting for the second tap: it replaces everything on this device.
  let pending = '';
  let loadTimer = 0;
  const disarm = (): void => { pending = ''; load.textContent = t(l, 'loadFile'); load.classList.remove('confirm'); };
  file.addEventListener('change', async () => {
    const raw = await file.files?.[0]?.text().catch(() => '') ?? '';
    file.value = ''; // the same file can be picked again
    // A new pick replaces an earlier one still waiting for its second tap, and its timer.
    clearTimeout(loadTimer);
    disarm();
    if (!isBackup(raw)) { hint.textContent = t(l, 'loadBad'); return; }
    pending = raw;
    hint.textContent = `${t(l, 'fileCards')}: ${ctx.wonIn(raw)}`;
    load.textContent = t(l, 'loadSure');
    load.classList.add('confirm');
    loadTimer = window.setTimeout(() => { disarm(); hint.textContent = ''; }, 8000);
  });
  const boxes = [...view.querySelectorAll<HTMLInputElement>('.pick-list input')];
  const go = view.querySelector<HTMLButtonElement>('[data-act="print"]')!;
  const count = (): void => {
    const n = boxes.filter((b) => b.checked).length;
    go.textContent = `${t(l, 'print')} (${n})`;
    go.hidden = n === 0;
  };
  view.querySelector('.pick-list')!.addEventListener('change', count);
  /** Draws the view again with focus kept on the control that was pressed, for keyboard and screen reader. */
  const redraw = (pressed: string, note = ''): void => {
    renderParent(view, ctx, note);
    view.querySelector<HTMLElement>(pressed)?.focus({ preventScroll: true });
  };
  // One listener on the section: it is replaced with the markup on every redraw, so nothing piles up.
  view.querySelector('.parent')!.addEventListener('click', (e) => {
    const pick = (e.target as Element).closest<HTMLElement>('[data-pick]');
    if (pick) {
      for (const b of boxes) b.checked = pick.dataset.pick === 'all';
      count();
      return;
    }
    const timer = (e.target as Element).closest<HTMLElement>('[data-timer]');
    if (timer) {
      const set = (): void => {
        ctx.setTimer(Number(timer.dataset.timer) as Timer);
        redraw(`[data-timer="${timer.dataset.timer}"]`);
      };
      // Any choice here wakes them: a child who found the three seconds must not get more time that way.
      if (ctx.asleep) ctx.gate('gateWake', 'wakeOk', set);
      else if (givesMore(ctx.state.timer, ctx.left, Number(timer.dataset.timer) as Timer)) ctx.gate('gateTimer', 'timerOk', set);
      else set();
      return;
    }
    const button = (e.target as Element).closest<HTMLElement>('[data-act]');
    if (!button) return;
    const act = button.dataset.act;
    // No redraw: the list stays open with the same ticks, to print again or pick others.
    if (act === 'print') {
      ctx.print(boxes.filter((b) => b.checked).map((b) => b.value));
      return;
    }
    if (act === 'save') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ctx.backup()], { type: 'application/json' }));
      a.download = `dinodeck-${new Date().toLocaleDateString('sv-SE')}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      return;
    }
    if (act === 'load') {
      if (!pending) { file.click(); return; }
      clearTimeout(loadTimer);
      ctx.restore(pending);
      redraw('[data-act="load"]', t(state.lang, 'loadDone'));
      return;
    }
    if (act === 'reset') {
      // The only thing in here that cannot be undone.
      ctx.gate('gateReset', 'resetOk', () => { ctx.reset(); redraw('[data-act="reset"]', t(l, 'resetDone')); });
      return;
    }
    if (act === 'unlock' && !state.unlockAll) {
      ctx.gate('gateUnlock', 'unlockAll', () => { ctx.toggleUnlock(); redraw('[data-act="unlock"]'); });
      return;
    }
    if (act === 'unlock') ctx.toggleUnlock();
    if (act === 'mute') ctx.toggleMute();
    if (act === 'cute') ctx.toggleCute();
    if (act === 'lang') ctx.toggleLang();
    redraw(`[data-act="${act}"]`);
  });
}

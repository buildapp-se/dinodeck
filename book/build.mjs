// The colouring book: HTML from the app's own data, printed to PDF by Chromium.
// Run with: node book/build.mjs [folder for the finished PDFs]
// Needs uv, and Playwright installed globally with npm.
// Makes book/out/line/ first if it is missing (two minutes), then the interior, the home version on A4, and checks both (book/finish.py).
import { execFileSync, execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DINOS } from '../src/catalog.ts';
import { CHILD_ASPECT, CHILD_M, pxPerMetre } from '../src/scale.ts';
import { PAGES } from './animals.ts';

const here = import.meta.dirname;
const out = join(here, 'out');
const dest = resolve(process.argv[2] ?? out);
const TITLE = 'Rita klart dinosaurien!';
const uv = (...args) => execFileSync('uv', ['run', ...args], { stdio: 'inherit' });

if (PAGES.some((p) => !existsSync(join(out, `small/${p.id}.png`)))) uv(join(here, 'make-lines.py'));
uv(join(here, 'make-cover-art.py'));

const dino = (id) => {
  const d = DINOS.find((x) => x.id === id);
  if (!d) throw new Error(`${id} is not in the catalogue`);
  return d;
};
/** Width and height in pixels, from the PNG header. */
const size = (file) => {
  const b = readFileSync(join(out, file));
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};
const picture = (kind, id) => (x, y, width) => {
  const [w, h] = size(`${kind}/${id}.png`);
  return `<image href="${kind}/${id}.png" x="${x}" y="${y}" width="${width}" height="${(width * h) / w}"/>`;
};

const LETTERS = JSON.parse(execFileSync('uv', ['run', '-q', join(here, 'letters.py'), TITLE + PAGES.map((p) => dino(p.id).name).join('')], { encoding: 'utf8' }));
/** Letters to colour, in millimetres, as large as the box allows: ink outside the letter, paper inside. */
function open(text, maxWidth, maxHeight, fills = []) {
  const INK = 0.9;
  const AIR = 130; // font units between letters, room for the ink of two neighbours
  let x = 0;
  const letters = [...text].map((c) => {
    const at = x;
    x += LETTERS[c].advance + AIR;
    return { ...LETTERS[c], at };
  });
  const inked = letters.filter((l) => l.box);
  const left = Math.min(...inked.map((l) => l.at + l.box[0]));
  const right = Math.max(...inked.map((l) => l.at + l.box[2]));
  const top = Math.max(...inked.map((l) => l.box[3]));
  const bottom = Math.min(...inked.map((l) => l.box[1]));
  const k = Math.min((maxWidth - 2 * INK) / (right - left), (maxHeight - 2 * INK) / (top - bottom));
  const [w, h] = [(right - left) * k + 2 * INK, (top - bottom) * k + 2 * INK];
  const svg = `<svg class="open" role="img" aria-label="${text}" style="width:${w}mm;height:${h}mm" viewBox="0 0 ${w} ${h}">${letters
    .map((l, i) => `<path transform="translate(${INK + (l.at - left) * k} ${INK + top * k}) scale(${k})" stroke-width="${(2 * INK) / k}" fill="${fills[i] || '#fff'}" d="${l.d}"/>`)
    .join('')}</svg>`;
  return { svg, h };
}
const metres = (n) => `${String(n).replace('.', ',')} meter`;

/** Animal and child in the same scale as in the app, in millimetres. */
function sizeSvg(d) {
  const [w, h] = size(`shape/${d.id}.png`);
  const [W, H, GAP] = [88, 50, 7];
  const wide = (d.heightM * w) / h;
  const u = pxPerMetre(W, H, wide, d.heightM, GAP);
  const child = CHILD_M * CHILD_ASPECT * u;
  const left = (W - wide * u - GAP - child) / 2;
  const label = d.wingspan ? `${metres(d.lengthM)} bred` : d.group === 'marine' ? `${metres(d.lengthM)} lång` : `${metres(d.heightM)} hög`;
  const childX = left + wide * u + GAP;
  // The child's label stays inside the box when the child stands at its edge.
  return `<svg class="size" viewBox="0 0 ${W} ${H + 15}">
    <image href="shape/${d.id}.png" x="${left}" y="${H - d.heightM * u}" width="${wide * u}" height="${d.heightM * u}"/>
    <svg x="${childX}" y="${H - CHILD_M * u}" width="${child}" height="${CHILD_M * u}" viewBox="0 0 30 100"><circle cx="15" cy="11" r="10"/><path d="M8 24h14l6 30-5 2-3-14v20l3 36h-7l-1-30-1 30H7l3-36V42L7 56l-5-2z"/></svg>
    <path d="M0 ${H + 0.4}H${W}" stroke="#000" stroke-width=".8"/>
    <text x="${Math.min(left + (wide * u) / 2, 34)}" y="${H + 6.5}">${label}</text>
    <text x="${Math.min(childX + child / 2, W - 11)}" y="${H + 6.5}">Ett barn</text>
    <text x="${Math.min(childX + child / 2, W - 11)}" y="${H + 12.5}">${metres(CHILD_M)}</text></svg>`;
}

const NOT = { pterosaur: 'Flygödla, inte en dinosaurie.', marine: 'Havsreptil, inte en dinosaurie.' };

function spread(p) {
  const d = dino(p.id);
  const [w, h] = size(`line/${d.id}.png`);
  const turned = w / h > 1.25;
  const [W, H] = turned ? [265.6, 198.9] : [198.9, 265.6];
  const name = open(d.name, W, turned ? 27 : 40);
  const artW = Math.min(W, ((H - name.h - 5) * w) / h);
  return `
<section class="page left"><div class="facts"><h1 lang="la">${d.name}</h1><p class="say">Säg så här: ${d.pronounce.sv}</p>
  <div>${NOT[d.group] ? `<p class="not">${NOT[d.group]}</p>` : ''}${p.facts.map((i) => `<p>${d.facts[i].sv}</p>`).join('')}</div>${sizeSvg(d)}</div>
  <div class="own"><p>${p.task}</p><svg viewBox="0 0 199 138" width="198.9mm">${p.art({ line: picture('line', d.id), small: picture('small', d.id), outline: picture('outline', d.id) })}</svg></div></section>
<section class="page right draw"><div class="${turned ? 'turned' : 'sheet'}"><img src="line/${d.id}.png" style="width:${artW}mm">${name.svg}</div></section>`;
}

const EGG = 'M0 -19C9.5 -19 15 -5 15 4C15 13 8.5 19 0 19S-15 13 -15 4C-15 -5 -9.5 -19 0 -19Z';
const pens = ['Färgpenna', 'Krita', 'Tuschpenna'];
const front = `
<section class="page right first"><div>${open('Rita klart', 150, 40).svg}${open('dinosaurien!', 180, 40).svg}</div><img class="art" src="line/stegosaurus.png">
  <div class="write"><p>Den här boken tillhör <i></i></p><p>Jag är <i></i> år</p></div></section>
<section class="page left adults"><div><h2>Till dig som läser högt</h2>
  <p>Varje djur har två sidor. Läs den vänstra högt och låt barnet rita det som fattas. Den högra är till för att måla, även bokstäverna.</p>
  <p>Det finns inget rätt eller fel. För de flesta djuren vet ingen vilka färger de hade.</p>
  <p>I namnen säger man delen med stora bokstäver starkast.</p>
  <small>Storlekarna är ungefärliga. Barnet i jämförelsen är ${metres(CHILD_M)} långt.<br>Bilderna är gjorda med AI.<br>[författarnamn]</small></div></section>
<section class="page right pens"><h1>Prova pennorna här!</h1><p>Måla äggen. Vänd sedan på bladet: syns färgen på andra sidan? Lägg då ett löst papper under när du målar.</p>
  <svg viewBox="0 0 199 205" width="198.9mm">${pens
    .map((pen, r) => `<text x="0" y="${8 + r * 69}">${pen}</text>${[0, 1, 2, 3, 4].map((c) => `<path transform="translate(${18 + c * 40.5} ${36 + r * 69}) scale(1.15)" d="${EGG}" fill="none" stroke="#000" stroke-width="${[0.4, 0.7, 1, 1.3, 1.6][c]}"/>`).join('')}`)
    .join('')}</svg></section>`;

const CRAYON = ['#e4002b', '#0072ce', '#009a44', '#f26a00', '', '#7a3fb0', '#e4002b', '#0072ce'];
const cover = `
<section class="page cover"><div>${open('Rita klart', 186, 42, CRAYON).svg}${open('dinosaurien!', 196, 42).svg}</div>
  <img class="art" src="cover-art.png"><div><p>Måla, hitta på och lär dig<br>om urtidens djur</p><p class="author">[författarnamn]</p></div></section>`;

const html = (body) => `<!doctype html><html lang="sv"><meta charset="utf-8"><title>${TITLE}</title><link rel="stylesheet" href="../book.css">${body}</html>`;
writeFileSync(join(out, 'interior.html'), html(front + PAGES.map(spread).join('')));
writeFileSync(join(out, 'cover.html'), html(cover));

const globals = execSync('npm root -g', { encoding: 'utf8' }).trim();
const { chromium } = createRequire(join(globals, 'x.js'))('playwright');
const browser = await chromium.launch({ args: ['--disable-gpu'] });
try {
  const page = await browser.newPage();
  page.on('requestfailed', (r) => { throw new Error(`missing: ${r.url()}`); });
  for (const name of ['interior', 'cover']) {
    await page.goto(pathToFileURL(join(out, `${name}.html`)).href);
    await page.evaluate(() => Promise.all([document.fonts.load('400 10px Andika'), document.fonts.load('700 10px Andika')]));
    await page.pdf({ path: join(out, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
  }
} finally {
  await browser.close();
}
uv(join(here, 'finish.py'), dest, String(3 + 2 * PAGES.length));

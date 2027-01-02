// Web Audio instead of an <audio> element: Safari asks for a media file in byte ranges, and a file saved
// by the service worker does not answer those. A file that is fetched whole and decoded has no such problem.
let ctx: AudioContext | undefined;
let playing: AudioBufferSourceNode | undefined;
/** The volume of what is playing: a sound that is cut off fades in a blink instead of clicking. */
let volume: GainNode | undefined;
const decoded = new Map<string, Promise<AudioBuffer>>();
// Decoded sound is raw samples, about 20 times the mp3: keep only the most recent ones.
const KEEP = 24;
let taps = 0;
/** Told when the reading in progress is cut off. */
let lost: (() => void) | undefined;

/** The shared audio context, or undefined where the browser has no Web Audio: then the app runs silent instead of failing. */
function audioCtx(): AudioContext | undefined {
  if (!ctx && typeof AudioContext === 'function') ctx = new AudioContext();
  void ctx?.resume();
  return ctx;
}

/** Called from a tap when the sound itself comes later, from a timer: phones start audio only in a tap. */
export const wakeSound = (): void => void audioCtx();

function load(audio: AudioContext, url: string): Promise<AudioBuffer> {
  let buffer = decoded.get(url);
  if (buffer) decoded.delete(url); // re-inserted below, so the Map stays in order of use
  else {
    buffer = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`${url}: ${r.status}`);
        return r.arrayBuffer();
      })
      .then((bytes) => audio.decodeAudioData(bytes));
  }
  decoded.set(url, buffer);
  if (decoded.size > KEEP) decoded.delete(decoded.keys().next().value!);
  return buffer;
}

/** The silence between two clips, in ms, on top of the breath each clip has at its ends (0,06 s, tools/make-voice-sv.py): inside a sentence, as between a name and "åt växter", and after a full stop. */
export const JOIN_MS = 120;
export const STOP_MS = 400;

/**
 * Plays sentences put together from clips, one after the other. Another sound, or `alive` turning false, ends it where it is.
 * `onPart` comes as each clip starts, counted over all sentences, so a picture can follow. `done` only when all of it was heard, `onCut` when another sound or a missing clip ended it.
 */
export function playLines(lines: readonly (readonly string[])[], alive: () => boolean, onPart?: (i: number, elapsed: () => number | null) => void, done?: () => void, onCut?: () => void): void {
  const audio = audioCtx();
  if (!audio) { done?.(); return; }
  const clips = lines.flatMap((line) => line.map((url, i) => ({ url, pause: i < line.length - 1 ? JOIN_MS : STOP_MS })));
  for (const { url } of clips) load(audio, url).catch(() => {}); // fetched ahead: the pauses are ours, not the network's
  const next = (i: number): void => {
    const clip = clips[i];
    lost = undefined; // the next clip is not another sound
    if (!alive()) return;
    if (!clip) return done?.();
    play(clip.url, (elapsed) => onPart?.(i, elapsed), () => {
      const now = taps;
      setTimeout(() => { if (now === taps) next(i + 1); }, clip.pause);
    });
    lost = onCut;
  };
  next(0);
}

/** Stops what is playing, and what is still loading. */
export function quiet(): void {
  taps++;
  const cut = lost;
  lost = undefined;
  if (ctx) {
    volume?.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    playing?.stop(ctx.currentTime + 0.15);
  }
  playing = undefined;
  cut?.();
}

/** Where one sentence of a clip begins and ends, in seconds, and which word it starts with. Null when the clip does not say it. */
export function stretch(clip: { text: string; words: readonly (readonly number[])[] }, sentence: string): { from: number; to: number; first: number } | null {
  const at = clip.text.indexOf(sentence);
  if (at < 0) return null;
  const first = clip.text.slice(0, at).split(' ').length - 1;
  const last = first + sentence.split(' ').length - 1;
  if (!clip.words[last]) return null;
  const [before, after] = [clip.words[first - 1]?.[1] ?? 0, clip.words[last + 1]?.[0] ?? Infinity];
  const [starts, ends] = [clip.words[first]![0]!, clip.words[last]![1]!];
  return { from: Math.max((before + starts) / 2, starts - 0.1), to: Math.min((ends + after) / 2, ends + 0.25), first }; // a little air, never the word beside
}

/** Plays one sound, cutting off the one before it. Has to be called from a tap: browsers allow no sound before one.
 *  `onStart` gets a clock once the sound starts: seconds into it, or null once it has ended or been cut off.
 *  `onEnd` comes when it has been heard to the end, never when it was cut off. `part`: only from there to there, in seconds. */
export function play(url: string, onStart?: (elapsed: () => number | null) => void, onEnd?: () => void, part?: { from: number; to: number }): void {
  const audio = audioCtx();
  if (!audio) return;
  // The last tap wins: stop now, and a slower sound that finishes loading later stays quiet.
  quiet();
  const tap = taps;
  const buffer = load(audio, url);
  buffer
    .then((b) => {
      if (tap !== taps) return;
      const source = audio.createBufferSource();
      playing = source;
      source.buffer = b;
      volume = audio.createGain();
      source.connect(volume).connect(audio.destination);
      source.onended = () => { if (playing === source) { playing = undefined; onEnd?.(); } };
      if (part) source.start(0, part.from, part.to - part.from);
      else source.start();
      const t0 = audio.currentTime - (part?.from ?? 0);
      onStart?.(() => (playing === source ? audio.currentTime - t0 : null));
    })
    // No sound this time (offline before the files were saved, say). The card works without it, so nothing is shown.
    .catch(() => {
      decoded.delete(url);
      if (tap === taps) quiet();
    });
}

// Five notes of a major scale: each star in the challenge rings one step higher.
const STEPS = [523.25, 659.25, 783.99, 1046.5, 1318.5];

/** The rumble and the rain that sound right now, each with its volume. */
const weather = new Map<'rumble' | 'rain', [AudioBufferSourceNode, GainNode]>();
/** Soft noise that swells and fades: a mountain, or rain. One of each at a time. */
function blow(audio: AudioContext, kind: 'rumble' | 'rain'): void {
  if (weather.has(kind)) return;
  const [length, pitch, loud, rise] = kind === 'rumble' ? [1.5, 170, 0.62, 0.12] as const : [4, 2600, 0.05, 0.7] as const;
  const noise = audio.createBuffer(1, Math.round(audio.sampleRate * length), audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const [src, dull, gain] = [audio.createBufferSource(), audio.createBiquadFilter(), audio.createGain()];
  dull.type = 'lowpass';
  dull.frequency.value = pitch;
  const t0 = audio.currentTime;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(loud, t0 + rise);
  gain.gain.setValueAtTime(loud, t0 + length * 0.4);
  gain.gain.linearRampToValueAtTime(0, t0 + length);
  src.buffer = noise;
  src.connect(dull).connect(gain).connect(audio.destination);
  weather.set(kind, [src, gain]);
  src.onended = () => { if (weather.get(kind)?.[0] === src) weather.delete(kind); };
  src.start();
}
/** Fades the rumble and the rain out at once. */
export function hush(): void {
  for (const [src, gain] of weather.values()) {
    const now = ctx!.currentTime;
    const loud = gain.gain.value;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(loud, now);
    gain.gain.setTargetAtTime(0, now, 0.03);
    src.stop(now + 0.15);
  }
  weather.clear();
}

/** Short game sounds made on the spot, no files: a rising "pling" for a right answer, a soft low "boop" for a wrong one, a fanfare for a win. They play over a roar instead of cutting it off. */
export function chime(kind: 'right' | 'wrong' | 'win' | 'crack' | 'munch' | 'splash' | 'scrub' | 'rumble' | 'rain', step = 0): void {
  const audio = audioCtx();
  if (!audio) return;
  if (kind === 'rumble' || kind === 'rain') return blow(audio, kind);
  const note = (freq: number, at: number, length: number, type: OscillatorType, glideTo?: number): void => {
    const t0 = audio.currentTime + at;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + length);
    // A fast attack and an exponential fade: a struck sound, not a beep that is switched on and off.
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.25, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + length + 0.05);
  };
  if (kind === 'right') {
    const f = STEPS[Math.min(step, STEPS.length - 1)]!;
    note(f, 0, 0.25, 'sine');
    note(f * 2, 0, 0.12, 'sine'); // an overtone makes it a bell
  } else if (kind === 'wrong') note(220, 0, 0.22, 'triangle', 150);
  else if (kind === 'crack' || kind === 'munch' || kind === 'splash' || kind === 'scrub') {
    // A shell cracking: a short burst of noise that fades fast, louder for each tap. A bite of food is longer and duller, a puddle more so. A sponge is a soft, light rub.
    const length = kind === 'splash' ? 0.4 : kind === 'munch' ? 0.16 : kind === 'scrub' ? 0.2 : 0.08;
    const noise = audio.createBuffer(1, Math.round(audio.sampleRate * length), audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    const src = audio.createBufferSource();
    const gain = audio.createGain();
    gain.gain.value = kind === 'scrub' ? 0.1 : 0.3 + 0.2 * step;
    src.buffer = noise;
    if (kind !== 'crack') {
      const dull = audio.createBiquadFilter();
      dull.type = 'lowpass';
      dull.frequency.value = kind === 'splash' ? 800 : kind === 'scrub' ? 2400 : 1400;
      src.connect(dull).connect(gain).connect(audio.destination);
    } else src.connect(gain).connect(audio.destination);
    src.start();
  }
  else STEPS.slice(0, 4).forEach((f, i) => note(f, i * 0.11, i === 3 ? 0.6 : 0.18, 'triangle'));
}

/** The pitch of a baby's peep: the bigger the grown-up animal, the lower. Even a sauropod baby was small, so all of them stay chick-like. */
export const peepPitch = (adultKg: number): number => Math.min(3600, Math.max(1600, 3800 - 450 * Math.log10(adultKg)));

/**
 * A baby's peep, made on the spot like the chimes: two to four quick chirps that rise and drop, as a chick's do.
 * `id` picks the pattern, so each kind of baby always sounds the same and different from the others.
 */
export function peep(id: string, adultKg: number): void {
  const audio = audioCtx();
  if (!audio) return;
  let hash = 0;
  for (const c of id) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  const base = peepPitch(adultKg);
  const chirps = 2 + (hash % 3);
  const gap = 0.11 + ((hash >> 3) % 4) * 0.02;
  for (let i = 0; i < chirps; i++) {
    const t0 = audio.currentTime + i * gap;
    const f = base * (1 + (((hash >> (i + 5)) % 5) - 2) * 0.06); // each chirp a little higher or lower
    const length = 0.07 + ((hash >> (i + 2)) % 3) * 0.02;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    // Up quickly, then a longer slide down: "piip".
    osc.frequency.setValueAtTime(f * 0.8, t0);
    osc.frequency.exponentialRampToValueAtTime(f * 1.25, t0 + length * 0.3);
    osc.frequency.exponentialRampToValueAtTime(f * 0.85, t0 + length);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.22, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + length + 0.03);
  }
}

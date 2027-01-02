"""Read the card texts aloud in English with Piper, on the processor, with the time of every word.

    node tools/read-texts.ts en
    uv run --python 3.12 --with piper-tts --with soundfile --with numpy --with torch==2.8.0 --with torchaudio==2.8.0 --with faster-whisper tools/make-read-en.py [id ...]

  -> public/audio/read/<id>-<key>-en.mp3 and src/read-en.json, the same shape as read-sv.json (tools/make-read-sv.py).

Same voice as the English names (tools/make-names.py), and the animals' names are given as sounds here too.
A clip whose text is unchanged is not made again. Every clip is transcribed back with Whisper; prints one
line per suspect clip and exits non-zero if there are any.
"""
import difflib
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, TIMES = ROOT / "audio-src" / "read", ROOT / "public" / "audio" / "read", ROOT / "src" / "read-en.json"
FACT_GAP = 0.8


def tool(name: str):
    spec = importlib.util.spec_from_file_location(name.replace("-", "_"), Path(__file__).with_name(f"{name}.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


names, read_sv = tool("make-names"), tool("make-read-sv")
CATALOGUE = {n: i for f in ("dinos.ts", "dinos-won.ts") for i, n in re.findall(r"^\s+id: '([^']+)',\n\s+name: '([^']+)'", (ROOT / "src" / f).read_text(encoding="utf-8"), re.M)}
UNITS = {"m": "metres", "cm": "centimetres", "kg": "kilos", "g": "grams"}


def spoken(text: str) -> str:
    """The text as the voice gets it: units written out, names as sounds."""
    text = re.sub(r"(\d)\u00a0(m|cm|kg|g)\b", lambda m: f"{m[1]} {UNITS[m[2]]}", text)
    text = re.sub(r"(?<![\d.,])1 (metre|kilo|gram|centimetre)s\b", r"1 \1", text)
    text = re.sub(r"T\. rex", "Tyrannosaurus rex", text)

    def say(m: re.Match) -> str:
        ipa = names.NAMES[CATALOGUE[m[1]]]["en"]
        return f"[[ {ipa}{('ɪz' if ipa[-1] in 'sz' else 'z') if m[2] else ''} ]]"

    return re.sub(rf"\b({'|'.join(sorted(map(re.escape, CATALOGUE), key=len, reverse=True))})(['’]s?)?(?!\w)", say, text)


def at16k(y: np.ndarray, sr: int) -> np.ndarray:
    import torch
    import torchaudio

    return torchaudio.functional.resample(torch.from_numpy(y.astype(np.float32)), sr, 16000).numpy()


def main() -> None:
    from faster_whisper import WhisperModel

    units = json.loads((SRC / "texts-en.json").read_text(encoding="utf-8"))
    only = set(sys.argv[1:])
    units = [u for u in units if not only or u["id"] in only]
    old = json.loads(TIMES.read_text(encoding="utf-8"))
    # The three facts are one clip with a pause between the points, as on the page.
    jobs: dict[tuple[str, str], list[str]] = {}
    for u in units:
        jobs.setdefault((u["id"], "facts" if u["key"].startswith("fact-") else u["key"]), []).append(u["text"])
    todo = {k: v for k, v in jobs.items() if old.get(k[0], {}).get(k[1], {}).get("text") != " ".join(v) or not (OUT / f"{k[0]}-{k[1]}-en.mp3").exists()}
    print(f"ok   {len(jobs)} clips, {len(todo)} to make", flush=True)
    voice, asr, problems = names.load_voice("en"), WhisperModel("base.en", device="cpu", compute_type="int8", cpu_threads=4), []
    OUT.mkdir(parents=True, exist_ok=True)
    for n, ((id_, key), texts) in enumerate(todo.items()):
        name, parts, words, at = f"{id_}-{key}-en", [], [], 0.0
        for text in texts:
            y, sr = names.speak(voice, spoken(text), text=True)
            words += [[round(a + at, 2), round(b + at, 2)] for a, b in read_sv.word_times(text, y.astype(np.float32), sr)]
            parts += [y, np.zeros(int(FACT_GAP * sr))]
            at += len(y) / sr + FACT_GAP
        y, text = np.concatenate(parts[:-1]), " ".join(texts)
        wav = SRC / f"{name}.wav"
        sf.write(wav, y, sr)
        heard = " ".join(s.text for s in asr.transcribe(at16k(y, sr), language="en")[0])
        plain = lambda s: re.sub(r"[^a-z]", "", s.lower())  # noqa: E731  numbers are heard as digits or words, so letters only
        score, secs = difflib.SequenceMatcher(None, plain(text), plain(heard), autojunk=False).ratio(), len(y) / sr
        if score < 0.75 or not 0.04 * len(text) <= secs <= 0.13 * len(text) + 2:
            problems.append(f"{name}: {secs:.1f} s, {score:.2f}, heard {heard.strip()[:110]!r}")
        if len(words) != len(text.split(" ")) or any(b[0] < a[0] for a, b in zip(words, words[1:])) or words[-1][1] > secs + 0.2:
            problems.append(f"{name}: word times out of order, past the end or not one per word")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-ac", "1", "-b:a", "32k", str(OUT / f"{name}.mp3")], check=True)
        wav.unlink()
        old.setdefault(id_, {})[key] = {"text": text, "words": words}
        if n % 20 == 0 or n == len(todo) - 1:
            print(f"     {n + 1} of {len(todo)}", flush=True)
            TIMES.write_text(json.dumps(old, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{'FAIL' if problems else 'ok  '} {len(todo)} clips made")
    for p in problems:
        print("     " + p)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()

"""The Swedish names in the card's own voice: many takes of each, and the one closest to the card's hint is kept.

    first write audio-src/names-omni/names.json: a list of [id, name, pronounce.sv] for every animal in src/catalog.ts
    then  MSYS_NO_PATHCONV=1 wsl.exe -d Ubuntu-24.04 -- bash -c 'cd ~/voice && HF_HOME=~/voice/hf ~/voice/OmniVoice/.venv/bin/python /mnt/c/dev/dinodeck/tools/pick-names-sv.py <id> ...'
    <id>=<Spelling> tries that spelling only, with the heavy vowel doubled say, and the take already kept must be beaten
    -> audio-src/names-omni/<id>-best.wav, encoded to public/audio/<id>-say-sv.mp3 with ffmpeg -ac 1 -b:a 64k

Local and free. Each take gets two marks: how surely the MMS aligner finds the hint's letters in the sound, and how
much the syllable in capitals stands out in length and strength. Prints a line per name; `?` is one to listen to.
"""
import importlib.util
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
import torchaudio

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "audio-src" / "names-omni"
spec = importlib.util.spec_from_file_location("voice", Path(__file__).with_name("make-voice-sv.py"))
voice = importlib.util.module_from_spec(spec)
spec.loader.exec_module(voice)
TAKES, SLOWER = 7, 1.15
ASCII = str.maketrans("åäöéü", "aaoeu")


def marks(y: np.ndarray, sr: int, hint: str, mms) -> tuple[float, float]:
    model, tokenizer, aligner, rate = mms
    syllables = [s for w in hint.split() for s in w.split("-")]
    wave = torchaudio.functional.resample(torch.from_numpy(y).unsqueeze(0), sr, rate)
    with torch.inference_mode():
        emission, _ = model(wave)
        spans = aligner(emission[0], tokenizer([s.lower().translate(ASCII) for s in syllables]))
    sure = float(np.mean([t.score for s in spans for t in s]))
    step = wave.shape[1] / emission.shape[1]
    edges = [s[0].start for s in spans] + [spans[-1][-1].end]
    w = wave[0].numpy()
    weight = [float(np.sqrt(np.mean(w[int(a * step) : int(max(b, a + 1) * step)] ** 2)) * max(b - a, 1) ** 0.5) for a, b in zip(edges, edges[1:])]
    heavy = [v for v, s in zip(weight, syllables) if s.isupper()]
    light = [v for v, s in zip(weight, syllables) if not s.isupper()]
    return sure, max(heavy) / max(light) if heavy and light else 1.0


def main() -> None:
    from omnivoice.models.omnivoice import OmniVoice

    asked = dict(a.partition("=")[::2] for a in sys.argv[1:])
    rows = [r for r in json.loads((OUT / "names.json").read_text(encoding="utf-8")) if r[0] in asked]
    model = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cuda:0", dtype=torch.float16)
    sr = model.sampling_rate
    b = torchaudio.pipelines.MMS_FA
    mms = (b.get_model(), b.get_tokenizer(), b.get_aligner(), b.sample_rate)
    for id_, name, hint in rows:
        best, kept = None, OUT / f"{id_}-best.wav"
        if asked[id_]:
            y = sf.read(kept, dtype="float32")[0]
            sure, stress = marks(y, sr, hint, mms)
            best = (sure + 0.5 * min(stress, 1.1), sure, stress, "the one kept", y)
        # The name as written, and the hint run together, which spells the sounds the Swedish way.
        for text in [asked[id_]] * 2 if asked[id_] else dict.fromkeys([name, " ".join(w.replace("-", "").lower().capitalize() for w in hint.split())]):
            for _ in range(TAKES):
                y = np.asarray(model.generate(text=text + ".", language="sv", ref_audio=str(voice.REF), ref_text=voice.REF_TEXT, duration=max(0.8, voice.PACE * len(text) * SLOWER + 0.3))[0], dtype=np.float32).reshape(-1)
                if not y.size:
                    continue
                y = voice.trim(y, sr)
                sure, stress = marks(y, sr, hint, mms)
                score = sure + 0.5 * min(stress, 1.1)
                if best is None or score > best[0]:
                    best = (score, sure, stress, text, y)
        if best is None:
            raise RuntimeError(f"{id_}: no sound at all")
        sf.write(kept, best[4], sr)
        print(f"{'ok  ' if best[1] > 0.6 and best[2] > 0.9 else '?   '} {id_}: letters {best[1]:.2f}, stress {best[2]:.2f}, {best[3]!r}", flush=True)


if __name__ == "__main__":
    main()

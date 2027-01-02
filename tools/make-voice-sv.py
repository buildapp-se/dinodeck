"""Speak the challenge questions in Swedish with OmniVoice, as ready-made clips.

Runs in WSL, in the OmniVoice install that filmverk set up (see filmverk docs/research/generated-sound.md):

    MSYS_NO_PATHCONV=1 wsl.exe -d Ubuntu-24.04 -- bash -c 'cd ~/voice && HF_HOME=~/voice/hf ~/voice/OmniVoice/.venv/bin/python /mnt/c/dev/dinodeck/tools/make-voice-sv.py [key ...]'
    for f in audio-src/omnivoice/*.wav; do ffmpeg -loglevel error -y -i "$f" -b:a 64k "public/audio/$(basename "${f%.wav}").mp3" || break; done

  -> audio-src/omnivoice/prompt-<key>-sv.wav, then mp3 in public/audio/

Local, no account, nothing sent anywhere. Patrik chose the voice by ear 2026-10-26: the model's own voice,
without a reference, at speed 0,75. That take, audio-src/omnivoice-ref.wav, is the reference for every clip,
since without one each sentence would get a new voice. English and about half the names stay with Piper
(tools/pick-names-sv.py tries many takes): OmniVoice takes no phonetic spelling, so it cannot be told where a name is stressed.

Every clip is transcribed back with KB-Whisper. Prints one line per check and exits non-zero if a clip is
suspect: the transcript is far from the text, or the length is off.
"""
import difflib
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "audio-src" / "omnivoice"
REF = ROOT / "audio-src" / "omnivoice-ref.wav"
REF_TEXT = "Hur många dinosaurier? Vem är det? Försök igen! Tyrannosaurus rex. Parasaurolophus."
# The chosen take: 7,0 s for its 84 characters, made with speed=0.75. Each clip gets its length at that pace
# instead of speed=0.75 itself, which twice returned no sound at all. Measured 2026-10-26: "Hur många
# dinosaurier?" takes 1,16 s in the take and 1,11 s in its clip.
PACE = 7.0 / len(REF_TEXT)

PROMPTS = {
    "how-old": "Hur gammal är du?",
    "who": "Vilken dinosaurie är det?",
    "count": "Hur många dinosaurier?",
    "longest": "Vilken var längst?",
    "try-again": "Försök igen!",
    "style": "Välj din dinosaurie!",
    "egg": "Tryck på ägget!",
    "first": "Nu ska vi vinna ett kort!",
    "baby": "Vems unge är det här?",
    "plants": "Vem åt växter?",
    "meat": "Vem åt kött?",
    "dig": "Gräv fram djuret med fingret!",
    "torch": "Lys med fingret!",
    "how-much-longer-row": "Hur mycket längre är den längsta raden?",
    "place": "Dra ut ett djur!",
    "feed": "Ge djuret mat!",
    "something": "Något.",
    "which-missing": "Vilket tal fattas?",
    "how-long-all": "Hur lång blir hela raden?",
    "nests-with": "Bon, och i varje bo ligger",
    "have-hatched": "Ägg har kläckts.",
    "eggs-left": "Hur många ägg är kvar?",
    "order-time": "Ställ djuren i ordning. Vem levde först?",
    "order-length": "Ställ djuren i ordning, det kortaste först.",
    "which-sentence": "Vilken mening hör till bilden?",
    "number-90": "Nittio.",
    "number-30": "Trettio.",
    "number-40": "Fyrtio.",
    "number-50": "Femtio.",
    "number-60": "Sextio.",
    "number-70": "Sjuttio.",
    "number-80": "Åttio.",
    "divided": "Delat med.",
    "nobody-heard": "Ingen har hört den på riktigt. Ljud blir inte kvar i sten.",
    "who-animal": "Vilket djur är det?",
    "odd": "Vilken är inte en dinosaurie?",
    "sum": "Hur mycket blir det?",
    "clue-count": "Räkna dem en i taget.",
    "clue-left": "Räkna dem som är kvar.",
    "others-plants": "De andra åt växter.",
    "others-meat": "De andra åt kött.",
    "one-dinosaur": "En dinosaurie!",
    "ate-meat": "åt kött.",
    "ate-plants": "åt växter.",
    "looks": "ser ut så här.",
    "longest-was": "var längst.",
    "not-longest": "var inte längst.",
    "is-dinosaur": "är en dinosaurie.",
    "was-flying": "var en flygödla. Vingen var av hud och satt på ett enda långt finger.",
    "was-sea": "var en havsreptil. Den hade fenor och måste upp till ytan för att andas.",
    "dinosaurs": "dinosaurier!",
    "baby-of": "Det här är ungen till",
    "plus": "plus.",
    "minus": "minus.",
    "and": "och.",
    "is": "blir.",
    "number-1": "Ett.",
    "number-2": "Två.",
    "number-3": "Tre.",
    "number-4": "Fyra.",
    "number-5": "Fem.",
    "number-6": "Sex.",
    "number-7": "Sju.",
    "number-8": "Åtta.",
    "number-9": "Nio.",
    "number-10": "Tio.",
    "number-11": "Elva.",
    "number-12": "Tolv.",
    "number-13": "Tretton.",
    "number-14": "Fjorton.",
    "number-15": "Femton.",
    "number-16": "Sexton.",
    "number-17": "Sjutton.",
    "number-18": "Arton.",
    "number-19": "Nitton.",
    "number-20": "Tjugo.",
    "closer": "Det är kortare tid mellan T. rex och oss än mellan T. rex och Stegosaurus.",
    "period-triassic": "Trias.",
    "period-jurassic": "Jura.",
    "period-cretaceous": "Krita.",
    "period-after": "Efter dinosaurierna.",
    "impact1": "För 66 miljoner år sedan kom en jättestor sten från rymden.",
    "impact2": "Den slog ned där Mexiko ligger i dag. Damm flög högt upp i himlen.",
    "impact3": "Dammet skymde solen. Växter dog, och maten tog slut. Nästan alla dinosaurier dog ut.",
    "impact4": "Sedan blev det ljust igen. Ormbunkarna kom tillbaka först.",
    "impact5": "Några fåglar klarade sig! De var små, och forskare tror att de åt frön. Fåglarna i dag är deras släktingar.",
    "penguins": "Tidiga pingviner. Fåglarna levde vidare. De här dök i havet, men kunde nog inte flyga.",
    "sabre": "Sabeltandad katt. De längsta tänderna var 28 centimeter, nästan som en linjal.",
    "mammoth": "Mammut. Den hade tjock päls. De sista dog för 4 000 år sedan.",
    "people": "De första människorna. Ingen människa har träffat en T. rex. Den var borta för länge sedan.",
    "child": "Du! Dinosaurier finns kvar i dag: vi kallar dem fåglar.",
    "clue": "Så här ser en bit av mig ut. Vinn kortet, så får du se hela djuret!",
    "asleep": "Nu sover dinosaurierna. Vi ses snart igen!",
    "found-all": "Du hittade alla!",
    "jump": "Tryck så hoppar jag!",
    "twice": "Hoppa en gång till i luften!",
    "flap": "Tryck så flaxar jag!",
    "flap-twice": "Flaxa en gång till i luften!",
    "rub": "Gnugga!",
    "rinse": "Skölj!",
    "dry": "Torka!",
    "erupts": "Vulkanen får ett utbrott!",
    "rocks-fall": "Stenarna rasar!",
    "raining": "Det regnar!",
    "splash": "Plask!",
    "eats-meat": "äter kött.",
    "eats-plants": "äter växter.",
    "eats-fish": "äter fisk.",
    "eats-not-meat": "äter inte kött.",
    "eats-not-plants": "äter inte växter.",
    "eats-not-fish": "äter inte fisk.",
    "from-triassic": "är från trias.",
    "from-jurassic": "är från jura.",
    "from-cretaceous": "är från krita.",
    "what-eat": "Vad åt den?",
    "when-live": "När levde den?",
    "what-name-means": "Vad betyder namnet?",
    "how-much-longer": "Titta på måtten. Hur många meter längre var den längsta?",
    "how-many-fit": "Titta på måtten. Hur många små på rad blir lika långa som den stora?",
    "how-long-row": "Hur lång blir en rad med",
    "times": "gånger.",
    "who-first": "Vem levde först?",
    "know-one": "Vet vi eller gissar vi? En av de här sakerna vet forskarna. Vilken?",
    "know-guess": "Vet vi eller gissar vi? En av de här sakerna är en gissning. Vilken?",
    "colour-trace": "Vems färg har forskare hittat spår av?",
    "could-meet": "Kunde de ha träffats?",
    "favourites": "Favoriter.",
    "group-dinosaur": "Dinosaurier.",
    "group-pterosaur": "Flygödlor.",
    "group-marine": "Havsreptiler.",
    "diet-carnivore": "Kött.",
    "diet-herbivore": "Växter.",
    "diet-piscivore": "Fisk.",
    "diet-omnivore": "Växter och smådjur.",
}


def trim(y: np.ndarray, sr: int) -> np.ndarray:
    # Same as make-names.py: cut the silence, keep a breath of it, fade the ends, full level.
    loud = np.flatnonzero(np.abs(y) > 0.02 * np.abs(y).max())
    pad, fade = int(0.06 * sr), int(0.02 * sr)
    y = y[max(0, loud[0] - pad) : loud[-1] + pad].copy()
    y[:fade] *= np.linspace(0, 1, fade)
    y[-fade:] *= np.linspace(1, 0, fade)
    return 0.89 * y / np.abs(y).max()


def plain(s: str) -> str:
    return re.sub(r"[^a-zåäö]", "", s.lower())


def main() -> None:
    keys = sys.argv[1:] or list(PROMPTS)  # e.g. "who" to make one question again and leave the rest alone
    if keys == ["--missing"]:
        keys = [k for k in PROMPTS if not (ROOT / "public" / "audio" / f"prompt-{k}-sv.mp3").exists()]
    texts = {f"prompt-{k}-sv": PROMPTS[k] for k in keys}

    from omnivoice.models.omnivoice import OmniVoice

    model = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cuda:0", dtype=torch.float16)
    OUT.mkdir(parents=True, exist_ok=True)
    sr = model.sampling_rate
    for stem, text in texts.items():
        for _ in range(3):  # the model now and then returns nothing; a new try usually speaks
            y = np.asarray(model.generate(text=text, language="sv", ref_audio=str(REF), ref_text=REF_TEXT, duration=PACE * len(text))[0], dtype=np.float32).reshape(-1)
            if y.size:
                break
        else:
            raise RuntimeError(f"{stem}: the model returned no sound three times")
        sf.write(OUT / f"{stem}.wav", trim(y, sr), sr)
    del model
    torch.cuda.empty_cache()

    from transformers import pipeline

    asr = pipeline("automatic-speech-recognition", model="KBLab/kb-whisper-large", device="cuda:0", torch_dtype=torch.float16)
    problems = []
    for stem, text in texts.items():
        y, _ = sf.read(OUT / f"{stem}.wav", dtype="float32")
        heard = asr({"raw": y, "sampling_rate": sr}, generate_kwargs={"language": "sv"})["text"]
        score = difflib.SequenceMatcher(None, plain(text), plain(heard)).ratio()
        secs = len(y) / sr
        # ponytail: Whisper leans towards real words, so a low score flags a clip to listen to, not a verdict.
        # Length: the reference speaks about 0,05 s a letter in its questions, plus 0,12 s of kept silence.
        if score < 0.6 or not 0.03 * len(text) <= secs <= 0.12 * len(text) + 0.3:
            problems.append(f"{stem}: {secs:.1f} s, heard {heard.strip()!r} ({score:.2f})")
    print(f"{'FAIL' if problems else 'ok  '} {len(texts)} clips")
    for p in problems:
        print("     " + p)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()

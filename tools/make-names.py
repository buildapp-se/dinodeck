"""Speak the 30 names in Swedish and English, as ready-made clips.

    uv run --python 3.12 --with piper-tts --with soundfile --with numpy tools/make-names.py

  -> public/audio/<id>-say-sv.mp3, public/audio/<id>-say-en.mp3
  -> public/audio/prompt-<key>-en.mp3: the challenge questions, read aloud for children who cannot read yet

Runs Piper on this computer: no account, no service, nothing sent anywhere. The two voices are
trained from scratch on free recordings (licences in VOICES below) and are downloaded on first run
to audio-src/voices/, which is not checked in.

The names are not given to the voice as text. Left to itself it stresses every Swedish name on the
first syllable and says "sh" in Brachiosaurus, and gets Deinonychus, Maiasaura and Iguanodon wrong in
English. Each name is written out below in the voice's own phonetic alphabet instead (IPA, as espeak-ng
writes it), following the pronunciation hint on the card. ˈ marks the stressed syllable, ˌ a lighter one.

Prints one line per check and exits non-zero if anything looks wrong.
"""
import re
import sys
import urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf
from piper import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent
VOICE_DIR, OUT = ROOT / "audio-src" / "voices", ROOT / "public" / "audio"
HUB = "https://huggingface.co/rhasspy/piper-voices/resolve/main"
# Model card of each voice, read 2026-10-03. Both datasets are free to use, and neither model is a
# fine-tune of a voice with stricter terms. The voices repository itself is MIT.
VOICES = {
    "sv": ("sv/sv_SE/nst/medium/sv_SE-nst-medium", "NST Swedish speech database, CC0, trained from scratch by KBLab (National Library of Sweden)"),
    "en": ("en/en_GB/cori/high/en_GB-cori-high", "LibriVox recordings, public domain, trained from scratch by Bryce Beattie"),
}
# Swedish names said by OmniVoice, the card's voice, instead (Patrik 2026-10-27): the draft from
# tools/make-names-sv-omni.py that passed all three listens in `check-read.py --names`. Piper's own clips pass
# that check 23 times of 40, so it is no stricter on either voice. The other names stay with Piper.
OMNI = {
    "tyrannosaurus-rex": 2, "triceratops": 1, "brachiosaurus": 2, "diplodocus": 1, "ankylosaurus": 2, "spinosaurus": 2,
    "allosaurus": 1, "carnotaurus": 2, "dilophosaurus": 1, "compsognathus": 2, "archaeopteryx": 1, "microraptor": 1,
    "apatosaurus": 2, "iguanodon": 1, "maiasaura": 1, "protoceratops": 1, "eoraptor": 1, "ceratosaurus": 1,
    "kentrosaurus": 1, "ichthyosaurus": 1, "quetzalcoatlus": 1,
    # Second round, 2026-10-28: two more takes of each spelling for the 19 left, these passed.
    "pteranodon": 6, "gallimimus": 5, "oviraptor": 4, "therizinosaurus": 1, "pachycephalosaurus": 1, "plesiosaurus": 2,
    "coelophysis": 4, "styracosaurus": 5,
}
SLOWER = 1.15  # a little slower than the voice's normal pace: these are for children learning a long word

S = "sˈaʉːrʉːs"  # Swedish -saurus, stressed where a Swede puts it
E = "sˈɔːɹəs"  # English -saurus
NAMES: dict[str, dict[str, str]] = {
    "tyrannosaurus-rex": {"sv": f"tˌyranuː{S} rˈɛks", "en": f"taɪɹˌanə{E} ɹˈɛks"},
    "triceratops": {"sv": "trɪsˈeːratɔps", "en": "tɹaɪsˈɛɹətˌɒps"},
    "stegosaurus": {"sv": f"stˌeːɡuː{S}", "en": f"stˌɛɡə{E}"},
    "brachiosaurus": {"sv": f"brˌakɪuː{S}", "en": f"bɹˌakɪə{E}"},
    "velociraptor": {"sv": "vˌɛluːsɪrˈaptɔr", "en": "vəlˈɒsəɹˌaptə"},
    "diplodocus": {"sv": "dɪplˈoːdɔkʉːs", "en": "dɪplˈɒdəkəs"},
    "ankylosaurus": {"sv": f"ˌaŋkyluː{S}", "en": f"aŋkˌaɪlə{E}"},
    "pteranodon": {"sv": "tɛrˈɑːnuːdɔn", "en": "təɹˈanədˌɒn"},
    "spinosaurus": {"sv": f"spˌiːnuː{S}", "en": f"spˌaɪnə{E}"},
    "allosaurus": {"sv": f"ˌaluː{S}", "en": f"ˌalə{E}"},
    "giganotosaurus": {"sv": f"ɡˌɪɡanuːtuː{S}", "en": f"dʒˌɪɡənˌəʊtə{E}"},
    "carnotaurus": {"sv": "kˌɑːɳuːtˈaʉːrʉːs", "en": "kˌɑːnətˈɔːɹəs"},
    "dilophosaurus": {"sv": f"dˌɪluːfuː{S}", "en": f"daɪlˌəʊfə{E}"},
    "deinonychus": {"sv": "dɛjnˈoːnykʉːs", "en": "daɪnˈɒnɪkəs"},
    "compsognathus": {"sv": "kˌɔmpsɔɡnˈɑːtʉːs", "en": "kˌɒmpsɒɡnˈaθəs"},
    "gallimimus": {"sv": "ɡˌalɪmˈiːmʉːs", "en": "ɡˌalɪmˈaɪməs"},
    "oviraptor": {"sv": "ˌuːvɪrˈaptɔr", "en": "ˈəʊvɪɹˌaptə"},
    "therizinosaurus": {"sv": f"tˌɛrɪsɪnuː{S}", "en": f"θˌɛɹɪzˌɪnə{E}"},
    "archaeopteryx": {"sv": "ˌarkɛˈɔptɛryks", "en": "ˌɑːkiːˈɒptəɹɪks"},
    "microraptor": {"sv": "mˈiːkruːrˌaptɔr", "en": "mˈaɪkɹəʊɹˌaptə"},
    "argentinosaurus": {"sv": f"ˌarɡɛntˌiːnuː{S}", "en": f"ˌɑːdʒəntˌiːnə{E}"},
    "apatosaurus": {"sv": f"ˌapatuː{S}", "en": f"əpˌatə{E}"},
    "iguanodon": {"sv": "ɪɡɵˈɑːnuːdɔn", "en": "ɪɡwˈɑːnədˌɒn"},
    "parasaurolophus": {"sv": "pˌarasaʉːrˈoːluːfʉːs", "en": "pˌaɹəsɔːɹˈɒləfəs"},
    "maiasaura": {"sv": "mˌajasˈaʉːra", "en": "mˌaɪəsˈɔːɹə"},
    "pachycephalosaurus": {"sv": f"pˌakysˌɛfaluː{S}", "en": f"pˌakɪsˌɛfələ{E}"},
    "protoceratops": {"sv": "prˌuːtuːsˈeːratɔps", "en": "pɹˌəʊtəʊsˈɛɹətˌɒps"},
    "plateosaurus": {"sv": f"plˌatɛuː{S}", "en": f"plˌatɪə{E}"},
    "mosasaurus": {"sv": f"mˌuːsa{S}", "en": f"mˌəʊzə{E}"},
    "plesiosaurus": {"sv": f"plˌeːsɪuː{S}", "en": f"plˌiːsɪə{E}"},
    "coelophysis": {"sv": "sˌeːluːfˈyːsɪs", "en": "sˌiːlˈəʊfaɪsɪs"},
    "herrerasaurus": {"sv": f"hˌɛrɛra{S}", "en": f"hˌɛɹeɪɹˌɑː{E}"},
    "eoraptor": {"sv": "ˌeːuːrˈaptɔr", "en": "ˌiːəʊɹˈaptə"},
    "ceratosaurus": {"sv": f"sˌɛratuː{S}", "en": f"sɛɹˌatə{E}"},
    "kentrosaurus": {"sv": f"kˌɛntruː{S}", "en": f"kˌɛntɹə{E}"},
    "ichthyosaurus": {"sv": f"ˌɪktyuː{S}", "en": f"ˌɪkθɪə{E}"},
    "baryonyx": {"sv": "bˌaryˈuːnyks", "en": "bˌaɹiˈɒnɪks"},
    "styracosaurus": {"sv": f"stˌyrakuː{S}", "en": f"staɪɹˌakə{E}"},
    "edmontosaurus": {"sv": f"ˌɛdmɔntuː{S}", "en": f"ɛdmˌɒntə{E}"},
    "quetzalcoatlus": {"sv": "kˌɛtsalkuːˈatlʉs", "en": "kwˌɛtsəlkəʊˈatləs"},
    # Batch 4, 2026-10-28, from the cards' pronunciation help.
    "shonisaurus": {"sv": f"ɧˌuːnɪ{S}", "en": f"ʃˌəʊnɪ{E}"},
    "cryolophosaurus": {"sv": f"krˌyːuːlˌuːfuː{S}", "en": f"kɹˌaɪəlˌəʊfə{E}"},
    "anurognathus": {"sv": "ˌanʉːrɔɡnˈɑːtʉːs", "en": "ˌanʊəɹɒɡnˈaθəs"},
    "liopleurodon": {"sv": "lˌiːuːplˈɛʉːruːdɔn", "en": "lˌaɪəʊplˈʊəɹədˌɒn"},
    "amargasaurus": {"sv": f"ˌamarɡa{S}", "en": f"əmˌɑːɡə{E}"},
    "ouranosaurus": {"sv": f"ʉːrˌɑːnuː{S}", "en": f"uːɹˌɑːnə{E}"},
    "deinocheirus": {"sv": "dˌɛjnuːkˈɛjrʉːs", "en": "dˌaɪnəʊkˈaɪəɹəs"},
    "psittacosaurus": {"sv": f"sˌɪtakuː{S}", "en": f"sˌɪtəkə{E}"},
    "borealopelta": {"sv": "bˌuːrɛˌaluːpˈɛlta", "en": "bˌɔːɹiːˌaləʊpˈɛltə"},
    "corythosaurus": {"sv": f"kˌuːrytuː{S}", "en": f"kəɹˌɪθə{E}"},
    # Batch 5, 2026-10-29.
    "tanystropheus": {"sv": "tˌanystrˈoːfɛʉːs", "en": "tˌaniːstɹˈəʊfiːəs"},
    "cartorhynchus": {"sv": "kˌartuːrˈyŋkʉːs", "en": "kˌɑːtəʊɹˈɪŋkəs"},
    "heterodontosaurus": {"sv": f"hˌeːtɛruːdˌɔntuː{S}", "en": f"hˌɛtəɹəʊdˌɒntə{E}"},
    "scelidosaurus": {"sv": f"skˌeːlɪduː{S}", "en": f"skɛlˌaɪdə{E}"},
    "shunosaurus": {"sv": f"ɧˌʉːnuː{S}", "en": f"ʃˌuːnə{E}"},
    "miragaia": {"sv": "mˌiːraɡˈaja", "en": "mˌɪəɹəɡˈaɪə"},
    "monolophosaurus": {"sv": f"mˌuːnuːlˌuːfuː{S}", "en": f"mˌɒnəlˌəʊfə{E}"},
    "yi-qi": {"sv": "iɕˈiː", "en": "ˈiː tʃˈiː"},
    "epidexipteryx": {"sv": "ˌeːpɪdɛksˈɪptɛryks", "en": "ˌɛpɪdɛksˈɪptəɹɪks"},
    "kunpengopterus": {"sv": "kˌʉnpɛŋˈɔptɛrʉs", "en": "kˌuːnpɛŋˈɒptəɹəs"},
    "pachyrhinosaurus": {"sv": f"pˌakyrˌiːnuː{S}", "en": f"pˌakiːɹˌaɪnə{E}"},
    "archelon": {"sv": "ˈarkɛlɔn", "en": "ˈɑːkəlˌɒn"},
    "einiosaurus": {"sv": f"ˌɛjnɪuː{S}", "en": f"ˌaɪniːə{E}"},
    "kosmoceratops": {"sv": "kˌɔsmuːsˈeːratɔps", "en": "kˌɒzməʊsˈɛɹətˌɒps"},
    "pterodaustro": {"sv": "tˌeːruːdˈaʉstruː", "en": "tˌɛɹəʊdˈaʊstɹəʊ"},
    "nyctosaurus": {"sv": f"nˌyktuː{S}", "en": f"nˌɪktə{E}"},
    "caudipteryx": {"sv": "kaʉdˈɪptɛryks", "en": "kɔːdˈɪptəɹɪks"},
    "mononykus": {"sv": "mˌuːnuːnˈyːkʉs", "en": "mˌɒnəʊnˈaɪkəs"},
    "hesperornis": {"sv": "hˌɛspɛrˈuːɳɪs", "en": "hˌɛspəɹˈɔːnɪs"},
    "jakapil": {"sv": "jˌakapˈiːl", "en": "jˌɑːkəpˈiːl"},
}


# Plain sentences are given as text: the voice reads ordinary words well. Swedish questions: tools/make-voice-sv.py.
PROMPTS: dict[str, dict[str, str]] = {
    "how-old": {"en": "How old are you?"},
    "who": {"en": "Who is it?"},
    "count": {"en": "How many dinosaurs?"},
    "longest": {"en": "Which one was longest?"},
    "try-again": {"en": "Try again!"},
    "style": {"en": "Choose your dinosaur!"},
    "egg": {"en": "Tap the egg!"},
    "first": {"en": "Now let's win a card!"},
    "baby": {"en": "Whose baby is this?"},
    "plants": {"en": "Who ate plants?"},
    "meat": {"en": "Who ate meat?"},
    "dig": {"en": "Dig out the animal with your finger!"},
    "torch": {"en": "Shine with your finger!"},
    "how-much-longer-row": {"en": "How much longer is the longest row?"},
    "place": {"en": "Drag an animal out!"},
    "feed": {"en": "Give the animal some food!"},
    "something": {"en": "Something."},
    "which-missing": {"en": "Which number is missing?"},
    "how-long-all": {"en": "How long is the whole line?"},
    "nests-with": {"en": "Nests, and in each nest there are."},
    "have-hatched": {"en": "Eggs have hatched."},
    "eggs-left": {"en": "How many eggs are left?"},
    "order-time": {"en": "Put the animals in order. Who lived first?"},
    "order-length": {"en": "Put the animals in order, the shortest first."},
    "which-sentence": {"en": "Which sentence goes with the picture?"},
    "number-90": {"en": "Ninety."},
    "number-30": {"en": "Thirty."},
    "number-40": {"en": "Forty."},
    "number-50": {"en": "Fifty."},
    "number-60": {"en": "Sixty."},
    "number-70": {"en": "Seventy."},
    "number-80": {"en": "Eighty."},
    "divided": {"en": "Divided by."},
    "nobody-heard": {"en": "Nobody has ever really heard it. Sounds do not stay behind in stone."},
    "flap": {"en": "Tap and I flap!"},
    "flap-twice": {"en": "Flap once more in the air!"},
    "what-eat": {"en": "What did it eat?"},
    "when-live": {"en": "When did it live?"},
    "what-name-means": {"en": "What does the name mean?"},
    "how-much-longer": {"en": "Look at the lengths. How many metres longer was the longer one?"},
    "how-many-fit": {"en": "Look at the lengths. How many of the small one in a row are as long as the big one?"},
    "how-long-row": {"en": "How long is a row of"},
    "times": {"en": "Times."},
    "who-first": {"en": "Who lived first?"},
    "know-one": {"en": "Do we know or guess? One of these is something scientists know. Which one?"},
    "know-guess": {"en": "Do we know or guess? One of these is a guess. Which one?"},
    "colour-trace": {"en": "Whose colour have scientists found traces of?"},
    "could-meet": {"en": "Could they have met?"},
    "favourites": {"en": "Favourites."},
    "group-dinosaur": {"en": "Dinosaurs."},
    "group-pterosaur": {"en": "Flying reptiles."},
    "group-marine": {"en": "Sea reptiles."},
    "diet-carnivore": {"en": "Meat."},
    "diet-herbivore": {"en": "Plants."},
    "diet-piscivore": {"en": "Fish."},
    "diet-omnivore": {"en": "Plants and small animals."},
    "found-all": {"en": "You found them all!"},
    "jump": {"en": "Tap and I jump!"},
    "twice": {"en": "Jump again in the air!"},
    "rub": {"en": "Rub it clean!"},
    "rinse": {"en": "Rinse it off!"},
    "dry": {"en": "Now dry it!"},
    "erupts": {"en": "The volcano erupts!"},
    "rocks-fall": {"en": "Rocks are tumbling!"},
    "raining": {"en": "It's raining!"},
    "splash": {"en": "Splash!"},
    "eats-meat": {"en": "eats meat."},
    "eats-plants": {"en": "eats plants."},
    "eats-fish": {"en": "eats fish."},
    "eats-not-meat": {"en": "does not eat meat."},
    "eats-not-plants": {"en": "does not eat plants."},
    "eats-not-fish": {"en": "does not eat fish."},
    "from-triassic": {"en": "is from the Triassic."},
    "from-jurassic": {"en": "is from the Jurassic."},
    "from-cretaceous": {"en": "is from the Cretaceous."},
    "who-animal": {"en": "Which animal is it?"},
    "odd": {"en": "Which one is not a dinosaur?"},
    "sum": {"en": "How many is that?"},
    "clue-count": {"en": "Count them one by one."},
    "clue-left": {"en": "Count the ones that are left."},
    "others-plants": {"en": "The others ate plants."},
    "others-meat": {"en": "The others ate meat."},
    "one-dinosaur": {"en": "One dinosaur!"},
    "ate-meat": {"en": "ate meat."},
    "ate-plants": {"en": "ate plants."},
    "looks": {"en": "looks like this."},
    "longest-was": {"en": "was the longest."},
    "not-longest": {"en": "was not the longest."},
    "is-dinosaur": {"en": "is a dinosaur."},
    "was-flying": {"en": "was a flying reptile. Its wing was skin, held out by one long finger."},
    "was-sea": {"en": "was a sea reptile. It had flippers and had to come up for air."},
    "dinosaurs": {"en": "dinosaurs!"},
    "baby-of": {"en": "This is the baby of"},
    "plus": {"en": "Plus."},
    "minus": {"en": "Minus."},
    "and": {"en": "And."},
    "is": {"en": "Makes."},
    "number-1": {"en": "One."},
    "number-2": {"en": "Two."},
    "number-3": {"en": "Three."},
    "number-4": {"en": "Four."},
    "number-5": {"en": "Five."},
    "number-6": {"en": "Six."},
    "number-7": {"en": "Seven."},
    "number-8": {"en": "Eight."},
    "number-9": {"en": "Nine."},
    "number-10": {"en": "Ten."},
    "number-11": {"en": "Eleven."},
    "number-12": {"en": "Twelve."},
    "number-13": {"en": "Thirteen."},
    "number-14": {"en": "Fourteen."},
    "number-15": {"en": "Fifteen."},
    "number-16": {"en": "Sixteen."},
    "number-17": {"en": "Seventeen."},
    "number-18": {"en": "Eighteen."},
    "number-19": {"en": "Nineteen."},
    "number-20": {"en": "Twenty."},
    "closer": {"en": "T. rex lived closer in time to us than to Stegosaurus."},
    "period-triassic": {"en": "The Triassic."},
    "period-jurassic": {"en": "The Jurassic."},
    "period-cretaceous": {"en": "The Cretaceous."},
    "period-after": {"en": "After the dinosaurs."},
    "impact1": {"en": "66 million years ago a giant rock came from space."},
    "impact2": {"en": "It hit the place we call Mexico today. Dust flew high up into the sky."},
    "impact3": {"en": "The dust hid the sun. Plants died, and the food ran out. Nearly all dinosaurs died out."},
    "impact4": {"en": "Then it grew light again. Ferns came back first."},
    "impact5": {"en": "Some birds made it! They were small, and scientists think they ate seeds. The birds of today are their relatives."},
    "penguins": {"en": "Early penguins. The birds lived on. These dived in the sea, but probably could not fly."},
    "sabre": {"en": "Sabre-toothed cat. The longest teeth were 28 centimetres, almost like a ruler."},
    "mammoth": {"en": "Woolly mammoth. It had thick fur. The last ones died 4,000 years ago."},
    "people": {"en": "The first people. No person has ever met a T. rex. It was gone long before."},
    "child": {"en": "You! There are still dinosaurs today: we call them birds."},
    "clue": {"en": "This is one small part of me. Win the card to see the whole animal!"},
    "asleep": {"en": "The dinosaurs are asleep now. See you again soon!"},
}


def catalogue_ids() -> set[str]:
    ids: set[str] = set()
    for name in ("dinos.ts", "dinos-won.ts"):
        ids.update(re.findall(r"^\s+id: '([^']+)',$", (ROOT / "src" / name).read_text(encoding="utf-8"), re.M))
    return ids


def load_voice(lang: str) -> PiperVoice:
    path, _ = VOICES[lang]
    VOICE_DIR.mkdir(parents=True, exist_ok=True)
    model = VOICE_DIR / (path.rsplit("/", 1)[1] + ".onnx")
    for file, url in ((model, f"{HUB}/{path}.onnx"), (Path(f"{model}.json"), f"{HUB}/{path}.onnx.json")):
        if not file.exists():
            print(f"downloading {file.name}")
            urllib.request.urlretrieve(url, file)
    return PiperVoice.load(model)


def speak(voice: PiperVoice, ipa: str, text: bool = False) -> tuple[np.ndarray, int]:
    # [[ ]] hands Piper the sounds directly instead of text to interpret. The full stop makes the voice land the word.
    chunks = list(voice.synthesize(ipa if text else f"[[ {ipa}. ]]", syn_config=SynthesisConfig(length_scale=SLOWER)))
    y = np.concatenate([c.audio_float_array for c in chunks])
    sr = chunks[0].sample_rate
    # Cut the silence before and after, keep a short breath of it, fade both ends, bring to full level.
    loud = np.flatnonzero(np.abs(y) > 0.02 * np.abs(y).max())
    pad = int(0.06 * sr)
    y = y[max(0, loud[0] - pad) : loud[-1] + pad]
    fade = int(0.02 * sr)
    y[:fade] *= np.linspace(0, 1, fade)
    y[-fade:] *= np.linspace(1, 0, fade)
    return 0.89 * y / np.abs(y).max(), sr


def main() -> None:
    if catalogue_ids() != set(NAMES):
        sys.exit(f"FAIL names and catalogue differ: {sorted(catalogue_ids() ^ set(NAMES))}")
    OUT.mkdir(parents=True, exist_ok=True)
    missing_only = "--missing" in sys.argv
    problems: list[str] = []
    seconds: list[float] = []
    for lang in VOICES:
        voice = load_voice(lang)
        known = set(voice.config.phoneme_id_map)
        for dino, said in NAMES.items():
            unknown = set(said[lang]) - known
            if unknown:
                problems.append(f"{dino} ({lang}): the voice has no sound for {sorted(unknown)}")
                continue
            if lang == "sv" and dino in OMNI:
                continue  # said by the card's voice instead, tools/make-names-sv-omni.py
            path = OUT / f"{dino}-say-{lang}.mp3"
            if missing_only and path.exists():
                continue
            y, sr = speak(voice, said[lang])
            sf.write(path, y, sr, format="MP3")
            seconds.append(len(y) / sr)
            # A name takes roughly 0.06 to 0.2 s per sound. Far outside that, the voice skipped or stuttered.
            # The 0.1 s is the voice's fixed onset and release, which outweighs a three-sound name like Yi qi.
            sounds = len(re.sub(r"[ˈˌː ]", "", said[lang]))
            if not 0.05 * sounds <= len(y) / sr <= 0.22 * sounds + 0.1:
                problems.append(f"{path.name}: {len(y) / sr:.2f} s for {sounds} sounds")
        for key, said in PROMPTS.items():
            if lang not in said:
                continue
            path = OUT / f"prompt-{key}-{lang}.mp3"
            if missing_only and path.exists():
                continue
            y, sr = speak(voice, said[lang], text=True)
            sf.write(path, y, sr, format="MP3")
            # About 0.05 to 0.15 s per letter for a calm sentence.
            if not 0.04 * len(said[lang]) <= len(y) / sr <= 0.15 * len(said[lang]) + 0.3:
                problems.append(f"{path.name}: {len(y) / sr:.2f} s for {len(said[lang])} letters")
    total = sum(p.stat().st_size for p in OUT.glob("*-say-*.mp3"))
    print(f"{'FAIL' if problems else 'ok  '} {len(seconds)} names made, {min(seconds, default=0):.1f} to {max(seconds, default=0):.1f} s, {total // 1024} kB")
    for p in problems:
        print("     " + p)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()

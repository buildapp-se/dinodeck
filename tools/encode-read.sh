#!/bin/bash
# The Swedish read-aloud clips as mp3 for the page: every wav in audio-src/read newer than its mp3.
# The single facts stay out, the page plays them as one clip (<id>-facts).
cd "$(dirname "$0")/.." || exit 1
for f in audio-src/read/*.wav; do
  out="public/audio/read/$(basename "${f%.wav}").mp3"
  [[ $f == *-fact-* || $out -nt $f ]] || printf '%s\0%s\0' "$f" "$out"
done | xargs -0 -r -n 2 -P 4 sh -c 'ffmpeg -nostdin -threads 1 -loglevel error -y -i "$0" -ac 1 -b:a 48k "$1"'

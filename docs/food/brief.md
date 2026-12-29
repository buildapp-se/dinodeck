Made 2026-12-29 with Codex $imagegen, one try each, nothing changed between tries. References: `img-src/tyrannosaurus-rex.png` and `img-src/velociraptor.png`. Cut out with `cut_out` in `tools/convert-art.py`, trimmed, longest side 256 px, WebP quality 82, to `public/img/food/`.

# Food pictures for a children's dinosaur app

Use `$imagegen`. One image per subject below, one call each, square. Attach `tyrannosaurus-rex.png` and `velociraptor.png` (in this folder) as style references only: match their rendering, brush quality and colour richness, do not reproduce the animals.

Prompt for each, with [SUBJECT] replaced:

> Use case: children's picture-book prop. Input images: the two attached images are approved style references only. A single object: [SUBJECT]. Simple bold shape that a three-year-old recognises at the size of a thumbnail, seen from the side, centered, spanning about 80% of the square frame. Style/medium: opaque gouache picture-book painting with visible contained brush texture, warm rich colors, soft rounded forms. Plain flat pure white (#FFFFFF) background. No ground, no cast shadow, no scenery, no plate. Crisp clean outer silhouette with nothing bleeding outside the object, suitable for cutout. No text, labels, watermark, border or frame.

- `meat` | a cartoon-simple chunk of roasted meat, plump and rounded, reddish brown with a lighter highlight, with one clean cream-coloured bone sticking out at each end, dry and tidy, appetising and friendly
- `plants` | one lush green fern frond with broad rounded leaflets, thick stem, clearly arched, mid green and moss green with lighter tips, full enough to read as a solid shape
- `fish` | one whole plump fish seen from the side with its head to the left, silver-blue with a paler belly, simple fins and tail, a round open eye, calm and friendly

Copy each result to this folder as `meat.png`, `plants.png`, `fish.png`, original size, no processing. Touch no other file. Look at each once; regenerate at most once if it is wrong. Final message: one line per subject.

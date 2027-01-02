// Written by tools/make-pictures.py.

/** Painted from the side: height as a share of length. */
export const PAINTED_SIDES: Readonly<Record<string, number>> = {
  'argentinosaurus': 0.391,
  'microraptor': 0.426,
  'protoceratops': 0.547,
  'spinosaurus': 0.487,
};

/** Facts with a painted picture: <id>-<number>. */
export const PAINTED_FACTS: ReadonlySet<string> = new Set([
  'anurognathus-0',
  'cartorhynchus-0',
  'stegosaurus-1',
  'tyrannosaurus-rex-0',
  'tyrannosaurus-rex-2',
  'velociraptor-0',
]);

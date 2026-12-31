// The approved look, read from design.json. Models take colours, sizes and text from here and nowhere else,
// so every shot shows the same design and tools/lock.py can see any change.
import data from '../design.json';
export const DESIGN = data;
export type CharacterDesign = typeof data.character;

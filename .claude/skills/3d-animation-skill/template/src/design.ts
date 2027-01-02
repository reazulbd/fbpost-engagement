// The approved look, read from design.json. Models take colours, sizes and text from here and nowhere else,
// so every shot shows the same design and tools/lock.py can see any change.
import data from '../design.json';
export const DESIGN: any = data;
export const CAST: Record<string, any> = DESIGN.cast ?? {};
/** names on screen always come from here, so renaming somebody in design.json renames them everywhere */
export const nameOf = (id: string) => CAST[id]?.name ?? id;

// Small vocabulary for writing lessons. Inline: **bold**, {ع} = Arabic.
export const p = x => ({ t: 'p', x });
export const h = x => ({ t: 'h', x });
export const note = x => ({ t: 'note', x });
export const steps = (...x) => ({ t: 'steps', x });
export const list = (...x) => ({ t: 'list', x });
export const table = (head, ...rows) => ({ t: 'table', head, rows });
export const cards = s => ({ t: 'cards', x: [...s] });
export const mouth = (...pts) => ({ t: 'mouth', x: pts });
export const contrast = (...pairs) => ({ t: 'contrast', x: pairs });
export const big = (...x) => ({ t: 'big', x });                 // [arabic, caption]
export const forms = s => ({ t: 'forms', x: [...s] });
export const syl = (letters, vowels) => ({ t: 'syl', letters: [...letters], vowels });
export const hear = (title, ...specs) => ({ t: 'hear', title, specs });   // specs: [regex, count, options]
export const pairsB = (title, rule, n) => ({ t: 'pairs', title, rule, n });
export const ayah = (s, a, b = a) => ({ t: 'ayah', s, a, b });
export const aloud = (what, ...checks) => ({ t: 'aloud', what, checks });  // what: letters string, or [surah, ayah]
export const L = (title, goal, body, qs, gen = []) => ({ title, goal, body, qs, gen });
// q: [question, right, wrong, wrong, wrong, why, skill]

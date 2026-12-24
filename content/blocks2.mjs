// Lessons from Stage 2 on: S(title, goal, body, questions, generators). Words are assigned from glossary.txt by the build.
export const table = (head, ...rows) => ({ t: 'table', head, rows });
export const big = (...x) => ({ t: 'big', x });
export const note = x => ({ t: 'note', x });
export const list = (...x) => ({ t: 'list', x });
export const S = (title, goal, body, qs, gen = []) => ({ title, goal, body: body.map(b => typeof b === 'string' ? { t: 'p', x: b } : b), qs, gen });

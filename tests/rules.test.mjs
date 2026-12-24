import test from 'node:test'; import assert from 'node:assert/strict';
import { mark, summarise, analyse, placeFrom, categoryGrade, parseExam } from '../public/js/rules.js';
const it = (n, ok, l = '1-1', s = 'letters') => [...Array(n)].map((_, i) => [(i + 1e7).toString(16).padStart(8, '0'), s, l, i < ok ? 1 : 0]);
const A = (exam, score, passed, extra = {}) => ({ exam, score, passed, at: 1, ...extra });
test('80% passes and 70% does not', () => { assert.equal(mark('L:1-1', it(10, 8)).passed, true); assert.equal(mark('L:1-1', it(10, 7)).passed, false); });
test('too few answers never pass', () => assert.equal(mark('C:1', it(5, 5)).passed, false));
test('the gate also needs three passages read aloud', () => { assert.equal(mark('C:3', it(36, 36)).passed, false); assert.equal(mark('C:3', it(36, 36), { aloud: 3 }).passed, true); });
test('nothing after category 3 opens without the gate', () => {
  const s = summarise([A('C:1', 100, true), A('C:2', 100, true), A('P', 100, false, { place: 3 }), A('L:4-1', 100, true), A('C:4', 100, true)]);
  assert.equal(s.catOpen(4), false); assert.equal(s.lessonOpen(4, 1), false);
  assert.equal(summarise([A('C:3', 85, true)]).lessonOpen(4, 1), true);
});
test('lessons open in order, and a test jumps ahead', () => {
  const s0 = summarise([]); assert.equal(s0.lessonOpen(1, 1), true); assert.equal(s0.lessonOpen(1, 2), false);
  const s = summarise([A('L:1-7', 90, true)]); assert.equal(s.lessonOpen(1, 8), true); assert.equal(s.lessonOpen(1, 6), false);
});
test('a checkpoint credits its week; a category exam credits the category', () => {
  const s = summarise([A('K:1-2', 90, true), A('C:2', 90, true)]); assert.ok(s.lessonDone(1, 6) && s.lessonDone(1, 10) && s.lessonOpen(1, 11)); assert.ok(!s.lessonDone(1, 5)); assert.ok(s.lessonDone(2, 13) && s.lessonOpen(3, 1));
});
test('placement stops at the first category below 80%', () => { assert.equal(placeFrom(it(12, 5)), 1); assert.equal(placeFrom([...it(12, 12), ...it(12, 6, '2-3')]), 2); assert.equal(placeFrom([...it(12, 12), ...it(12, 12, '2-3'), ...it(12, 12, '3-1')]), 3); });
test('strengths and weak spots', () => { const a = analyse([{ at: 2, items: [...it(10, 3, '1-2', 'makhraj')] }]); assert.equal(a.bySkill.makhraj.level, 'weak'); assert.equal(a.missed.length, 7); });
test('category grade weighs only what was taken', () => assert.equal(categoryGrade({ 'L:1-1': { score: 80 }, 'C:1': { score: 100 } }, 1), 93));
test('bad exam ids are refused', () => ['X', 'L:1-21', 'K:1-5', 'L:1', '__proto__'].forEach(x => assert.equal(parseExam(x), null)));
test('earlier material stays open after placement or the gate', () => { assert.ok(summarise([A('P', 90, false, { place: 3 })]).lessonOpen(2, 9)); assert.ok(summarise([A('C:3', 90, true)]).lessonOpen(1, 17)); });
test('placement after the gate runs through the later categories', () => { assert.equal(placeFrom([...it(12, 12, '4-2'), ...it(12, 5, '5-1')]), 5); const s = summarise([A('C:3', 90, true), A('P', 80, false, { place: 6 })]); assert.ok(s.lessonOpen(6, 1) && s.lessonOpen(5, 9) && !s.lessonOpen(7, 1)); });

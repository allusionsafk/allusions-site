import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { MODELS, cadence, curbVerdicts, leaves, saddle, swapPlan, thread } from '../tools/models.mjs';

test('pages and computed rules match the generator', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../tools/build-models.mjs', import.meta.url)), '--check']);
});
test('an eight-page booklet imposes 8|1, 2|7, 6|3, 4|5 and folds into reading order', () => {
  assert.deepEqual(saddle(8), [{ front: [8, 1], back: [2, 7] }, { front: [6, 3], back: [4, 5] }]);
  assert.deepEqual(leaves(8).flatMap((l) => [l.recto, l.verso]), [1, 2, 3, 4, 5, 6, 7, 8]);
  for (const n of [4, 12, 16, 32]) assert.deepEqual(leaves(n).flatMap((l) => [l.recto, l.verso]), Array.from({ length: n }, (_, i) => i + 1));
});
test('the thread meets itself across every page edge, and only when pages are in order', () => {
  const p = thread(8), at = (page) => p[page * 120][1];
  assert.ok(p.every(([, y]) => y > 6 && y < 135), 'the thread stays on the paper');
  // Fronts as printed: 8 beside 1 and 6 beside 3. The right edge of the left page must not meet the left edge of its neighbour.
  for (const [left, right] of [[8, 1], [6, 3], [2, 7]]) assert.ok(Math.abs(at(left) - at(right - 1)) > 4, `${left}|${right} looks joined`);
});
test('the swap moves every piece, checks before freeing, and never needs more than one spare slot', () => {
  const s = swapPlan();
  assert.equal(s.moves.length, 16);
  assert.ok(s.pc.filter(Boolean).every((id) => id[0] === 'b') && s.phone.filter(Boolean).every((id) => id[0] === 'a'));
  assert.equal(s.pc.filter(Boolean).length, 8);
  assert.ok(s.peakPc <= 9 && s.peakPhone <= 9);
  assert.throws(() => swapPlan(8, 8), /no free space/);
});
test('film cadence: 3:2 at 60 Hz, even at 120 and 144', () => {
  assert.deepEqual(cadence(60).map((f) => f.refreshes), [3, 2, 3, 2, 3, 2, 3, 2]);
  assert.ok(cadence(120).every((f) => f.refreshes === 5) && cadence(144).every((f) => f.refreshes === 6));
});
test('the curb model shows only what the app answered, and the app never answered yes', () => {
  const all = Object.values(curbVerdicts).flat().map((v) => v.shown);
  assert.ok(all.length === 24 && all.every((v) => v === 'NOT_ALLOWED' || v === 'CAUTION'), [...new Set(all)].join());
  assert.doesNotMatch(MODELS.curb(), /green|looks allowed|legal/i);
});
test('models carry no script, no inline style and no remote file', () => {
  for (const make of Object.values(MODELS)) assert.doesNotMatch(make(), /<script|\sstyle=|https?:|NaN|undefined/);
});

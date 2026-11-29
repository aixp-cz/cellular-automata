'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.cjs');
const close = (a, b, epsilon = 1e-10) => assert.ok(Math.abs(a - b) < epsilon, `${a} != ${b}`);

test('identity 204 preserves every 5-bit state', () => {
  for (let x = 0; x < 32; x++) assert.equal(C.step(x, 5, 204), x);
});
test('rule 170 copies the right neighbour, including the seam', () => {
  assert.equal(C.step(1, 5, 170), 16);
  assert.equal(C.step(16, 5, 170), 8);
});
test('rule 90: a single bit sends two outward signals', () => {
  assert.equal(C.step(4, 5, 90), 10);
  assert.equal(C.step(10, 5, 90), 17);
});
test('small rings count coincident neighbours twice in XOR', () => {
  assert.equal(C.step(1, 1, 90), 0);
  assert.equal(C.step(1, 1, 150), 1);
  assert.equal(C.step(1, 2, 90), 0);
  assert.equal(C.step(1, 2, 150), 1);
});
test('exact weights differ from the logarithm of support', () => {
  const result = C.distribution(Uint32Array.from([0, 0, 0, 1]), 2);
  assert.equal(result.support, 2);
  close(result.entropy, -(0.75 * Math.log2(0.75) + 0.25 * Math.log2(0.25)));
  assert.ok(result.entropy < Math.log2(result.support));
  close(result.lostBits, 2 - result.entropy);
  assert.deepEqual(result.preimageHistogram, [{ predecessors: 1, outputs: 1 }, { predecessors: 3, outputs: 1 }]);
});
test('rule 0 erases a uniformly distributed world after one tick', () => {
  const result = C.analyze(0, 5, 3);
  assert.deepEqual(result.series.map(s => s.support), [32, 1, 1, 1]);
  assert.deepEqual(result.series.map(s => s.entropy), [5, 0, 0, 0]);
});
test('a power-of-two rule-90 ring dies; an odd ring keeps all but one bit', () => {
  const even = C.analyze(90, 8, 5);
  assert.deepEqual(even.series.map(s => s.entropy), [8, 6, 4, 2, 0, 0]);
  const odd = C.analyze(90, 5, 5);
  assert.deepEqual(odd.series.map(s => s.entropy), [5, 4, 4, 4, 4, 4]);
});
test('rule 150 reversibility depends on divisibility by three', () => {
  const a = C.analyze(150, 4, 4);
  assert.deepEqual(a.series.map(s => s.entropy), [4, 4, 4, 4, 4]);
  const b = C.analyze(150, 6, 4);
  assert.deepEqual(b.series.map(s => s.entropy), [6, 4, 2, 2, 2]);
});
test('past finder returns exactly complementary states for odd rule 90', () => {
  const x = 5, n = 5, t = 3;
  const future = C.trajectory(x, n, 90, t).at(-1);
  const p = C.pasts(90, n, t, future);
  assert.equal(p.total, 2);
  assert.deepEqual(p.examples, [x, x ^ 31]);
  assert.deepEqual(p.knownBits, [null, null, null, null, null]);
});
test('unreachable future is distinguished from an ambiguous future', () => {
  const p = C.pasts(0, 4, 1, 1);
  assert.equal(p.total, 0);
  assert.deepEqual(p.examples, []);
  assert.equal(p.knownBits, null);
});
test('conditioning on one original bit unlocks odd rule 90', () => {
  const x = 5, n = 5, t = 2;
  const future = C.trajectory(x, n, 90, t).at(-1);
  const p = C.pasts(90, n, t, future, { mask: 1, value: 1 });
  assert.equal(p.total, 1);
  assert.deepEqual(p.examples, [5]);
});
test('a parity observation can preserve relations while erasing both individual bits', () => {
  const map = Uint32Array.from([0, 1, 1, 0]);
  assert.equal(typeof C.observableMemory, 'function', 'observableMemory is not implemented yet');
  close(C.observableMemory(map, 2, 1), 0);
  close(C.observableMemory(map, 2, 2), 0);
  close(C.observableMemory(map, 2, 3), 1);
});
test('odd rule 90 remembers adjacent XOR but no individual original cell', () => {
  const map = C.evolvedMap(90, 7, 6);
  close(C.observableMemory(map, 7, 1), 0);
  close(C.observableMemory(map, 7, 3), 1);
});
test('inputs reject fractional, out-of-range, and excessive enumeration requests', () => {
  for (const args of [[1, 0, 90], [1, 21, 90], [1, 4, 256], [-1, 4, 90], [16, 4, 90], [1, 4.5, 90]]) {
    assert.throws(() => C.step(...args), RangeError);
  }
  assert.throws(() => C.analyze(90, 20, 1000), RangeError);
  assert.throws(() => C.analyze(90, 5, -1), RangeError);
});

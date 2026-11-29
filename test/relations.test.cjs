'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.cjs');
const R = require('../src/relations.cjs');

function bruteRecoverable(map, mask) {
  const values = new Map();
  for (let x = 0; x < map.length; x++) {
    let parity = 0;
    for (let v = x & mask; v; v &= v - 1) parity ^= 1;
    if (values.has(map[x]) && values.get(map[x]) !== parity) return false;
    values.set(map[x], parity);
  }
  return true;
}
test('identity preserves all linear questions; a constant preserves none', () => {
  assert.equal(R.space(C.evolvedMap(204, 5, 4), 5).dimension, 5);
  assert.equal(R.space(C.evolvedMap(0, 5, 1), 5).dimension, 0);
});
test('parity keeps one linear relation, OR keeps no nonconstant linear relation', () => {
  const parity = R.space(Uint32Array.from([0, 1, 1, 0]), 2);
  assert.equal(parity.dimension, 1);
  assert.deepEqual(parity.basis, [3]);
  assert.equal(R.space(Uint32Array.from([0, 1, 1, 1]), 2).dimension, 0);
});
test('computed parity space equals direct fibre checking for every small rule', () => {
  for (let rule = 0; rule < 256; rule++) for (const t of [1, 3]) {
    const map = C.evolvedMap(rule, 6, t), space = R.space(map, 6);
    let count = 0;
    for (let mask = 0; mask < 64; mask++) {
      const recoverable = bruteRecoverable(map, mask);
      assert.equal(R.contains(space, mask), recoverable, `${rule}, ${t}, ${mask}`);
      if (recoverable) count++;
    }
    assert.equal(2 ** space.dimension, count);
  }
});
test('odd rule 90 preserves all pair XORs and no singleton', () => {
  const space = R.space(C.evolvedMap(90, 7, 5), 7);
  assert.equal(space.dimension, 6);
  for (let i = 0; i < 7; i++) {
    assert.equal(R.contains(space, 1 << i), false);
    for (let j = i + 1; j < 7; j++) assert.equal(R.contains(space, (1 << i) | (1 << j)), true);
  }
});
test('rule 90 can retain six bits while retaining no pairwise linear questions', () => {
  const space = R.space(C.evolvedMap(90, 16, 5), 16);
  assert.equal(space.dimension, 6);
  for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) assert.equal(R.contains(space, (1 << i) | (1 << j)), false);
  for (const mask of space.basis) assert.equal(R.contains(space, mask), true);
  assert.ok(space.basis.every(mask => mask.toString(2).replaceAll('0', '').length >= 4));
});
test('traffic rule 184 perfectly preserves global parity', () => {
  const space = R.space(C.evolvedMap(184, 10, 32), 10);
  assert.equal(R.contains(space, 1023), true);
  assert.ok(space.dimension >= 1);
});
test('weight enumerator counts all linear questions and their minimum order', () => {
  const identity = R.spectrum(R.space(C.evolvedMap(204, 5, 1), 5));
  assert.deepEqual(identity.weights, [1, 5, 10, 10, 5, 1]);
  assert.equal(identity.minimumOrder, 1);
  assert.equal(identity.nonconstantQuestions, 31);
  const hidden = R.spectrum(R.space(C.evolvedMap(90, 16, 5), 16));
  assert.equal(hidden.minimumOrder, 4);
  const late = R.spectrum(R.space(C.evolvedMap(90, 16, 7), 16));
  assert.equal(late.minimumOrder, 8);
  const erased = R.spectrum(R.space(C.evolvedMap(90, 16, 8), 16));
  assert.equal(erased.minimumOrder, null);
  assert.equal(erased.nonconstantQuestions, 0);
});
test('invalid state maps and question masks are rejected', () => {
  assert.throws(() => R.space([0, 1, 2], 2), RangeError);
  assert.throws(() => R.space([0, 1, 2, 4], 2), RangeError);
  const space = R.space([0, 1, 2, 3], 2);
  assert.throws(() => R.contains(space, 4), RangeError);
});

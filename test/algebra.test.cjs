'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const A = require('../src/algebra.cjs');
const C = require('../src/core.cjs');

test('rank elimination handles dependent, zero and identity columns', () => {
  assert.equal(A.rank([0n, 0n, 0n]), 0);
  assert.equal(A.rank([1n, 2n, 3n]), 2);
  assert.equal(A.rank([1n, 2n, 4n]), 3);
});
test('independently built additive maps agree with every 6-bit state', () => {
  for (const rule of [90, 150]) {
    const cols = A.columns(rule, 6);
    for (let x = 0; x < 64; x++) assert.equal(Number(A.apply(cols, BigInt(x))), C.step(x, 6, rule));
  }
});
test('linear ranks match exhaustive entropy for all small rings and times', () => {
  for (const rule of [90, 150]) for (let n = 1; n <= 10; n++) {
    const series = C.analyze(rule, n, 12).series;
    for (let t = 0; t <= 12; t++) {
      const actual = A.rank(A.power(A.columns(rule, n), t));
      assert.equal(actual, series[t].entropy, `rule ${rule}, n ${n}, t ${t}`);
      assert.equal(actual, A.expectedRank(rule, n, t), `formula rule ${rule}, n ${n}, t ${t}`);
    }
  }
});
test('large powers and rings check the formulas beyond enumerable worlds', () => {
  for (const rule of [90, 150]) for (const n of [15, 16, 17, 24, 31, 32, 33, 64, 65, 96, 127, 128]) {
    for (const t of [0, 1, 2, 4, 8, 16, 32, 64, 1000]) {
      assert.equal(A.rank(A.power(A.columns(rule, n), t)), A.expectedRank(rule, n, t), `${rule}, ${n}, ${t}`);
    }
  }
});
test('input limits reject unsupported nonlinear rules and invalid powers', () => {
  assert.throws(() => A.columns(30, 8), RangeError);
  assert.throws(() => A.columns(90, 0), RangeError);
  assert.throws(() => A.power([1n], -1), RangeError);
});

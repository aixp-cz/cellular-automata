'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.cjs');
const P = require('../src/prior.cjs');
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('identity retains exactly the entropy of a biased Bernoulli source', () => {
  const a = P.analyze(C.evolvedMap(204, 5, 3), 5, .1);
  close(a.initialEntropy, 5 * P.binaryEntropy(.1));
  close(a.currentEntropy, a.initialEntropy);
  close(a.pastUncertainty, 0);
  close(a.firstBitInformation, P.binaryEntropy(.1));
  close(a.mapAccuracy, 1);
});
test('constant output carries no information, but the prior supports an informed guess', () => {
  const a = P.analyze(C.evolvedMap(0, 5, 1), 5, .1);
  close(a.currentEntropy, 0);
  close(a.pastUncertainty, 5 * P.binaryEntropy(.1));
  close(a.firstBitInformation, 0);
  close(a.mapAccuracy, .9 ** 5);
});
test('hand-computed one-bit posterior is preserved under an erasing map', () => {
  const a = P.analyze(Uint32Array.from([0, 0]), 1, .25);
  close(a.pastUncertainty, P.binaryEntropy(.25));
  close(a.mapAccuracy, .75);
});
test('uniform weighted analysis agrees with all unweighted rules', () => {
  for (let rule = 0; rule < 256; rule++) {
    const map = C.evolvedMap(rule, 6, 3), a = P.analyze(map, 6, .5), b = C.distribution(map, 6);
    close(a.currentEntropy, b.entropy);
    close(a.pastUncertainty, 6 - b.entropy);
    close(a.firstBitInformation, C.observableMemory(map, 6, 1));
  }
});
test('independent complement-pair formula matches exact weighted enumeration', () => {
  const map = C.evolvedMap(90, 17, 3);
  for (const p of [0, .01, .1, .25, .4, .5, .6, .75, .9, .99, 1]) {
    const a = P.analyze(map, 17, p), b = P.complementPairs(17, p);
    close(a.pastUncertainty, b.pastUncertainty);
    close(a.mapAccuracy, b.mapAccuracy);
    close(a.firstBitInformation, P.binaryEntropy(p) - a.pastUncertainty);
  }
});
test('Bayesian confidence is not a proof of a unique past', () => {
  const map = C.evolvedMap(90, 17, 2), a = P.analyze(map, 17, .1);
  assert.ok(a.mapAccuracy > .999);
  assert.ok(a.pastUncertainty > 0);
  const x = 5, future = map[x];
  assert.equal(C.pasts(90, 17, 2, future).total, 2);
});
test('invalid priors and maps are rejected', () => {
  for (const p of [-.1, 1.1, NaN, Infinity]) assert.throws(() => P.analyze([0, 1], 1, p), RangeError);
  assert.throws(() => P.analyze([0, 1, 2], 2, .5), RangeError);
  assert.throws(() => P.complementPairs(16, .5), RangeError);
});

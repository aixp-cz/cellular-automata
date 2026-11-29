'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.cjs');
const G = require('../src/graph.cjs');
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('a chain ending at a fixed point loses everything after its maximum depth', () => {
  const result = G.analyze(Uint32Array.from([1, 2, 2, 2]), 2);
  assert.equal(result.maxDepth, 2);
  assert.equal(result.cycleCount, 1);
  assert.equal(result.cycleStates, 1);
  close(result.eventualEntropy, 0);
});
test('all-cycle maps preserve the entire uniform ensemble', () => {
  const result = G.analyze(Uint32Array.from([1, 0, 3, 2]), 2);
  assert.equal(result.maxDepth, 0);
  assert.equal(result.cycleCount, 2);
  assert.equal(result.cycleStates, 4);
  close(result.eventualEntropy, 2);
});
test('eventual phase probabilities are not made uniform over cycle states', () => {
  const result = G.analyze(Uint32Array.from([1, 0, 0, 0]), 2);
  assert.equal(result.cycleStates, 2);
  assert.equal(result.maxDepth, 1);
  close(result.eventualEntropy, -(0.25 * Math.log2(.25) + .75 * Math.log2(.75)));
  assert.ok(result.eventualEntropy < Math.log2(result.cycleStates));
});
test('cycle-phase entropy matches actual evolution beyond every transient', () => {
  for (let rule = 0; rule < 256; rule++) {
    const map = C.transitionMap(rule, 8), graph = G.analyze(map, 8);
    const evolved = C.evolvedMap(rule, 8, graph.maxDepth);
    close(graph.eventualEntropy, C.distribution(evolved, 8).entropy);
    assert.equal(graph.cycleStates, C.distribution(evolved, 8).support);
    const next = C.evolvedMap(rule, 8, graph.maxDepth + 1);
    close(graph.eventualEntropy, C.distribution(next, 8).entropy);
  }
});
test('invalid maps are rejected before graph traversal', () => {
  assert.throws(() => G.analyze([0,1,2],2), RangeError);
  assert.throws(() => G.analyze([0,1,2,4],2), RangeError);
});

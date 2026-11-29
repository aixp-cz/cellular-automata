'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.cjs');

// Deliberately scalar, separate from the production bit-parallel implementation.
function scalarStep(x, n, rule) {
  const cells = Array.from({ length: n }, (_, i) => (x >>> i) & 1);
  return cells.reduce((out, _, i) => {
    const pattern = cells[(i - 1 + n) % n] * 4 + cells[i] * 2 + cells[(i + 1) % n];
    return out + (((rule >>> pattern) & 1) * 2 ** i);
  }, 0);
}
test('all 256 rules match a separate scalar implementation on every ring of 1…8 cells', () => {
  for (let rule = 0; rule < 256; rule++) for (let n = 1; n <= 8; n++) {
    for (let x = 0; x < 2 ** n; x++) assert.equal(C.step(x, n, rule), scalarStep(x, n, rule), `${rule}, ${n}, ${x}`);
  }
});
test('deterministic ensemble entropy never increases, across all 256 rules', () => {
  for (let rule = 0; rule < 256; rule++) {
    const { series } = C.analyze(rule, 8, 24);
    for (let t = 1; t < series.length; t++) {
      assert.ok(series[t].entropy <= series[t - 1].entropy + 1e-10, `rule ${rule}, t ${t}`);
      assert.ok(series[t].support <= series[t - 1].support);
      assert.equal(series[t].preimageHistogram.reduce((s, h) => s + h.outputs * h.predecessors, 0), 256);
    }
  }
});

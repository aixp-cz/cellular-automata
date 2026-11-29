'use strict';
const fs = require('node:fs');
const path = require('node:path');
const C = require('../src/core.cjs');
const A = require('../src/algebra.cjs');
const root = path.resolve(__dirname, '..');
const ticks = 32;
const compact = ({ t, entropy, support, collisionProbability, maxPredecessors, memory }) => ({
  t, entropy, support, collisionProbability, maxPredecessors, ...(memory ? { memory } : {})
});
const started = performance.now();
const rules = [];
for (let rule = 0; rule < 256; rule++) {
  const result = C.analyze(rule, 10, ticks, { observables: [1, 3] });
  rules.push({ rule, n: 10, series: result.series.map(compact), oneStepHistogram: result.series[1].preimageHistogram });
}
const cases = [];
for (const rule of [90, 150]) for (let n = 3; n <= 17; n++) {
  const result = C.analyze(rule, n, ticks, { observables: [1, 3] });
  for (const point of result.series) {
    const algebraic = A.rank(A.power(A.columns(rule, n), point.t));
    if (Math.abs(point.entropy - algebraic) > 1e-10 || algebraic !== A.expectedRank(rule, n, point.t)) {
      throw new Error(`Independent check failed for ${rule}, ${n}, ${point.t}`);
    }
  }
  cases.push({ rule, n, series: result.series.map(compact) });
}
for (const rule of [0, 30, 54, 110, 170, 184, 204]) for (const n of [16, 17]) {
  cases.push({ rule, n, series: C.analyze(rule, n, ticks, { observables: [1, 3] }).series.map(compact) });
}
const data = {
  schemaVersion: 1,
  parameters: { atlasLength: 10, ticks, rules: 256, initialEnsemble: 'uniform over every binary state', boundary: 'periodic', observables: [1, 3] },
  rules,
  cases
};
fs.mkdirSync(path.join(root, 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'data/atlas.json'), JSON.stringify(data));
const rows = ['rule,n,t,entropy_bits,support,collision_probability,max_predecessors,original_bit_memory,adjacent_xor_memory'];
for (const entry of [...rules, ...cases]) for (const p of entry.series) {
  rows.push([entry.rule, entry.n, p.t, p.entropy, p.support, p.collisionProbability, p.maxPredecessors, ...p.memory].join(','));
}
fs.writeFileSync(path.join(root, 'data/measurements.csv'), rows.join('\n') + '\n');
const selected = [0, 30, 54, 90, 110, 150, 170, 184, 204].map(rule => {
  const s = rules[rule].series;
  return { rule, H1: s[1].entropy, H32: s[32].entropy, support32: s[32].support, bitMemory32: s[32].memory[0], relationMemory32: s[32].memory[1] };
});
const summary = {
  allRules: rules.length,
  additionalCases: cases.length,
  measuredPoints: (rules.length + cases.length) * (ticks + 1),
  independentAlgebraChecks: 30 * (ticks + 1),
  bijectiveOnLength10: rules.filter(r => r.series[1].support === 1024).map(r => r.rule),
  entropyZeroAt32OnLength10: rules.filter(r => r.series[32].entropy === 0).map(r => r.rule),
  selected
};
fs.writeFileSync(path.join(root, 'data/summary.json'), JSON.stringify(summary, null, 2) + '\n');
if (process.argv.includes('--verbose')) console.log(JSON.stringify(summary, null, 2));
console.log(`Atlas: ${summary.measuredPoints} points, ${summary.allRules} rules, ${summary.additionalCases} additional cases; ${summary.independentAlgebraChecks} independent rank checks; ${((performance.now()-started)/1000).toFixed(2)}s. Details: data/summary.json`);

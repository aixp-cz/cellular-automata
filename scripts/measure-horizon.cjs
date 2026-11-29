'use strict';
const fs = require('node:fs');
const path = require('node:path');
const C = require('../src/core.cjs');
const G = require('../src/graph.cjs');
const root = path.resolve(__dirname, '..');
const atlas = JSON.parse(fs.readFileSync(path.join(root, 'data/atlas.json'), 'utf8'));
const rules = atlas.rules.map(entry => {
  const graph = G.analyze(C.transitionMap(entry.rule, 10), 10), at32 = entry.series[32].entropy;
  const check = C.distribution(C.evolvedMap(entry.rule, 10, graph.maxDepth), 10);
  if (Math.abs(check.entropy - graph.eventualEntropy) > 1e-9 || check.support !== graph.cycleStates) throw new Error(`Horizon check failed for r${entry.rule}`);
  return { rule: entry.rule, ...graph, entropyAt32: at32, additionalLoss: Math.max(0, at32 - graph.eventualEntropy) };
});
const cases = [];
for (const rule of [0, 30, 54, 90, 110, 150, 184, 204]) for (const n of [16, 17]) {
  const graph = G.analyze(C.transitionMap(rule, n), n);
  const entry = atlas.cases.find(e => e.rule === rule && e.n === n);
  const at32 = entry.series[32].entropy;
  cases.push({ rule, ...graph, entropyAt32: at32, additionalLoss: Math.max(0, at32 - graph.eventualEntropy) });
}
const result = { schemaVersion: 1, criterion: 'eventual uniform-initial ensemble entropy from cycle-phase masses, not uniform cycle counting', rules, cases };
fs.writeFileSync(path.join(root, 'data/horizon.json'), JSON.stringify(result, null, 2) + '\n');
const summary = {
  notSettledAt32: rules.filter(r => r.maxDepth > 32).length,
  largestDepth: Math.max(...rules.map(r => r.maxDepth)),
  greatestAdditionalLoss: [...rules].sort((a,b) => b.additionalLoss-a.additionalLoss).slice(0,6),
  selectedLargeRings: cases.filter(e => [30,54,110].includes(e.rule))
};
if (process.argv.includes('--verbose')) console.log(JSON.stringify(summary, null, 2));
console.log(`Horizon: 256 small and 16 larger graphs; ${summary.notSettledAt32} length-10 rules still forget after step 32; maximum transient ${summary.largestDepth}. Details: data/horizon.json`);

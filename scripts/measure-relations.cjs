'use strict';
const fs = require('node:fs');
const path = require('node:path');
const C = require('../src/core.cjs');
const R = require('../src/relations.cjs');
const root = path.resolve(__dirname, '..');
const rules = [];
for (let rule = 0; rule < 256; rule++) {
  const map = C.evolvedMap(rule, 10, 32), space = R.space(map, 10), spectrum = R.spectrum(space);
  const entropy = C.distribution(map, 10).entropy;
  rules.push({ rule, n: 10, t: 32, entropy, dimension: space.dimension, ...spectrum });
}
const hidden = [];
for (let t = 0; t <= 8; t++) {
  const map = C.evolvedMap(90, 16, t), space = R.space(map, 16), spectrum = R.spectrum(space);
  let pairs = 0;
  for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) if (R.contains(space, (1 << i) | (1 << j))) pairs++;
  hidden.push({ t, entropy: C.distribution(map, 16).entropy, dimension: space.dimension, recoverablePairs: pairs, ...spectrum });
}
const result = { schemaVersion: 1, criterion: 'perfect recoverability of initial parity questions from the complete current state', rules, hidden };
fs.writeFileSync(path.join(root, 'data/relations.json'), JSON.stringify(result, null, 2) + '\n');
const summary = {
  rulesWithNoPerfectNonconstantParity: rules.filter(r => r.dimension === 0).length,
  noPerfectParityButEntropyOverFive: rules.filter(r => !r.dimension && r.entropy > 5).length,
  selected: rules.filter(r => [30, 90, 110, 150, 184, 204].includes(r.rule)),
  hidden
};
if (process.argv.includes('--verbose')) console.log(JSON.stringify(summary, null, 2));
console.log(`Relations: 256 rules, ${summary.rulesWithNoPerfectNonconstantParity} without a perfect nonconstant parity; ${summary.noPerfectParityButEntropyOverFive} of those retain over 5 bits. Details: data/relations.json`);

'use strict';
const fs = require('node:fs');
const path = require('node:path');
const C = require('../src/core.cjs');
const P = require('../src/prior.cjs');
const root = path.resolve(__dirname, '..');
const map = C.evolvedMap(90, 17, 8), points = [];
for (let i = 0; i <= 100; i++) {
  const p = i / 100, point = P.analyze(map, 17, p), independent = P.complementPairs(17, p);
  if (Math.abs(point.pastUncertainty - independent.pastUncertainty) > 1e-9 || Math.abs(point.mapAccuracy - independent.mapAccuracy) > 1e-9) throw new Error(`Prior check failed at p=${p}`);
  points.push(point);
}
fs.writeFileSync(path.join(root, 'data/prior.json'), JSON.stringify({ rule: 90, n: 17, t: 8, source: 'independent Bernoulli(p) initial cells', points }, null, 2) + '\n');
const columns = ['p', 'initialEntropy', 'currentEntropy', 'pastUncertainty', 'firstBitInformation', 'mapAccuracy'];
fs.writeFileSync(path.join(root, 'data/prior.csv'), [columns.join(','), ...points.map(p => columns.map(c => p[c]).join(','))].join('\n') + '\n');
if (process.argv.includes('--verbose')) console.log(JSON.stringify(points.filter(p => [0, .1, .25, .4, .5].includes(p.p)), null, 2));
console.log('Prior: 101 weighted points match the independent complement-pair formula. Details: data/prior.json');

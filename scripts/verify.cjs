'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const C = require('../src/core.cjs');
const A = require('../src/algebra.cjs');
const R = require('../src/relations.cjs');
const P = require('../src/prior.cjs');
const G = require('../src/graph.cjs');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const parse = file => JSON.parse(read(file));
const close = (actual, expected, label, epsilon = 1e-9) => assert.ok(Math.abs(actual - expected) <= epsilon, `${label}: ${actual} != ${expected}`);
const report = { node: process.version, checks: [], numericalPoints: 0, algebraChecks: 0, relationCases: 0, priorCases: 0, graphCases: 0, directGraphChecks: 0, directStateSteps: 0 };

const manifest = parse('data/manifest.json');
for (const [file, hash] of Object.entries(manifest)) {
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex'), hash, `Changed artifact: ${file}; rebuild first`);
}
report.checks.push(`${Object.keys(manifest).length} artifact hashes match the build manifest`);
const atlas = parse('data/atlas.json');
assert.equal(atlas.rules.length, 256);
assert.equal(atlas.cases.length, 44);
assert.deepEqual(atlas.rules.map(r => r.rule), Array.from({ length: 256 }, (_, i) => i));
for (const entry of [...atlas.rules, ...atlas.cases]) {
  const recomputed = C.analyze(entry.rule, entry.n, 32, { observables: [1, 3] });
  assert.equal(entry.series.length, 33);
  for (const point of entry.series) {
    const other = recomputed.series[point.t], label = `r${entry.rule}/n${entry.n}/t${point.t}`;
    assert.equal(point.support, other.support, `support ${label}`);
    assert.equal(point.maxPredecessors, other.maxPredecessors, `predecessors ${label}`);
    for (const field of ['entropy', 'collisionProbability']) close(point[field], other[field], `${field} ${label}`);
    for (let i = 0; i < 2; i++) close(point.memory[i], other.memory[i], `observable ${i} ${label}`);
    assert.ok(point.entropy >= -1e-9 && point.entropy <= entry.n + 1e-9, label);
    assert.ok(point.entropy <= Math.log2(point.support) + 1e-9, `support bound ${label}`);
    assert.ok(point.entropy >= -Math.log2(point.collisionProbability) - 1e-9, `Renyi bound ${label}`);
    if (point.t) assert.ok(point.entropy <= entry.series[point.t - 1].entropy + 1e-9, `monotonicity ${label}`);
    if ([90, 150].includes(entry.rule)) {
      close(point.entropy, A.rank(A.power(A.columns(entry.rule, entry.n), point.t)), `independent rank ${label}`);
      report.algebraChecks++;
    }
    report.numericalPoints++;
  }
  if (entry.oneStepHistogram) {
    assert.equal(entry.oneStepHistogram.reduce((s, h) => s + h.predecessors * h.outputs, 0), 2 ** entry.n);
    assert.equal(entry.oneStepHistogram.reduce((s, h) => s + h.outputs, 0), entry.series[1].support);
  }
}
report.checks.push('All stored ensemble measurements recompute and satisfy entropy bounds');
const csv = read('data/measurements.csv').trim().split('\n');
assert.equal(csv.length, report.numericalPoints + 1);
let rowIndex = 1;
for (const entry of [...atlas.rules, ...atlas.cases]) for (const point of entry.series) {
  const values = csv[rowIndex++].split(',').map(Number);
  assert.deepEqual(values, [entry.rule, entry.n, point.t, point.entropy, point.support, point.collisionProbability, point.maxPredecessors, ...point.memory]);
}
report.checks.push('CSV contains the same 9,900 points as the JSON atlas');

const relations = parse('data/relations.json');
for (const entry of [...relations.rules, ...relations.hidden.map(p => ({ ...p, rule: 90, n: 16 }))]) {
  const map = C.evolvedMap(entry.rule, entry.n, entry.t), space = R.space(map, entry.n), spectrum = R.spectrum(space);
  assert.equal(entry.dimension, space.dimension);
  assert.equal(entry.minimumOrder, spectrum.minimumOrder);
  assert.equal(entry.nonconstantQuestions, spectrum.nonconstantQuestions);
  assert.deepEqual(entry.weights, spectrum.weights);
  close(entry.entropy, C.distribution(map, entry.n).entropy, 'relation entropy');
  report.relationCases++;
}
report.checks.push('All relation-space dimensions and weight spectra recompute');

const prior = parse('data/prior.json'), priorMap = C.evolvedMap(90, 17, 8);
assert.equal(prior.points.length, 101);
for (const point of prior.points) {
  const actual = P.analyze(priorMap, 17, point.p), closed = P.complementPairs(17, point.p);
  for (const key of ['initialEntropy', 'currentEntropy', 'pastUncertainty', 'firstBitInformation', 'mapAccuracy']) close(point[key], actual[key], `prior p=${point.p} ${key}`);
  close(point.pastUncertainty, closed.pastUncertainty, 'independent prior uncertainty');
  close(point.mapAccuracy, closed.mapAccuracy, 'independent prior MAP accuracy');
  close(point.currentEntropy + point.pastUncertainty, point.initialEntropy, 'weighted entropy chain rule');
  report.priorCases++;
}
report.checks.push('All 101 prior points match enumeration, independent pair formula, and the chain rule');
const horizon = parse('data/horizon.json');
for (const entry of [...horizon.rules, ...horizon.cases]) {
  const actual = G.analyze(C.transitionMap(entry.rule, entry.n), entry.n);
  for (const key of ['maxDepth', 'cycleCount', 'cycleStates', 'largestCycle', 'largestBasin']) assert.equal(entry[key], actual[key]);
  close(entry.eventualEntropy, actual.eventualEntropy, 'eventual entropy');
  assert.ok(entry.entropyAt32 + 1e-9 >= entry.eventualEntropy);
  if (process.argv.includes('--deep')) {
    const map = C.transitionMap(entry.rule, entry.n);
    const destinations = Uint32Array.from({ length: map.length }, (_, x) => x);
    for (let t = 0; t < entry.maxDepth; t++) for (let x = 0; x < map.length; x++) destinations[x] = map[destinations[x]];
    const distribution = C.distribution(destinations, entry.n);
    close(distribution.entropy, entry.eventualEntropy, `direct long evolution r${entry.rule}/n${entry.n}`);
    assert.equal(distribution.support, entry.cycleStates);
    report.directGraphChecks++;
    report.directStateSteps += map.length * entry.maxDepth;
  }
  report.graphCases++;
}
report.checks.push('All 272 finite transition graphs match stored depths, cycles, and eventual entropy');
if (process.argv.includes('--deep')) report.checks.push('Every graph also matched direct full-ensemble evolution through its complete maximum transient');

const html = read('lab.html');
assert.ok(!/\/\*__(?:STYLE|CORE|DATA|APP|RELATIONS)__\*\//.test(html), 'Unresolved build marker');
assert.ok(!/<script\b[^>]*\bsrc\s*=/i.test(html), 'Runtime script dependency');
for (const file of ['src/core.cjs', 'src/relations.cjs', 'web/app.js', 'web/style.css']) assert.ok(html.includes(read(file)), `Stale embedded source ${file}`);
const embeddedData = html.match(/<script id="data-source" type="application\/json">([\s\S]*?)<\/script>/);
assert.deepEqual(JSON.parse(embeddedData[1]), atlas);
for (const script of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
  if (!script[1].includes('application/json')) new vm.Script(script[2]);
}
report.checks.push('Offline HTML embeds the current sources and data; all scripts parse');
fs.mkdirSync(path.join(root, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(root, 'evidence/verification.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));

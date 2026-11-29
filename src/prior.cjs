'use strict';
function checkProbability(p) {
  if (!Number.isFinite(p) || p < 0 || p > 1) throw new RangeError('Probability must lie in [0,1]');
}
function binaryEntropy(p) {
  checkProbability(p);
  return p === 0 || p === 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
}
function popcount(x) {
  let n = 0;
  for (; x; x &= x - 1) n++;
  return n;
}
function analyze(destinations, n, p) {
  checkProbability(p);
  if (!Number.isInteger(n) || n < 1 || n > 20 || destinations.length !== 2 ** n) throw new RangeError('Expected a complete map on 1…20 bits');
  const weights = Array.from({ length: n + 1 }, (_, k) => p ** k * (1 - p) ** (n - k));
  const mass = new Float64Array(destinations.length), ones = new Float64Array(destinations.length), maximum = new Float64Array(destinations.length);
  let normalization = 0;
  for (let x = 0; x < destinations.length; x++) {
    const y = destinations[x];
    if (!Number.isInteger(y) || y < 0 || y >= destinations.length) throw new RangeError('Invalid map destination');
    const w = weights[popcount(x)];
    normalization += w; mass[y] += w; if (x & 1) ones[y] += w;
    maximum[y] = Math.max(maximum[y], w);
  }
  let currentEntropy = 0, pastUncertainty = 0, firstBitConditional = 0, mapAccuracy = 0;
  for (let y = 0; y < mass.length; y++) {
    if (!mass[y]) continue;
    const py = mass[y] / normalization;
    currentEntropy -= py * Math.log2(py);
    const q = Math.max(0, Math.min(1, ones[y] / mass[y]));
    firstBitConditional += py * binaryEntropy(q);
    mapAccuracy += maximum[y] / normalization;
  }
  for (let x = 0; x < destinations.length; x++) {
    const w = weights[popcount(x)];
    if (w) pastUncertainty += w / normalization * Math.log2(mass[destinations[x]] / w);
  }
  return {
    n, p, initialEntropy: n * binaryEntropy(p), currentEntropy: Math.max(0, currentEntropy),
    pastUncertainty: Math.max(0, pastUncertainty),
    firstBitInformation: Math.max(0, binaryEntropy(p) - firstBitConditional),
    mapAccuracy: Math.min(1, mapAccuracy), normalization
  };
}
// Independent closed calculation: pair each string with its complement and
// group the pairs by the smaller Hamming weight. Does not inspect a CA map.
function complementPairs(n, p) {
  checkProbability(p);
  if (!Number.isInteger(n) || n < 1 || n > 127 || n % 2 === 0) throw new RangeError('Expected odd n in 1…127');
  let combinations = 1, mass = 0, pastUncertainty = 0, mapAccuracy = 0;
  for (let k = 0; k < n / 2; k++) {
    const a = p ** k * (1 - p) ** (n - k), b = p ** (n - k) * (1 - p) ** k;
    const pairMass = a + b;
    if (pairMass) {
      mass += combinations * pairMass;
      pastUncertainty += combinations * pairMass * binaryEntropy(a / pairMass);
      mapAccuracy += combinations * Math.max(a, b);
    }
    combinations *= (n - k) / (k + 1);
  }
  return { pastUncertainty: pastUncertainty / mass, mapAccuracy: Math.min(1, mapAccuracy / mass) };
}
module.exports = { analyze, binaryEntropy, complementPairs };

(function (host) {
  'use strict';
  function parity(v) {
    let p = 0;
    while (v) { p ^= 1; v &= v - 1; }
    return p;
  }
  // A parity question is recoverable iff it is constant on each fibre of F^t.
  // Thus its mask must annihilate the span of every within-fibre difference.
  function space(destinations, n) {
    if (!Number.isInteger(n) || n < 1 || n > 20 || destinations.length !== 2 ** n) throw new RangeError('Expected a complete map on 1…20 bits');
    for (const y of destinations) if (!Number.isInteger(y) || y < 0 || y >= destinations.length) throw new RangeError('Invalid map destination');
    const representatives = new Int32Array(destinations.length).fill(-1);
    const pivots = new Uint32Array(n);
    let ambiguityRank = 0;
    for (let x = 0; x < destinations.length; x++) {
      const y = destinations[x];
      if (representatives[y] < 0) { representatives[y] = x; continue; }
      let difference = x ^ representatives[y];
      while (difference) {
        const pivot = 31 - Math.clz32(difference);
        if (pivots[pivot]) difference ^= pivots[pivot];
        else { pivots[pivot] = difference; ambiguityRank++; break; }
      }
      if (ambiguityRank === n) break;
    }
    const basis = [];
    for (let free = 0; free < n; free++) {
      if (pivots[free]) continue;
      let mask = 1 << free;
      for (let pivot = 0; pivot < n; pivot++) {
        if (pivots[pivot] && parity(pivots[pivot] & mask)) mask |= 1 << pivot;
      }
      basis.push(mask);
    }
    return { n, ambiguityRank, dimension: basis.length, basis, ambiguityBasis: [...pivots].filter(Boolean) };
  }
  function contains(result, mask) {
    if (!Number.isInteger(mask) || mask < 0 || mask >= 2 ** result.n) throw new RangeError('Invalid parity mask');
    return result.ambiguityBasis.every(row => parity(mask & row) === 0);
  }
  function spectrum(result) {
    const weights = Array(result.n + 1).fill(0);
    const codewords = new Uint32Array(2 ** result.dimension);
    weights[0] = 1;
    for (let i = 1; i < codewords.length; i++) {
      const lowest = i & -i, index = 31 - Math.clz32(lowest);
      const mask = codewords[i ^ lowest] ^ result.basis[index];
      codewords[i] = mask;
      let weight = 0;
      for (let v = mask; v; v &= v - 1) weight++;
      weights[weight]++;
    }
    const first = weights.findIndex((count, weight) => weight > 0 && count > 0);
    return { weights, minimumOrder: first < 0 ? null : first, nonconstantQuestions: codewords.length - 1 };
  }
  const api = { space, contains, spectrum };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else host.RetentionRelations = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

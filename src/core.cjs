/* Same source is loaded in Node and embedded in the offline browser build. */
(function (host) {
  'use strict';
  const MAX_WORK = 32_000_000;

  function validate(rule, n, ticks = 0) {
    if (!Number.isInteger(rule) || rule < 0 || rule > 255) throw new RangeError('Rule must be an integer in 0…255');
    if (!Number.isInteger(n) || n < 1 || n > 20) throw new RangeError('Ring length must be an integer in 1…20');
    if (!Number.isInteger(ticks) || ticks < 0 || ticks > 4096) throw new RangeError('Ticks must be an integer in 0…4096');
  }
  function validateState(state, n) {
    if (!Number.isInteger(state) || state < 0 || state >= 2 ** n) throw new RangeError('State is outside this ring');
  }
  function checkWork(n, ticks) {
    if (2 ** n * (ticks + 1) > MAX_WORK) throw new RangeError('Exact enumeration exceeds the 32 million state-step budget');
  }
  function stepRaw(state, n, rule) {
    const mask = (1 << n) - 1;
    const left = ((state << 1) | (state >>> (n - 1))) & mask;
    const right = ((state >>> 1) | (state << (n - 1))) & mask;
    let out = 0;
    for (let pattern = 0; pattern < 8; pattern++) {
      if ((rule >>> pattern) & 1) {
        out |= (pattern & 4 ? left : ~left) & (pattern & 2 ? state : ~state) & (pattern & 1 ? right : ~right);
      }
    }
    return out & mask;
  }
  function step(state, n, rule) {
    validate(rule, n);
    validateState(state, n);
    return stepRaw(state, n, rule);
  }
  function transitionMap(rule, n) {
    validate(rule, n);
    const map = new Uint32Array(2 ** n);
    for (let x = 0; x < map.length; x++) map[x] = stepRaw(x, n, rule);
    return map;
  }
  function trajectory(initial, n, rule, ticks) {
    validate(rule, n, ticks);
    validateState(initial, n);
    const states = [initial];
    for (let t = 0; t < ticks; t++) states.push(stepRaw(states.at(-1), n, rule));
    return states;
  }
  function distribution(destinations, n) {
    validate(0, n);
    const size = 2 ** n;
    if (destinations.length !== size) throw new RangeError('Expected exactly 2^n equally weighted initial states');
    const counts = new Uint32Array(size);
    for (const y of destinations) {
      validateState(y, n);
      counts[y]++;
    }
    let entropy = 0, support = 0, collisionProbability = 0, maxPredecessors = 0;
    const histogram = new Map();
    for (const count of counts) {
      if (!count) continue;
      support++;
      const p = count / size;
      entropy -= p * Math.log2(p);
      collisionProbability += p * p;
      maxPredecessors = Math.max(maxPredecessors, count);
      histogram.set(count, (histogram.get(count) || 0) + 1);
    }
    return {
      entropy: entropy === 0 ? 0 : entropy,
      lostBits: n - entropy,
      support,
      unreachable: size - support,
      collisionProbability,
      maxPredecessors,
      preimageHistogram: [...histogram].sort((a, b) => a[0] - b[0]).map(([predecessors, outputs]) => ({ predecessors, outputs }))
    };
  }
  function evolvedMap(rule, n, ticks) {
    validate(rule, n, ticks);
    checkWork(n, ticks);
    const transition = transitionMap(rule, n);
    const destinations = Uint32Array.from({ length: 2 ** n }, (_, x) => x);
    for (let t = 0; t < ticks; t++) {
      for (let x = 0; x < destinations.length; x++) destinations[x] = transition[destinations[x]];
    }
    return destinations;
  }
  function analyze(rule, n, ticks, options = {}) {
    validate(rule, n, ticks);
    checkWork(n, ticks);
    const transition = transitionMap(rule, n);
    const destinations = Uint32Array.from({ length: 2 ** n }, (_, x) => x);
    const series = [];
    for (let t = 0; t <= ticks; t++) {
      const point = { t, ...distribution(destinations, n) };
      if (options.observables) point.memory = options.observables.map(mask => observableMemory(destinations, n, mask));
      series.push(point);
      if (t < ticks) {
        for (let x = 0; x < destinations.length; x++) destinations[x] = transition[destinations[x]];
      }
    }
    return { rule, n, ticks, series };
  }
  // Mutual information I(parity(mask & X_0); X_t), in bits. The input parity
  // is a fair bit for any nonempty mask under our uniform initial ensemble.
  function observableMemory(destinations, n, mask) {
    validate(0, n);
    validateState(mask, n);
    const size = 2 ** n;
    if (destinations.length !== size) throw new RangeError('Expected exactly 2^n initial states');
    if (mask === 0) return 0;
    const counts = new Uint32Array(size), ones = new Uint32Array(size);
    for (let x = 0; x < size; x++) {
      const y = destinations[x];
      validateState(y, n);
      counts[y]++;
      let bits = x & mask, parity = 0;
      while (bits) { parity ^= 1; bits &= bits - 1; }
      ones[y] += parity;
    }
    let conditional = 0;
    for (let y = 0; y < size; y++) {
      if (!ones[y] || ones[y] === counts[y]) continue;
      const p = ones[y] / counts[y];
      conditional += (counts[y] / size) * (-p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
    }
    return Math.max(0, Math.min(1, 1 - conditional));
  }
  function pasts(rule, n, ticks, future, options = {}) {
    validate(rule, n, ticks);
    validateState(future, n);
    const { mask = 0, value = 0, limit = 12 } = options;
    validateState(mask, n);
    validateState(value, n);
    if (!Number.isInteger(limit) || limit < 0 || limit > 1024) throw new RangeError('Example limit must be an integer in 0…1024');
    const destinations = evolvedMap(rule, n, ticks);
    const examples = [];
    let total = 0, allOnes = (1 << n) - 1, anyOnes = 0;
    for (let x = 0; x < destinations.length; x++) {
      if (destinations[x] !== future || (x & mask) !== (value & mask)) continue;
      total++;
      if (examples.length < limit) examples.push(x);
      allOnes &= x;
      anyOnes |= x;
    }
    const knownBits = total ? Array.from({ length: n }, (_, i) => {
      if ((allOnes >>> i) & 1) return 1;
      if (!((anyOnes >>> i) & 1)) return 0;
      return null;
    }) : null;
    return { total, examples, knownBits };
  }
  const api = { step, transitionMap, trajectory, distribution, evolvedMap, analyze, pasts, observableMemory };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else host.Automata = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

'use strict';
function analyze(map, n) {
  if (!Number.isInteger(n) || n < 1 || n > 20 || map.length !== 2 ** n) throw new RangeError('Expected a complete map on 1…20 bits');
  const size = map.length, indegree = new Uint32Array(size);
  for (const y of map) {
    if (!Number.isInteger(y) || y < 0 || y >= size) throw new RangeError('Invalid graph edge');
    indegree[y]++;
  }
  const removed = new Uint32Array(size);
  let read = 0, written = 0;
  for (let x = 0; x < size; x++) if (!indegree[x]) removed[written++] = x;
  while (read < written) {
    const next = map[removed[read++]];
    if (--indegree[next] === 0) removed[written++] = next;
  }
  const cycleId = new Int32Array(size).fill(-1), phase = new Uint32Array(size), depth = new Uint32Array(size);
  const nodes = new Uint32Array(size), starts = [], lengths = [];
  let cycleStates = 0, largestCycle = 0;
  for (let x = 0; x < size; x++) {
    if (!indegree[x] || cycleId[x] >= 0) continue;
    const id = starts.length;
    starts.push(cycleStates);
    let next = x, length = 0;
    do {
      cycleId[next] = id; phase[next] = length++;
      nodes[cycleStates++] = next; next = map[next];
    } while (next !== x);
    lengths.push(length); largestCycle = Math.max(largestCycle, length);
  }
  let maxDepth = 0;
  for (let i = written - 1; i >= 0; i--) {
    const x = removed[i], next = map[x], id = cycleId[next];
    cycleId[x] = id;
    phase[x] = (phase[next] + lengths[id] - 1) % lengths[id];
    depth[x] = depth[next] + 1;
    maxDepth = Math.max(maxDepth, depth[x]);
  }
  // At any time beyond maxDepth, each component simply rotates these phase
  // masses. Rotation changes labels, never entropy. Do not uniformize cycles.
  const counts = new Uint32Array(size), basinSizes = new Uint32Array(starts.length);
  for (let x = 0; x < size; x++) {
    const id = cycleId[x];
    counts[nodes[starts[id] + phase[x]]]++;
    basinSizes[id]++;
  }
  let eventualEntropy = 0, largestBasin = 0;
  for (const c of counts) if (c) { const p = c / size; eventualEntropy -= p * Math.log2(p); }
  for (const c of basinSizes) largestBasin = Math.max(largestBasin, c);
  const histogram = new Map();
  for (const length of lengths) histogram.set(length, (histogram.get(length) || 0) + 1);
  return {
    n, maxDepth, cycleCount: starts.length, cycleStates, largestCycle, largestBasin,
    eventualEntropy: Math.max(0, eventualEntropy),
    cycleLengthHistogram: [...histogram].sort((a,b) => a[0]-b[0]).map(([length,cycles]) => ({length,cycles}))
  };
}
module.exports = { analyze };

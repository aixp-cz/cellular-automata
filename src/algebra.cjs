'use strict';

// Independent description: columns are images of basis vectors. No production
// stepper or truth-table code is used here. BigInt allows rings up to 256 cells.
function check(rule, n) {
  if (![90, 150].includes(rule)) throw new RangeError('Only additive rules 90 and 150 are supported');
  if (!Number.isInteger(n) || n < 1 || n > 256) throw new RangeError('Expected a ring length in 1…256');
}
function columns(rule, n) {
  check(rule, n);
  return Array.from({ length: n }, (_, i) => {
    let out = (1n << BigInt((i - 1 + n) % n)) ^ (1n << BigInt((i + 1) % n));
    if (rule === 150) out ^= 1n << BigInt(i);
    return out;
  });
}
function apply(cols, x) {
  let out = 0n;
  for (let i = 0; i < cols.length; i++) if ((x >> BigInt(i)) & 1n) out ^= cols[i];
  return out;
}
function compose(a, b) {
  return b.map(column => apply(a, column));
}
function power(cols, exponent) {
  if (!Number.isSafeInteger(exponent) || exponent < 0) throw new RangeError('Expected a nonnegative safe integer exponent');
  let result = cols.map((_, i) => 1n << BigInt(i)), base = cols;
  while (exponent > 0) {
    if (exponent % 2) result = compose(base, result);
    exponent = Math.floor(exponent / 2);
    if (exponent) base = compose(base, base);
  }
  return result;
}
function rank(cols) {
  const basis = new Map();
  for (let v of cols) {
    while (v) {
      const pivot = v.toString(2).length - 1;
      if (basis.has(pivot)) v ^= basis.get(pivot);
      else { basis.set(pivot, v); break; }
    }
  }
  return basis.size;
}
function expectedRank(rule, n, ticks) {
  check(rule, n);
  if (!Number.isSafeInteger(ticks) || ticks < 0) throw new RangeError('Expected nonnegative ticks');
  let odd = n, d = 1;
  while (odd % 2 === 0) { odd /= 2; d *= 2; }
  if (rule === 90) return n - Math.min(2 * ticks, d);
  return n % 3 ? n : n - 2 * Math.min(ticks, d);
}
module.exports = { columns, apply, compose, power, rank, expectedRank };

'use strict';
// Minimum Hamming weight in <(1+z)^i> modulo z^n+1, n a power of two.
function idealDistance(n, i) {
  if (i === 0) return 1;
  if (i >= n) return null; // zero code: no nonconstant question
  if (i <= n / 2) return 2;
  return 2 * idealDistance(n / 2, i - n / 2);
}
function minimumOrder90(n, t) {
  if (!Number.isInteger(n) || n < 1 || n > 2 ** 20 || (n & (n - 1))) throw new RangeError('Expected a power-of-two ring length in 1…2^20');
  if (!Number.isSafeInteger(t) || t < 0) throw new RangeError('Expected nonnegative safe integer time');
  if (t >= n / 2) return null;
  return idealDistance(n, 2 * t);
}
module.exports = { minimumOrder90 };

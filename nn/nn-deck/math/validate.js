/* NN.validate — shared input validation. Every public maths function that can be
   given malformed input calls one of these and throws a descriptive Error instead of
   silently returning NaN, 0 or a wrong-shaped result.                               */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const fail = (where, msg) => { throw new Error(`${where}: ${msg}`); };
  const V = {
    fail,
    number(where, name, v) { if (typeof v !== 'number' || !Number.isFinite(v)) fail(where, `${name} must be a finite number (got ${v})`); return v; },
    vector(where, name, v, len) {
      if (!Array.isArray(v)) fail(where, `${name} must be an array`);
      if (!v.length) fail(where, `${name} is empty`);
      if (len != null && v.length !== len) fail(where, `${name} has length ${v.length}, expected ${len}`);
      v.forEach((x, i) => { if (typeof x !== 'number' || !Number.isFinite(x)) fail(where, `${name}[${i}] must be a finite number (got ${x})`); });
      return v;
    },
    matrix(where, name, M, rows, cols) {
      if (!Array.isArray(M) || !M.length) fail(where, `${name} must be a non-empty matrix`);
      if (!Array.isArray(M[0])) fail(where, `${name} must be a matrix (array of rows)`);
      const c = M[0].length;
      M.forEach((r, i) => { if (!Array.isArray(r) || r.length !== c) fail(where, `${name} row ${i} has ${r && r.length} columns, expected ${c} (ragged matrix)`); V.vector(where, `${name}[${i}]`, r); });
      if (rows != null && M.length !== rows) fail(where, `${name} has ${M.length} rows, expected ${rows}`);
      if (cols != null && c !== cols) fail(where, `${name} has ${c} columns, expected ${cols}`);
      return M;
    },
    sameLength(where, a, b, an = 'y', bn = 'ŷ') { if (a.length !== b.length) fail(where, `${an} has length ${a.length} but ${bn} has length ${b.length}`); },
    /** probability vector: non-negative, sums to 1 */
    distribution(where, name, p, len, tol = 1e-6) {
      V.vector(where, name, p, len);
      p.forEach((x, i) => { if (x < 0 || x > 1) fail(where, `${name}[${i}] = ${x} is not a probability in [0, 1]`); });
      const s = p.reduce((a, b) => a + b, 0);
      if (Math.abs(s - 1) > tol) fail(where, `${name} sums to ${s}, expected 1`);
      return p;
    },
    /** class index in {0, …, K−1}, or a target distribution of length K → returns the distribution */
    classTarget(where, target, K) {
      if (typeof target === 'number') {
        if (!Number.isInteger(target)) fail(where, `class index ${target} must be an integer`);
        if (target < 0 || target >= K) fail(where, `class index ${target} is out of range 0…${K - 1}`);
        return Array.from({ length: K }, (_, k) => (k === target ? 1 : 0));
      }
      if (Array.isArray(target)) return V.distribution(where, 'target distribution', target, K, 1e-9);
      return fail(where, 'target must be a class index or a target distribution');
    },
    /** binary target in [0, 1] (0/1 labels or soft labels) */
    binaryTarget(where, y) { V.number(where, 'target y', y); if (y < 0 || y > 1) fail(where, `binary target ${y} must lie in [0, 1]`); return y; },
    probability(where, p) { V.number(where, 'probability p', p); if (p < 0 || p > 1) fail(where, `probability ${p} must lie in [0, 1]`); return p; },
    positive(where, name, v) { V.number(where, name, v); if (!(v > 0)) fail(where, `${name} must be > 0 (got ${v})`); return v; },
    unitInterval(where, name, v) { V.number(where, name, v); if (!(v >= 0 && v < 1)) fail(where, `${name} must satisfy 0 ≤ ${name} < 1 (got ${v})`); return v; },
  };
  NN.validate = V;
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);

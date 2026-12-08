/* NN.part01 — extra mathematics needed only by Part 1 (The learning problem).
   Pure functions, no DOM. Every function validates its inputs (NN.validate) and is tested in tests/part01.test.cjs. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const M = NN.part01 = NN.part01 || {};
  const V = () => NN.validate;
  const pairs = (where, X, Y) => { V().vector(where, 'x', X); V().vector(where, 'y', Y); V().sameLength(where, X, Y, 'x', 'y'); };
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

  /** Pearson correlation r = Σ(x−x̄)(y−ȳ) / √(Σ(x−x̄)² Σ(y−ȳ)²), −1 ≤ r ≤ 1.
      Returns null when either variable has no spread (r is undefined then). */
  M.correlation = function (X, Y) {
    pairs('part01.correlation', X, Y);
    if (X.length < 2) V().fail('part01.correlation', 'needs at least 2 points');
    const mx = mean(X), my = mean(Y);
    let sxy = 0, sxx = 0, syy = 0;
    X.forEach((x, i) => { const dx = x - mx, dy = Y[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; });
    if (sxx < 1e-12 || syy < 1e-12) return null;
    return Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy)));
  };

  /** Least-squares straight line ŷ = m·x + c through the points (the "trend line").
      m = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)², c = ȳ − m·x̄. Returns null when all x are equal. */
  M.fitLine = function (X, Y) {
    pairs('part01.fitLine', X, Y);
    const mx = mean(X), my = mean(Y);
    let sxy = 0, sxx = 0;
    X.forEach((x, i) => { sxy += (x - mx) * (Y[i] - my); sxx += (x - mx) ** 2; });
    if (sxx < 1e-12) return null;
    const m = sxy / sxx;
    return { m, c: my - m * mx, xbar: mx, ybar: my };
  };

  /** Verbal description of a correlation coefficient (teaching thresholds, stated on the slide notes). */
  M.describe = function (r) {
    if (r == null) return { direction: 'undefined', strength: 'undefined' };
    V().number('part01.describe', 'r', r);
    const a = Math.abs(r);
    const direction = a < 0.1 ? 'none' : r > 0 ? 'positive' : 'negative';
    const strength = a >= 0.9 ? 'very strong' : a >= 0.7 ? 'strong' : a >= 0.4 ? 'moderate' : a >= 0.1 ? 'weak' : 'no straight-line';
    return { direction, strength };
  };

  /** Count points above / on / below the line y = m·x + c (on: within tol). */
  M.sides = function (X, Y, m, c, tol = 1e-9) {
    pairs('part01.sides', X, Y); V().number('part01.sides', 'm', m); V().number('part01.sides', 'c', c);
    const out = { above: 0, below: 0, on: 0 };
    X.forEach((x, i) => { const d = Y[i] - (m * x + c); if (Math.abs(d) <= tol) out.on++; else if (d > 0) out.above++; else out.below++; });
    return out;
  };

  /** Linear function f(x) = a·x + c (Chapter 04) and its step-by-step evaluation. */
  M.linear = function (a, c, x) {
    ['a', 'c', 'x'].forEach((n, i) => V().number('part01.linear', n, [a, c, x][i]));
    const ax = a * x; return { ax, fx: ax + c };
  };
  /** Successive differences f(x₂) − f(x₁), … : constant for a linear function at equally spaced x. */
  M.differences = function (values) { V().vector('part01.differences', 'values', values); return values.slice(1).map((v, i) => v - values[i]); };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);

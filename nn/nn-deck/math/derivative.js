/* NN.derivative — slope, secant and tangent tools; numerical derivatives; polynomials. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const D = {
    /** rise over run between two points */
    slope: (x1, y1, x2, y2) => { if (x2 === x1) throw new Error('slope: run is zero'); return (y2 - y1) / (x2 - x1); },
    /** slope of the secant line from x to x+h */
    secant: (f, x, h) => (f(x + h) - f(x)) / h,
    /** central difference: error O(h²) */
    numeric: (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h),
    /** tangent line at x: returns {slope, intercept, at(t)} */
    tangent(f, df, x) { const m = df(x), c = f(x) - m * x; return { slope: m, intercept: c, at: (t) => m * t + c }; },
    /** polynomial as coefficients [a0, a1, a2, ...] meaning a0 + a1 x + a2 x² ... */
    polyEval: (p, x) => p.reduceRight((acc, a) => acc * x + a, 0),
    /** power rule: d/dx a_k x^k = k a_k x^(k−1) */
    polyDeriv: (p) => p.slice(1).map((a, k) => (k + 1) * a),
  };
  NN.derivative = D;
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);

/* NN.scalar — numbers, tolerances and teaching-friendly formatting.
   Works in the browser (window.NN) and in Node (require). No UI code. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const MINUS = '−'; // typographic minus sign "−"

  const S = {
    EPS: 1e-9,
    isNum: (v) => typeof v === 'number' && Number.isFinite(v),
    /** |a-b| <= atol + rtol*|b| */
    approxEqual(a, b, atol = 1e-9, rtol = 1e-9) { return Math.abs(a - b) <= atol + rtol * Math.abs(b); },
    clamp: (v, lo, hi) => Math.min(hi, Math.max(lo, v)),
    /** round half away from zero to d decimals, never returns -0 */
    round(v, d = 0) { const k = 10 ** d; const r = Math.sign(v) * Math.round(Math.abs(v) * k) / k; return Object.is(r, -0) ? 0 : r; },
    /** "−3.5" style string with a real minus sign. d = decimals; trim drops trailing zeros. */
    fmt(v, d = 2, trim = true) {
      if (!Number.isFinite(v)) return v > 0 ? '∞' : v < 0 ? MINUS + '∞' : 'undefined';
      let s = S.round(Math.abs(v), d).toFixed(d);
      if (trim && s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
      const neg = S.round(v, d) < 0;
      return (neg ? MINUS : '') + s;
    },
    /** Format as a term to be added: fmtTerm(10) -> "+ 10", fmtTerm(-10) -> "− 10". */
    fmtTerm(v, d = 2, trim = true) {
      const neg = S.round(v, d) < 0;
      return (neg ? MINUS + ' ' : '+ ') + S.fmt(Math.abs(v), d, trim);
    },
    /** Wrap negatives in parentheses for substitution: paren(-2) -> "(−2)". */
    paren(v, d = 2, trim = true) { const s = S.fmt(v, d, trim); return S.round(v, d) < 0 ? '(' + s + ')' : s; },
    /** Parse a user-typed number, accepting "−" and ","; returns NaN if invalid. */
    parse(str) {
      if (typeof str === 'number') return str;
      const t = String(str).trim().replace(/−/g, '-').replace(/,/g, '');
      if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return NaN;
      return Number(t);
    },
    MINUS,
  };
  NN.scalar = S;
  if (typeof module !== 'undefined' && module.exports) module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);

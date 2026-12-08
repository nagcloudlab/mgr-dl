/* NN.statistics — descriptive statistics and feature scaling.
   variance is the POPULATION variance (divide by n), as used for standardisation. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const St = {
    mean: (a) => { if (!a.length) throw new Error('mean: empty'); return a.reduce((s, v) => s + v, 0) / a.length; },
    variance: (a) => { const m = St.mean(a); return a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length; },
    std: (a) => Math.sqrt(St.variance(a)),
    standardize(a) { const m = St.mean(a), s = St.std(a); if (s === 0) throw new Error('standardize: zero spread'); return { values: a.map((v) => (v - m) / s), mean: m, std: s }; },
    minmax(a) { const lo = Math.min(...a), hi = Math.max(...a); if (hi === lo) throw new Error('minmax: zero range'); return { values: a.map((v) => (v - lo) / (hi - lo)), min: lo, max: hi }; },
    r2(y, yhat) { const m = St.mean(y); const ssr = y.reduce((s, v, i) => s + (v - yhat[i]) ** 2, 0); const sst = y.reduce((s, v) => s + (v - m) ** 2, 0); return 1 - ssr / sst; },
  };
  NN.statistics = St;
  if (typeof module !== 'undefined' && module.exports) module.exports = St;
})(typeof window !== 'undefined' ? window : globalThis);

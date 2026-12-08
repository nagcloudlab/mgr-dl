/* NN.vector — 1-D arrays. Every function checks lengths and throws on mismatch. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const same = (a, b, op) => { if (a.length !== b.length) throw new Error(`${op}: length mismatch ${a.length} vs ${b.length}`); };
  const V = {
    zeros: (n) => new Array(n).fill(0),
    add(a, b) { same(a, b, 'add'); return a.map((v, i) => v + b[i]); },
    sub(a, b) { same(a, b, 'sub'); return a.map((v, i) => v - b[i]); },
    scale: (a, k) => a.map((v) => v * k),
    /** element-wise (Hadamard) product */
    mul(a, b) { same(a, b, 'mul'); return a.map((v, i) => v * b[i]); },
    sum: (a) => a.reduce((s, v) => s + v, 0),
    /** dot product with the intermediate products, for step-by-step display */
    dotSteps(a, b) { same(a, b, 'dot'); const products = V.mul(a, b); return { products, sum: V.sum(products) }; },
    dot(a, b) { return V.dotSteps(a, b).sum; },
    norm: (a) => Math.sqrt(V.dot(a, a)),
    map: (a, f) => a.map(f),
  };
  NN.vector = V;
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);

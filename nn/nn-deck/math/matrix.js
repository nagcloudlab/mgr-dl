/* NN.matrix — 2-D arrays as arrays of rows. Orientation used in the course:
   X is (samples × features), W is (inputs × neurons), Z = X·W + b. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const M = {
    shape(A) {
      if (!Array.isArray(A) || !Array.isArray(A[0])) throw new Error('shape: not a matrix');
      const c = A[0].length;
      A.forEach((r, i) => { if (r.length !== c) throw new Error(`shape: ragged row ${i}`); });
      return [A.length, c];
    },
    zeros: (r, c) => Array.from({ length: r }, () => new Array(c).fill(0)),
    fromRow: (v) => [v.slice()],
    fromCol: (v) => v.map((x) => [x]),
    transpose(A) { const [r, c] = M.shape(A); return Array.from({ length: c }, (_, j) => Array.from({ length: r }, (_, i) => A[i][j])); },
    map: (A, f) => A.map((r, i) => r.map((v, j) => f(v, i, j))),
    add(A, B) { const sa = M.shape(A), sb = M.shape(B); if (sa[0] !== sb[0] || sa[1] !== sb[1]) throw new Error(`add: shape ${sa} vs ${sb}`); return M.map(A, (v, i, j) => v + B[i][j]); },
    sub(A, B) { return M.add(A, M.scale(B, -1)); },
    scale: (A, k) => M.map(A, (v) => v * k),
    mul(A, B) { const sa = M.shape(A), sb = M.shape(B); if (sa[0] !== sb[0] || sa[1] !== sb[1]) throw new Error(`mul: shape ${sa} vs ${sb}`); return M.map(A, (v, i, j) => v * B[i][j]); },
    /** add a bias row-vector b (length = columns) to every row: broadcasting */
    addRow(A, b) { const [, c] = M.shape(A); if (b.length !== c) throw new Error(`addRow: ${c} columns vs bias ${b.length}`); return M.map(A, (v, i, j) => v + b[j]); },
    /** sum over rows -> row vector (used for bias gradients over a batch) */
    sumRows(A) { const [, c] = M.shape(A); return Array.from({ length: c }, (_, j) => A.reduce((s, r) => s + r[j], 0)); },
    compatible(A, B) { return M.shape(A)[1] === M.shape(B)[0]; },
    /** one output cell with its dot-product steps: row i of A with column j of B */
    cellSteps(A, B, i, j) { const row = A[i], col = B.map((r) => r[j]); const products = row.map((v, k) => v * col[k]); return { row, col, products, sum: products.reduce((s, v) => s + v, 0) }; },
    matmul(A, B) {
      const [r, n] = M.shape(A), [n2, c] = M.shape(B);
      if (n !== n2) throw new Error(`matmul: (${r}×${n}) · (${n2}×${c}) — inner sizes ${n} and ${n2} differ`);
      return Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => M.cellSteps(A, B, i, j).sum));
    },
    /** column count c of a (r×c) matrix as text "r × c" */
    shapeText(A) { const [r, c] = M.shape(A); return `${r} × ${c}`; },
  };
  NN.matrix = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);

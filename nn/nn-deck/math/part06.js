/* NN.part06 — extra mathematics needed only by Part 6 (From neurons to layered networks).
   Pure functions, no DOM. Every function validates its inputs (NN.validate) and is tested in tests/part06.test.cjs.

   neuronSteps(x, w, b, act)     one neuron, every intermediate: products, weighted sum, z, a
   layerSteps(x, W, b, act)      every neuron of a dense layer (column j of W = neuron j), computed with NN.vector
   forwardOps(net, x, y)         a single-sample forward pass as an ordered list of elementary operations
                                 (products → sum → + bias → activation, neuron by neuron, layer by layer, then the loss)
   shapeOf(t) / rank(t) / size(shape)   nested arrays as tensors (rectangular check)
   sumAxis(t, axis)              sum a tensor over one axis (removes that axis)
   forwardShapes(sizes, n)       the shape of every array in a batch forward pass
   lstsq(F, y)                   least-squares weights for a linear output on features F (normal equations)
   hinge(d, knots)               hidden "hinge" features hⱼ = ReLU(kⱼ − d)
   hingeFit(rows, m, span)       fit price ≈ c + Σ vⱼ ReLU(kⱼ − d) with m evenly spaced knots kⱼ = span·j/m        */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const M = NN.part06 = NN.part06 || {};
  const V = () => NN.validate, Vec = () => NN.vector, Mx = () => NN.matrix, Act = () => NN.activation;

  const checkAct = (where, act) => { if (!Act()[act] || typeof Act()[act].f !== 'function') V().fail(where, `unknown activation '${act}'`); };

  M.neuronSteps = function (x, w, b, act = 'identity') {
    const where = 'part06.neuronSteps';
    V().vector(where, 'x', x); V().vector(where, 'w', w, x.length); V().number(where, 'b', b); checkAct(where, act);
    const { products, sum } = Vec().dotSteps(x, w);
    const z = sum + b;
    return { products, sum, z, a: Act()[act].f(z) };
  };

  M.layerSteps = function (x, W, b, act = 'identity') {
    const where = 'part06.layerSteps';
    V().vector(where, 'x', x); V().matrix(where, 'W', W, x.length); V().vector(where, 'b', b, W[0].length);
    return W[0].map((_, j) => Object.assign({ j, w: W.map((r) => r[j]) }, M.neuronSteps(x, W.map((r) => r[j]), b[j], act)));
  };

  /** ops: [{ layer, neuron, kind: 'product'|'sum'|'bias'|'act'|'loss', i?, value }] for one sample */
  M.forwardOps = function (net, x, y) {
    const where = 'part06.forwardOps';
    NN.network.validate(net, where);
    V().vector(where, 'x', x, net.layers[0].W.length);
    const ops = [];
    let a = x.slice();
    net.layers.forEach((L, l) => {
      const steps = M.layerSteps(a, L.W, L.b, L.act);
      steps.forEach((s) => {
        s.products.forEach((p, i) => ops.push({ layer: l, neuron: s.j, kind: 'product', i, input: a[i], weight: L.W[i][s.j], value: p }));
        ops.push({ layer: l, neuron: s.j, kind: 'sum', value: s.sum });
        ops.push({ layer: l, neuron: s.j, kind: 'bias', bias: L.b[s.j], value: s.z });
        ops.push({ layer: l, neuron: s.j, kind: 'act', act: L.act, z: s.z, value: s.a });
      });
      a = steps.map((s) => s.a);
    });
    if (y != null) {
      const yy = Array.isArray(y) ? y : [y];
      V().vector(where, 'y', yy, a.length);
      ops.push({ layer: net.layers.length, kind: 'loss', value: NN.network.loss([a], [yy], net), prediction: a.slice(), target: yy.slice() });
    }
    return ops;
  };

  /* ---------- tensors as nested arrays ---------- */
  M.shapeOf = function (t) {
    if (typeof t === 'number') { V().number('part06.shapeOf', 'value', t); return []; }
    if (!Array.isArray(t) || !t.length) V().fail('part06.shapeOf', 'a tensor must be a number or a non-empty array');
    const inner = M.shapeOf(t[0]);
    t.forEach((s, i) => { const sh = M.shapeOf(s); if (sh.length !== inner.length || sh.some((d, k) => d !== inner[k])) V().fail('part06.shapeOf', `entry ${i} has shape (${sh.join(', ')}) but entry 0 has (${inner.join(', ')}): not rectangular`); });
    return [t.length].concat(inner);
  };
  M.rank = (t) => M.shapeOf(t).length;
  M.size = function (shape) {
    if (!Array.isArray(shape)) V().fail('part06.size', 'shape must be an array');
    shape.forEach((d, i) => { if (!Number.isInteger(d) || d < 1) V().fail('part06.size', `shape[${i}] must be a positive integer (got ${d})`); });
    return shape.reduce((p, d) => p * d, 1);
  };
  M.sumAxis = function (t, axis) {
    const sh = M.shapeOf(t);
    if (!Number.isInteger(axis) || axis < 0 || axis >= sh.length) V().fail('part06.sumAxis', `axis must be an integer from 0 to ${sh.length - 1} (got ${axis})`);
    const add = (a, b) => (typeof a === 'number' ? a + b : a.map((v, i) => add(v, b[i])));
    if (axis === 0) return t.slice(1).reduce((s, v) => add(s, v), JSON.parse(JSON.stringify(t[0])));
    return t.map((s) => M.sumAxis(s, axis - 1));
  };
  /** shapes in a batch forward pass of a dense network with layer sizes [in, h…, out] and n samples */
  M.forwardShapes = function (sizes, n) {
    NN.network.paramCount(sizes);
    if (!Number.isInteger(n) || n < 1) V().fail('part06.forwardShapes', `batch size n must be a positive integer (got ${n})`);
    const out = [{ name: 'X', shape: [n, sizes[0]] }];
    sizes.slice(1).forEach((k, l) => {
      out.push({ name: `W${l + 1}`, shape: [sizes[l], k] }, { name: `b${l + 1}`, shape: [k] }, { name: `Z${l + 1}`, shape: [n, k] }, { name: `A${l + 1}`, shape: [n, k] });
    });
    return out;
  };

  /* ---------- least squares for a linear output layer ---------- */
  M.solve = function (A, r) {
    const where = 'part06.solve';
    const [n, c] = Mx().shape(A); if (n !== c) V().fail(where, `A must be square (got ${n} × ${c})`); V().vector(where, 'r', r, n);
    const a = A.map((row, i) => row.concat([r[i]]));
    for (let k = 0; k < n; k++) {
      let p = k; for (let i = k + 1; i < n; i++) if (Math.abs(a[i][k]) > Math.abs(a[p][k])) p = i;
      if (Math.abs(a[p][k]) < 1e-12) V().fail(where, 'matrix is singular');
      [a[k], a[p]] = [a[p], a[k]];
      for (let i = k + 1; i < n; i++) { const f = a[i][k] / a[k][k]; for (let j = k; j <= n; j++) a[i][j] -= f * a[k][j]; }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) { let s = a[i][n]; for (let j = i + 1; j < n; j++) s -= a[i][j] * x[j]; x[i] = s / a[i][i]; }
    return x;
  };
  /** weights θ (first = intercept) minimising Σ (y − [1, F]·θ)²: (AᵀA)θ = Aᵀy */
  M.lstsq = function (F, y) {
    const where = 'part06.lstsq';
    V().matrix(where, 'F', F); V().vector(where, 'y', y, F.length);
    const A = F.map((r) => [1].concat(r)), At = Mx().transpose(A);
    return M.solve(Mx().matmul(At, A), Mx().matmul(At, y.map((v) => [v])).map((r) => r[0]));
  };
  M.knots = function (m, span) {
    if (!Number.isInteger(m) || m < 1) V().fail('part06.knots', `number of hidden neurons must be a positive integer (got ${m})`);
    V().positive('part06.knots', 'span', span);
    return Array.from({ length: m }, (_, j) => span * (j + 1) / m);
  };
  M.hinge = (d, knots) => knots.map((k) => Act().relu.f(k - d));
  M.hingeFit = function (rows, m, span) {
    const where = 'part06.hingeFit';
    if (!Array.isArray(rows) || rows.length < m + 1) V().fail(where, `need more than ${m} rows`);
    const knots = M.knots(m, span);
    const F = rows.map((r) => M.hinge(V().number(where, 'distance', r.distance), knots)), y = rows.map((r) => V().number(where, 'price', r.price));
    const theta = M.lstsq(F, y), c = theta[0], v = theta.slice(1);
    const predict = (d) => c + Vec().dot(v, M.hinge(d, knots));
    const mse = NN.loss.mse(y, rows.map((r) => predict(r.distance)));
    return { knots, c, v, predict, mse };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);

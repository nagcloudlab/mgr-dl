/* NN.part11 — extra mathematics needed only by Part 11 (Advanced architectures).
   Pure functions, no DOM. Every function validates its inputs (NN.validate) and is tested in tests/part11.test.cjs.

   Conventions (MATHEMATICS-STANDARDS.md):
   - "Convolution" in neural networks is cross-correlation: the kernel is NOT flipped.
       out[r][c] = Σ_i Σ_j img[r·s + i][c·s + j] · K[i][j]  (+ bias), on the zero-padded image.
   - Output size along one side: ⌊(n + 2p − k) / s⌋ + 1.
   - Scalar RNN:  h_t = tanh(w_x x_t + w_h h_{t−1} + b).
     Back-propagation through time:  ∂h_T/∂h_t = Π_{k=t+1..T} w_h (1 − h_k²).
   - LSTM (scalar):  f, i, o = σ(w x + u h_{t−1} + b) with their own (w, u, b);  g = tanh(...);
       c_t = f c_{t−1} + i g ;  h_t = o tanh(c_t).
   - GRU (scalar):   z, r = σ(...);  h̃ = tanh(w x + u (r h_{t−1}) + b);  h_t = (1 − z) h_{t−1} + z h̃.
     (Some libraries swap the roles of z and 1 − z; the idea is the same.)
   - Scaled dot-product attention:  A = softmax_row(Q Kᵀ / √d_k),  output = A V,
     with Q = X W_Q, K = X W_K, V = X W_V (rows = tokens).
   - Sinusoidal positional encoding: PE[pos][2i] = sin(pos / 10000^(2i/d)), PE[pos][2i+1] = cos(same).  */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const V = () => NN.validate;
  const M = NN.part11 = NN.part11 || {};
  const sig = (z) => 1 / (1 + Math.exp(-z));
  const posInt = (w, name, v, min) => { if (!Number.isInteger(v) || v < min) V().fail(w, `${name} must be an integer ≥ ${min} (got ${v})`); };

  /* ---------------- convolution (Chapter 76) ---------------- */
  /** output side length ⌊(n + 2p − k)/s⌋ + 1; also reports whether the division is exact */
  M.outSize = (n, k, p, s) => {
    const where = 'part11.outSize';
    posInt(where, 'n', n, 1); posInt(where, 'k', k, 1); posInt(where, 'p', p, 0); posInt(where, 's', s, 1);
    const span = n + 2 * p - k;
    if (span < 0) V().fail(where, `kernel ${k} is larger than the padded input ${n + 2 * p}`);
    return { size: Math.floor(span / s) + 1, span, exact: span % s === 0 };
  };
  /** surround a matrix with p rings of zeros */
  M.pad = (img, p) => {
    const where = 'part11.pad'; V().matrix(where, 'image', img); posInt(where, 'p', p, 0);
    const c = img[0].length, z = () => new Array(c + 2 * p).fill(0);
    return [...Array.from({ length: p }, z), ...img.map((r) => [...new Array(p).fill(0), ...r, ...new Array(p).fill(0)]), ...Array.from({ length: p }, z)];
  };
  /** one output cell: the window, the element-wise products and their sum (+ bias) */
  M.convCell = (img, K, r, c, o) => {
    const where = 'part11.convCell'; o = o || {};
    const s = o.stride || 1, P = M.pad(img, o.pad || 0); V().matrix(where, 'kernel', K);
    const k = K.length, r0 = r * s, c0 = c * s;
    if (r0 + k > P.length || c0 + K[0].length > P[0].length) V().fail(where, `window at (${r}, ${c}) falls outside the input`);
    const win = K.map((row, i) => row.map((_, j) => P[r0 + i][c0 + j]));
    const products = K.map((row, i) => row.map((w, j) => win[i][j] * w + 0));   // + 0 turns −0 into 0
    const sum = products.flat().reduce((a, b) => a + b, 0) + (o.bias || 0);
    return { win, products, sum, r0, c0 };
  };
  /** full 2-D convolution (cross-correlation) with stride, zero padding and a bias */
  M.conv2d = (img, K, o) => {
    o = o || {}; const where = 'part11.conv2d';
    V().matrix(where, 'image', img); V().matrix(where, 'kernel', K);
    if (K.length !== K[0].length) V().fail(where, 'kernel must be square');
    const p = o.pad || 0, s = o.stride || 1;
    const h = M.outSize(img.length, K.length, p, s).size, w = M.outSize(img[0].length, K.length, p, s).size;
    return Array.from({ length: h }, (_, r) => Array.from({ length: w }, (_, c) => M.convCell(img, K, r, c, o).sum));
  };
  /** pooling: max (default) or mean over size × size windows */
  M.pool = (A, size, stride, kind) => {
    const where = 'part11.pool'; V().matrix(where, 'feature map', A); posInt(where, 'size', size, 1);
    stride = stride || size; posInt(where, 'stride', stride, 1); kind = kind || 'max';
    if (kind !== 'max' && kind !== 'mean') V().fail(where, `kind must be 'max' or 'mean' (got ${kind})`);
    const h = M.outSize(A.length, size, 0, stride).size, w = M.outSize(A[0].length, size, 0, stride).size;
    return Array.from({ length: h }, (_, r) => Array.from({ length: w }, (_, c) => {
      const v = []; for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) v.push(A[r * stride + i][c * stride + j]);
      return kind === 'max' ? Math.max(...v) : v.reduce((a, b) => a + b, 0) / v.length;
    }));
  };
  /** parameter counts: a dense layer (weights + biases) and a convolution layer (shared kernels + one bias each) */
  M.denseParams = (nIn, nOut) => { posInt('part11.denseParams', 'inputs', nIn, 1); posInt('part11.denseParams', 'outputs', nOut, 1); return nIn * nOut + nOut; };
  M.convParams = (k, cIn, cOut) => { const w = 'part11.convParams'; posInt(w, 'k', k, 1); posInt(w, 'channels in', cIn, 1); posInt(w, 'filters', cOut, 1); return k * k * cIn * cOut + cOut; };

  /* ---------------- recurrent networks (Chapter 77) ---------------- */
  /** unroll a scalar tanh RNN over a sequence; returns every pre-activation z_t and state h_t */
  M.rnnUnroll = (xs, p) => {
    const where = 'part11.rnnUnroll'; V().vector(where, 'inputs', xs);
    ['wx', 'wh', 'b', 'h0'].forEach((k) => V().number(where, k, p[k]));
    const steps = []; let h = p.h0;
    xs.forEach((x, t) => { const z = p.wx * x + p.wh * h + p.b, hn = Math.tanh(z); steps.push({ t: t + 1, x, hPrev: h, z, h: hn }); h = hn; });
    return steps;
  };
  /** ∂h_T/∂h_k for every k (k = T … 0): the product of the local factors w_h (1 − h_j²), j = k+1 … T */
  M.bptt = (steps, wh) => {
    const where = 'part11.bptt'; V().number(where, 'w_h', wh);
    const T = steps.length, factors = steps.map((s) => wh * (1 - s.h * s.h));
    const grad = new Array(T + 1); grad[T] = 1;
    for (let k = T - 1; k >= 0; k--) grad[k] = grad[k + 1] * factors[k];
    return { factors, grad };
  };

  /* ---------------- LSTM and GRU (Chapter 78) ---------------- */
  const gate = (p, x, h) => p.w * x + p.u * h + p.b;
  const gateOk = (where, name, p) => { if (!p) V().fail(where, `missing gate ${name}`); ['w', 'u', 'b'].forEach((k) => V().number(where, `${name}.${k}`, p[k])); };
  /** one scalar LSTM step; P = {f, i, g, o} each {w, u, b} */
  M.lstmStep = (x, hPrev, cPrev, P) => {
    const where = 'part11.lstmStep'; [['x', x], ['h', hPrev], ['c', cPrev]].forEach(([n, v]) => V().number(where, n, v));
    ['f', 'i', 'g', 'o'].forEach((k) => gateOk(where, k, P[k]));
    const z = { f: gate(P.f, x, hPrev), i: gate(P.i, x, hPrev), g: gate(P.g, x, hPrev), o: gate(P.o, x, hPrev) };
    const f = sig(z.f), i = sig(z.i), g = Math.tanh(z.g), o = sig(z.o);
    const c = f * cPrev + i * g, tc = Math.tanh(c), h = o * tc;
    return { z, f, i, g, o, keep: f * cPrev, add: i * g, c, tanhC: tc, h };
  };
  /** one scalar GRU step; P = {z, r, h} each {w, u, b} — the candidate uses u·(r·h_{t−1}) */
  M.gruStep = (x, hPrev, P) => {
    const where = 'part11.gruStep'; V().number(where, 'x', x); V().number(where, 'h', hPrev);
    ['z', 'r', 'h'].forEach((k) => gateOk(where, k, P[k]));
    const zz = gate(P.z, x, hPrev), zr = gate(P.r, x, hPrev), z = sig(zz), r = sig(zr);
    const zc = P.h.w * x + P.h.u * (r * hPrev) + P.h.b, cand = Math.tanh(zc);
    return { zz, zr, z, r, zc, cand, h: (1 - z) * hPrev + z * cand };
  };

  /* ---------------- attention (Chapter 79) ---------------- */
  /** scaled dot-product self-attention with every intermediate result */
  M.attention = (X, WQ, WK, WV) => {
    const where = 'part11.attention', Mx = NN.matrix;
    V().matrix(where, 'X', X); V().matrix(where, 'W_Q', WQ); V().matrix(where, 'W_K', WK); V().matrix(where, 'W_V', WV);
    const Q = Mx.matmul(X, WQ), K = Mx.matmul(X, WK), Vv = Mx.matmul(X, WV);
    return M.attend(Q, K, Vv);
  };
  /** attention from given Q, K, V */
  M.attend = (Q, K, Vv) => {
    const where = 'part11.attend', Mx = NN.matrix;
    V().matrix(where, 'Q', Q); V().matrix(where, 'K', K); V().matrix(where, 'V', Vv);
    const d = Q[0].length;
    if (K[0].length !== d) V().fail(where, `queries have ${d} components but keys have ${K[0].length}`);
    if (K.length !== Vv.length) V().fail(where, `${K.length} keys but ${Vv.length} values`);
    const scores = Mx.matmul(Q, Mx.transpose(K)), scaled = Mx.scale(scores, 1 / Math.sqrt(d));
    const weights = scaled.map((r) => NN.activation.softmax(r));
    return { Q, K, V: Vv, d, scores, scaled, weights, out: Mx.matmul(weights, Vv) };
  };
  /** sinusoidal positional encoding, positions 0 … n−1, d components */
  M.positional = (n, d) => {
    const where = 'part11.positional'; posInt(where, 'n', n, 1); posInt(where, 'd', d, 2);
    return Array.from({ length: n }, (_, pos) => Array.from({ length: d }, (_, j) => {
      const ang = pos / 10000 ** ((2 * Math.floor(j / 2)) / d); return j % 2 ? Math.cos(ang) : Math.sin(ang);
    }));
  };

  /* ---------------- playground (Chapter 80) ---------------- */
  /** train a 1-H-1 network on standardized (x, y) with Adam, seeded; returns losses (original units²) and the final net.
      cfg: {train, val, H, act, lr, epochs, seed, xc, xs, yc, ys} — train/val rows {x, y}. */
  M.playground = (cfg) => {
    const where = 'part11.playground';
    ['H', 'lr', 'epochs', 'seed', 'xc', 'xs', 'yc', 'ys'].forEach((k) => V().number(where, k, cfg[k]));
    posInt(where, 'H', cfg.H, 1); posInt(where, 'epochs', cfg.epochs, 0);
    if (!NN.activation.names.includes(cfg.act)) V().fail(where, `unknown activation ${cfg.act}`);
    const ux = (x) => (x - cfg.xc) / cfg.xs, uy = (y) => (y - cfg.yc) / cfg.ys, k2 = cfg.ys * cfg.ys;
    const X = cfg.train.map((r) => [ux(r.x)]), Y = cfg.train.map((r) => [uy(r.y)]);
    const Xv = cfg.val.map((r) => [ux(r.x)]), Yv = cfg.val.map((r) => [uy(r.y)]);
    const R = NN.caseStudy.rng(cfg.seed), H = cfg.H;
    let net = { layers: [
      { W: [Array.from({ length: H }, () => R.normal(1))], b: Array.from({ length: H }, () => R.normal(1)), act: cfg.act },
      { W: Array.from({ length: H }, () => [R.normal(1 / Math.sqrt(H))]), b: [0], act: 'identity' }] };
    const opt = NN.optimizer.adam({ lr: cfg.lr }), train = [], val = [];
    for (let e = 0; e <= cfg.epochs; e++) {
      const c = NN.network.forward(net, X);
      train.push(NN.network.loss(c.output, Y, net) * k2);
      val.push(NN.network.loss(NN.network.forward(net, Xv).output, Yv, net) * k2);
      if (e < cfg.epochs) { const g = NN.network.backward(net, c, Y); net = NN.network.unflatten(net, opt.step(NN.network.flatten(net), NN.network.flatGrads(g))); }
    }
    const fin = net;
    return { train, val, net: fin, predict: (xs) => NN.network.forward(fin, xs.map((x) => [ux(x)])).output.map((r) => r[0] * cfg.ys + cfg.yc) };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);

/* NN.part08 — extra mathematics needed only by Part 8 (Optimization and stable learning).
   Pure functions, no DOM. Every function validates its inputs (NN.validate) and is tested in tests/part08.test.cjs.
   Update rules themselves live in NN.optimizer; these helpers only RUN them and record their internal state.

     quad2           an elongated bowl L(w) = ½(c₁w₁² + c₂w₂²) and its gradient (the "ravine")
     trace           run any NN.optimizer for t steps, recording params, gradients, state and loss
     biasCorrect     m̂ = m / (1 − βᵗ)
     ellipse         points of a level set of a 2-D quadratic (contour lines, exact)
     eigSym          eigenvalues of a small symmetric matrix (Jacobi rotations)
     linreg*         full-batch gradient descent for a linear model (feature scaling)
     fitScaler       mean / std from TRAINING rows only; apply to any rows
     initStats       activation spread through a deep stack with seeded random weights
     batchNorm, layerNorm, runningUpdate, bnInference
     schedule        learning-rate schedules (constant, step, exponential, cosine, warm-up)
     sgdMinibatch    seeded mini-batch SGD on a linear model with a schedule
     clipValue, clipNorm                                                                     */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const M = NN.part08 = NN.part08 || {};
  const V = () => NN.validate;
  const copy = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));

  /* ---------- the ravine: L(w₁, w₂) = ½(c₁ w₁² + c₂ w₂²) ---------- */
  M.quad2 = function (c1, c2) {
    V().positive('part08.quad2', 'c1', c1); V().positive('part08.quad2', 'c2', c2);
    const chk = (w) => V().vector('part08.quad2', 'w', w, 2);
    return {
      c1, c2,
      f: (w) => { chk(w); return 0.5 * (c1 * w[0] ** 2 + c2 * w[1] ** 2); },
      grad: (w) => { chk(w); return [c1 * w[0], c2 * w[1]]; },
      /** largest stable plain-GD learning rate: 2 / largest curvature */
      maxLr: 2 / Math.max(c1, c2),
      /** contour of level c: an axis-aligned ellipse */
      level: (c, n = 120) => { V().positive('part08.quad2.level', 'c', c); return Array.from({ length: n + 1 }, (_, k) => { const t = 2 * Math.PI * k / n; return [Math.sqrt(2 * c / c1) * Math.cos(t), Math.sqrt(2 * c / c2) * Math.sin(t)]; }); },
    };
  };

  /** run NN.optimizer[name](opts) for `steps` steps from w0 on (f, grad). Row t holds the state AFTER t steps;
      row t also stores the gradient g used to make step t (row 0 has none). */
  M.trace = function (name, opts, f, grad, w0, steps) {
    const where = 'part08.trace';
    if (!NN.optimizer[name] || name === 'trajectory1D') V().fail(where, `unknown optimizer "${name}"`);
    V().vector(where, 'w0', w0);
    if (!Number.isInteger(steps) || steps < 0) V().fail(where, `steps must be a non-negative integer (got ${steps})`);
    const opt = NN.optimizer[name](opts || {});
    let w = w0.slice();
    const rows = [{ t: 0, w: w.slice(), loss: f(w), g: null, state: copy(opt.state) }];
    for (let t = 1; t <= steps; t++) {
      const g = grad(w);
      w = opt.step(w, g);
      rows.push({ t, w: w.slice(), loss: f(w), g: g.slice(), state: copy(opt.state) });
    }
    return rows;
  };

  /** bias correction used by Adam: m̂ = m / (1 − βᵗ) */
  M.biasCorrect = function (m, beta, t) {
    V().unitInterval('part08.biasCorrect', 'beta', beta);
    if (!Number.isInteger(t) || t < 1) V().fail('part08.biasCorrect', `t must be an integer ≥ 1 (got ${t})`);
    const k = 1 - beta ** t;
    return Array.isArray(m) ? m.map((v) => V().number('part08.biasCorrect', 'm', v) / k) : V().number('part08.biasCorrect', 'm', m) / k;
  };

  /** eigenvalues (ascending) of a small symmetric matrix by cyclic Jacobi rotations */
  M.eigSym = function (A) {
    const where = 'part08.eigSym';
    V().matrix(where, 'A', A, A.length, A.length);
    const n = A.length, a = A.map((r) => r.slice());
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (Math.abs(a[i][j] - a[j][i]) > 1e-9 * (1 + Math.abs(a[i][j]))) V().fail(where, 'A must be symmetric');
    for (let sweep = 0; sweep < 100; sweep++) {
      let off = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2;
      if (off < 1e-24) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-300) continue;
        const th = (a[q][q] - a[p][p]) / (2 * a[p][q]);
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const akp = a[k][p], akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; }
        for (let k = 0; k < n; k++) { const apk = a[p][k], aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; }
      }
    }
    return a.map((r, i) => r[i]).sort((x, y) => x - y);
  };

  /** points on the level set {u : ½ (u − c)ᵀ H (u − c) = level} of a 2-D quadratic with Hessian H (2 × 2, positive definite) */
  M.ellipse = function (H, center, level, n = 160) {
    const where = 'part08.ellipse';
    V().matrix(where, 'H', H, 2, 2); V().vector(where, 'center', center, 2); V().positive(where, 'level', level);
    const [a, b] = [H[0][0], H[0][1]], d = H[1][1];
    if (Math.abs(H[1][0] - b) > 1e-9 * (1 + Math.abs(b))) V().fail(where, 'H must be symmetric');
    const tr = a + d, det = a * d - b * b; if (!(det > 0 && a > 0)) V().fail(where, 'H must be positive definite');
    const disc = Math.sqrt(Math.max(0, tr * tr / 4 - det)), l1 = tr / 2 + disc, l2 = tr / 2 - disc;
    // eigenvector of l1
    let e1 = Math.abs(b) > 1e-14 ? [l1 - d, b] : (a >= d ? [1, 0] : [0, 1]);
    const nn = Math.hypot(e1[0], e1[1]); e1 = [e1[0] / nn, e1[1] / nn]; const e2 = [-e1[1], e1[0]];
    const r1 = Math.sqrt(2 * level / l1), r2 = Math.sqrt(2 * level / l2);
    return Array.from({ length: n + 1 }, (_, k) => { const t = 2 * Math.PI * k / n, p = r1 * Math.cos(t), q = r2 * Math.sin(t); return [center[0] + p * e1[0] + q * e2[0], center[1] + p * e1[1] + q * e2[1]]; });
  };

  /** plain gradient descent on the 2-D quadratic ½ (u − c)ᵀ H (u − c): u ← u − η H (u − c). Returns every point. */
  M.quadGD = function (H, center, start, lr, steps) {
    const where = 'part08.quadGD';
    V().matrix(where, 'H', H, 2, 2); V().vector(where, 'center', center, 2); V().vector(where, 'start', start, 2); V().positive(where, 'learning rate', lr);
    if (!Number.isInteger(steps) || steps < 0) V().fail(where, `steps must be a non-negative integer (got ${steps})`);
    let u = start.slice(); const out = [u.slice()];
    for (let t = 0; t < steps; t++) {
      const d = [u[0] - center[0], u[1] - center[1]];
      u = [u[0] - lr * (H[0][0] * d[0] + H[0][1] * d[1]), u[1] - lr * (H[1][0] * d[0] + H[1][1] * d[1])];
      out.push(u.slice());
    }
    return out;
  };

  /* ---------- linear model, MSE, full-batch gradient descent ---------- */
  const checkXY = (where, X, y) => { V().matrix(where, 'X', X); V().vector(where, 'y', y, X.length); };
  /** predictions ŷᵢ = Σⱼ wⱼ xᵢⱼ + b */
  M.linregPredict = function (X, w, b) { V().matrix('part08.linregPredict', 'X', X); V().vector('part08.linregPredict', 'w', w, X[0].length); V().number('part08.linregPredict', 'b', b); return X.map((r) => r.reduce((s, x, j) => s + w[j] * x, b)); };
  /** MSE L and its gradient: ∂L/∂wⱼ = (2/n) Σ (ŷ − y) xⱼ, ∂L/∂b = (2/n) Σ (ŷ − y) */
  M.linregGrad = function (X, y, w, b) {
    checkXY('part08.linregGrad', X, y);
    const yhat = M.linregPredict(X, w, b), n = y.length, e = yhat.map((p, i) => p - y[i]);
    return { loss: NN.loss.mse(y, yhat), dw: w.map((_, j) => (2 / n) * e.reduce((s, ei, i) => s + ei * X[i][j], 0)), db: (2 / n) * e.reduce((s, ei) => s + ei, 0) };
  };
  /** run `epochs` full-batch GD steps; returns [{epoch, w, b, loss}] (epoch 0 = start) */
  M.linregGD = function (X, y, o) {
    const where = 'part08.linregGD';
    checkXY(where, X, y); o = o || {};
    V().positive(where, 'learning rate', o.lr);
    const epochs = o.epochs; if (!Number.isInteger(epochs) || epochs < 0) V().fail(where, `epochs must be a non-negative integer (got ${epochs})`);
    let w = (o.w0 || new Array(X[0].length).fill(0)).slice(), b = o.b0 || 0;
    const out = [];
    for (let k = 0; k <= epochs; k++) {
      const G = M.linregGrad(X, y, w, b);
      out.push({ epoch: k, w: w.slice(), b, loss: G.loss });
      if (!Number.isFinite(G.loss) || G.loss > 1e12) break;   // diverged: stop recording
      if (k < epochs) { w = w.map((v, j) => v - o.lr * G.dw[j]); b -= o.lr * G.db; }
    }
    return out;
  };
  /** Hessian of the MSE w.r.t. (w₁ … w_d, b): (2/n) X̃ᵀX̃ with X̃ = [X | 1] */
  M.linregHessian = function (X) {
    V().matrix('part08.linregHessian', 'X', X);
    const Xt = X.map((r) => r.concat(1)), n = X.length, d = Xt[0].length;
    return Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => (2 / n) * Xt.reduce((s, r) => s + r[i] * r[j], 0)));
  };
  /** exact least-squares solution via the normal equations (Gaussian elimination with pivoting) */
  M.linregSolve = function (X, y) {
    checkXY('part08.linregSolve', X, y);
    const H = M.linregHessian(X), n = X.length, d = H.length, Xt = X.map((r) => r.concat(1));
    const r = Array.from({ length: d }, (_, i) => (2 / n) * Xt.reduce((s, row, k) => s + row[i] * y[k], 0));
    const A = H.map((row, i) => row.concat(r[i]));
    for (let c = 0; c < d; c++) {
      let p = c; for (let i = c + 1; i < d; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
      [A[c], A[p]] = [A[p], A[c]];
      if (Math.abs(A[c][c]) < 1e-12) V().fail('part08.linregSolve', 'features are linearly dependent');
      for (let i = 0; i < d; i++) if (i !== c) { const k = A[i][c] / A[c][c]; for (let j = c; j <= d; j++) A[i][j] -= k * A[c][j]; }
    }
    const sol = A.map((row, i) => row[d] / row[i]);
    return { w: sol.slice(0, d - 1), b: sol[d - 1] };
  };

  /* ---------- feature scaling fitted on TRAINING rows only ---------- */
  M.fitScaler = function (rows, keys) {
    const where = 'part08.fitScaler';
    if (!Array.isArray(rows) || !rows.length) V().fail(where, 'rows must be a non-empty array');
    if (!Array.isArray(keys) || !keys.length) V().fail(where, 'keys must be a non-empty array');
    const stats = {};
    keys.forEach((k) => {
      const a = rows.map((r, i) => V().number(where, `rows[${i}].${k}`, r[k]));
      const s = NN.statistics.std(a); if (s === 0) V().fail(where, `feature ${k} has zero spread`);
      stats[k] = { mean: NN.statistics.mean(a), std: s };
    });
    return {
      keys: keys.slice(), stats,
      /** z = (x − μ_train) / σ_train for one value */
      z: (k, x) => { if (!stats[k]) V().fail(where, `unknown feature ${k}`); return (V().number(where, k, x) - stats[k].mean) / stats[k].std; },
      /** rows → matrix of standardised features (any rows: train, validation, test) */
      transform: (rs) => rs.map((r) => keys.map((k) => (V().number(where, k, r[k]) - stats[k].mean) / stats[k].std)),
    };
  };
  /** raw feature matrix in the given key order */
  M.matrixOf = (rows, keys) => rows.map((r) => keys.map((k) => V().number('part08.matrixOf', k, r[k])));

  /* ---------- initialisation: activation spread through a deep stack ---------- */
  M.xavierVar = (nIn, nOut) => { V().positive('part08.xavierVar', 'nIn', nIn); V().positive('part08.xavierVar', 'nOut', nOut); return 2 / (nIn + nOut); };
  M.xavierUniformLimit = (nIn, nOut) => Math.sqrt(3 * M.xavierVar(nIn, nOut));
  M.heVar = (nIn) => { V().positive('part08.heVar', 'nIn', nIn); return 2 / nIn; };
  /** Var(z) for z = Σᵢ wᵢ xᵢ with independent zero-mean wᵢ, xᵢ: n · Var(w) · Var(x) */
  M.sumVar = (n, varW, varX) => { V().positive('part08.sumVar', 'n', n); V().number('part08.sumVar', 'varW', varW); V().number('part08.sumVar', 'varX', varX); return n * varW * varX; };
  /** seeded normal samples with standard deviation sd (NN.caseStudy.rng) */
  M.sampleNormal = function (n, sd, seed) {
    if (!Number.isInteger(n) || n < 1) V().fail('part08.sampleNormal', `n must be a positive integer (got ${n})`);
    V().number('part08.sampleNormal', 'sd', sd); V().number('part08.sampleNormal', 'seed', seed);
    const R = NN.caseStudy.rng(seed); return Array.from({ length: n }, () => R.normal(sd));
  };
  /** counts of values in `bins` equal-width bins on [lo, hi); values outside are counted in `below` / `above` */
  M.histogram = function (values, lo, hi, bins) {
    const w = 'part08.histogram';
    V().vector(w, 'values', values); V().number(w, 'lo', lo); V().number(w, 'hi', hi);
    if (!(hi > lo)) V().fail(w, 'hi must be greater than lo');
    if (!Number.isInteger(bins) || bins < 1) V().fail(w, 'bins must be a positive integer');
    const counts = new Array(bins).fill(0), width = (hi - lo) / bins; let below = 0, above = 0;
    values.forEach((v) => { if (v < lo) below++; else if (v >= hi) above++; else counts[Math.min(bins - 1, Math.floor((v - lo) / width))]++; });
    return { counts, width, edges: Array.from({ length: bins + 1 }, (_, k) => lo + k * width), below, above };
  };
  /** forward a seeded batch through `layers` layers of `width` neurons. Weights ~ N(0, k²/n_in), biases 0.
      Returns the standard deviation of the inputs and of each layer's activations. */
  M.initStats = function (o) {
    const where = 'part08.initStats';
    const { layers = 8, width = 64, batch = 64, k, act = 'tanh', seed = 5801 } = o || {};
    [layers, width, batch].forEach((v, i) => { if (!Number.isInteger(v) || v < 1) V().fail(where, `${['layers', 'width', 'batch'][i]} must be a positive integer (got ${v})`); });
    V().number(where, 'k', k); if (k < 0) V().fail(where, 'k must be ≥ 0');
    if (!NN.activation[act] || !NN.activation[act].f) V().fail(where, `unknown activation "${act}"`);
    const R = NN.caseStudy.rng(seed), f = NN.activation[act].f;
    let A = Array.from({ length: batch }, () => Array.from({ length: width }, () => R.normal(1)));
    const spread = (Z) => NN.statistics.std(Z.flat());
    const out = [{ layer: 0, std: spread(A) }];
    for (let l = 1; l <= layers; l++) {
      const sd = k / Math.sqrt(width);
      const W = Array.from({ length: width }, () => Array.from({ length: width }, () => R.normal(sd)));
      const Z = NN.matrix.matmul(A, W);
      A = Z.map((r) => r.map(f));
      out.push({ layer: l, std: spread(A), zStd: spread(Z) });
    }
    return out;
  };

  /* ---------- normalisation layers ---------- */
  const normVec = (v, eps) => {
    const mu = NN.statistics.mean(v), va = NN.statistics.variance(v), sd = Math.sqrt(va + eps);
    return { mean: mu, var: va, std: sd, zhat: v.map((x) => (x - mu) / sd) };
  };
  const checkNorm = (where, Z, gamma, beta, eps, k) => {
    V().matrix(where, 'Z', Z); V().vector(where, 'gamma', gamma, k); V().vector(where, 'beta', beta, k); V().positive(where, 'eps', eps);
  };
  /** batch normalisation (training mode): each COLUMN (one neuron, all samples) → mean 0, variance 1, then γ ẑ + β */
  M.batchNorm = function (Z, gamma, beta, eps = 1e-5) {
    const where = 'part08.batchNorm', k = Z[0] && Z[0].length;
    checkNorm(where, Z, gamma, beta, eps, k);
    if (Z.length < 2) V().fail(where, 'a batch needs at least 2 samples');
    const cols = Array.from({ length: k }, (_, j) => normVec(Z.map((r) => r[j]), eps));
    return {
      mean: cols.map((c) => c.mean), var: cols.map((c) => c.var), std: cols.map((c) => c.std),
      zhat: Z.map((_, i) => cols.map((c) => c.zhat[i])),
      y: Z.map((_, i) => cols.map((c, j) => gamma[j] * c.zhat[i] + beta[j])),
    };
  };
  /** layer normalisation: each ROW (one sample, all neurons) → mean 0, variance 1, then γ ẑ + β */
  M.layerNorm = function (Z, gamma, beta, eps = 1e-5) {
    const where = 'part08.layerNorm', k = Z[0] && Z[0].length;
    checkNorm(where, Z, gamma, beta, eps, k);
    if (k < 2) V().fail(where, 'a layer needs at least 2 neurons');
    const rows = Z.map((r) => normVec(r, eps));
    return { mean: rows.map((r) => r.mean), var: rows.map((r) => r.var), std: rows.map((r) => r.std), zhat: rows.map((r) => r.zhat), y: rows.map((r) => r.zhat.map((z, j) => gamma[j] * z + beta[j])) };
  };
  /** running statistic for inference: r ← (1 − m) r + m · batch value */
  M.runningUpdate = function (run, batchStat, momentum = 0.1) {
    V().number('part08.runningUpdate', 'running value', run); V().number('part08.runningUpdate', 'batch value', batchStat); V().unitInterval('part08.runningUpdate', 'momentum', momentum);
    return (1 - momentum) * run + momentum * batchStat;
  };
  /** batch norm at inference: uses STORED running mean/variance, so one house can be processed alone */
  M.bnInference = function (z, runMean, runVar, gamma, beta, eps = 1e-5) {
    const w = 'part08.bnInference';
    [['z', z], ['running mean', runMean], ['running variance', runVar], ['gamma', gamma], ['beta', beta]].forEach(([n, v]) => V().number(w, n, v));
    if (runVar < 0) V().fail(w, 'running variance must be ≥ 0'); V().positive(w, 'eps', eps);
    return gamma * (z - runMean) / Math.sqrt(runVar + eps) + beta;
  };

  /* ---------- learning-rate schedules ---------- */
  M.SCHEDULES = ['constant', 'step', 'exponential', 'cosine', 'warmup'];
  /** η at epoch t (t = 0, 1, …). o = { lr0, drop, every, gamma, T, lrMin, warm } */
  M.schedule = function (kind, t, o) {
    const where = 'part08.schedule'; o = o || {};
    if (!M.SCHEDULES.includes(kind)) V().fail(where, `unknown schedule "${kind}"`);
    if (!Number.isInteger(t) || t < 0) V().fail(where, `epoch t must be a non-negative integer (got ${t})`);
    const lr0 = V().positive(where, 'lr0', o.lr0);
    if (kind === 'constant') return lr0;
    if (kind === 'step') { V().positive(where, 'drop', o.drop); if (!Number.isInteger(o.every) || o.every < 1) V().fail(where, 'every must be a positive integer'); return lr0 * o.drop ** Math.floor(t / o.every); }
    if (kind === 'exponential') { V().positive(where, 'gamma', o.gamma); return lr0 * o.gamma ** t; }
    const T = o.T; if (!Number.isInteger(T) || T < 1) V().fail(where, 'T must be a positive integer');
    const lrMin = o.lrMin || 0; V().number(where, 'lrMin', lrMin);
    const cos = (s, len) => lrMin + 0.5 * (lr0 - lrMin) * (1 + Math.cos(Math.PI * Math.min(s, len) / len));
    if (kind === 'cosine') return cos(t, T);
    const W = o.warm; if (!Number.isInteger(W) || W < 1 || W >= T) V().fail(where, 'warm must be an integer with 1 ≤ warm < T');
    return t < W ? lr0 * (t + 1) / W : cos(t - W, T - W);
  };
  /** mini-batch SGD on ŷ = w x + b with a learning-rate schedule (seeded shuffles). Returns loss on the full data after each epoch. */
  M.sgdMinibatch = function (x, y, o) {
    const where = 'part08.sgdMinibatch';
    V().vector(where, 'x', x); V().vector(where, 'y', y, x.length); o = o || {};
    const { epochs, batch, seed = 6101 } = o;
    if (!Number.isInteger(epochs) || epochs < 1) V().fail(where, 'epochs must be a positive integer');
    if (!Number.isInteger(batch) || batch < 1 || batch > x.length) V().fail(where, 'batch must be an integer from 1 to n');
    const R = NN.caseStudy.rng(seed), idx = x.map((_, i) => i);
    let w = o.w0 || 0, b = o.b0 || 0;
    const full = () => NN.gradient.linear(w, b, x, y).loss;
    const out = [{ epoch: 0, w, b, loss: full(), lr: null }];
    for (let e = 0; e < epochs; e++) {
      const lr = M.schedule(o.kind || 'constant', e, o);
      const order = R.shuffle(idx);
      for (let s = 0; s < order.length; s += batch) {
        const ids = order.slice(s, s + batch), G = NN.gradient.linear(w, b, ids.map((i) => x[i]), ids.map((i) => y[i]));
        w -= lr * G.dw; b -= lr * G.db;
      }
      out.push({ epoch: e + 1, w, b, loss: full(), lr });
    }
    return out;
  };

  /* ---------- gradient clipping ---------- */
  M.clipValue = function (g, c) {
    V().vector('part08.clipValue', 'g', g); V().positive('part08.clipValue', 'threshold c', c);
    return g.map((v) => Math.max(-c, Math.min(c, v)));
  };
  /** global-norm clipping: if ‖g‖ > c, g ← g · c / ‖g‖ (direction kept) */
  M.clipNorm = function (g, c) {
    V().vector('part08.clipNorm', 'g', g); V().positive('part08.clipNorm', 'threshold c', c);
    const norm = NN.vector.norm(g), scale = norm > c ? c / norm : 1;
    return { g: g.map((v) => v * scale), norm, scale, clipped: norm > c };
  };
  /** angle between two vectors in degrees (direction change caused by clipping) */
  M.angleDeg = function (a, b) {
    V().vector('part08.angleDeg', 'a', a); V().vector('part08.angleDeg', 'b', b, a.length);
    const na = NN.vector.norm(a), nb = NN.vector.norm(b); if (!na || !nb) return 0;
    return Math.acos(Math.max(-1, Math.min(1, NN.vector.dot(a, b) / (na * nb)))) * 180 / Math.PI;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);

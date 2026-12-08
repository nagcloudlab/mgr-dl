/* NN.part10b — extra mathematics for Generalization and model quality (Chapters 71–75).
   Pure functions, validated inputs, tested in tests/part10b.test.cjs.

   Conventions (MATHEMATICS-STANDARDS.md):
   - Regularized loss  L_reg = L_data + λ·Ω(w), with Ω = Σ w² (L2) or Σ |w| (L1). Biases are NOT penalized.
   - L2 gradient 2λw.  L1 gradient λ·sign(w); |w| has NO derivative at w = 0 (left slope −1, right slope +1);
     we USE 0 there as a computational convention (a subgradient), exactly as for ReLU.
   - ridgeFit minimizes  (1/n) Σ (ŷᵢ − yᵢ)² + λ Σ_{k≥1} θ_k²  exactly (the point where its gradient is zero),
     so a slider can show the trained model instantly. Gradient descent on the same loss reaches the same point.
   - Inverted dropout: keep each activation with probability 1 − p and divide the kept ones by (1 − p).
   - Classification metrics: a score ≥ threshold is predicted positive. Undefined ratios (0/0) return null.   */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const V = () => NN.validate;
  const M = NN.part10b = NN.part10b || {};
  const KINDS = ['L1', 'L2'];
  const kindOk = (w, k) => { if (!KINDS.includes(k)) V().fail(w, `kind must be 'L1' or 'L2' (got ${k})`); };
  const nonneg = (w, name, v) => { V().number(w, name, v); if (v < 0) V().fail(w, `${name} must be ≥ 0 (got ${v})`); };

  /* ---------------- regularization (Chapter 71) ---------------- */
  /** penalty λ·Σw² (L2) or λ·Σ|w| (L1) */
  M.penalty = (w, kind, lam) => {
    const where = 'part10b.penalty'; V().vector(where, 'w', w); kindOk(where, kind); nonneg(where, 'λ', lam);
    return lam * w.reduce((s, v) => s + (kind === 'L2' ? v * v : Math.abs(v)), 0);
  };
  /** ∂(penalty)/∂wᵢ : 2λwᵢ (L2) or λ·sign(wᵢ) (L1; 0 used at wᵢ = 0 by convention) */
  M.penaltyGrad = (w, kind, lam) => {
    const where = 'part10b.penaltyGrad'; V().vector(where, 'w', w); kindOk(where, kind); nonneg(where, 'λ', lam);
    return w.map((v) => (kind === 'L2' ? 2 * lam * v : lam * Math.sign(v)));
  };
  /** one gradient-descent step on a regularized loss: w ← w − η (g + penalty gradient) */
  M.regStep = (w, g, eta, lam, kind) => {
    const where = 'part10b.regStep'; V().vector(where, 'w', w); V().vector(where, 'g', g, w.length); V().positive(where, 'η', eta);
    const pg = kind ? M.penaltyGrad(w, kind, lam) : w.map(() => 0);
    return w.map((v, i) => v - eta * (g[i] + pg[i]));
  };
  /** weights under the penalty alone (data gradient 0), step by step.
      L2: w ← (1 − 2ηλ) w  (shrinks by a factor, never reaches 0)
      L1: w ← sign(w)·max(|w| − ηλ, 0)  (moves a fixed amount towards 0 and stops at 0) */
  M.shrinkPath = (w0, eta, lam, steps, kind) => {
    const where = 'part10b.shrinkPath'; V().number(where, 'w0', w0); V().positive(where, 'η', eta); nonneg(where, 'λ', lam); kindOk(where, kind);
    if (!Number.isInteger(steps) || steps < 0) V().fail(where, `steps must be a non-negative integer (got ${steps})`);
    const out = [w0]; let w = w0;
    for (let t = 0; t < steps; t++) { w = kind === 'L2' ? (1 - 2 * eta * lam) * w : Math.sign(w) * Math.max(Math.abs(w) - eta * lam, 0); out.push(w); }
    return out;
  };
  /** Legendre polynomials P₀ … P_deg at u (u in [−1, 1]): smooth "shapes" of increasing wiggliness */
  M.legendre = (u, deg) => {
    V().number('part10b.legendre', 'u', u);
    if (!Number.isInteger(deg) || deg < 0) V().fail('part10b.legendre', `deg must be a non-negative integer (got ${deg})`);
    const P = [1, u];
    for (let k = 2; k <= deg; k++) P.push(((2 * k - 1) * u * P[k - 1] - (k - 1) * P[k - 2]) / k);
    return P.slice(0, deg + 1);
  };
  /** solve A x = b by Gaussian elimination with partial pivoting */
  M.solve = (A, b) => {
    const where = 'part10b.solve'; V().matrix(where, 'A', A, null, A.length); V().vector(where, 'b', b, A.length);
    const n = A.length, T = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(T[r][c]) > Math.abs(T[p][c])) p = r;
      if (Math.abs(T[p][c]) < 1e-300) V().fail(where, 'matrix is singular');
      [T[c], T[p]] = [T[p], T[c]];
      for (let r = 0; r < n; r++) { if (r === c) continue; const f = T[r][c] / T[c][c]; for (let k = c; k <= n; k++) T[r][k] -= f * T[c][k]; }
    }
    return T.map((r, i) => r[n] / r[i]);
  };
  /** features of a raw size x for the flexible model: u = (x − centre)/half, then P₀(u) … P_deg(u) */
  M.features = (x, o) => M.legendre((x - o.centre) / o.half, o.deg);
  /** the flexible model trained exactly on its L2-regularized MSE.
      o = { deg, centre, half }; minimizes (1/n)Σ(ŷ − y)² + λ Σ_{k≥1} θ_k² (θ₀ is the bias: not penalized) */
  M.ridgeFit = (xs, ys, lam, o) => {
    const where = 'part10b.ridgeFit'; V().vector(where, 'x', xs); V().vector(where, 'y', ys, xs.length); nonneg(where, 'λ', lam);
    const P = xs.map((x) => M.features(x, o)), n = xs.length, d = o.deg + 1;
    const A = Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => P.reduce((s, p) => s + p[i] * p[j], 0) + (i === j && i > 0 ? n * lam : 0)));
    const b = Array.from({ length: d }, (_, i) => P.reduce((s, p, k) => s + p[i] * ys[k], 0));
    const theta = M.solve(A, b);
    const predict = (x) => M.features(x, o).reduce((s, v, i) => s + v * theta[i], 0);
    return { theta, weights: theta.slice(1), bias: theta[0], predict, sumSq: theta.slice(1).reduce((s, v) => s + v * v, 0) };
  };
  /** regularized loss and its gradient with respect to θ for the flexible model (checks ridgeFit) */
  M.ridgeLossGrad = (xs, ys, theta, lam, o) => {
    const P = xs.map((x) => M.features(x, o)), n = xs.length;
    const err = P.map((p, k) => p.reduce((s, v, i) => s + v * theta[i], 0) - ys[k]);
    const loss = err.reduce((s, e) => s + e * e, 0) / n + lam * theta.slice(1).reduce((s, v) => s + v * v, 0);
    const grad = theta.map((t, i) => (2 / n) * P.reduce((s, p, k) => s + p[i] * err[k], 0) + (i > 0 ? 2 * lam * t : 0));
    return { loss, grad };
  };

  /* ---------------- dropout (Chapter 72) ---------------- */
  /** seeded keep-mask: 1 = kept (probability 1 − p), 0 = dropped (probability p) */
  M.dropoutMask = (n, p, seed) => {
    const where = 'part10b.dropoutMask';
    if (!Number.isInteger(n) || n < 1) V().fail(where, `n must be a positive integer (got ${n})`);
    V().unitInterval(where, 'p', p); V().number(where, 'seed', seed);
    const R = NN.caseStudy.rng(seed);
    return Array.from({ length: n }, () => (R.uniform(0, 1) < p ? 0 : 1));
  };
  /** inverted dropout: ãᵢ = aᵢ · mᵢ / (1 − p). At inference use the activations unchanged. */
  M.dropoutApply = (a, mask, p) => {
    const where = 'part10b.dropoutApply'; V().vector(where, 'a', a); V().vector(where, 'mask', mask, a.length); V().unitInterval(where, 'p', p);
    mask.forEach((m, i) => { if (m !== 0 && m !== 1) V().fail(where, `mask[${i}] must be 0 or 1 (got ${m})`); });
    return a.map((v, i) => (v * mask[i]) / (1 - p));
  };

  /* ---------------- early stopping (Chapter 73) ---------------- */
  /** a seeded training run of a 1-H-1 tanh network with Adam, recording training and validation loss every epoch.
      cfg = { train:[{x,y}], val:[{x,y}], H, lr, epochs, seed, initScale, xc, xs, yc, ys } (inputs/targets scaled
      as (x − xc)/xs and (y − yc)/ys; losses are reported back in the target's squared units: × ys²). */
  M.trainRun = (cfg) => {
    const where = 'part10b.trainRun';
    ['H', 'lr', 'epochs', 'seed', 'initScale', 'xc', 'xs', 'yc', 'ys'].forEach((k) => V().number(where, k, cfg[k]));
    const ux = (x) => (x - cfg.xc) / cfg.xs, uy = (y) => (y - cfg.yc) / cfg.ys, k2 = cfg.ys * cfg.ys;
    const X = cfg.train.map((r) => [ux(r.x)]), Y = cfg.train.map((r) => [uy(r.y)]);
    const Xv = cfg.val.map((r) => [ux(r.x)]), Yv = cfg.val.map((r) => [uy(r.y)]);
    const R = NN.caseStudy.rng(cfg.seed), H = cfg.H;
    let net = { layers: [
      { W: [Array.from({ length: H }, () => R.normal(cfg.initScale))], b: Array.from({ length: H }, () => R.normal(cfg.initScale)), act: 'tanh' },
      { W: Array.from({ length: H }, () => [R.normal(1 / Math.sqrt(H))]), b: [0], act: 'identity' }] };
    const opt = NN.optimizer.adam({ lr: cfg.lr });
    const train = [], val = [], nets = [];
    for (let e = 0; e <= cfg.epochs; e++) {
      const c = NN.network.forward(net, X);
      train.push(NN.network.loss(c.output, Y, net) * k2);
      val.push(NN.network.loss(NN.network.forward(net, Xv).output, Yv, net) * k2);
      nets.push(net);
      if (e < cfg.epochs) { const g = NN.network.backward(net, c, Y); net = NN.network.unflatten(net, opt.step(NN.network.flatten(net), NN.network.flatGrads(g))); }
    }
    const predict = (epoch, x) => NN.network.forward(nets[epoch], [[ux(x)]]).output[0][0] * cfg.ys + cfg.yc;
    const predictMany = (epoch, xs) => NN.network.forward(nets[epoch], xs.map((x) => [ux(x)])).output.map((r) => r[0] * cfg.ys + cfg.yc);
    return { train, val, nets, predict, predictMany };
  };
  /** early stopping with patience: stop after `patience` epochs without a new best validation loss.
      Returns the best epoch (whose parameters are restored), the epoch where training stops, and the best loss. */
  M.earlyStop = (val, patience) => {
    const where = 'part10b.earlyStop'; V().vector(where, 'validation losses', val);
    if (!Number.isInteger(patience) || patience < 1) V().fail(where, `patience must be a positive integer (got ${patience})`);
    let best = 0, stop = val.length - 1;
    for (let e = 1; e < val.length; e++) {
      if (val[e] < val[best]) best = e;
      else if (e - best >= patience) { stop = e; break; }
    }
    return { best, stop, bestLoss: val[best], stopped: stop < val.length - 1 };
  };

  /* ---------------- evaluation (Chapter 74) ---------------- */
  M.regressionMetrics = (y, yhat) => {
    const L = NN.loss; const mae = L.mae(y, yhat), mse = L.mse(y, yhat);
    return { residuals: L.residuals(y, yhat), mae, mse, rmse: Math.sqrt(mse), r2: NN.statistics.r2(y, yhat), sse: L.sse(y, yhat),
      sst: y.reduce((s, v) => s + (v - NN.statistics.mean(y)) ** 2, 0), mean: NN.statistics.mean(y) };
  };
  /** confusion counts for 0/1 labels and scores; predicted positive when score ≥ threshold */
  M.confusion = (labels, scores, thr) => {
    const where = 'part10b.confusion'; V().vector(where, 'labels', labels); V().vector(where, 'scores', scores, labels.length); V().number(where, 'threshold', thr);
    labels.forEach((t, i) => { if (t !== 0 && t !== 1) V().fail(where, `labels[${i}] must be 0 or 1 (got ${t})`); });
    const c = { tp: 0, fp: 0, tn: 0, fn: 0 };
    labels.forEach((t, i) => { const p = scores[i] >= thr ? 1 : 0; if (p && t) c.tp++; else if (p) c.fp++; else if (t) c.fn++; else c.tn++; });
    return c;
  };
  const ratio = (a, b) => (b === 0 ? null : a / b);
  M.classMetrics = (c) => {
    const n = c.tp + c.fp + c.tn + c.fn;
    const precision = ratio(c.tp, c.tp + c.fp), recall = ratio(c.tp, c.tp + c.fn);
    const f1 = ratio(2 * c.tp, 2 * c.tp + c.fp + c.fn);
    return { n, accuracy: ratio(c.tp + c.tn, n), precision, recall, f1, fpr: ratio(c.fp, c.fp + c.tn) };
  };
  /** ROC points (FPR, TPR) for every distinct threshold, from (0,0) to (1,1) */
  M.roc = (labels, scores) => {
    const ths = [Infinity, ...[...new Set(scores)].sort((a, b) => b - a)];
    return ths.map((t) => { const m = M.classMetrics(M.confusion(labels, scores, t === Infinity ? Number.MAX_VALUE : t)); return { thr: t, fpr: m.fpr, tpr: m.recall }; })
      .concat([{ thr: -Infinity, fpr: 1, tpr: 1 }]);
  };
  /** area under the ROC curve (trapezoids) */
  M.auc = (pts) => pts.slice(1).reduce((s, p, i) => s + (p.fpr - pts[i].fpr) * (p.tpr + pts[i].tpr) / 2, 0);
  /** AUC as a ranking probability: share of (positive, negative) pairs ranked correctly (ties count ½) */
  M.aucPairs = (labels, scores) => {
    const pos = scores.filter((_, i) => labels[i] === 1), neg = scores.filter((_, i) => labels[i] === 0);
    let s = 0; pos.forEach((p) => neg.forEach((q) => { s += p > q ? 1 : p === q ? 0.5 : 0; }));
    return { correct: s, pairs: pos.length * neg.length, auc: s / (pos.length * neg.length) };
  };

  /* ---------------- diagnosis (Chapter 75) ---------------- */
  /** full-batch gradient descent on a one-feature linear neuron ŷ = wx + b with MSE; returns the loss per epoch.
      Stops early (marks diverged) if the loss exceeds `cap`. */
  M.gdLinear = (xs, ys, o) => {
    const where = 'part10b.gdLinear'; V().vector(where, 'x', xs); V().vector(where, 'y', ys, xs.length); V().positive(where, 'learning rate', o.lr);
    let w = o.w0 || 0, b = o.b0 || 0; const n = xs.length, loss = [], cap = o.cap || 1e6;
    for (let e = 0; e <= o.epochs; e++) {
      const yhat = xs.map((x) => w * x + b); const L = NN.loss.mse(ys, yhat); loss.push(L);
      if (!(L < cap)) return { loss, w, b, diverged: true };
      const d = NN.loss.dmse(ys, yhat);
      w -= o.lr * d.reduce((s, v, i) => s + v * xs[i], 0); b -= o.lr * d.reduce((s, v) => s + v, 0);
    }
    return { loss, w, b, diverged: false };
  };
  /** train any NN.network with plain gradient descent; loss per epoch (for dead-ReLU and wrong-output demos) */
  M.gdNetwork = (net, X, Y, lr, epochs) => {
    const loss = []; let cur = net;
    for (let e = 0; e <= epochs; e++) { const s = NN.network.trainStep(cur, X, Y, lr); loss.push(s.loss); cur = s.next; }
    return { loss, net: cur };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);

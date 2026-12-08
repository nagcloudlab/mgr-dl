/* NN.ex.p09 — worked examples for Part 9 (Output layers and loss selection, Chapters 63–67).
   The ONE source of numbers for its slides and tests. Every dataset here is SYNTHETIC (seeded with
   NN.caseStudy.rng) and labelled as such on the slides. Losses are computed from logits by NN.loss.  */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p09 = NN.ex.p09 || {};
  const P = NN.part09, CS = NN.caseStudy, Lo = NN.loss, A = NN.activation;
  const r1 = (v) => Math.round(v * 10) / 10;

  /* ───────── Chapter 63 — Regression ───────── */
  {
    const ex = NN.data.examples.net221;
    const fw = NN.network.forward(ex.net, [ex.x]);
    const h = fw.A[1][0], out = ex.net.layers[1];
    const io = P.identityOutput(h, out.W.map((r) => r[0]), out.b[0], ex.y[0]);
    const s2 = CS.byId['cs2-noise'], s3 = CS.byId['cs3-features'], s4 = CS.byId['cs4-nonlinear'];
    const m3 = P.fitAffine(s3.rows, ['size', 'bedrooms', 'age']);
    const yh3 = s3.rows.map((r) => P.predictAffine(m3, r));
    const m4 = P.fitAffine(s4.rows, ['distance']);
    const multiY = [[40, 12], [33, 9]], multiYhat = [[41, 14], [30, 9]];
    const mo = (red) => ({ loss: 'mse', reduction: red, layers: [{ W: [[0, 0]], b: [0, 0], act: 'identity' }] });
    const errs = [2, -1, 1, -2], withOut = errs.concat(15);
    E.ch63 = {
      // the 2-2-1 network's output neuron (house #2, units of ₹10 lakh)
      out: { h, v: out.W.map((r) => r[0]), c: out.b[0], y: ex.y[0], z: io.z, yhat: io.yhat, products: io.products, loss: io.loss, dyhat: io.dyhat },
      // the same logit through other output activations
      alt: ['identity', 'relu', 'sigmoid'].map((act) => Object.assign({ act }, P.outputUnder(act, io.z))),
      reluNeg: P.outputUnder('relu', -0.8),
      // regression losses: MSE versus MAE on residuals (₹ lakh), then with one outlier
      losses: {
        errs, withOut,
        mae: Lo.mae(errs, errs.map(() => 0)), mse: Lo.mse(errs, errs.map(() => 0)),
        maeOut: Lo.mae(withOut, withOut.map(() => 0)), mseOut: Lo.mse(withOut, withOut.map(() => 0)),
      },
      // two outputs per house: price (₹ lakh) and monthly rent (₹ thousand)
      multi: {
        Y: multiY, Yhat: multiYhat, E: multiYhat.map((r, i) => r.map((v, k) => v - multiY[i][k])),
        perSample: multiYhat.map((r, i) => r.reduce((s, v, k) => s + (v - multiY[i][k]) ** 2, 0)),
        sampleMean: NN.network.loss(multiYhat, multiY, mo('sample-mean')),
        elementMean: NN.network.loss(multiYhat, multiY, mo('element-mean')),
        n: 2, K: 2,
      },
      // accuracy of an affine model on the 30 stage-3 houses (fitted by least squares)
      acc: { model: m3, rows: s3.rows, yhat: yh3, report: P.regressionReport(s3.rows.map((r) => r.price), yh3) },
      // a straight line through the curved stage-4 data: residuals show a pattern
      curve: { rows: s4.rows, model: m4, truthFn: s4.truthFn, report: P.regressionReport(s4.rows.map((r) => r.price), s4.rows.map((r) => P.predictAffine(m4, r))) },
      // residual explorer on stage 2 (noisy line)
      explorer: { rows: s2.rows, start: { w: 1.5, b: 10 }, probe: 20, best: P.fitAffine(s2.rows, ['size']) },
      check: { h: [2, 1], v: [3, -1], c: 4, y: 10 },
    };
    E.ch63.check.res = P.identityOutput(E.ch63.check.h, E.ch63.check.v, E.ch63.check.c, E.ch63.check.y);
  }

  /* ───────── Chapter 64 — Binary classification ───────── */
  {
    // SYNTHETIC: 40 listings. gap = asking price minus Ravi's estimate (₹ lakh); distance (km); sold within 30 days (1/0).
    const R = CS.rng(6401);
    const rows = Array.from({ length: 40 }, (_, i) => {
      const gap = r1(R.uniform(-6, 10)), distance = r1(R.uniform(0, 20));
      const sold = R.uniform(0, 1) < A.sigmoidFn(2 - 0.5 * gap - 0.15 * distance) ? 1 : 0;
      return { id: i + 1, gap, distance, sold };
    });
    const fit = P.fitLogistic(rows.map((r) => [r.gap, r.distance]), rows.map((r) => r.sold), { lr: 0.05, steps: 1500 });
    const model1 = { w: -0.5, b: 1 };                 // Ravi's one-feature model: z = −0.5·gap + 1
    const houseA = { name: 'House A', gap: -2, sold: 1 }, houseB = { name: 'House B', gap: 6, sold: 1 };
    E.ch64 = {
      rows, fit, model1,
      rule: 'SYNTHETIC: sold ~ Bernoulli(σ(2 − 0.5·gap − 0.15·distance)), seed 6401',
      accuracy: rows.filter((r) => ((fit.w[0] * r.gap + fit.w[1] * r.distance + fit.b) >= 0 ? 1 : 0) === r.sold).length,
      A: Object.assign(houseA, P.binaryCase(model1.w, model1.b, houseA.gap, houseA.sold)),
      B: Object.assign(houseB, P.binaryCase(model1.w, model1.b, houseB.gap, houseB.sold)),
      // the problem with probabilities: an identity output gives values outside [0, 1]
      raw: [-4, 1, 9].map((gap) => ({ gap, z: model1.w * gap + model1.b })),
      // confident mistake penalties −ln p
      penalties: [0.9, 0.5, 0.1, 0.01].map((p) => ({ p, bce: -Math.log(p), sq: (1 - p) ** 2 })),
      // stability: a logit of 40 with target 0
      big: { z: 40, y: 0, naive: P.naiveBce(0, 40), stable: Lo.bceWithLogits(0, 40) },
      check: Object.assign({ z: 0, y: 1 }, { p: A.sigmoidFn(0), loss: Lo.bceWithLogits(1, 0), dz: Lo.dBceWithLogits(1, 0) }),
    };
  }

  /* ───────── Chapter 65 — Multiclass classification ───────── */
  {
    const classes = ['Flat', 'Villa', 'Plot'];
    E.ch65 = {
      classes,
      // SYNTHETIC listings: built area and land area (100 sq. ft.), floors
      listings: [
        { id: 'L1', built: 9.5, land: 0, floors: 1, cls: 0 },
        { id: 'L2', built: 26, land: 40, floors: 2, cls: 1 },
        { id: 'L3', built: 0, land: 30, floors: 0, cls: 2 },
        { id: 'L4', built: 12, land: 0, floors: 1, cls: 0 },
      ],
      z: [1, 2, 0], target: 1,                         // listing L2 is a villa
      main: P.multiclassCase([1, 2, 0], 1),
      wrong: P.multiclassCase([1, 2, 0], 2),           // the same logits if the listing were a plot
      sparseEqualsOneHot: [Lo.cceWithLogits(1, [1, 2, 0]), Lo.cceWithLogits([0, 1, 0], [1, 2, 0])],
      check: { z: [0, 0, 0], target: 2, res: P.multiclassCase([0, 0, 0], 2) },
    };
  }

  /* ───────── Chapter 66 — Cross-entropy mathematics ───────── */
  {
    const probs = [0.9, 0.8, 0.6, 0.7];
    E.ch66 = {
      lik: Object.assign({ probs }, P.likelihood(probs)),
      tiny: { p: 0.8, n: 5000, product: 0.8 ** 5000, logSum: 5000 * Math.log(0.8) },
      info: [1 / 2, 1 / 4, 1 / 8, 1].map((p) => ({ p, bits: P.information(p, 2), nats: P.information(p, Math.E) })),
      t: [0.5, 0.25, 0.25], p: [0.25, 0.25, 0.5], classes: ['Flat', 'Villa', 'Plot'],
      H: P.entropy([0.5, 0.25, 0.25], 2), CE: P.crossEntropy([0.5, 0.25, 0.25], [0.25, 0.25, 0.5], 2), KL: P.kl([0.5, 0.25, 0.25], [0.25, 0.25, 0.5], 2),
      oneHot: { t: [0, 1, 0], H: P.entropy([0, 1, 0], 2) },
      mseVsBce: { z: -6, y: 1, p: A.sigmoidFn(-6), mseGrad: P.sigmoidMseGrad(1, -6), bceGrad: Lo.dBceWithLogits(1, -6), mse: P.sigmoidMse(1, -6), bce: Lo.bceWithLogits(1, -6) },
      stab: { z: [1000, 999, 998], naive: P.naiveLogSoftmax([1000, 999, 998]), stable: A.logSoftmax([1000, 999, 998]), huge: A.logSoftmax([1e16, 1e16]) },
      check: { p: 0.25, bits: P.information(0.25, 2), nats: P.information(0.25, Math.E) },
      correctButCostly: { p: 0.6, loss: -Math.log(0.6) },
    };
  }

  /* ───────── Chapter 67 — Output activation and loss selection ───────── */
  {
    const z = [2, -1, 0.5];
    E.ch67 = {
      labels: ['Parking', 'Garden', 'Lift'],
      z, t: [1, 0, 1],
      multi: P.multilabelCase(z, [1, 0, 1]),
      soft: P.multiclassCase(z, 0),
      softBestForTwo: Lo.cceWithLogits([0.5, 0, 0.5], [10, -10, 10]),
      tasks: [
        { task: 'Price of a house', kind: 'Regression' },
        { task: 'Sells within 30 days?', kind: 'Binary' },
        { task: 'Flat, villa or plot?', kind: 'Multiclass' },
        { task: 'Parking? Garden? Lift?', kind: 'Multilabel' },
      ],
    };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);

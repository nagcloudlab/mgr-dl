/* NN.network — dense feed-forward networks with an explicit cache, so every
   intermediate value can be shown on a slide.

   Orientation: A0 = X (samples × inputs); for each layer l:
     Z_l = A_{l−1} · W_l + b_l      W_l is (inputs × neurons), b_l has length = neurons
     A_l = f_l(Z_l)                 f_l element-wise, EXCEPT 'softmax' which is applied per row
                                    (a vector function — never element-wise)

   Loss heads (net.loss), each with an explicit REDUCTION:
     'mse' (default, regression)
        per-sample ℓᵢ = Σ_k (ŷᵢₖ − yᵢₖ)²            (sum over outputs)
        L = (1/n) Σᵢ ℓᵢ                              (mean over samples)
        With net.reduction = 'element-mean':  L = (1/(n·K)) Σᵢ Σ_k (ŷᵢₖ − yᵢₖ)²
        (only this second form is "element-wise MSE"; with one output both agree)
     'bce' (binary / multi-label classification) — last layer must output LOGITS (identity)
        pᵢₖ = σ(zᵢₖ) ;  ℓᵢ = Σ_k BCE(yᵢₖ, zᵢₖ) computed stably from logits ; L = mean over samples
     'cce' (multiclass) — last layer must output LOGITS (identity)
        pᵢ = softmax(zᵢ) (vector) ; ℓᵢ = −Σ_k tᵢₖ log pᵢₖ via log-softmax ; L = mean over samples
        Y rows are class indices or target distributions.
   Output-layer gradients: mse → dŶ = 2(Ŷ − Y)/n (÷K for element-mean); bce → dZ = (σ(Z) − Y)/n;
   cce → dZ = (softmax(Z) − T)/n.

   backward() uses ONLY the parameters of the forward pass; update() returns a NEW network.
   Every entry point validates shapes, finiteness, activation names and targets.          */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const M = () => NN.matrix, Act = () => NN.activation, V = () => NN.validate;
  const LOSSES = ['mse', 'bce', 'cce'];
  const clone = (net) => Object.assign({}, net, { layers: net.layers.map((L) => ({ W: L.W.map((r) => r.slice()), b: L.b.slice(), act: L.act })) });
  const asBatch = (X) => (Array.isArray(X) && Array.isArray(X[0]) ? X : [X]);
  const lossOf = (net) => net.loss || 'mse';
  const isVectorAct = (a) => a === 'softmax';
  const rowSoftmax = (Z) => Z.map((r) => Act().softmax(r));

  /** validate the network structure; returns { inputs, outputs } */
  function checkNet(net, where = 'network') {
    if (!net || !Array.isArray(net.layers) || !net.layers.length) V().fail(where, 'network must have at least one layer');
    const loss = lossOf(net);
    if (!LOSSES.includes(loss)) V().fail(where, `unknown loss '${loss}' (use ${LOSSES.join(', ')})`);
    if (net.reduction != null && !['sample-mean', 'element-mean'].includes(net.reduction)) V().fail(where, `unknown reduction '${net.reduction}'`);
    if (net.reduction === 'element-mean' && loss !== 'mse') V().fail(where, "reduction 'element-mean' is defined only for loss 'mse'");
    let prev = null;
    net.layers.forEach((L, l) => {
      const name = `layer ${l + 1}`;
      V().matrix(where, `${name} W`, L.W);
      const inputs = L.W.length, neurons = L.W[0].length;
      if (prev != null && inputs !== prev) V().fail(where, `${name} W has ${inputs} rows but layer ${l} has ${prev} neurons (W must be inputs × neurons)`);
      V().vector(where, `${name} b`, L.b, neurons);
      if (isVectorAct(L.act)) { if (l !== net.layers.length - 1) V().fail(where, `${name}: softmax is allowed only on the output layer`); }
      else if (!Act()[L.act] || typeof Act()[L.act].f !== 'function') V().fail(where, `${name}: unknown activation '${L.act}'`);
      prev = neurons;
    });
    const last = net.layers[net.layers.length - 1];
    if ((loss === 'bce' || loss === 'cce') && last.act !== 'identity') V().fail(where, `loss '${loss}' expects the output layer to produce logits (act 'identity'); the loss applies ${loss === 'bce' ? 'σ' : 'softmax'} itself`);
    return { inputs: net.layers[0].W.length, outputs: prev };
  }
  function checkX(net, X, where) {
    const { inputs } = checkNet(net, where);
    const B = asBatch(X); V().matrix(where, 'X', B, null, inputs); return B;
  }
  /** targets → matrix of target rows of width K (class indices become one-hot rows) */
  function checkY(net, Y, n, where) {
    const K = net.layers[net.layers.length - 1].W[0].length, loss = lossOf(net);
    if (loss === 'cce') {
      const rows = Array.isArray(Y) && !Array.isArray(Y[0]) && typeof Y[0] === 'number' && K > 1 && Y.length === n && Y.every(Number.isInteger) ? Y : asBatch(Y);
      if (rows.length !== n) V().fail(where, `Y has ${rows.length} rows but the batch has ${n} samples`);
      return rows.map((t) => V().classTarget(where, Array.isArray(t) && t.length === 1 && K > 1 ? t[0] : t, K));
    }
    const B = asBatch(Y); V().matrix(where, 'Y', B, n, K);
    if (loss === 'bce') B.forEach((r) => r.forEach((y) => V().binaryTarget(where, y)));
    return B;
  }

  const N = {
    clone, validate: checkNet, LOSSES,
    /** sizes [in, h1, …, out] → parameter counts per layer: in·out weights + out biases */
    paramCount(sizes) {
      if (!Array.isArray(sizes) || sizes.length < 2) V().fail('network.paramCount', 'sizes needs at least [inputs, outputs]');
      sizes.forEach((s, i) => { if (!Number.isInteger(s) || s < 1) V().fail('network.paramCount', `sizes[${i}] must be a positive integer (got ${s})`); });
      const layers = sizes.slice(1).map((out, i) => { const inp = sizes[i]; return { inputs: inp, neurons: out, weights: inp * out, biases: out, total: inp * out + out }; });
      return { layers, total: layers.reduce((s, l) => s + l.total, 0) };
    },
    forward(net, X) {
      const A = [checkX(net, X, 'network.forward')], Z = [];
      net.layers.forEach((L) => {
        const z = M().addRow(M().matmul(A[A.length - 1], L.W), L.b);
        Z.push(z);
        A.push(isVectorAct(L.act) ? rowSoftmax(z) : M().map(z, (v) => Act()[L.act].f(v)));
      });
      const output = A[A.length - 1], loss = lossOf(net);
      const probs = loss === 'bce' ? M().map(output, (v) => Act().sigmoidFn(v)) : loss === 'cce' ? rowSoftmax(output) : null;
      return { A, Z, output, probs };
    },
    /** dataset loss L for a forward-pass output (see header for each reduction) */
    loss(output, Y, net = { layers: [{ W: [[0]], b: [0], act: 'identity' }] }) {
      const where = 'network.loss', loss = lossOf(net);
      V().matrix(where, 'output', asBatch(output));
      const O = asBatch(output), n = O.length, K = O[0].length;
      let T;
      if (loss === 'cce') T = checkY({ loss, layers: [{ W: [new Array(K).fill(0)] }] }, Y, n, where);
      else { T = asBatch(Y); V().matrix(where, 'Y', T); if (T.length !== n || T[0].length !== K) V().fail(where, `Y is ${T.length} × ${T[0].length} but the prediction is ${n} × ${K}`); }
      if (loss === 'bce') { T.forEach((r) => r.forEach((y) => V().binaryTarget(where, y))); return O.reduce((s, r, i) => s + r.reduce((t, z, k) => t + NN.loss.bceWithLogits(T[i][k], z), 0), 0) / n; }
      if (loss === 'cce') return O.reduce((s, r, i) => s + NN.loss.cceWithLogits(T[i], r), 0) / n;
      const sse = O.reduce((s, row, i) => s + row.reduce((t, p, k) => t + (p - T[i][k]) ** 2, 0), 0);
      return net.reduction === 'element-mean' ? sse / (n * K) : sse / n;
    },
    /** per layer {dA_out, fprime, dZ, dW, db, dA_in}, all from the ORIGINAL parameters */
    backward(net, cache, Y) {
      checkNet(net, 'network.backward');
      const n = cache.output.length, K = cache.output[0].length, loss = lossOf(net);
      const T = checkY(net, Y, n, 'network.backward');
      const grads = new Array(net.layers.length);
      let dA = null, dZ = null;
      if (loss === 'bce') dZ = cache.probs.map((r, i) => r.map((p, k) => (p - T[i][k]) / n));
      else if (loss === 'cce') dZ = cache.probs.map((r, i) => r.map((p, k) => (p - T[i][k]) / n));
      else { const scale = net.reduction === 'element-mean' ? 2 / (n * K) : 2 / n; dA = M().map(cache.output, (p, i, k) => scale * (p - T[i][k])); }
      for (let l = net.layers.length - 1; l >= 0; l--) {
        const L = net.layers[l];
        let fprime = null;
        if (!dZ) {
          if (isVectorAct(L.act)) dZ = cache.A[l + 1].map((s, i) => Act().jvpSoftmax(s, dA[i]));
          else { fprime = M().map(cache.Z[l], (z) => Act()[L.act].df(z)); dZ = M().mul(dA, fprime); }
        }
        const dW = M().matmul(M().transpose(cache.A[l]), dZ);
        const db = M().sumRows(dZ);
        const dAprev = M().matmul(dZ, M().transpose(L.W));
        grads[l] = { dA_out: dA, fprime, dZ, dW, db, dA_in: dAprev };
        dA = dAprev; dZ = null;
      }
      return grads;
    },
    /** plain gradient-descent update; returns a NEW network (original untouched) */
    update(net, grads, lr) {
      checkNet(net, 'network.update'); V().positive('network.update', 'learning rate', lr);
      if (!Array.isArray(grads) || grads.length !== net.layers.length) V().fail('network.update', `expected ${net.layers.length} layer gradients`);
      const out = clone(net);
      out.layers.forEach((L, l) => {
        V().matrix('network.update', `layer ${l + 1} dW`, grads[l].dW, L.W.length, L.W[0].length);
        V().vector('network.update', `layer ${l + 1} db`, grads[l].db, L.b.length);
        L.W = L.W.map((r, i) => r.map((w, j) => w - lr * grads[l].dW[i][j]));
        L.b = L.b.map((b, j) => b - lr * grads[l].db[j]);
      });
      return out;
    },
    flatten(net) { checkNet(net, 'network.flatten'); const p = []; net.layers.forEach((L) => { L.W.forEach((r) => p.push(...r)); p.push(...L.b); }); return p; },
    unflatten(net, p) {
      checkNet(net, 'network.unflatten');
      const need = net.layers.reduce((s, L) => s + L.W.length * L.W[0].length + L.b.length, 0);
      V().vector('network.unflatten', 'parameter vector', p, need);
      const out = clone(net); let k = 0;
      out.layers.forEach((L) => { L.W = L.W.map((r) => r.map(() => p[k++])); L.b = L.b.map(() => p[k++]); });
      return out;
    },
    flatGrads(grads) { const g = []; grads.forEach((G) => { G.dW.forEach((r) => g.push(...r)); g.push(...G.db); }); return g; },
    /** one full training step with everything a slide needs */
    trainStep(net, X, Y, lr) {
      const cache = N.forward(net, X);
      const loss = N.loss(cache.output, Y, net);
      const grads = N.backward(net, cache, Y);
      const next = N.update(net, grads, lr);
      const after = N.forward(next, X);
      return { cache, loss, grads, next, newLoss: N.loss(after.output, Y, next), after };
    },
  };
  NN.network = N;
  if (typeof module !== 'undefined' && module.exports) module.exports = N;
})(typeof window !== 'undefined' ? window : globalThis);

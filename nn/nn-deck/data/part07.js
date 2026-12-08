/* NN.ex.p07 — worked examples for Part 7 (Backpropagation). The ONE source of numbers for its slides and tests.
   Inputs are typed here once; every derived value is COMPUTED with the maths library (NN.network, NN.part07),
   never re-typed. tests/part07.test.cjs pins every number that appears on a slide and checks every gradient
   against central finite differences (NN.gradient.check).                                                    */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p07 = NN.ex.p07 || {};
  const Net = NN.network, P7 = NN.part07;

  /* ── the shared 2-2-1 network (Chapter 43): x = [1.0, 2.0], y = 3.0, η = 0.05; hidden ReLU, output identity ──
     Names: wᵢⱼ = input i → hidden j (row i, column j of W⁽¹⁾); b₁, b₂; v₁, v₂ (W⁽²⁾); c (b⁽²⁾).                 */
  const N = NN.data.examples.net221;
  const step = Net.trainStep(N.net, [N.x], [N.y], N.lr);         // forward → loss → backward → update → forward
  const [g1, g2] = step.grads;
  const L1 = N.net.layers[0], L2 = N.net.layers[1], n1 = step.next.layers[0], n2 = step.next.layers[1];
  E.net = {
    src: N, x: N.x, y: N.y[0], lr: N.lr, net: N.net, step,
    // original parameters (flattened order of NN.network.flatten: W⁽¹⁾ row by row, b⁽¹⁾, W⁽²⁾, b⁽²⁾)
    names: ['w₁₁', 'w₁₂', 'w₂₁', 'w₂₂', 'b₁', 'b₂', 'v₁', 'v₂', 'c'],
    tex: ['w_{11}', 'w_{12}', 'w_{21}', 'w_{22}', 'b_1', 'b_2', 'v_1', 'v_2', 'c'],
    kinds: ['w', 'w', 'w', 'w', 'b', 'b', 'w', 'w', 'b'],
    params: Net.flatten(N.net),
    w: { w11: L1.W[0][0], w12: L1.W[0][1], w21: L1.W[1][0], w22: L1.W[1][1], b1: L1.b[0], b2: L1.b[1], v1: L2.W[0][0], v2: L2.W[1][0], c: L2.b[0] },
    // forward pass
    z: step.cache.Z[0][0], a: step.cache.A[1][0], yhat: step.cache.output[0][0], loss: step.loss,
    prods: { h1: [N.x[0] * L1.W[0][0], N.x[1] * L1.W[1][0]], h2: [N.x[0] * L1.W[0][1], N.x[1] * L1.W[1][1]], out: [step.cache.A[1][0][0] * L2.W[0][0], step.cache.A[1][0][1] * L2.W[1][0]] },
    // backward pass — every value from the ORIGINAL parameters
    dyhat: g2.dA_out[0][0], delta: g2.dZ[0][0],
    dv: [g2.dW[0][0], g2.dW[1][0]], dc: g2.db[0],
    da: g2.dA_in[0].slice(), fprime: g1.fprime[0].slice(), dz: g1.dZ[0].slice(),
    dW1: g1.dW.map((r) => r.slice()), db1: g1.db.slice(),
    grads: Net.flatGrads(step.grads),
    // update and the new forward pass
    next: step.next, newParams: Net.flatten(step.next),
    newZ: step.after.Z[0][0], newA: step.after.A[1][0], newYhat: step.after.output[0][0], newLoss: step.newLoss,
    // the classic mistake: update v₁ first, then use the NEW v₁ to send the gradient back into h₁
    wrong: (() => { const v1new = n2.W[0][0]; const da1 = g2.dZ[0][0] * v1new; return { v1new, da1, dw11: da1 * N.x[0] }; })(),
  };
  E.net.newW = { w11: n1.W[0][0], w12: n1.W[0][1], w21: n1.W[1][0], w22: n1.W[1][1], b1: n1.b[0], b2: n1.b[1], v1: n2.W[0][0], v2: n2.W[1][0], c: n2.b[0] };

  /* ── Chapter 46 — why backpropagation: nudge one parameter at a time ── */
  E.ch46 = {
    h: 0.01,
    nudges: E.net.names.map((name, k) => Object.assign({ name, k }, P7.nudgeNetwork(N.net, [N.x], [N.y], k, 0.01))),
    paramCount: Net.paramCount([2, 2, 1]).total,                    // 9
    costs: [
      { label: 'Ravi’s 2-2-1 network', sizes: [2, 2, 1] },
      { label: 'A pricing network 10-64-64-1', sizes: [10, 64, 64, 1] },
      { label: 'A small image network 784-256-128-10', sizes: [784, 256, 128, 10] },
    ].map((c) => Object.assign(c, { params: Net.paramCount(c.sizes).total }, P7.cost(Net.paramCount(c.sizes).total))),
  };

  /* ── Chapters 47–49 — one neuron from the visual reference: x = 2, w = 3, b = 1, target y = 9, identity ──
     Units (scaled like the 2-2-1 network): x in 1,000 sq. ft. (2,000 sq. ft.), y in ₹10 lakh (₹90 lakh). */
  const ONE = { x: 2, w: 3, b: 1, y: 9, act: 'identity', lr: 0.05 };
  const one = P7.neuron(ONE);
  const oneNext = P7.neuron(Object.assign({}, ONE, { w: ONE.w - ONE.lr * one.dw, b: ONE.b - ONE.lr * one.db }));
  E.one = Object.assign({}, ONE, { r: one, wNew: ONE.w - ONE.lr * one.dw, bNew: ONE.b - ONE.lr * one.db, after: oneNext });
  // the same neuron as a computational graph: p = w·x, ŷ = p + b, e = ŷ − y, ℓ = e²
  E.oneGraph = [
    { id: 'x', op: 'input', value: ONE.x }, { id: 'w', op: 'input', value: ONE.w }, { id: 'b', op: 'input', value: ONE.b }, { id: 'y', op: 'input', value: ONE.y },
    { id: 'p', op: 'mul', args: ['w', 'x'] }, { id: 'yhat', op: 'add', args: ['p', 'b'] }, { id: 'e', op: 'sub', args: ['yhat', 'y'] }, { id: 'l', op: 'square', args: ['e'] },
  ];
  E.oneG = P7.graph(E.oneGraph);

  /* ── Chapter 47 — local rules by nudging, then the chain rule ── */
  E.ch47 = {
    h: 0.1, hSmall: 0.01,
    // rule 1 (multiplication): p = w·x — nudge w
    mul: { w: ONE.w, x: ONE.x, p: ONE.w * ONE.x, pNudged: (ONE.w + 0.1) * ONE.x },
    // rule 2 (addition): ŷ = p + b — nudge b
    add: { p: ONE.w * ONE.x, b: ONE.b, yhat: one.yhat, yhatNudged: ONE.w * ONE.x + ONE.b + 0.1 },
    // rule 3 (square): ℓ = (ŷ − y)² — nudge ŷ
    sq: { yhat: one.yhat, y: ONE.y, loss: one.loss, lossNudged: (one.yhat + 0.1 - ONE.y) ** 2, lossNudgedSmall: (one.yhat + 0.01 - ONE.y) ** 2, slope: 2 * (one.yhat - ONE.y) },
    // chain: u = 2x, s = u + 3, q = s²  (the curriculum example, renamed so a, b, y keep their network meanings)
    chain: (() => {
      const x = 1, nodes = [{ id: 'x', op: 'input', value: x }, { id: 'k', op: 'input', value: 2 }, { id: 'three', op: 'input', value: 3 },
        { id: 'u', op: 'mul', args: ['k', 'x'] }, { id: 's', op: 'add', args: ['u', 'three'] }, { id: 'q', op: 'square', args: ['s'] }];
      const G = P7.graph(nodes);
      const q = (t) => (2 * t + 3) ** 2;
      return { x, nodes, G, u: G.values.u, s: G.values.s, q: G.values.q,
        dq_ds: G.locals.q[0], ds_du: G.locals.s[0], du_dx: G.locals.u[1],
        dq_du: G.grads.u, dq_dx: G.grads.x, prefix: P7.prefixProducts([G.locals.q[0], G.locals.s[0], G.locals.u[1]]),
        nudge: { h: 0.01, before: q(x), after: q(x + 0.01) } };
    })(),
  };

  /* ── Chapter 48 — graphs: branching (one value used twice) → gradient accumulation ── */
  E.ch48 = {
    branch: (() => {
      const nodes = [{ id: 'x', op: 'input', value: 2 }, { id: 'w1', op: 'input', value: 3 }, { id: 'w2', op: 'input', value: 4 },
        { id: 'p1', op: 'mul', args: ['w1', 'x'] }, { id: 'p2', op: 'mul', args: ['w2', 'x'] }, { id: 's', op: 'add', args: ['p1', 'p2'] }];
      return { nodes, G: P7.graph(nodes) };
    })(),
  };

  /* ── Chapter 49 — transfer check on Ravi's house #2 (size 10, price 30) with w = 2, b = 4 ── */
  E.ch49 = {
    ravi: Object.assign({ x: 10, w: 2, b: 4, y: 30 }, { r: P7.neuron({ x: 10, w: 2, b: 4, y: 30, act: 'identity' }) }),
    // nudge checks (h = 0.01) of both gradients
    nudgeW: P7.neuron(Object.assign({}, ONE, { w: ONE.w + 0.01 })), nudgeB: P7.neuron(Object.assign({}, ONE, { b: ONE.b + 0.01 })), h: 0.01,
    // the classic mistake: update w first, re-run the forward pass, THEN take b's gradient
    wrong: P7.neuron(Object.assign({}, ONE, { w: ONE.w - ONE.lr * one.dw })),
  };

  /* ── Chapter 50 — one extra link: the activation derivative ── */
  E.ch50 = {
    relu: P7.neuron(Object.assign({}, ONE, { act: 'relu' })),                       // z = 7 > 0: same as identity
    dead: Object.assign({ b: -7 }, { r: P7.neuron(Object.assign({}, ONE, { b: -7, act: 'relu' })) }), // z = −1: no gradient
    // sigmoid: will a house sell within 30 days? x = 1.0 (1,000 sq. ft.), w = 2, b = −2 → z = 0; target 1 (sold)
    sig: Object.assign({ x: 1, w: 2, b: -2, y: 1 }, { r: P7.neuron({ x: 1, w: 2, b: -2, y: 1, act: 'sigmoid' }) }),
    sigSat: Object.assign({ x: 1, w: 2, b: 4, y: 1 }, { r: P7.neuron({ x: 1, w: 2, b: 4, y: 1, act: 'sigmoid' }) }),  // z = 6: saturated
    // saturated AND wrong: z = 6 but the house did not sell (y = 0): large error, tiny gradient
    sigWrong: Object.assign({ x: 1, w: 2, b: 4, y: 0 }, { r: P7.neuron({ x: 1, w: 2, b: 4, y: 0, act: 'sigmoid' }) }),
    // knowledge check: tanh neuron, z = 0
    tanhQ: Object.assign({ x: 1, w: 1, b: -1, y: 0.5 }, { r: P7.neuron({ x: 1, w: 1, b: -1, y: 0.5, act: 'tanh' }) }),
  };

  /* ── Chapter 51 — the h₁ → output chain of the 2-2-1 network (h₂ and c held fixed) ── */
  E.ch51 = {
    rest: E.net.prods.out[1] + E.net.w.c,                 // v₂a₂ + c = 0.36 + 0.2 = 0.56, fixed while we follow h₁
    nudge: { w11: E.ch46.nudges[0], w21: E.ch46.nudges[2], b1: E.ch46.nudges[4], v1: E.ch46.nudges[6] },
    dw12: E.net.dz[1] * E.net.x[0],                        // knowledge check through h₂
  };

  /* ── Chapter 53 — a batch of two houses (house #2 and house #3; #3 has 3 bedrooms, synthetic) ── */
  E.ch53 = (() => {
    const X = [[1.0, 2.0], [1.5, 3.0]], Y = [[3.0], [4.0]];
    const cache = Net.forward(N.net, X), loss = Net.loss(cache.output, Y, N.net), grads = Net.backward(N.net, cache, Y);
    const per = X.map((x, i) => Net.backward(N.net, Net.forward(N.net, [x]), [Y[i]]));   // each house alone (n = 1)
    return { X, Y, cache, loss, grads, per, names: ['House #2', 'House #3'] };
  })();

  /* ── Chapter 54 — gradient flow through a deep chain of one-neuron layers ── */
  E.ch54 = {
    sigBound: 0.25,
    sig3: 0.25 ** 3, sig10: 0.25 ** 10,
    relu2_10: 2 ** 10, relu05_10: 0.5 ** 10,
    defaults: { depth: 10, w: 1, b: 0, x: 1, act: 'sigmoid' },
    sigmoid10: P7.flow({ depth: 10, w: 1, b: 0, x: 1, act: 'sigmoid' }),
    relu2: P7.flow({ depth: 10, w: 2, b: 0, x: 1, act: 'relu' }),
    relu1: P7.flow({ depth: 10, w: 1, b: 0, x: 1, act: 'relu' }),
    relu05: P7.flow({ depth: 10, w: 0.5, b: 0, x: 1, act: 'relu' }),
    relu15: P7.flow({ depth: 10, w: 1.5, b: 0, x: 1, act: 'relu' }),
    tanh1: P7.flow({ depth: 10, w: 1, b: 0, x: 1, act: 'tanh' }),
    sigmoid4: P7.flow({ depth: 10, w: 4, b: 0, x: 1, act: 'sigmoid' }),
  };

  /* ── Chapter 55 — the complete loop, repeated ── */
  E.ch55 = {
    steps: 12,
    hist: P7.train(N.net, [N.x], [N.y], N.lr, 12),
    // iterations and epochs: Ravi's five sales in mini-batches of 2 → ⌈5 / 2⌉ = 3 iterations per epoch
    epoch: { n: 5, batch: 2, perEpoch: Math.ceil(5 / 2), epochs: 4, updates: Math.ceil(5 / 2) * 4 },
    // inference: a new house after training — forward pass only, no loss, no gradients
    newHouse: { x: [1.2, 3.0], note: '1,200 sq. ft., 3 bedrooms (synthetic)' },
  };
  E.ch55.trained = E.ch55.hist[E.ch55.steps].net;
  E.ch55.inference = Net.forward(E.ch55.trained, [E.ch55.newHouse.x]).output[0][0];

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);

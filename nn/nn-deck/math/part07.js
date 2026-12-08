/* NN.part07 — extra mathematics needed only by Part 7 (Backpropagation).
   Pure functions, no DOM. Every function validates its inputs (NN.validate) and is tested in tests/part07.test.cjs.

   graph(nodes)        scalar computational graph: forward values, local derivatives, backward gradients
                       (with accumulation when one value feeds several operations)
   neuron(o)           one neuron  z = w·x + b,  a = f(z),  ℓ = (a − y)²  — every forward and backward value
   prefixProducts(ls)  running products of local derivatives, read from the output backwards (chain rule)
   nudgeNetwork(...)   change ONE parameter of a network by h and report the loss change (finite difference)
   cost(P)             forward passes needed by finite differences versus one backward pass
   flow(o)             a deep chain of one-neuron layers: gradient reaching every layer (vanishing / exploding)
   train(net, X, Y, lr, steps)  repeated training steps (forward → loss → backward → update) with history
*/
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const V = () => NN.validate, Act = () => NN.activation;
  const P = NN.part07 = NN.part07 || {};
  const ACTS = ['identity', 'relu', 'sigmoid', 'tanh'];
  const checkAct = (where, a) => { if (!ACTS.includes(a)) V().fail(where, `unknown activation '${a}' (use ${ACTS.join(', ')})`); return a; };

  /* ── operations of a scalar computational graph: forward value and local derivatives ── */
  const OPS = {
    mul: { arity: 2, f: (a, b) => a * b, d: (a, b) => [b, a] },
    add: { arity: -1, f: (...v) => v.reduce((s, x) => s + x, 0), d: (...v) => v.map(() => 1) },
    sub: { arity: 2, f: (a, b) => a - b, d: () => [1, -1] },
    square: { arity: 1, f: (a) => a * a, d: (a) => [2 * a] },
    identity: { arity: 1, f: (a) => a, d: () => [1] },
    relu: { arity: 1, f: (a) => Act().relu.f(a), d: (a) => [Act().relu.df(a)] },
    sigmoid: { arity: 1, f: (a) => Act().sigmoid.f(a), d: (a) => [Act().sigmoid.df(a)] },
    tanh: { arity: 1, f: (a) => Act().tanh.f(a), d: (a) => [Act().tanh.df(a)] },
  };
  P.OPS = Object.keys(OPS);

  /** nodes (topological order): { id, op: 'input' | 'mul' | 'add' | 'sub' | 'square' | activation, args: [ids], value (inputs) }.
      The last node is the output; its gradient is seeded with 1.
      Returns { values, locals[id] = [∂node/∂arg…], grads[id] = ∂out/∂id, paths[id] = [{ via, amount }] }
      paths lists every contribution that was ADDED into a node's gradient (accumulation). */
  P.graph = function (nodes) {
    const where = 'part07.graph';
    if (!Array.isArray(nodes) || !nodes.length) V().fail(where, 'nodes must be a non-empty array');
    const values = {}, locals = {}, grads = {}, paths = {}, seen = new Set();
    nodes.forEach((n, i) => {
      if (!n || typeof n.id !== 'string') V().fail(where, `node ${i} needs a string id`);
      if (seen.has(n.id)) V().fail(where, `duplicate node id '${n.id}'`);
      if (n.op === 'input') { V().number(where, `input ${n.id}`, n.value); values[n.id] = n.value; }
      else {
        const op = OPS[n.op];
        if (!op) V().fail(where, `node '${n.id}': unknown operation '${n.op}'`);
        if (!Array.isArray(n.args) || !n.args.length) V().fail(where, `node '${n.id}' needs args`);
        if (op.arity > 0 && n.args.length !== op.arity) V().fail(where, `node '${n.id}': '${n.op}' takes ${op.arity} argument(s)`);
        n.args.forEach((a) => { if (!seen.has(a)) V().fail(where, `node '${n.id}' uses '${a}' before it is defined (order nodes forward)`); });
        const v = n.args.map((a) => values[a]);
        values[n.id] = op.f(...v);
        locals[n.id] = op.d(...v);
      }
      seen.add(n.id); grads[n.id] = 0; paths[n.id] = [];
    });
    const out = nodes[nodes.length - 1].id;
    grads[out] = 1;
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      if (n.op === 'input') continue;
      n.args.forEach((a, k) => {
        const amount = grads[n.id] * locals[n.id][k];
        grads[a] += amount;
        paths[a].push({ via: n.id, amount });
      });
    }
    return { values, locals, grads, paths, output: out };
  };

  /** one neuron with squared loss.  z = w·x + b,  a = f(z),  ℓ = (a − y)².  All values from the SAME parameters. */
  P.neuron = function (o) {
    const where = 'part07.neuron';
    if (!o) V().fail(where, 'missing arguments');
    ['x', 'w', 'b', 'y'].forEach((k) => V().number(where, k, o[k]));
    const act = checkAct(where, o.act || 'identity');
    const wx = o.w * o.x, z = wx + o.b, a = Act()[act].f(z), e = a - o.y, loss = e * e;
    const dl_da = 2 * e, da_dz = Act()[act].df(z), dl_dz = dl_da * da_dz;
    return {
      act, wx, z, a, yhat: a, error: e, loss,
      dl_da, da_dz, dl_dz, dz_dw: o.x, dz_db: 1, dz_dx: o.w,
      dw: dl_dz * o.x, db: dl_dz, dx: dl_dz * o.w,
      nondiff: act === 'relu' && z === 0,
    };
  };

  /** prefix products of local derivatives listed from the OUTPUT backwards: [1, d1, d1·d2, …] */
  P.prefixProducts = function (locals) {
    V().vector('part07.prefixProducts', 'local derivatives', locals);
    const out = [1];
    locals.forEach((d) => out.push(out[out.length - 1] * d));
    return out;
  };

  /** nudge parameter k (flattened order: W₁ row by row, b₁, W₂, b₂, …) by h; returns the loss before/after */
  P.nudgeNetwork = function (net, X, Y, k, h) {
    const where = 'part07.nudgeNetwork';
    const p = NN.network.flatten(net);
    if (!Number.isInteger(k) || k < 0 || k >= p.length) V().fail(where, `parameter index ${k} is out of range 0…${p.length - 1}`);
    V().number(where, 'h', h); if (h === 0) V().fail(where, 'h must be non-zero');
    const lossOf = (q) => { const n = NN.network.unflatten(net, q); return NN.network.loss(NN.network.forward(n, X).output, Y, n); };
    const before = lossOf(p), q = p.slice(); q[k] += h;
    const after = lossOf(q);
    return { before, after, change: after - before, slope: (after - before) / h, param: p[k] };
  };

  /** forward passes needed to estimate every gradient numerically, versus backpropagation */
  P.cost = function (P0) {
    const where = 'part07.cost';
    if (!Number.isInteger(P0) || P0 < 1) V().fail(where, `parameter count must be a positive integer (got ${P0})`);
    return { params: P0, forwardDiff: P0 + 1, centralDiff: 2 * P0, backprop: { forward: 1, backward: 1 } };
  };

  /** a chain of `depth` one-neuron layers:  a₀ = x,  zₗ = w·aₗ₋₁ + b,  aₗ = f(zₗ).
      Backward from the last activation:  gₗ = ∂a_L/∂aₗ,  g_L = 1,  gₗ₋₁ = gₗ · f′(zₗ) · w.
      Each layer reports its local factor f′(zₗ)·w and the gradient that reaches it. */
  P.flow = function (o) {
    const where = 'part07.flow';
    if (!o) V().fail(where, 'missing arguments');
    if (!Number.isInteger(o.depth) || o.depth < 1 || o.depth > 200) V().fail(where, `depth must be an integer from 1 to 200 (got ${o.depth})`);
    ['w', 'b', 'x'].forEach((k) => V().number(where, k, o[k]));
    const act = checkAct(where, o.act);
    const layers = []; let a = o.x;
    for (let l = 1; l <= o.depth; l++) {
      const z = o.w * a + o.b, an = Act()[act].f(z), fp = Act()[act].df(z);
      layers.push({ l, input: a, z, a: an, fprime: fp, local: fp * o.w });
      a = an;
    }
    let g = 1;
    for (let l = o.depth - 1; l >= 0; l--) { layers[l].grad = g; g *= layers[l].local; }
    // grad = ∂a_L/∂a_l (arriving at layer l's output); toInput = ∂a_L/∂a_0
    return { layers, toInput: g, output: a };
  };

  /** repeated training steps; history[0] is the starting point. All gradients of a step use that step's parameters. */
  P.train = function (net, X, Y, lr, steps) {
    const where = 'part07.train';
    if (!Number.isInteger(steps) || steps < 0 || steps > 10000) V().fail(where, `steps must be an integer from 0 to 10000 (got ${steps})`);
    const hist = []; let cur = net;
    for (let k = 0; k <= steps; k++) {
      const t = NN.network.trainStep(cur, X, Y, lr);
      hist.push({ k, net: cur, loss: t.loss, output: t.cache.output, grads: t.grads, step: t });
      cur = t.next;
    }
    return hist;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);

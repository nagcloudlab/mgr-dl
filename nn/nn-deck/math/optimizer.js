/* NN.optimizer — parameter-update rules. Each optimizer is a factory returning
   { step(params[], grads[]) -> newParams[], state } so slides can show internal state.
   Update rules (η = learning rate):
     SGD       θ ← θ − η g
     Momentum  v ← βv + g ;  θ ← θ − η v
     AdaGrad   G ← G + g² ;  θ ← θ − η g / (√G + ε)
     RMSprop   s ← ρs + (1−ρ)g² ;  θ ← θ − η g / (√s + ε)
     Adam      m ← β1 m + (1−β1) g ; v ← β2 v + (1−β2) g² ; m̂ = m/(1−β1^t) ; v̂ = v/(1−β2^t) ;
               θ ← θ − η m̂ / (√v̂ + ε)
     AdamW     Adam step, plus decoupled weight decay θ ← θ − η λ θ                        */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const zeros = (n) => new Array(n).fill(0);
  const V = () => NN.validate;
  /** validate configuration and every step's inputs (same lengths, finite values) */
  const cfg = (name, o) => {
    const w = `optimizer.${name}`;
    V().positive(w, 'learning rate', o.lr);
    ['beta', 'beta1', 'beta2', 'rho'].forEach((k) => { if (o[k] != null) V().unitInterval(w, k, o[k]); });
    if (o.eps != null) V().positive(w, 'eps', o.eps);
    if (o.weightDecay != null) { V().number(w, 'weightDecay', o.weightDecay); if (o.weightDecay < 0) V().fail(w, 'weightDecay must be ≥ 0'); }
    return w;
  };
  const io = (w, p, g, st) => { V().vector(w, 'params', p); V().vector(w, 'grads', g, p.length); if (st && st.n != null && st.n !== p.length) V().fail(w, `parameter count changed from ${st.n} to ${p.length}`); if (st) st.n = p.length; };
  const O = {
    sgd({ lr = 0.1 } = {}) { const w = cfg('sgd', { lr }); return { name: 'Gradient descent', state: {}, step: (p, g) => { io(w, p, g); return p.map((v, i) => v - lr * g[i]); } }; },
    momentum({ lr = 0.1, beta = 0.9 } = {}) {
      const w = cfg('momentum', { lr, beta }); const st = { v: null };
      return { name: 'Momentum', state: st, step(p, g) { io(w, p, g, st); st.v = st.v || zeros(p.length); st.v = st.v.map((v, i) => beta * v + g[i]); return p.map((x, i) => x - lr * st.v[i]); } };
    },
    adagrad({ lr = 0.1, eps = 1e-8 } = {}) {
      const w = cfg('adagrad', { lr, eps }); const st = { G: null };
      return { name: 'AdaGrad', state: st, step(p, g) { io(w, p, g, st); st.G = (st.G || zeros(p.length)).map((G, i) => G + g[i] ** 2); return p.map((x, i) => x - lr * g[i] / (Math.sqrt(st.G[i]) + eps)); } };
    },
    rmsprop({ lr = 0.01, rho = 0.9, eps = 1e-8 } = {}) {
      const w = cfg('rmsprop', { lr, rho, eps }); const st = { s: null };
      return { name: 'RMSprop', state: st, step(p, g) { io(w, p, g, st); st.s = (st.s || zeros(p.length)).map((s, i) => rho * s + (1 - rho) * g[i] ** 2); return p.map((x, i) => x - lr * g[i] / (Math.sqrt(st.s[i]) + eps)); } };
    },
    adam({ lr = 0.01, beta1 = 0.9, beta2 = 0.999, eps = 1e-8, weightDecay = 0 } = {}) {
      const w = cfg('adam', { lr, beta1, beta2, eps, weightDecay }); const st = { m: null, v: null, t: 0 };
      return {
        name: weightDecay ? 'AdamW' : 'Adam', state: st,
        step(p, g) {
          io(w, p, g, st);
          st.t += 1; st.m = st.m || zeros(p.length); st.v = st.v || zeros(p.length);
          st.m = st.m.map((m, i) => beta1 * m + (1 - beta1) * g[i]);
          st.v = st.v.map((v, i) => beta2 * v + (1 - beta2) * g[i] ** 2);
          const bc1 = 1 - beta1 ** st.t, bc2 = 1 - beta2 ** st.t;
          return p.map((x, i) => x - lr * (st.m[i] / bc1) / (Math.sqrt(st.v[i] / bc2) + eps) - lr * weightDecay * x);
        },
      };
    },
    adamw: (o = {}) => O.adam(Object.assign({ weightDecay: 0.01 }, o)),
    /** run gradient descent on a 1-D function; returns every step for tables/plots */
    trajectory1D(f, df, w0, lr, steps) {
      V().number('optimizer.trajectory1D', 'w0', w0); V().positive('optimizer.trajectory1D', 'learning rate', lr);
      if (!Number.isInteger(steps) || steps < 0) V().fail('optimizer.trajectory1D', `steps must be a non-negative integer (got ${steps})`);
      const rows = [{ step: 0, w: w0, loss: f(w0), grad: df(w0) }];
      let w = w0;
      for (let t = 1; t <= steps; t++) { w = w - lr * df(w); rows.push({ step: t, w, loss: f(w), grad: df(w) }); }
      return rows;
    },
  };
  NN.optimizer = O;
  if (typeof module !== 'undefined' && module.exports) module.exports = O;
})(typeof window !== 'undefined' ? window : globalThis);

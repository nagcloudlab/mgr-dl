/* NN.gradient — gradients of the linear model, numerical gradients and gradient checking. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const G = {
    /** numerical gradient of f(params[]) by central differences */
    numeric(f, params, h = 1e-5) {
      return params.map((_, i) => {
        const p = params.slice(), m = params.slice();
        p[i] += h; m[i] -= h;
        return (f(p) - f(m)) / (2 * h);
      });
    },
    /** relative error used for gradient checks: |a−n| / max(1e-8, |a|+|n|) */
    relError: (a, n) => Math.abs(a - n) / Math.max(1e-8, Math.abs(a) + Math.abs(n)),
    check(analytic, numeric, tol = 1e-6) {
      const errs = analytic.map((a, i) => G.relError(a, numeric[i]));
      return { ok: errs.every((e) => e < tol), maxError: Math.max(...errs), errs };
    },
    /** one-input linear model ŷ = w·x + b with MSE over the dataset.
        Returns the prediction, loss and both gradients:
          ∂L/∂w = (2/n) Σ (ŷ_i − y_i) x_i      ∂L/∂b = (2/n) Σ (ŷ_i − y_i)           */
    linear(w, b, X, Y) {
      const n = X.length;
      const yhat = X.map((x) => w * x + b);
      const err = yhat.map((p, i) => p - Y[i]);
      return {
        yhat, err,
        loss: err.reduce((s, e) => s + e * e, 0) / n,
        dw: (2 / n) * err.reduce((s, e, i) => s + e * X[i], 0),
        db: (2 / n) * err.reduce((s, e) => s + e, 0),
      };
    },
    /** same for a single sample with squared loss ℓ = (ŷ − y)² (Chapter 22 walkthrough) */
    linearSample(w, b, x, y) {
      const z = w * x, yhat = z + b, e = yhat - y;
      return { wx: z, yhat, error: e, loss: e * e, dl_dyhat: 2 * e, dyhat_dw: x, dyhat_db: 1, dw: 2 * e * x, db: 2 * e };
    },
  };
  NN.gradient = G;
  if (typeof module !== 'undefined' && module.exports) module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);

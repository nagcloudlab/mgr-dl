/* NN.activation — scalar activation functions with derivatives, plus vector softmax.
   Points where the derivative does not exist (MATHEMATICS-STANDARDS.md):
   - ReLU at z = 0: the derivative is UNDEFINED (left slope 0, right slope 1). df(0) returns 0
     as a computational convention only; this does not make ReLU differentiable at 0.
   - Leaky ReLU at z = 0: undefined (left slope α, right slope 1); df(0) returns α by convention.
   - Step: DISCONTINUOUS at z = 0, so it has no derivative there; its derivative is 0 everywhere
     else. df returns 0 — which is why the step function cannot be trained by gradient descent.
   `nondiff` lists these points so slides can say so explicitly.
   Softmax is a VECTOR function (each output depends on every input); it is never applied
   element-wise. Its Jacobian-vector product is jvpSoftmax.                               */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  /** numerically stable logistic: never evaluates exp of a large positive number */
  const sigmoid = (z) => (z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z)));
  const erf = (x) => { // Abramowitz–Stegun 7.1.26, |error| < 1.5e-7
    const s = Math.sign(x); x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  };
  const phi = (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  const Phi = (x) => 0.5 * (1 + erf(x / Math.SQRT2));

  const A = {
    identity: { name: 'Linear (identity)', f: (z) => z, df: () => 1, range: '(−∞, ∞)' },
    step: { name: 'Step', f: (z) => (z >= 0 ? 1 : 0), df: () => 0, range: '{0, 1}', nondiff: [0] },
    sigmoid: { name: 'Sigmoid', f: sigmoid, df: (z) => { const s = sigmoid(z); return s * (1 - s); }, range: '(0, 1)' },
    tanh: { name: 'Tanh', f: Math.tanh, df: (z) => 1 - Math.tanh(z) ** 2, range: '(−1, 1)' },
    relu: { name: 'ReLU', f: (z) => (z > 0 ? z : 0), df: (z) => (z > 0 ? 1 : 0), range: '[0, ∞)', nondiff: [0] },
    leakyRelu: { name: 'Leaky ReLU (α = 0.01)', alpha: 0.01, f: (z) => (z > 0 ? z : 0.01 * z), df: (z) => (z > 0 ? 1 : 0.01), range: '(−∞, ∞)', nondiff: [0] },
    elu: { name: 'ELU (α = 1)', f: (z) => (z > 0 ? z : Math.expm1(z)), df: (z) => (z > 0 ? 1 : Math.exp(z)), range: '(−1, ∞)' },
    gelu: { name: 'GELU', f: (z) => z * Phi(z), df: (z) => Phi(z) + z * phi(z), range: '≈ (−0.17, ∞)' },
    silu: { name: 'SiLU / Swish', f: (z) => z * sigmoid(z), df: (z) => { const s = sigmoid(z); return s + z * s * (1 - s); }, range: '≈ (−0.28, ∞)' },
    softplus: { name: 'Softplus', f: (z) => (z > 0 ? z + Math.log1p(Math.exp(-z)) : Math.log1p(Math.exp(z))), df: sigmoid, range: '(0, ∞)' },
    sigmoidFn: sigmoid,
    erf,
    /** softmax with the max-subtraction trick; returns the intermediate steps too */
    softmaxSteps(z) {
      if (!Array.isArray(z) || !z.length) throw new Error('activation.softmax: logits must be a non-empty array');
      z.forEach((v, i) => { if (!Number.isFinite(v)) throw new Error(`activation.softmax: z[${i}] must be finite (got ${v})`); });
      const m = Math.max(...z);
      const shifted = z.map((v) => v - m);
      const exps = shifted.map(Math.exp);
      const total = exps.reduce((s, v) => s + v, 0);
      return { max: m, shifted, exps, total, probs: exps.map((e) => e / total) };
    },
    softmax(z) { return A.softmaxSteps(z).probs; },
    /** log-softmax computed from SHIFTED logits (no large offset is added back), so it
        stays exact for huge common offsets, e.g. [1e16, 1e16] → [−ln 2, −ln 2] */
    logSoftmax(z) {
      if (!Array.isArray(z) || !z.length) throw new Error('activation.logSoftmax: logits must be a non-empty array');
      z.forEach((v, i) => { if (!Number.isFinite(v)) throw new Error(`activation.logSoftmax: z[${i}] must be finite (got ${v})`); });
      const max = Math.max(...z);
      const shifted = z.map((v) => v - max);
      const logSum = Math.log(shifted.reduce((s, v) => s + Math.exp(v), 0));
      return shifted.map((v) => v - logSum);
    },
    /** softmax Jacobian-vector product: given s = softmax(z) and g = ∂L/∂s, returns ∂L/∂z,
        (∂L/∂z)ᵢ = sᵢ (gᵢ − Σⱼ gⱼ sⱼ) */
    jvpSoftmax(s, g) { const dot = s.reduce((a, sj, j) => a + sj * g[j], 0); return s.map((si, i) => si * (g[i] - dot)); },
  };
  A.names = ['identity', 'step', 'sigmoid', 'tanh', 'relu', 'leakyRelu', 'elu', 'gelu', 'silu', 'softplus'];
  NN.activation = A;
  if (typeof module !== 'undefined' && module.exports) module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);

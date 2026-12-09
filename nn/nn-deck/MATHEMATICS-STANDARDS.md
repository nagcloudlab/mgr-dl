# Mathematics standards

## Single source of truth
- **Numbers** come from `data/houses.js` (`NN.data`).
- **Equations** are implemented once, in `math/*.js` (`NN.*`). Slides and calculators call these functions and never re-implement a formula.
- **Tests** in `tests/math.test.cjs` pin every worked example in the course.

## Notation (also in `data/glossary.js`; press **G** in the deck)
| Symbol | Meaning | Note |
|---|---|---|
| x, xᵢ, 𝐱 | input feature, i-th feature, input vector | blue |
| w, 𝐰, 𝐖 | weight, weight vector, weight matrix | purple |
| b | bias **parameter** | amber. Not "statistical bias" (Ch 70) |
| z | weighted sum plus bias, z = wx + b | |
| f, a | activation function, activation a = f(z) | teal |
| y | target (actual value) | navy |
| ŷ | prediction ("y-hat") | green |
| r | residual r = y − ŷ | |
| ℓ / L | loss of one sample / average loss over the dataset | red |
| η | learning rate | |
| ∂L/∂w | partial derivative | orange when it is a gradient value |
| ∇L | gradient vector | |

## Conventions
- **Residual** r = y − ŷ (actual minus predicted). Inside derivatives we write the error ŷ − y, so for squared loss dℓ/dŷ = 2(ŷ − y). Both are stated explicitly where used.
- **Loss over a dataset** is the mean: L = (1/n) Σ ℓᵢ. A single-sample loss is ℓ. Sums are written SAE / SSE and named as sums.
- **Chapter 01 "total miss"** is the SAE, Σ|y − ŷ|. Chapter 15 renames it.
- **Matrix orientation** (whole course): X is *samples × features*; W is *inputs × neurons*; Z = X·W + b, where b is a row vector broadcast to every row.
- **Weight indices**: wᵢⱼ connects input i to neuron j (row i, column j of W).
- **2–2–1 example**: hidden weights wᵢⱼ and biases b₁, b₂; output weights v₁, v₂ and output bias c. Chapter 53 maps these to W⁽¹⁾, b⁽¹⁾, W⁽²⁾, b⁽²⁾.
- **Affine vs linear**: Wx + b is *affine*. "Linear layer" is used only after Ch 26 explains the distinction.
- **Variance** is the population variance (÷ n) when standardising features.
- **Minus sign**: negatives are displayed with "−" (U+2212). Subtraction of a negative term is shown as "− 10", never "+ −10". In substitutions, negatives are bracketed: (−2) × 10.

## Distinctions the course must never blur
- Input vs parameter
- Target vs prediction
- Residual vs loss
- Single-sample loss vs dataset loss
- Derivative vs gradient
- **Backpropagation (computes gradients) vs optimisation (updates parameters)**
- Epoch vs iteration
- Scalar vs vector vs matrix
- Linear vs affine
- Training performance vs generalisation

## Loss reductions (always stated)
| Name | Formula | Used for |
|---|---|---|
| Sum over values | SAE = Σᵢ \|yᵢ − ŷᵢ\|, SSE = Σᵢ (yᵢ − ŷᵢ)² | Ch 01 "total miss", Ch 14 |
| Mean over samples (one output) | MSE = (1/n) Σᵢ (yᵢ − ŷᵢ)² | Part 3–4, all one-output examples |
| Sum over outputs, mean over samples | L = (1/n) Σᵢ Σₖ (ŷᵢₖ − yᵢₖ)² | `network` default (`reduction: 'sample-mean'`) |
| Mean over all elements | L = (1/(n·K)) Σᵢ Σₖ (ŷᵢₖ − yᵢₖ)² | `reduction: 'element-mean'`; the only form called "element-wise MSE" |
| Classification | L = (1/n) Σᵢ ℓᵢ, ℓᵢ = BCE or CCE from logits | `loss: 'bce'`, `loss: 'cce'` |

With one output (K = 1) the two regression forms agree. With several outputs, slides must say which one is used. Equations, numerical examples, gradients (2/n vs 2/(nK)) and code use the same reduction.

## Points where the derivative does not exist
| Function | Point | What is true | Value the engine returns |
|---|---|---|---|
| ReLU | z = 0 | The derivative is **undefined**: left slope 0, right slope 1 | 0, a computational convention |
| Leaky ReLU | z = 0 | Undefined: left slope α, right slope 1 | α, by convention |
| Step | z = 0 | **Discontinuous**, so no derivative; it is 0 everywhere else | 0 |

Choosing a value at z = 0 does **not** make the function differentiable there. Slides say "we *use* 0 here", never "the derivative *is* 0". The step function's zero derivative everywhere is exactly why it cannot be trained by gradient descent (Ch 27).

## Classification
- Output layers produce **logits** (identity activation). The loss applies σ (BCE) or softmax (CCE) itself, computed stably from the logits.
- Softmax is a **vector** function: every probability depends on every logit. It is never applied element-wise. Its backward pass uses the Jacobian-vector product sᵢ(gᵢ − Σⱼ gⱼsⱼ). Combined with CCE this simplifies to p − t.
- Targets are validated: class indices must be integers in 0…K−1; target distributions must be non-negative, have length K and sum to 1; binary targets must lie in [0, 1].

## Input validation
Every public function rejects empty inputs, non-finite values, mismatched lengths and shapes, ragged matrices, unknown activations, incompatible layer sizes, wrong parameter-vector lengths and invalid optimizer settings (η > 0, 0 ≤ β < 1, ε > 0). It throws a descriptive error naming the function and the offending value (`math/validate.js`).

## Numerical stability
- Sigmoid is evaluated without overflow: exp(−z) for z ≥ 0, else exp(z)/(1 + exp(z)).
- Softmax subtracts the maximum logit first. Log-softmax is computed from the **shifted** logits (zᵢ − max) − log Σ exp(zⱼ − max), without adding the offset back, so it stays exact for huge common offsets: logSoftmax([10¹⁶, 10¹⁶]) = [−ln 2, −ln 2].
- Cross-entropy from logits uses `max(z,0) − zy + log(1 + e^(−|z|))`. Probability inputs are clipped to [ε, 1 − ε].
- Softplus uses `log1p`.

## Verification
- **Analytical gradients** (linear model, activations, BCE/CCE with logits, every parameter of the 2–2–1 network and of a batch network) are compared with central finite differences. The check passes when the relative error is below 1e-6.
- Floating-point comparisons use absolute tolerances (1e-9 to 1e-12) and are never compared with `===`.
- **Backpropagation**: all gradients are computed from the forward-pass parameters. `network.update` returns a new network, and a test asserts that the original network is unchanged.
- Shapes are checked by every matrix function, which throws a descriptive error on a mismatch.

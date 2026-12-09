# Audit report: refinement checkpoint

## What changed
- **Kept** the engine concept and Chapter 01's story. **Refactored** them; nothing was replaced wholesale.
- **Curriculum reordered** (`curriculum.json`, 80 chapters). Maths now arrives when a problem needs it:
  - vectors and the dot product in Part 2, when the neuron gets a second input;
  - slope, derivatives and the gradient in Part 4, right before gradient descent;
  - matrices in Part 6, with layers;
  - the chain rule at Ch 47, right before backpropagation.
  Prerequisites only point backwards (checked by the build tool).
- **White premium design** on every slide, including the openers. Semantic colours are fixed (see `DESIGN-SYSTEM.md`). Targets are filled navy circles; predictions are hollow green diamonds.
- **Templates**: 18 slide types (`js/templates.js`). Every slide has `type` and one `objective`.
- **Shared maths engine** (`math/*.js`). Slides compute nothing themselves. Numbers live in one place (`data/houses.js`, marked synthetic and noise-free).

## Mathematical corrections
| Problem in the earlier build | Fix |
|---|---|
| `clampY` pinned off-chart predictions to the axis edge, so plotted geometry was wrong | Clip paths plus true coordinates; arrow indicators show off-chart values. A test asserts exact pixel positions. |
| `+ −10` shown for negative bias | `fmtTerm` gives "− 10"; `paren` gives "(−2)"; "−" (U+2212) is used throughout |
| Implicit sign conventions | Residual y − ŷ vs derivative error ŷ − y are stated wherever used |
| Dataset loss vs sample loss blurred | ℓ (one sample) vs L (mean); SAE/SSE named as sums |
| ReLU/step derivative at 0 undefined | Convention 0 (leaky: α), stated on screen |
| Matrix orientation not fixed | X samples×features, W inputs×neurons, Z = XW + b, everywhere |
| Backprop could mix updated weights | Gradients come from forward-pass parameters; a test proves the original net is unchanged |
| Unstable sigmoid, softmax and CE | Stable forms implemented and tested at ±1000 |

Required cases verified: SAE (1, 0) = 125, (2, 0) = 50, (2, 10) = 0.

## Validation actually executed
Results are **generated**, not typed: see `tests/REPORT.md` (built from `tests/results.json` by `tools/test-report.cjs` after every run of `node tests/browser.cjs`). It lists every check with its status (PASS / FAIL / SKIPPED / MANUAL_VERIFICATION_REQUIRED), the number of reveal states and player frames audited at each window size, and any slide-level findings.

## Known limitations
- **Fullscreen (F)** can't be tested headlessly; it is reported as MANUAL_VERIFICATION_REQUIRED.
- **Lazy loading:** slide *scripts* still load eagerly; only *mounting* is lazy. This is fine at 80 chapters (plain JS, no assets). Revisit if load time exceeds ~1 s.
- **Slide range:** chapters 02–80 exist only as plans. The menu and search show them as "planned".
- **Projection checks:** legibility on a real projector and colour-blind review are still to do. Markers and labels already avoid relying on colour alone.
- **KaTeX:** loaded from the local `vendor/` folder. Most slides use monospace calculations rather than typeset maths, for readability at distance.

## Decisions for the trainer
1. Approve the reordered curriculum (`curriculum.json` / course map, key **M**).
2. Approve the look: white openers, typography, the colour legend.
3. Approve the sample slide patterns, especially the step players for forward and backward propagation.
4. Choose the pace: one chapter per approval, or one part per approval?

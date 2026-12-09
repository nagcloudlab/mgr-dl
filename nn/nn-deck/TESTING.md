# Testing

Two suites, with no installed dependencies (Node 22+ and Google Chrome).

```bash
node --test tests/math.test.cjs   # mathematical engine only
node tests/browser.cjs            # everything: runs the maths tests, then real headless Chrome from file://
node tools/test-report.cjs        # (re)generate tests/REPORT.md from tests/results.json
node tools/build-manifest.cjs     # writes test status into curriculum.json
```

**Counts are never written by hand.** `tests/browser.cjs` writes `tests/results.json`, then generates
`tests/REPORT.md` from it and prints a one-line summary. Quote numbers from `REPORT.md` only.

## Statuses

| Status | Meaning |
|---|---|
| PASS | Executed automatically and met the condition |
| FAIL | Executed automatically and did not meet it (exit code 1) |
| SKIPPED | Not executed in this run; the reason is recorded |
| MANUAL_VERIFICATION_REQUIRED | Cannot be verified headlessly: fullscreen, projector legibility, human review of the colour-vision screenshots |

## `tests/math.test.cjs`
- Required Chapter 01 cases: SAE(w=1, b=0) = 125, (2, 0) = 50, (2, 10) = 0, (2, −10) = 100.
- Reference values: MSE(1, 5) = 450; the gradient-descent table; oscillation and divergence.
- 2–2–1 network: forward pass, gradients, update and new loss.
- Finite-difference checks: the network, BCE and CCE heads, softmax output, activations and the linear model.
- Stability: logSoftmax with logits of 1e16, softmax at 1000, sigmoid at ±1000, BCE with a logit of −800.
- Validation: invalid class targets, ragged or mis-shaped matrices, wrong layer shapes, unknown activations or losses, invalid optimizer configuration. ReLU and step derivatives at 0 are documented conventions.

## `tests/browser.cjs`
1. **Per-state audit** (`tests/audit.js`). It runs on **every reveal state and every step-player frame** of every slide, at 1920×1080, 1280×720, 1440×900, 1024×768 and 2560×1080. The frame count is read from each player, so there is no fixed cap. It checks:
   - overflow outside the safe area;
   - SVG text bounds;
   - unresolved clip paths;
   - overlapping SVG labels (any two visible labels in the same diagram);
   - text below 18 canvas px;
   - contrast of 4.5:1 (3:1 for large text);
   - KaTeX errors;
   - unrevealed content that is not inert.

   It also checks that the canvas fills the window and that no console errors or warnings occur in any state.
2. **Screenshots** of every slide (`tests/screenshots/<id>.png`), plus c01-11 at each window size.
3. **Every calculator control:**
   - the default is within range and the slider matches the field;
   - min and max are accepted;
   - out-of-range, text and empty input are rejected with a visible message;
   - no NaN or Infinity is shown;
   - reset restores the defaults.
4. **Required numerical cases** in the calculators, including the true-coordinate geometry and the off-chart indicator.
5. **Keyboard and focus:**
   - navigation;
   - Tab reaches the controls, with a visible focus ring;
   - slider keys versus slide keys;
   - clicker PageDown;
   - Space on buttons;
   - typing digits to jump to a slide;
   - hidden controls cannot be focused.
6. **Deep links and resume** by stable slide id (`#/c01-06/2`), legacy numeric links, and resume under a chapter filter.
7. **Lifecycle, memory and performance:**
   - lazy mounting, and players stop when the slide is left;
   - a synthetic course of several hundred slides (`?synthetic=600`), measuring load time, per-step navigation time, the mounted-slide cap, listener, timer and context counters, DOM size, and JS heap after repeated full passes.
8. **Navigation features:**
   - progress never exceeds 100% (exactly 100% at the end of the production sequence);
   - search, overview, and the course map with depth tags and the essential-path filter;
   - glossary, speaker window, reduced motion and `?production`.
9. **Colour vision:** screenshots under protanopia, deuteranopia, tritanopia and achromatopsia simulation, plus a check that every chart with targets and predictions uses distinct shapes and a text legend. The screenshots need human review (MANUAL_VERIFICATION_REQUIRED).
10. **Offline:** no request leaves `file:`/`data:`, and the bundled fonts load.
11. **PDF:** whole deck, one chapter (`?print&chapter=c01`), one part (`?print&part=1`), production only (`?print&production`) and trainer notes. Page counts are checked against slide counts.
12. **Manual:** fullscreen (needs a real user gesture) and projector legibility.

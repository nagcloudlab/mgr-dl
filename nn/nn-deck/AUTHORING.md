# Authoring guide

Read first: `DESIGN-SYSTEM.md` (look, templates, colours), `MATHEMATICS-STANDARDS.md` (notation, conventions), `INTERACTION-STANDARDS.md` (controls, lifecycle, keys), `TESTING.md`.

## Files
```
index.html             load order: katex → math/* → data/* → js/* → slides/* → Deck.start()
math/*.js              NN.scalar, vector, matrix, activation, loss, derivative, gradient, network, optimizer, statistics
data/houses.js         NN.data: Ravi's five sales and the shared worked examples (2-2-1 network, …)
data/casestudy.js      NN.caseStudy: the seven seeded synthetic case-study stages
data/partNN.js         NN.ex.pNN: worked examples for Part NN (the single source of numbers for its slides)
math/partNN.js         NN.partNN: extra pure maths needed only by Part NN (tested in tests/partNN.test.cjs)
data/glossary.js       NN.glossary: terms + notation (G key)
curriculum.json        80-chapter plan; data/curriculum.js is GENERATED from it
js/plot.js             Plot: SVG graphs, markers, flows
js/components.js       UI: controls, player, neuronChain, network
js/templates.js        T: slide templates
js/deck.js             engine
slides/cNN.js          one file per chapter
tools/build-manifest.cjs  merges curriculum.json + registered slides + test results
```

## Add a chapter
1. `slides/cNN.js` already exists and is loaded by `index.html` (an unbuilt chapter registers nothing). Write the chapter into it.
2. Register the chapter, then its slides:
```js
(function () {
  const D = NN.data.houses5, S = NN.scalar;
  Deck.chapter({ id: 'c05', part: 2, num: 5, title: 'Scalars' });
  Deck.slide(T.opener({ num: 5, part: 2, partTitle: 'The single artificial neuron',
    chapterTitle: 'Scalars', question: 'What is a single number, to a network?',
    spec: { id: 'c05-01', objective: '…', notes: { … } } }));
  Deck.slide({ id: 'c05-02', type: 'concept', title: '…', objective: '…', html: `…`, mount(body, ctx) { … }, notes: { … } });
})();
```
3. Run `node tools/build-manifest.cjs`. It lists any slide missing `type` or `objective`.
4. Run the tests (see `TESTING.md`), then look at the screenshots.

## Slide spec
| Field | Purpose |
|---|---|
| `id` | stable id, `cNN-MM` |
| `type` | one of `T.TYPES` |
| `title`, `tag` | heading and optional badge (e.g. "Try it") |
| `objective` | the ONE learning objective (required) |
| `layout` | `'opener'` / `'title'` / default |
| `html` | markup; `data-step` / `data-until` / `data-dim` for reveals |
| `mount(body, ctx)` | build interactivity (runs lazily) |
| `resetOnEnter` | start fresh on each visit |
| `notes` | structured: `objective, explain, why, prereq, math, action, ask, expect, misconception, next, experiments` |

## `ctx` (slide context)
- `ctx.state`: persistent object, cleared by **R** / `Deck.resetSlide()`.
- `ctx.on(el, ev, fn)`, `ctx.every(ms, fn)`, `ctx.after(ms, fn)`: auto-cleaned. Never use raw `setInterval`.
- `ctx.onEnter(fn)`, `ctx.onLeave(fn)`, `ctx.onStep(fn(step))`, `ctx.onDestroy(fn)`.
- `ctx.print`: true in print mode. Show the final state.

## Rules
- **Numbers**: take them from `NN.data`; add new examples there and pin them with a test in `tests/math.test.cjs`.
- **Maths**: call `NN.*`; never re-implement a formula in a slide.
- **Formatting**: use `S.fmt`, `S.fmtTerm` ("− 10"), `S.paren` ("(−2)"); never print `+ -10`.
- **Charts**: `Plot.graph` + `Plot.target` / `Plot.pred` / `Plot.residual` / `Plot.offscreen` + `Plot.legend`. Never clamp coordinates.
- **Colours**: CSS classes `.x .w .b .a .y .l .g` or `Plot.C.*`; semantic only.
- **Exact sequences**: `UI.player`. Exploration: `UI.controls`.
- **Words**: 20–40 visible words per slide. Put depth in the notes.
- **Each chapter**: opener → objectives → problem → concept(s) → worked numbers → interaction → misconception → check → bridge → summary.

## Shared helpers defined in slide files (load order matters)
Some parts share diagram helpers that live in their first chapter file. `index.html` loads slide files in chapter order; keep it that way.

| Helper | Defined in | Used by |
|---|---|---|
| `window.NeuronSeq` (neuron built one element per slide, fixed positions) | `slides/c06.js` | c06–c10 |
| `window.P02B_neuron` | `slides/c11.js` | c11–c13 |
| `window.P03` | `slides/c14.js` | c14–c17 |
| `window.P4` | `slides/c18.js` | c18–c25 |
| `window.P5` (activation graphs, neuron chain) | `slides/c26.js` | c26–c35 |
| `window.P6` | `slides/c36.js` | c36–c45 |
| `window.U10b` | `slides/c71.js` | c71–c75, c80 |
| `window.U11.grid` | `slides/c76.js` | c76, c79 |

Template options worth knowing: `T.derive({ size })` sets the equation size; `T.summary({ next: { label } })` replaces "Next · Chapter NN"; `T.concept` requires `hero`; `Plot.graph({ noZero: true })` drops zero lines on categorical axes; `Plot.legend` item `kind: 'swatch'` draws a square. SVG text drawn on dark fills can opt out of the contrast audit with `class="no-audit"`.

## Reading mode (learners reading on their own)
Every slide has a `read` field: 40–110 words in a teacher's voice, shown in a panel under the slide (key **L**, footer "Reading", URL `?read=1` / `?read=0`; on by default, remembered).
It links back to the previous slide, says how to read the picture, states the one idea, and points forward. It may be an array with one entry per reveal step (`null` = keep the previous entry); checks reveal their answer only at the reveal step.
Each chapter has `question` in `Deck.chapter({ … })`: its driving question, shown at the top of the panel. `tests/chapter.cjs` fails if a slide has no reading text or the panel shows a KaTeX error.

## Production standard (every chapter)
Model chapter: `slides/c02.js`. Steps (§21): objective → prerequisites → plan incremental slides → diagrams → mathematical examples → experiments → speaker notes → verify calculations (unit tests) → `node tests/chapter.cjs cNN` → inspect every screenshot → `node tools/build-manifest.cjs` → set `complete: true` on `Deck.chapter`.

- **Sequence for every new concept** (§11): why it is needed → what it means → a visual → a manual calculation → the formula → an experiment → the connection to the next concept. Never introduce a term, symbol or formula before it is needed.
- **Layouts**: A concept (`T.concept` + `T.compose`), B numerical exploration (table/graph + short reading), C walkthrough (`T.derive`: general → substitution → intermediate → result), D experiment (`UI.controls` / `UI.player` in a card, large output). One focal point per slide; enlarge diagrams.
- **Open compositions on the white canvas.** Cards only for controls, comparisons and exercises. No decorative gradients, few pills.
- **KaTeX** for formulas (written in JS template strings as `\\(…\\)` inline, `\\[…\\]` display; colour macros `\\cx{} \\cw{} \\cb{} \\ca{} \\cy{} \\cl{} \\cg{} \\ct{}`). Monospace only for plain arithmetic and control outputs. Scalars italic, vectors bold lower-case, matrices bold upper-case.
- **Numbers** come from `NN.ex.pNN` / `NN.data` / `NN.caseStudy` and are computed with `NN.*`; every value shown on a slide is pinned by a unit test. Rounded display uses `≈` and `S.fmt`; internal values keep full precision.
- **Neuron examples before Part 5 use the identity activation** for the house-price output.
- **Speaker notes** (`notes`): `objective, prereq, explain, why, math` (every symbol), `mistakes` (common calculation mistakes), `expect` (expected numerical answers), `ask`, `whiteboard`, `experiments`, `misconception`, `next`. The visible slide stays concise (20–40 words).
- **Scoped styles**: if a slide needs extra CSS, put a `<style>` in its html with selectors prefixed by the slide id (`[data-id="c05-04"] .x{…}`); do not edit shared CSS for one chapter.
- **No placeholder slides, no arbitrary slide caps.** The number of slides follows the instructional complexity.

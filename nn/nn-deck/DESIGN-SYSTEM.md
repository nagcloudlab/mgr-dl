# Design system

A premium mathematical lecture on white. The mathematics is the visual: open compositions sit directly on the canvas, and cards are reserved for things learners operate or compare.

## Canvas
- The design area is 1600 × 900 (16:9). The canvas **fills the whole window**: it grows taller on 16:10 laptops and wider on ultrawide screens, with the extra width split as side margins. There are no letterbox bands. Print is always exactly 1600 × 900.
- White background on **every** slide, including the title and chapter openings. Openings keep a gradient chapter number.
- A **Full screen** button sits in the footer (also **F**).

## Type
Fonts are bundled locally: Inter (UI and text) and JetBrains Mono (plain arithmetic and control values). The licences are in `vendor/`.

| Role | Size (canvas px) | Colour |
|---|---|---|
| Title (h2) | 52, bold | navy `#14213D` |
| Lead | 36 | charcoal `#2B2F36` |
| Body | 32 | charcoal |
| Table values | 30 (compact 26) | charcoal |
| Table headers | 22, sentence case (never uppercase: it corrupts θ, δ, f′) | muted `#4B5563` |
| Units | 18–20 | muted |
| Calculator labels | 25 | navy |
| Diagram labels | 22–28 | semantic text colour |
| Equations (KaTeX) | 36–48 (`.math-lg/md/sm`) | navy, symbols coloured |
| Footer | 15–16 | faint `#6B7280` |

**Minimum** for anything learners read is 18 canvas px. The engine enforces this for SVG text drawn in a large viewBox, and the per-state audit fails any text below it.

**Contrast:** 4.5:1 for normal text and 3:1 for large text (≥ 30 px, or ≥ 24 px bold). The palette follows the trainer's visual reference (`NN_Visual_Design_Reference_for_Claude.pdf`): every concept colour passes 4.5:1 on white, so one colour serves shapes and text. Earlier hex values given to `Plot.el` are remapped automatically. Never use `#8B93A1` for text.

**Header:** blue kicker (chapter), navy title, optional one-line muted `subtitle` saying what to look at, and one bold takeaway at the bottom.

## Semantic colours: fixed, never reassigned
| Concept | Colour | Token |
|---|---|---|
| Inputs and features | Blue `#2563EB` | `--input` |
| Weights | Purple `#7C3AED` | `--weight` |
| Biases | Amber `#965B0B` | `--bias` |
| Activation functions | Teal `#087477` | `--act` |
| Predictions and outputs | Green `#15803D` | `--pred` |
| Errors and losses | Red `#C81E1E` | `--loss` |
| Gradients and backward flow | Orange `#C2410C` | `--grad` |
| Intermediate operations | Dark grey `#475569` | `--op` |
| Actual targets | Navy `#14213D` | `--target` |

Colour is never the only signal:
- Targets are **filled navy circles**. Predictions are **hollow green diamonds**. Residuals are **red dashed lines**. Every chart has a legend.
- Equations name their symbols (w, b, x, ŷ), and the colour only reinforces them.

## Surfaces: open by default
- **Open compositions** (`T.compose`, `.expr`): e.g. "Input 5 × Weight 2 = Output 10", then a hairline, then "Weighted input · z = wx". Use them for ordinary concepts, directly on the canvas, with no box.
- **Statements** (`.statement`): a navy left rule, no background. At most one per slide.
- **Points** (`T.points`, `.pt`): a coloured top rule and a number, with no box. Use them for objectives and summaries.
- **Cards** (`.card`, `.panel`, radius 10 px, 1 px border, **no shadow**) only for:
  - interactive controls and their outputs;
  - comparisons (`T.compare`, myth/fact);
  - exercises and answers (`T.check`).
- **Tables** are open: a 2 px navy rule under the header, then hairline rows.
- Few pills and badges. No decorative gradients on teaching slides.
- **Chrome accent** blue `#2F5FD0` is for focus rings and chrome only. It is not a concept colour.

## Layouts (one focal point per slide)
| | Layout | Use | Built with |
|---|---|---|---|
| A | Concept | one idea, one large visual or composition, one takeaway | `T.concept`, `T.compose` |
| B | Numerical exploration | table or graph beside a short reading of it | two columns, `table.data`, `Plot.graph` |
| C | Mathematical walkthrough | general formula → substitution → intermediate → result, revealed line by line | `T.derive`, `T.formula` |
| D | Interactive experiment | input card, computation, large output | `UI.controls`, `.io-in`/`.io-out`, `UI.player` |

Enlarge diagrams to fill the space; never leave a small diagram in an empty slide.

## Mathematics on screen
- KaTeX for every formula. The macros `\vx \vw \vb \vz \vy \mX \mW \mZ \yhat` cover notation; `\cw{…} \cx{…} \cb{…} \ca{…} \cy{…} \cl{…} \cg{…} \ct{…}` colour a symbol by concept.
- Scalars are italic, vectors bold lower-case, matrices bold upper-case.
- Monospace is only for plain arithmetic, exact values and control outputs.
- Derivations use the 4-column `.derive` grid: left side, relation, right side, reason.

## Templates (`js/templates.js` and `type` on each slide)
1. `chapter-opening`: `T.opener`
2. `learning-objective`: `T.objectives`
3. `problem-statement`: quote/story + data, ends with a `.statement`
4. `concept`: one idea, one diagram, one `.statement`
5. `architecture-diagram`: `Plot.flow`, `UI.neuronChain`, `UI.network`
6. `numerical-example`: small numbers, worked in place
7. `data-table`: `table.data`, 3–6 rows, units in headers
8. `comparison-table`: `T.compare`
9. `formula`: `T.formula` (equation + symbol legend)
10. `step-calculation`: `T.steps` (one line per reveal)
11. `interactive-calculator`: `UI.controls` (slider + exact number + validation + reset)
12. `graph-exploration`: `Plot.graph` (clip path, true coordinates, legend)
13. `animation`: `UI.player` (play/pause/next/previous/reset/speed)
14. `misconception`: `T.misconception`
15. `knowledge-check`: `T.check` (question, then answer on step 1)
16. `answer-reveal`: part of `T.check`
17. `chapter-summary`: `T.summary`, plus `terminology-bridge` (`T.bridge`)

## Text budget
- 20–40 words of visible explanation per concept slide. Equations and tables don't count.
- One primary learning objective per slide (`objective` field). The objective appears in print, the manifest and the speaker notes.
- Deeper explanation belongs in the speaker notes.

## Motion
- Arrows are **static by default**. They show order and direction without motion.
- Moving dots are opt-in (`animate: true` on an edge) and only for ideas that *are* motion, such as a repeating training loop. At most one animated element per slide.
- Exact calculations use the step player, never continuous motion.
- `prefers-reduced-motion` or `?reduced` pauses all SVG animation and CSS transitions.

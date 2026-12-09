# Interaction standards

## Calculators (`UI.controls`)
Every parameter has:
- a **slider**, for exploration;
- an **exact number field**, so the trainer can type 12.5 or −10;
- **validation**: non-numbers and out-of-range values are flagged in red with a message, ignored, and restored on blur;
- **persistence**: values live in `ctx.state` and survive leaving and returning to the slide.

Every calculator also has:
- a **Reset** button (and **R** for the whole slide);
- separate input and output areas: a blue top rule for inputs, a green top rule for outputs;
- synchronised updates on every change: diagram, equation, substituted equation, result, table and graph;
- no hard-coded answers. Everything is computed by `NN.*` from `NN.data`.

## Graphs (`Plot.graph`)
- The plot area is clipped with an SVG clip path. Points are drawn at their **true** coordinates and are never clamped.
- Values outside the chart get an edge arrow labelled with the true value (`Plot.offscreen`).
- Axis titles include their units.

## Exact calculation sequences (`UI.player`)
- Controls: Reset, Previous, Play/Pause, Next, and speed (0.5×, 1×, 2×). The position (`k / n`) is always shown.
- Play advances one operation per tick. It stops at the end, when the slide is left, and on any manual step.
- No continuously moving dots in calculation sequences.

## Slide lifecycle (`js/deck.js`)
- `mount(body, ctx)` runs **lazily**, the first time the slide or a neighbour is needed. At most 10 slides stay mounted; the least recently used are unmounted.
- `ctx.on / ctx.every / ctx.after` register listeners and timers that are removed automatically.
- Hooks:
  - `ctx.onEnter`, `ctx.onLeave` and `ctx.onStep(n)` handle slide transitions and reveals.
  - `ctx.onDestroy` runs when the slide is unmounted.
- On leave: timers are cleared, SVG animations are paused and players pause.
- `resetOnEnter: true` makes a slide start fresh every time. Otherwise state is kept.

## Reveals
- `data-step="n"` reveals at step n. `data-until="m"` hides again at m. `data-dim="n"` dims at n.
- Unrevealed elements are `inert`: they can't be focused, clicked or reached by Tab.
- Small details use reveals. Important mathematical operations get their own slide or player step.

## Keyboard
| Key | Action |
|---|---|
| → ↓ Space PgDn | next step/slide |
| ← ↑ PgUp | previous step/slide |
| Shift+→/← | skip a whole slide |
| Home / End | first / last slide |
| `12` Enter | go to slide 12 |
| M | course map (expandable parts, 80 chapters) |
| / or Ctrl+K | search: chapters (including planned ones), slides, concepts, glossary |
| O | slide overview |
| G | glossary and notation |
| S | speaker window: notes, next slide, timer |
| N | notes on the projected screen |
| R | reset this slide |
| F | fullscreen |
| B | blank screen |
| ? | help |
| Esc | close |

Focus rules:
- In a number or slider field, arrow keys change the value. **PgUp/PgDn** (presentation clickers) always navigate. **Esc** leaves the field.
- On a focused button, Space and Enter press the button.
- Clicking empty slide space returns focus to the deck.

## Resume, deep links, progress and print
- **Deep links use stable slide ids**: `#/c01-11` opens that slide, `#/c01-06/2` opens it at reveal step 2. The address bar always shows the current slide this way, so a copied link survives slides being added or removed. Legacy numeric links (`#/13`, `#/13.2`) still work.
- **Resume** stores the last slide's *id* (not its number) locally; opening without a hash resumes there.
- **Course progress** (the bottom bar) counts production slides only; review/sample slides never move it. The thin chapter bar shows progress within the chapter.
- URL filters (presentation and print):

  | URL | Shows |
  |---|---|
  | `?production` | the production sequence only (no review/sample chapters) |
  | `?chapter=c05,c06` | only these chapters |
  | `?part=2` | only this part (comma-separate several) |
  | `?print` + any filter | one 16:9 page per slide, all reveals shown, players at their final state |
  | `?print=notes` | the trainer-notes document |
  | `?reduced` | reduced motion |
  | `?synthetic=600` | adds simulated slides (performance tests only) |

- The course map (**M**) has PDF links for *this chapter*, *this part*, the whole course and the trainer notes, plus an **Essential path** filter that shows only CORE chapters. Depth tags (CORE, DEEP DIVE, EXPERIMENT, OPTIONAL) appear only in the course map, never on the learner canvas.

## Reading mode
`L` or the footer "Reading" button shows/hides the narration panel under the slide; the canvas shrinks to fit above it (never covered).
`?read=1` / `?read=0` force it; otherwise the last choice is remembered (default on). Hidden in print and PDF. Presenters on a projector usually turn it off.

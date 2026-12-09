# Progress

Status: **all 80 chapters built to the production standard** (design approved; built per §21 of the final refinement prompt).
Test counts are generated; see `tests/REPORT.md` (browser gate) and `node --test tests/*.test.cjs` (mathematics). Do not copy numbers here by hand.

| Item | State |
|---|---|
| Engine: lazy lifecycle, stable ids and deep links, filters (`?production`, `?chapter=`, `?part=`), search, map, glossary, notes, print/PDF | done |
| Maths engine `math/*.js` plus per-part maths `math/partNN.js` | done |
| Case study `data/casestudy.js`: 7 seeded synthetic stages | done |
| Worked-example data `data/partNN.js`: the single source of every number on a slide | done |
| Glossary `data/glossary.js`: terms and notation merged from every chapter | done |
| Course introduction (c00) and Chapters 01–80, in 11 parts | built, `complete: true` |
| Depth tags (CORE / EXPERIMENT / DEEP_DIVE / OPTIONAL) in the manifest and trainer menu | done |
| Old prototype samples (`slides/samples.js`) | removed from the deck (file kept for reference) |

## How each chapter was checked
1. Unit tests pin every number shown on its slides (`tests/partNN.test.cjs`).
2. `node tests/chapter.cjs cNN` audits every reveal state and every player frame at five window sizes, every calculator control, print, offline mode and console errors.
3. The screenshots were inspected and fixed before the chapter was marked complete.
4. The whole deck then went through `node tests/browser.cjs`.

## Open items for the trainer
- Manual checks: full screen, projector legibility in the room, and review of the colour-vision screenshots in `tests/screenshots/`.
- c69/c70: one validation set picks degree 1, while the expected error over 200 resampled training sets is lowest at degree 2. The slides explain why (one small validation set is noisy). Please confirm the framing.
- Conventions to be aware of:
  - residual r = y − ŷ (Ch 14), with e = ŷ − y inside derivatives;
  - "convolution" means cross-correlation (Ch 76);
  - the GRU update follows hₜ = (1 − z)hₜ₋₁ + z·h̃ (Ch 78).

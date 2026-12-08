/* ===========================================================
   Chapter 64 — Binary classification            (Part 9 · CORE)
   Story: Ravi's manager asks a yes/no question — "will this house sell within 30 days?"
   A price-style output gives scores like 3 or −3.5; we need a probability, a decision and a loss
   that punishes confident mistakes. Everything is computed from the LOGIT (NN.loss.bceWithLogits).
   Numbers: NN.ex.p09.ch64 (synthetic listings, seed 6401; houses A and B).
   =========================================================== */
(function () {
  const E = NN.ex.p09.ch64, S = NN.scalar, P9 = NN.part09, Act = NN.activation, C = Plot.C;
  const f2 = (v) => S.fmt(v, 2), f3 = (v) => S.fmt(v, 3);
  const A = E.A, B = E.B, M1 = E.model1;
  const soldMark = (G, x, y, parent, r = 9) => Plot.el('circle', { cx: G.sx(x), cy: G.sy(y), r, fill: C.target[0], stroke: '#fff', 'stroke-width': 2 }, parent || G.plot);
  const unsoldMark = (G, x, y, parent, r = 8) => { const cx = G.sx(x), cy = G.sy(y); return Plot.el('path', { d: `M${cx - r},${cy - r} L${cx + r},${cy + r} M${cx - r},${cy + r} L${cx + r},${cy - r}`, stroke: C.op[0], 'stroke-width': 3.5, fill: 'none' }, parent || G.plot); };

  Deck.chapter({ id: 'c64', part: 9, num: 64, title: 'Binary classification', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 64, part: 9, partTitle: 'Output layers and loss selection', chapterTitle: 'Binary classification', questionStep: 1,
    question: '“Will this house sell within 30 days?” What number should a network give for a yes/no question?',
    spec: {
      id: 'c64-01', objective: 'Pose the chapter question: what output and loss does a yes/no prediction need?',
      notes: {
        explain: 'Chapter 63 configured a price output. Today the answer is yes or no. Chapter 02 already showed the "sold in 30 days?" column; now we build its output layer.',
        prereq: 'Chapter 29 (sigmoid), Chapter 28 (threshold and decision boundary), Chapter 63 (identity output).',
        ask: '"Is \'yes\' a number?" Collect answers: 1/0, a percentage, a probability.',
        expect: 'Someone suggests a probability. That is where we land.',
        next: 'What learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Logit → probability', d: 'p = σ(z) turns any score into 0…1', c: 'act' },
      { h: 'Threshold and boundary', d: 'p ≥ 0.5 ⇔ z ≥ 0, a line in feature space', c: 'input' },
      { h: 'Binary cross-entropy', d: 'ℓ = −ln p of what actually happened', c: 'loss' },
      { h: 'Gradient σ(z) − y', d: 'computed stably from the logit', c: 'grad' },
    ],
    footnote: 'Outcome: you can compute binary cross-entropy and explain its penalty on confident mistakes.',
    spec: {
      id: 'c64-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Chapter 29 sigmoid, Chapter 63 output layers.', next: 'Ravi’s new question.' },
    },
  }));

  /* 3 ─ problem: the data */
  const R6 = E.rows.slice(0, 6);
  Deck.slide({
    id: 'c64-03', type: 'problem-statement', scene: 'Scene 1', title: 'Will it sell within 30 days?',
    subtitle: 'Synthetic listings: how far the asking price is above Ravi’s estimate, and the distance to the centre.',
    objective: 'Recognise a binary classification problem: numeric features, a 0/1 target.',
    concepts: ['Binary outputs'],
    html: `<div class="row" style="gap:70px;align-items:center">
      <div style="flex:1.3"><table class="data" style="width:100%"><tr><th>Listing</th><th>Price gap<span class="unit">₹ lakh above estimate</span></th><th>Distance<span class="unit">km</span></th><th>Sold in 30 days?</th></tr>
        ${R6.map((r) => `<tr><td>${r.id}</td><td class="c-input">${S.fmt(r.gap, 1, false)}</td><td class="c-input">${S.fmt(r.distance, 1, false)}</td><td class="b">${r.sold ? 'yes (1)' : 'no (0)'}</td></tr>`).join('')}</table></div>
      <div class="col">
        <p class="lead" data-step="1">The target has only <b>two values</b>: 1 or 0.</p>
        <p class="lead" data-step="2">Ravi wants more than yes/no: <b>how sure</b> is the model?</p>
      </div></div>
      <div class="statement" data-step="3" style="margin-top:24px">A yes/no question needs a probability, then a decision.</div>`,
    notes: {
      objective: 'Frame the task.',
      explain: `Six of the ${E.rows.length} synthetic listings (generated from a stated rule with seed 6401; ${E.rows.filter((r) => r.sold).length} sold, ${E.rows.filter((r) => !r.sold).length} did not). A negative gap means the house was priced below Ravi’s estimate. Step 1: binary target. Step 2: the manager wants confidence too. Step 3: the plan.`,
      why: 'A probability lets Ravi act differently on "90% likely" and "55% likely", even though both round to "yes".',
      math: `Synthetic rule: ${E.rule}. The 1/0 labels are codes for categories, not quantities.`,
      ask: 'Which features should make a quick sale more likely? (A low or negative gap, a short distance.)',
      next: 'What happens if we reuse the regression output?',
    },
  });

  /* 4 ─ why not the regression output */
  Deck.slide({
    id: 'c64-04', type: 'numerical-example', title: 'A regression output gives scores, not probabilities',
    subtitle: `Ravi’s one-feature model: z = ${S.fmt(M1.w)} × gap + ${S.fmt(M1.b)}, with an identity output.`,
    objective: 'See that an unbounded output cannot be read as a probability.',
    concepts: ['Binary outputs', 'Logits'],
    html: `<div class="row" style="justify-content:center">
      <table class="data" style="width:1100px;font-size:34px"><tr><th>Price gap x<span class="unit">₹ lakh</span></th><th>Output z</th><th>Read as a probability?</th></tr>
        ${E.raw.map((r, i) => `<tr data-step="${i + 1}"><td class="c-input">${S.fmt(r.gap)}</td><td class="b">${S.fmt(r.z)}</td><td style="text-align:left;padding-left:40px">${r.z > 1 ? '“300 % sure”?' : r.z < 0 ? '“−350 % sure”?' : '50 %? 0.5?'}</td></tr>`).join('')}</table>
      </div>
      <div class="statement" data-step="4" style="margin-top:56px">We need an output squeezed into 0…1. The raw score z is called the <span class="c-act">logit</span>.</div>`,
    notes: {
      objective: 'Motivate a squashing function on the output — the opposite of Chapter 63.',
      explain: `One row per click: the identity output gives ${E.raw.map((r) => S.fmt(r.z)).join(', ')}. Values above 1 or below 0 are meaningless as probabilities. Step 4 names the raw score.`,
      why: 'In regression the identity was right because the target is unbounded. Here the target is a probability, bounded by 0 and 1, so the output must be bounded too.',
      math: 'Logit: the unbounded score z = w·x + b before the probability function. (Strictly, logit(p) = ln(p/(1−p)) is the inverse of σ, so z is the log-odds.)',
      ask: 'Could we just clip z to [0, 1]? (Clipped values have zero slope outside the range, so learning stops — and 0 and 1 claim certainty.)',
      mistakes: 'Training a 0/1 target with an identity output and MSE "because it is a number". It runs, but outputs are not probabilities.',
      next: 'Look at the logit more closely.',
    },
  });

  /* 5 ─ the logit (Layout A) */
  Deck.slide(T.concept({
    title: 'The logit: a score for “yes”',
    hero: `<div>${T.compose({
      terms: [
        { lbl: 'Weight w', val: S.fmt(M1.w), c: 'w' },
        { lbl: 'Price gap x', val: S.paren(A.gap), c: 'x' },
        { lbl: 'Bias b', val: S.fmt(M1.b), c: 'b', step: 1 },
        { lbl: 'Logit z', val: S.fmt(A.z), c: 'z', step: 2 },
      ], ops: ['×', '+', '='], name: `${A.name}: priced ₹${Math.abs(A.gap)} lakh below estimate`, tex: 'z = \\cw{w}\\cx{x} + \\cb{b}', capStep: 3,
    })}</div>`,
    takeaway: 'Large positive z: likely yes. Large negative z: likely no.', takeawayStep: 4,
    spec: {
      id: 'c64-05', objective: 'Compute the logit z = wx + b of a binary classifier.',
      concepts: ['Logits'],
      notes: {
        objective: 'The output neuron still computes a weighted sum — the same neuron as always.',
        explain: `${A.name}: gap ${S.fmt(A.gap)}. (−0.5) × (−2) = 1; plus bias 1 gives z = ${S.fmt(A.z)}. The negative weight says: the more overpriced, the less likely a quick sale.`,
        math: 'z ∈ (−∞, ∞). z = 0 is "no preference". With several features z = w·x + b (Chapter 12).',
        expect: `z = ${S.fmt(A.z)}.`,
        mistakes: '(−0.5) × (−2) = −1. Two negatives multiply to a positive.',
        next: 'Turn the score into a probability.',
      },
    },
  }));

  /* 6 ─ sigmoid (graph) */
  Deck.slide({
    id: 'c64-06', type: 'graph-exploration', title: 'Sigmoid turns the logit into a probability',
    objective: 'Convert a logit to a probability with the sigmoid, p = σ(z).',
    concepts: ['Probabilities via sigmoid'],
    html: `<div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.4"><svg viewBox="0 0 860 520" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-lg">\\(p = \\sigma(z) = \\dfrac{1}{1 + e^{-z}}\\)</div>
        <div class="math-md" data-step="1" style="margin-top:30px">\\(\\sigma(${S.fmt(A.z)}) \\approx \\cy{${f3(A.p)}}\\)</div>
        <p class="small" data-step="1" style="margin:6px 0 0">${A.name}: 88 % likely to sell quickly.</p>
        <div class="math-md" data-step="2" style="margin-top:24px">\\(\\sigma(${S.fmt(B.z)}) \\approx \\cy{${f3(B.p)}}\\)</div>
        <p class="small" data-step="2" style="margin:6px 0 0">${B.name}, priced ₹${B.gap} lakh above estimate: 12 %.</p>
      </div></div>
      <div class="statement" data-step="3" style="margin-top:14px">Every logit maps to a probability strictly between 0 and 1.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-6, 6], y: [0, 1], box: [100, 50, 720, 380], xticks: [-6, -4, -2, 0, 2, 4, 6], yticks: [0, 0.25, 0.5, 0.75, 1], xlabel: 'logit z', ylabel: 'probability p' });
      G.curve((z) => Act.sigmoidFn(z), { stroke: C.act[0] });
      [[A, 1], [B, 2]].forEach(([H, st]) => {
        const g = Plot.el('g', { 'data-step': st }, G.plot);
        Plot.el('path', { d: `M${G.sx(H.z)},${G.sy(0)} L${G.sx(H.z)},${G.sy(H.p)} L${G.sx(-6)},${G.sy(H.p)}`, stroke: C.pred[0], 'stroke-width': 2, 'stroke-dasharray': '6 5', fill: 'none' }, g);
        Plot.pred(G, H.z, H.p, g, 12);
        Plot.el('text', { x: G.sx(H.z) + (H.z > 0 ? 18 : -16), y: G.sy(H.p) + (H.z > 0 ? 34 : -22), 'text-anchor': H.z > 0 ? 'start' : 'end', 'font-size': 24, 'font-weight': 700, fill: C.pred[2], text: H.name }, g);
      });
      Plot.legend(svg, 110, 22, [{ kind: 'line', color: C.act[0], label: 'σ(z)' }, { kind: 'pred', label: 'probability p' }], 20);
    },
    notes: {
      objective: 'Read probabilities off the sigmoid.',
      prereq: 'Chapter 29: σ(z) = 1/(1 + e^(−z)), range (0, 1), σ(0) = 0.5, σ(−z) = 1 − σ(z).',
      explain: `Step 1: ${A.name}, z = 2 → p ≈ ${f3(A.p)}. Step 2: ${B.name}, z = −2 → p ≈ ${f3(B.p)} — exactly 1 − ${f3(A.p)}, by symmetry. Step 3: the range.`,
      math: 'p is the model’s probability that y = 1 ("sells within 30 days"). The probability of "no" is 1 − p. e^(−2) ≈ 0.1353, so σ(2) = 1/1.1353 ≈ 0.8808.',
      expect: `σ(2) ≈ ${f3(A.p)}, σ(−2) ≈ ${f3(B.p)}.`,
      mistakes: 'Writing e^(+z) in the denominator: that gives 1 − p.',
      next: 'A probability is not yet a decision.',
    },
  });

  /* 7 ─ threshold (Layout A) */
  Deck.slide(T.concept({
    title: 'From probability to decision: the threshold',
    hero: `<div>${T.compose({
      terms: [
        { lbl: 'Probability p', val: f2(A.p), c: 'y' },
        { lbl: 'Threshold', val: '0.5', c: 'z' },
        { lbl: 'Decision', val: 'sells', c: 't', step: 1 },
      ], ops: ['≥', '→'], name: 'p ≥ 0.5 exactly when z ≥ 0', tex: '\\sigma(z) \\ge 0.5 \\iff z \\ge 0', capStep: 2,
    })}</div>`,
    takeaway: 'The threshold is a business choice applied after the model, not part of the loss.', takeawayStep: 3,
    spec: {
      id: 'c64-07', objective: 'Turn a probability into a class decision with a threshold, and relate p ≥ 0.5 to z ≥ 0.',
      concepts: ['Classification threshold'],
      notes: {
        objective: 'Separate the probability (what the model believes) from the decision (what Ravi does).',
        explain: `${A.name}: ${f2(A.p)} ≥ 0.5 → "sells". Step 2: because σ is increasing and σ(0) = 0.5, the threshold 0.5 on p is the threshold 0 on z. Step 3: who chooses it.`,
        why: 'Ravi may only promise a quick sale when p ≥ 0.8 — fewer promises, more of them kept. Changing the threshold changes decisions, not the trained model. Chapter 74 measures the trade-off (precision, recall, ROC).',
        math: `For threshold τ: p ≥ τ ⇔ z ≥ ln(τ/(1 − τ)). τ = 0.8 → z ≥ ${f2(Math.log(4))}.`,
        ask: `With τ = 0.8, does ${A.name} (p ≈ ${f2(A.p)}) still get "sells"? (Yes, 0.88 ≥ 0.8.)`,
        mistakes: 'Believing training optimises accuracy at 0.5. Training minimises cross-entropy on probabilities; the threshold is applied later.',
        next: 'With two features, the threshold becomes a line.',
      },
    },
  }));

  /* 8 ─ decision boundary (2-D scatter) */
  const F = E.fit;
  Deck.slide({
    id: 'c64-08', type: 'graph-exploration', title: 'The decision boundary is where z = 0',
    subtitle: `A model trained on all ${E.rows.length} synthetic listings: z = ${f2(F.w[0])}·gap ${S.fmtTerm(F.w[1], 2)}·distance ${S.fmtTerm(F.b, 2)}.`,
    objective: 'Draw the decision boundary z = 0 of a two-feature logistic model and read decisions from it.',
    concepts: ['Decision boundary'],
    html: `<div class="row" style="gap:46px;align-items:center">
      <div style="flex:1.5"><svg viewBox="0 0 900 540" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Shaded side: z &gt; 0, predict <b>sells</b>.</p>
        <p class="lead" data-step="2">On the line: p = 0.5 exactly.</p>
        <p class="small muted" data-step="3">${E.accuracy} of ${E.rows.length} training listings fall on the correct side.</p>
      </div></div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-6, 10], y: [-1, 21], box: [100, 60, 760, 390], xticks: [-6, -4, -2, 0, 2, 4, 6, 8, 10], yticks: [0, 5, 10, 15, 20], xlabel: 'Price gap (₹ lakh above estimate)', ylabel: 'Distance (km)' });
      const dAt = (g) => -(F.b + F.w[0] * g) / F.w[1];
      const reg = Plot.el('path', { d: `M${G.sx(-6)},${G.sy(dAt(-6))} L${G.sx(10)},${G.sy(dAt(10))} L${G.sx(10)},${G.sy(-50)} L${G.sx(-6)},${G.sy(-50)} Z`, fill: C.pred[1], stroke: 'none', 'data-step': 1 }, G.plot);
      void reg;
      E.rows.forEach((r) => (r.sold ? soldMark(G, r.gap, r.distance) : unsoldMark(G, r.gap, r.distance)));
      const ln = Plot.el('line', { x1: G.sx(-6), y1: G.sy(dAt(-6)), x2: G.sx(10), y2: G.sy(dAt(10)), stroke: C.act[0], 'stroke-width': 4, 'data-step': 2 }, G.plot);
      void ln;
      const lg = Plot.el('g', {}, svg);
      Plot.el('circle', { cx: 118, cy: 24, r: 9, fill: C.target[0] }, lg); Plot.el('text', { x: 134, y: 31, 'font-size': 21, fill: '#2B2F36', text: 'sold (1)' }, lg);
      Plot.el('path', { d: 'M282,16 L298,32 M282,32 L298,16', stroke: C.op[0], 'stroke-width': 3.5 }, lg); Plot.el('text', { x: 308, y: 31, 'font-size': 21, fill: '#2B2F36', text: 'not sold (0)' }, lg);
      Plot.el('line', { x1: 478, x2: 506, y1: 24, y2: 24, stroke: C.act[0], 'stroke-width': 4 }, lg); Plot.el('text', { x: 514, y: 31, 'font-size': 21, fill: '#2B2F36', text: 'boundary z = 0' }, lg);
    },
    notes: {
      objective: 'See the threshold as geometry.',
      explain: `Filled circles sold within 30 days; crosses did not (synthetic). The model was trained by gradient descent with BCE from logits (NN.network, loss "bce", identity output; 1,500 full-batch steps, η = 0.05). Step 1: the shaded (green) side has z > 0. Step 2: the teal line is z = 0, i.e. p = 0.5. Step 3: ${E.accuracy}/${E.rows.length} correct on the training data.`,
      math: `Boundary: ${f2(F.w[0])}·gap ${S.fmtTerm(F.w[1], 2)}·distance ${S.fmtTerm(F.b, 2)} = 0 → distance = (${f2(F.b)} ${S.fmtTerm(F.w[0], 2)}·gap)/${f2(-F.w[1])}. One linear neuron always gives a straight boundary (Chapter 28); hidden layers bend it (Chapter 35).`,
      ask: 'A house priced at the estimate (gap 0), 10 km out: which side? (z ≈ 1.74 − 1.15 = 0.59 > 0 → sells, p ≈ 0.64.)',
      mistakes: 'Expecting zero mistakes. Labels were drawn at random from probabilities, so some houses sell "against the odds" — that is the noise of the problem.',
      next: 'How do we score a probability against what actually happened?',
    },
  });

  /* 9 ─ BCE formula */
  Deck.slide(T.formula({
    title: 'Binary cross-entropy',
    tex: '\\cl{\\ell} = -\\big[\\, \\ct{y}\\,\\ln \\cy{p} + (1-\\ct{y})\\,\\ln(1-\\cy{p}) \\,\\big]',
    legend: [
      { tex: '\\ln', meaning: 'natural logarithm: \\(\\ln 1 = 0\\); for numbers below 1 it is negative (\\(\\ln 0.5 \\approx -0.69\\))' },
      { tex: '\\ct{y}', meaning: 'what happened: 1 = sold within 30 days, 0 = not' },
      { tex: '\\cy{p}', meaning: 'the model’s probability of “sold”, p = σ(z)' },
      { tex: '\\ct{y}=1', meaning: 'only the first term survives: \\(\\cl{\\ell} = -\\ln \\cy{p}\\)' },
      { tex: '\\ct{y}=0', meaning: 'only the second survives: \\(\\cl{\\ell} = -\\ln(1-\\cy{p})\\)' },
    ],
    reveal: true,
    spec: {
      id: 'c64-09', objective: 'Read the binary cross-entropy formula and reduce it for y = 1 and y = 0.',
      concepts: ['Binary cross-entropy'],
      notes: {
        objective: 'One formula, two cases.',
        explain: 'Reveal one row per click: first ln (natural logarithm), then the symbols. The y and (1 − y) factors act as switches: one term is always multiplied by 0.',
        why: 'In words: the loss is minus the log of the probability the model gave to what actually happened. Chapter 66 derives it from likelihood.',
        math: 'ln is the natural logarithm. ln p < 0 for 0 < p < 1, so the minus sign makes the loss positive. Over n samples, L = (1/n) Σ ℓᵢ (mean over samples).',
        mistakes: 'Dropping the minus sign (negative "loss"); using log base 10 (only scales the loss, but differs from every library and from our numbers).',
        next: 'Use it on houses A and B.',
      },
    },
  }));

  /* 10 ─ BCE by hand (Layout C) */
  Deck.slide(T.derive({
    title: 'Both houses sold. How much loss for each?',
    intro: `Same model; both houses actually sold, so \\(\\ct{y}=1\\) and \\(\\cl{\\ell} = -\\ln \\cy{p}\\).`,
    rows: [
      { lhs: `\\cl{\\ell_A}`, rhs: `-\\ln \\cy{${f3(A.p)}}`, why: `${A.name}: model said ${Math.round(A.p * 100)} %` },
      { lhs: '', rhs: `\\cl{${f3(A.loss)}}`, why: 'small: the model expected this' },
      { lhs: `\\cl{\\ell_B}`, rhs: `-\\ln \\cy{${f3(B.p)}}`, why: `${B.name}: model said ${Math.round(B.p * 100)} %` },
      { lhs: '', rhs: `\\cl{${f3(B.loss)}}`, why: 'large: a confident mistake' },
    ],
    result: `${B.name}’s loss is about ${Math.round(B.loss / A.loss)} times ${A.name}’s.`,
    spec: {
      id: 'c64-10', objective: 'Compute binary cross-entropy for a likely and an unlikely outcome.',
      concepts: ['Binary cross-entropy'],
      notes: {
        objective: 'Two complete BCE calculations.',
        explain: `ℓ_A = −ln ${f3(A.p)} ≈ ${f3(A.loss)}. ℓ_B = −ln ${f3(B.p)} ≈ ${f3(B.loss)}. ${B.name} was overpriced by ₹${B.gap} lakh, the model said 12 %, and it sold anyway.`,
        math: 'Exactly: ℓ_B − ℓ_A = 2, because ln σ(2) − ln σ(−2) = ln(e²) = 2 (σ(z)/σ(−z) = e^z).',
        expect: `${f3(A.loss)} and ${f3(B.loss)}. Mean over the two houses: ${f3((A.loss + B.loss) / 2)}.`,
        mistakes: 'Using p of "not sold" for a sold house. Always take the probability of the outcome that happened.',
        next: 'How large can this penalty get?',
      },
    },
  }));

  /* 11 ─ penalty for confident mistakes (graph) */
  Deck.slide({
    id: 'c64-11', type: 'graph-exploration', title: 'Confident mistakes cost the most',
    subtitle: 'Loss when the house sold (y = 1), against the probability the model gave to “sold”.',
    objective: 'Explain why −ln p penalises confident wrong predictions without bound, unlike squared error.',
    concepts: ['Penalty for confident wrong predictions'],
    html: `<div class="row" style="gap:44px;align-items:center">
      <div style="flex:1.45"><svg viewBox="0 0 860 520" style="width:100%"></svg></div>
      <div class="col"><table class="data" style="width:100%"><tr><th>p</th><th>−ln p</th><th>(1 − p)²</th></tr>
        ${E.penalties.map((q, i) => `<tr data-step="${i + 1}"><td>${S.fmt(q.p)}</td><td class="c-loss b">${f2(q.bce)}</td><td class="c-op">${f2(q.sq)}</td></tr>`).join('')}</table></div></div>
      <div class="statement" data-step="${E.penalties.length + 1}" style="margin-top:10px">As p → 0 the cross-entropy grows without limit; squared error stops at 1.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 1], y: [0, 5], box: [100, 50, 720, 380], xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [0, 1, 2, 3, 4, 5], xlabel: 'probability given to the true outcome, p', ylabel: 'loss' });
      G.curve((p) => (p > 0 ? -Math.log(p) : NaN), { stroke: C.loss[0] });
      G.curve((p) => (1 - p) ** 2, { stroke: C.op[0], 'stroke-dasharray': '10 7' });
      E.penalties.forEach((q, i) => { const g = Plot.el('g', { 'data-step': i + 1 }, G.plot); Plot.el('circle', { cx: G.sx(q.p), cy: G.sy(q.bce), r: 8, fill: C.loss[0] }, g); });
      Plot.legend(svg, 110, 22, [{ kind: 'line', color: C.loss[0], label: 'cross-entropy −ln p' }, { kind: 'line', color: C.op[0], dash: '10 7', label: 'squared error (1 − p)²' }], 20);
    },
    notes: {
      objective: 'The shape of −ln p is the point.',
      explain: `One row per click: p = 0.9 → ${f2(E.penalties[0].bce)}; 0.5 → ${f2(E.penalties[1].bce)}; 0.1 → ${f2(E.penalties[2].bce)}; 0.01 → ${f2(E.penalties[3].bce)}. Squared error never exceeds 1 (${f2(E.penalties[3].sq)} at p = 0.01).`,
      why: 'A model that says "1 % chance" about something that happens should be told off loudly. The unbounded penalty also gives a large gradient in exactly that case (Chapter 66 compares the gradients).',
      math: '−ln p → ∞ as p → 0⁺. Each factor-of-10 drop in p adds ln 10 ≈ 2.30 to the loss.',
      ask: 'What loss does a model get for always saying p = 0.5? (ln 2 ≈ 0.693 on every house, whatever happens.)',
      mistakes: 'Reading the red curve as "the model is 4.6 wrong". The loss measures surprise, not distance in lakh.',
      next: 'A practical danger: computing −ln p in floating point.',
    },
  });

  /* 12 ─ stable BCE from logits (Layout C) */
  const BG = E.big;
  Deck.slide(T.derive({
    title: 'Compute the loss from the logit, not from p',
    intro: `A very confident mistake: logit \\(z = ${BG.z}\\), but the house did not sell (\\(\\ct{y} = 0\\)).`,
    rows: [
      { lhs: '\\cy{p}', rhs: `\\sigma(${BG.z}) = 1 - 4.2\\times10^{-18} \\;\\to\\; 1 \\text{ on a computer}`, why: 'only about 16 digits are kept' },
      { lhs: '\\cl{\\ell}', rhs: '-\\ln(1 - \\cy{p}) = -\\ln 0 = \\infty', why: 'infinite loss: training breaks' },
      { lhs: '\\cl{\\ell}', rhs: '\\max(z,0) - z\\,\\ct{y} + \\ln\\!\\big(1 + e^{-|z|}\\big)', why: 'same loss, rearranged (|z|: z without its sign)' },
      { lhs: '', rhs: `${BG.z} - 0 + \\ln(1 + e^{-${BG.z}}) = \\cl{${S.fmt(BG.stable)}}`, why: 'finite and exact' },
    ],
    result: 'Output layer gives the logit; the loss applies σ inside, stably.',
    spec: {
      id: 'c64-12', objective: 'Explain why binary cross-entropy is computed from logits with a stable formula.',
      concepts: ['Binary cross-entropy', 'Logits'],
      notes: {
        objective: 'Numerical safety is part of the definition we use.',
        explain: `σ(40) differs from 1 by about 4.2 × 10⁻¹⁸, smaller than the gap between 1 and the next double (≈ 1.1 × 10⁻¹⁶). So 1 − p = 0 and −ln 0 = ∞ (our engine’s naive version returns ${BG.naive === Infinity ? '∞' : BG.naive}). The rearranged formula never forms p, and gives ${S.fmt(BG.stable)}.`,
        math: 'Derivation: −[y ln σ(z) + (1−y) ln(1 − σ(z))] with ln σ(z) = −ln(1 + e^(−z)) and ln(1 − σ(z)) = −z − ln(1 + e^(−z)) simplifies to z − zy + ln(1 + e^(−z)); writing it with max(z, 0) and |z| keeps every exponent ≤ 0. This is NN.loss.bceWithLogits.',
        why: 'This is why NN.network requires the output layer to produce logits (identity) when loss = "bce".',
        expect: `ℓ = ${S.fmt(BG.stable)} (to about 10⁻¹⁷).`,
        mistakes: 'Clipping p to [ε, 1 − ε] and calling it solved: the loss is then capped at −ln ε and the gradient is wrong near the clip.',
        next: 'The gradient of this loss is beautifully simple.',
      },
    },
  }));

  /* 13 ─ gradient σ(z) − y (Layout C) */
  Deck.slide(T.derive({
    title: 'The gradient at the logit is p − y',
    rows: [
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cy{p}}', rhs: '-\\dfrac{\\ct{y}}{\\cy{p}} + \\dfrac{1-\\ct{y}}{1-\\cy{p}}', why: 'differentiate the BCE' },
      { lhs: '\\dfrac{\\partial \\cy{p}}{\\partial z}', rhs: '\\cy{p}(1-\\cy{p})', why: 'sigmoid derivative, Chapter 29' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial z}', rhs: '-\\ct{y}(1-\\cy{p}) + (1-\\ct{y})\\cy{p} = \\cy{p} - \\ct{y}', why: 'chain rule, then simplify' },
      { lhs: '', rhs: `\\cy{${f3(A.p)}} - 1 = \\cg{${f3(A.dz)}}\\quad\\text{and}\\quad \\cy{${f3(B.p)}} - 1 = \\cg{${f3(B.dz)}}`, why: `houses A and B` },
    ],
    result: 'Same form as regression: prediction minus target. Big mistakes, big gradients.',
    spec: {
      id: 'c64-13', objective: 'Derive ∂ℓ/∂z = σ(z) − y for binary cross-entropy and evaluate it.',
      concepts: ['Binary cross-entropy'],
      notes: {
        objective: 'The key result for backpropagation through a classification head.',
        explain: `Line 1 differentiates −[y ln p + (1 − y) ln(1 − p)]. Line 2 is σ′. Line 3 multiplies: the p(1 − p) cancels the denominators. Line 4: ${A.name} ${f3(A.dz)}, ${B.name} ${f3(B.dz)} — about ${Math.round(B.dz / A.dz)} times larger.`,
        math: `Then ∂ℓ/∂w = (p − y)·x and ∂ℓ/∂b = p − y. ${B.name}: ∂ℓ/∂w = (${f3(B.dz)}) × ${B.gap} = ${f3(B.dw)}. Over n samples (mean): ∂L/∂z_i = (p_i − y_i)/n — NN.network uses exactly this.`,
        why: 'No saturation factor survives: even when σ is flat (p ≈ 0 for a true "yes"), the gradient is ≈ −1. Chapter 66 shows MSE on a sigmoid loses this.',
        expect: `${f3(A.dz)} and ${f3(B.dz)}. Gradient check: matches the central finite difference of bceWithLogits to 1e−7 (tests/part09).`,
        mistakes: 'Multiplying by σ′(z) again after using p − y: the sigmoid derivative is already inside.',
        whiteboard: 'Write the three lines; circle p(1 − p) in the numerator and the denominators p and 1 − p, and cancel them.',
        next: 'Experiment with every quantity at once.',
      },
    },
  }));

  /* 14 ─ BCE calculator (Layout D) */
  Deck.slide({
    id: 'c64-14', type: 'interactive-calculator', tag: 'Try it', title: 'Binary cross-entropy calculator',
    objective: 'Explore how weight, bias, input and target change the probability, the BCE and its gradient.',
    concepts: ['Binary cross-entropy', 'Probabilities via sigmoid', 'Classification threshold'],
    html: `<div class="row" style="gap:36px">
      <div style="flex:1.3"><svg class="p" viewBox="0 0 820 300" style="width:100%"></svg><svg class="l" viewBox="0 0 820 270" style="width:100%"></svg></div>
      <div class="col card" style="padding:16px 24px">
        <div class="calc"></div>
        <div class="row" style="gap:16px;align-items:center;margin:8px 0 4px"><div class="eq" style="font-size:25px;flex:1"></div><button class="btn reset">Reset</button></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;column-gap:20px;row-gap:0">
          <div><div class="label">Probability p</div><div class="pp" style="font-size:40px;font-weight:700;color:var(--pred);line-height:1.1"></div></div>
          <div><div class="label">Decision</div><div class="dd" style="font-size:30px;font-weight:700;color:var(--navy);line-height:1.4"></div></div>
          <div style="margin-top:8px"><div class="label">BCE ℓ</div><div class="ll" style="font-size:40px;font-weight:700;color:var(--loss);line-height:1.1"></div></div>
          <div style="margin-top:8px"><div class="label">∂ℓ/∂z = p − y</div><div class="gg" style="font-size:40px;font-weight:700;color:var(--grad-t);line-height:1.1"></div></div></div>
      </div></div>`,
    mount(body, ctx) {
      const sp = body.querySelector('.p'), sl = body.querySelector('.l');
      const G = Plot.graph(sp, { x: [-8, 8], y: [0, 1], box: [100, 40, 690, 190], xticks: [-8, -4, 0, 4, 8], yticks: [0, 0.5, 1], ylabel: 'p = σ(z)' });
      G.curve((z) => Act.sigmoidFn(z), { stroke: C.act[0] });
      Plot.el('line', { x1: G.sx(-8), x2: G.sx(8), y1: G.sy(0.5), y2: G.sy(0.5), stroke: C.op[0], 'stroke-width': 1.5, 'stroke-dasharray': '4 5' }, G.plot);
      const pm = Plot.pred(G, 0, 0.5, G.plot, 11);
      const L = Plot.graph(sl, { x: [-8, 8], y: [0, 8], box: [100, 20, 690, 180], xticks: [-8, -4, 0, 4, 8], yticks: [0, 4, 8], xlabel: 'logit z', ylabel: 'loss ℓ' });
      const lc = Plot.el('path', { fill: 'none', stroke: C.loss[0], 'stroke-width': 4 }, L.plot);
      const lm = Plot.el('circle', { r: 9, fill: C.loss[0] }, L.plot);
      const off = L.layer(L.over);
      Plot.legend(sp, 110, 22, [{ kind: 'line', color: C.act[0], label: 'σ(z)' }, { kind: 'pred', label: 'p' }], 19);
      UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight w', hint: 'per ₹ lakh of gap', min: -2, max: 2, step: 0.1, value: M1.w, color: 'weight', decimals: 2 },
        { key: 'b', name: 'Bias b', hint: 'score at gap 0', min: -5, max: 5, step: 0.1, value: M1.b, color: 'bias', decimals: 2 },
        { key: 'x', name: 'Price gap x', unit: '₹ lakh', min: -6, max: 10, step: 0.5, value: A.gap, color: 'input', decimals: 2 },
        { key: 'y', name: 'Sold? y', hint: '1 = yes, 0 = no', min: 0, max: 1, step: 1, value: A.sold, color: 'navy', decimals: 0 },
      ], ctx, ({ w, b, x, y }) => {
        const yy = y >= 0.5 ? 1 : 0;
        const r = P9.binaryCase(w, b, x, yy);
        Plot.movePred(pm, G, Math.max(-8.5, Math.min(8.5, r.z)), r.p, 11);
        lc.setAttribute('d', L.fnPath((z) => NN.loss.bceWithLogits(yy, z)));
        const inside = r.z >= -8 && r.z <= 8;
        lm.setAttribute('cx', L.sx(Math.max(-8, Math.min(8, r.z)))); lm.setAttribute('cy', L.sy(Math.min(8, r.loss))); lm.style.display = inside && r.loss <= 8 ? '' : 'none';
        off.innerHTML = ''; if (!inside || r.loss > 8) Plot.el('text', { x: L.L + L.W - 6, y: L.T + 22, 'text-anchor': 'end', 'font-size': 20, 'font-weight': 700, fill: C.loss[0], text: `z = ${f2(r.z)} is off this chart` }, off);
        body.querySelector('.eq').innerHTML = `z = <span class="w">${S.paren(w, 2)}</span> × <span class="x">${S.paren(x, 2)}</span> <span class="b">${S.fmtTerm(b, 2)}</span> = <b>${f2(r.z)}</b>`;
        body.querySelector('.pp').textContent = f3(r.p);
        body.querySelector('.dd').textContent = r.decision ? 'sells' : 'does not sell';
        body.querySelector('.ll').textContent = f3(r.loss);
        body.querySelector('.gg').textContent = f3(r.dz);
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Make the relationships tangible.',
      explain: 'Top: the sigmoid with the current probability. Bottom: the BCE as a function of z for the chosen target y — for y = 1 it falls to the right; for y = 0 it rises. The card computes everything with NN.part09.binaryCase (stable BCE from the logit).',
      experiments: [
        `Start: ${A.name} (x = −2, y = 1): z = 2, p ≈ ${f3(A.p)}, ℓ ≈ ${f3(A.loss)}, gradient ${f3(A.dz)}.`,
        `Set x = 6 (${B.name}): p ≈ ${f3(B.p)}, decision "does not sell", ℓ ≈ ${f3(B.loss)}, gradient ${f3(B.dz)}.`,
        'Now set y = 0 (it did not sell): the loss curve flips; ℓ ≈ 0.127 and the gradient +0.119 — the model was right.',
        'Set b = 0, x = 0: z = 0, p = 0.5, ℓ = ln 2 ≈ 0.693 for either target.',
        'Set w = −2, x = 10, y = 1: z = −19, p ≈ 5.6 × 10⁻⁹ shows as 0, ℓ ≈ 19 (off the chart, reported), gradient ≈ −1. Still finite: the loss is computed from the logit.',
      ],
      ask: 'When is the gradient close to zero? (When p is close to y — confident and right.)',
      mistakes: 'Typing y = 0.5: the slider allows 0 or 1 only, because these are hard labels here (BCE also accepts soft labels in [0, 1]).',
      next: 'A classic implementation bug.',
    },
  });

  /* 15 ─ misconception: double sigmoid */
  Deck.slide(T.misconception({
    title: 'Sigmoid in the layer and in the loss?',
    myth: 'Put a sigmoid on the output layer, then also use “BCE with logits” — more sigmoid, more probability.',
    fact: 'Apply σ <b>once</b>. With a from-logits loss, the output layer is the <b>identity</b>; use σ(z) only to report p.',
    why: 'Twice applied, σ(σ(z)) only ranges from 0.5 to 0.73: the model can never express “unlikely”, and training stalls.',
    spec: {
      id: 'c64-15', objective: 'Avoid applying the sigmoid twice when the loss already works from logits.',
      notes: {
        explain: 'Belief, fact, why. σ(0) = 0.5 and σ(1) ≈ 0.731, so feeding a probability (0…1) into σ again maps it into (0.5, 0.731).',
        math: `σ(σ(−2)) = σ(${f3(B.p)}) ≈ ${f3(Act.sigmoidFn(B.p))}: a 12 % house now reads as 53 % "sells".`,
        why: 'NN.network rejects this configuration: with loss "bce" it requires act "identity" on the output layer and throws a descriptive error otherwise.',
        ask: 'At prediction time, how do we get the probability Ravi sees? (Compute p = σ(z) from the logit, once.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 16 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `A listing’s logit is \\(z = ${K.z}\\). The house sold: \\(\\ct{y} = ${K.y}\\).
      <p style="margin-top:16px">Find \\(\\cy{p}\\), the decision at threshold 0.5, the BCE \\(\\cl{\\ell}\\) and \\(\\partial\\cl{\\ell}/\\partial z\\).</p>`,
    answer: `<div class="math-md" style="line-height:2">\\(\\cy{p} = \\sigma(0) = \\dfrac{1}{1 + e^{0}} = \\cy{${S.fmt(K.p)}}\\)<br>\\(0.5 \\ge 0.5 \\Rightarrow\\) <b>sells</b> (a tie)<br>\\(\\cl{\\ell} = -\\ln 0.5 = \\ln 2 \\approx \\cl{${f3(K.loss)}}\\)<br>\\(\\dfrac{\\partial \\cl{\\ell}}{\\partial z} = \\cy{p} - \\ct{y} = 0.5 - 1 = \\cg{${S.fmt(K.dz)}}\\)</div>`,
    spec: {
      id: 'c64-16', objective: 'Compute p, decision, BCE and gradient for a given logit and target.',
      notes: {
        explain: 'The "no information" case: z = 0.',
        expect: `p = 0.5; decision "sells" by the ≥ convention; ℓ ≈ ${f3(K.loss)}; gradient −0.5.`,
        mistakes: 'Writing ℓ = 0.5 (forgetting the log) or −0.693 (forgetting the minus).',
        next: 'Words and symbols of this chapter.',
      },
    },
  }));

  /* 17 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['the model’s raw score for “yes”', 'logit', 'z = w·x + b', '', 'this chapter'],
      ['how likely a quick sale is', 'probability via sigmoid', 'p = σ(z)', 'c-pred', 'this chapter'],
      ['“promise it” or not', 'threshold, decision', 'p ≥ 0.5 ⇔ z ≥ 0', '', 'this chapter'],
      ['where the answer flips', 'decision boundary', 'z = 0', 'c-act', 'Chapter 28'],
      ['how surprised the model was', 'binary cross-entropy', 'ℓ = −ln p(true)', 'c-loss', 'this chapter'],
    ],
    spec: {
      id: 'c64-17', objective: 'Map story words to binary-classification terms and symbols.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 18 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 64 in four takeaways',
    lines: [
      { h: 'Logit → σ → p', d: 'one output unit, probability in (0, 1)', c: 'act' },
      { h: 'Threshold after', d: 'p ≥ 0.5 ⇔ z ≥ 0: a boundary line', c: 'input' },
      { h: 'BCE = −ln p(true)', d: 'confident mistakes cost the most', c: 'loss' },
      { h: 'Gradient p − y', d: 'computed stably from the logit', c: 'grad' },
    ],
    next: { num: 65, title: 'Multiclass classification', text: 'Flat, villa or plot? Three answers, one of them right: softmax and categorical cross-entropy.' },
    spec: {
      id: 'c64-18', objective: 'Consolidate the chapter and preview Chapter 65.',
      notes: {
        explain: 'Same four outcomes as the objectives.',
        ask: '"What changes if the question has three answers instead of two?" (One probability per class, summing to 1.)',
        next: 'Chapter 65: property types.',
      },
    },
  }));
})();

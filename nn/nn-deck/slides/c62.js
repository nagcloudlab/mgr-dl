/* ===========================================================
   Chapter 62 — Gradient clipping                        (Part 8 · OPTIONAL)
   Story: one bad batch of Ravi's sales produces a gradient of 200 where 2 is normal; a single
   update throws the weight far away. Clipping caps the gradient before the update:
   by value (each component) or by norm (the whole vector, direction kept).
   Numbers: NN.ex.p08.ch62. Maths: NN.part08.clipValue / clipNorm / angleDeg, NN.vector.norm.
   =========================================================== */
(function () {
  const E = NN.ex.p08.ch62, S = NN.scalar, P8 = NN.part08, Vec = NN.vector;
  const f1 = (v) => S.fmt(v, 1), f2 = (v) => S.fmt(v, 2);
  const g = E.g, c = E.c, nrm = Vec.norm(g);
  const CV = P8.clipValue(g, c), CN = P8.clipNorm(g, c);
  const angV = P8.angleDeg(g, CV), angN = P8.angleDeg(g, CN.g);
  const vec = (v) => `(${v.map((x) => S.fmt(x, 2)).join(', ')})`;
  const tvec = (v) => `(${v.map((x) => S.fmt(x, 2).replace('−', '-')).join(',\\ ')})`;
  const SP = E.spike, L = (w) => (w - 3) ** 2;
  const wBad = SP.w - SP.lr * SP.g;
  const SC = P8.clipNorm([SP.g], SP.c), wGood = SP.w - SP.lr * SC.g[0];

  Deck.chapter({ id: 'c62', part: 8, num: 62, title: 'Gradient clipping', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 62, part: 8, partTitle: 'Optimization and stable learning', chapterTitle: 'Gradient clipping', questionStep: 1,
    question: 'Training is going well. Then one odd batch produces a gradient a hundred times larger than usual. What happens to the weights?',
    spec: {
      id: 'c62-01', objective: 'Pose the chapter question: how to protect training from rare, huge gradients.',
      notes: {
        prereq: 'Ch 21–23 (gradient-descent update), Ch 54 (mini-batches), vector length (Part 2).',
        explain: 'Optional chapter. Exploding gradients appear in deep and recurrent networks, and also from a single mislabelled or extreme example in a small batch. Clipping is a cheap safety net.',
        ask: '"What is the update w − ηg when g is 200 and η = 0.1?"',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'See the danger', d: 'one huge gradient, one ruinous step', c: 'loss' },
      { h: 'Clip by value', d: 'cap each component at ±c', c: 'grad' },
      { h: 'Clip by norm', d: 'shrink the whole vector, keep its direction', c: 'grad' },
      { h: 'Know the limits', d: 'clipping treats the symptom, not the cause', c: 'pred' },
    ],
    footnote: 'Optional chapter.',
    spec: {
      id: 'c62-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', next: 'One bad batch.' },
    },
  }));

  /* 3 ─ the step size (Layout A) */
  Deck.slide(T.concept({
    title: 'The step is the learning rate times the gradient',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'learning rate η', val: S.fmt(SP.lr), c: 'z' },
        { lbl: 'gradient g (bad batch)', val: S.fmt(SP.g), c: 'g', step: 1 },
        { lbl: 'step size', val: S.fmt(SP.lr * SP.g), c: 'l', step: 2 },
      ],
      ops: ['×', '='],
      name: 'A tuned η cannot protect against a gradient that is 100 times too large', capStep: 3,
    })}</div>`,
    takeaway: 'η was chosen for gradients of size about 2, not 200.', takeawayStep: 4,
    spec: {
      id: 'c62-03', subtitle: `L(w) = (w − 3)², current weight w = ${SP.w}. The true gradient here is 2(w − 3) = ${S.fmt(2 * (SP.w - 3))}.`,
      objective: 'Explain why a single huge gradient produces a huge update.',
      concepts: ['Exploding gradients'],
      notes: {
        objective: 'Make the danger concrete.',
        explain: `The bowl of Chapters 21–23 again. At w = ${SP.w}, the gradient is −2 and the step 0.1 × 2 = 0.2 would be fine. A corrupted batch gives g = ${SP.g}. The update is 0.1 × 200 = 20 weight units — the whole bowl is only a few units wide.`,
        why: 'In deep or recurrent networks, backpropagation multiplies many factors (Ch 58); a few factors above 1 can make the product explode for one batch.',
        mistakes: 'Lowering η for the whole run to survive rare spikes: every normal step then becomes slow.',
        ask: 'Where does the weight land? (Next slide.)',
        next: 'The damage.',
      },
    },
  }));

  /* 4 ─ the damage (Layout C) */
  Deck.slide(T.derive({
    title: 'One update undoes the training',
    rows: [
      { lhs: '\\cw{w}', rhs: `${SP.w} - ${SP.lr} \\times ${SP.g} = ${S.fmt(wBad).replace('−', '-')}`, why: 'one gradient-descent step' },
      { lhs: 'L \\text{ before}', rhs: `(${SP.w} - 3)^2 = ${S.fmt(L(SP.w))}`, why: '' },
      { lhs: 'L \\text{ after}', rhs: `(${S.fmt(wBad).replace('−', '-')} - 3)^2 = ${S.fmt(L(wBad))}`, why: `${S.fmt(L(wBad) / L(SP.w))} times worse` },
    ],
    result: 'Many later updates are needed just to get back where we were, and Adam’s averages are polluted too.',
    spec: {
      id: 'c62-04', objective: 'Compute the effect of an unclipped huge gradient on the weight and the loss.',
      concepts: ['Exploding gradients'],
      notes: {
        objective: 'See the cost in numbers.',
        explain: 'The weight jumps from 2 to −18, far past the minimum at 3. The loss goes from 1 to 441.',
        math: `w = 2 − 20 = −18; L = (−21)² = 441. With η = 0.1 on this bowl each normal step shrinks the distance to 3 by a factor 0.8, so returning from distance 21 to distance 1 takes about ${Math.ceil(Math.log(1 / 21) / Math.log(0.8))} normal steps.`,
        mistakes: 'Assuming the next steps will "average it out". In a deep network the weights may land in a region where the gradients vanish (ReLU units die) and never recover.',
        ask: 'What if this happened with Adam? (m and v absorb the spike and distort steps for many updates.)',
        next: 'First we need the size of a gradient vector.',
      },
    },
  }));

  /* 5 ─ gradient norm (Layout C) */
  Deck.slide(T.derive({
    title: 'How big is a gradient? Its length (norm)',
    intro: `A model with two weights. This batch gives the gradient g = ${vec(g)}.`,
    rows: [
      { lhs: '\\lVert \\cg{\\mathbf g} \\rVert', rhs: '\\sqrt{g_1^2 + g_2^2}', why: 'Pythagoras: length of the arrow' },
      { lhs: '', rhs: `\\sqrt{${g[0]}^2 + (${S.fmt(g[1]).replace('−', '-')})^2} = \\sqrt{${g[0] ** 2} + ${g[1] ** 2}}`, why: '' },
      { lhs: '', rhs: `\\sqrt{${g[0] ** 2 + g[1] ** 2}} = ${S.fmt(nrm)}`, why: 'one number for the whole gradient' },
    ],
    result: `This gradient has length ${S.fmt(nrm)}. With millions of weights: square every component, add, take the root.`,
    spec: {
      id: 'c62-05', objective: 'Compute the Euclidean norm of a gradient vector.',
      concepts: ['Gradient norm'],
      notes: {
        objective: 'The quantity that clipping by norm controls.',
        explain: 'Each weight has one gradient component. Together they form a vector; its length (L2 norm) measures how big the whole update would be.',
        math: '‖g‖ = √(9 + 16) = √25 = 5. In practice the "global norm" combines every parameter of every layer into one vector.',
        mistakes: 'Adding the components (3 + (−4) = −1) or their absolute values (7) instead of using Pythagoras.',
        ask: 'Norm of (6, 8)? (10.)',
        next: 'Two ways to cap it, first by value.',
      },
    },
  }));

  /* 6 ─ clip by value (Layout C) */
  Deck.slide(T.derive({
    title: `Clip by value: cap each component at ±${c}`,
    rows: [
      { lhs: '\\cg{g_i}', rel: '\\leftarrow', rhs: '\\min\\bigl(\\max(g_i,\\, -c),\\; c\\bigr)', why: 'above c → c; below −c → −c; else unchanged' },
      { lhs: '', rel: '', rhs: `${tvec(g)} \\;\\to\\; ${tvec(CV)}`, why: `c = ${c}: 3 → 2, −4 → −2` },
      { lhs: '\\text{direction change}', rhs: `${f1(angV)}^\\circ`, why: 'the arrow now points elsewhere' },
    ],
    result: `Simple and bounded, but the direction is bent by ${f1(angV)}°.`,
    spec: {
      id: 'c62-06', objective: 'Clip a gradient by value and observe the change of direction.',
      concepts: ['Clip by value'],
      notes: {
        objective: 'The first method.',
        explain: 'Each component is cut into the range [−c, c] separately. The original arrow pointed down-right at slope −4/3; the clipped one points at slope −1.',
        math: `Angle between (3, −4) and (2, −2): cos θ = (6 + 8)/(5 × 2.83) ≈ 0.990 → θ ≈ ${f1(angV)}°. Length after clipping ${f2(Vec.norm(CV))}.`,
        mistakes: 'Thinking clip-by-value keeps the direction. It only does when all components are clipped by the same factor (or none).',
        ask: 'Clip (0.5, −9) by value with c = 2: result? ((0.5, −2): very different direction.)',
        next: 'Clipping by norm keeps the direction.',
      },
    },
  }));

  /* 7 ─ clip by norm (Layout C) */
  Deck.slide(T.derive({
    title: `Clip by norm: shrink the whole vector to length ${c}`,
    rows: [
      { lhs: '\\cg{\\mathbf g}', rel: '\\leftarrow', rhs: '\\cg{\\mathbf g} \\cdot \\dfrac{c}{\\lVert \\cg{\\mathbf g} \\rVert} \\quad \\text{if } \\lVert \\cg{\\mathbf g} \\rVert > c', why: 'otherwise leave g alone' },
      { lhs: '\\text{scale}', rhs: `\\dfrac{${c}}{${S.fmt(nrm)}} = ${S.fmt(CN.scale)}`, why: `‖g‖ = ${S.fmt(nrm)} > ${c}` },
      { lhs: '', rel: '', rhs: `${S.fmt(CN.scale)} \\times ${tvec(g)} = ${tvec(CN.g)}`, why: `length ${S.fmt(Vec.norm(CN.g))}, direction change ${S.fmt(angN, 0)}°` },
    ],
    result: 'Same direction, shorter arrow: the update still points downhill.',
    spec: {
      id: 'c62-07', objective: 'Clip a gradient by its norm and verify the direction is preserved.',
      concepts: ['Clip by norm'],
      notes: {
        objective: 'The method used in practice.',
        explain: 'All components are multiplied by the same factor c/‖g‖, so the arrow keeps its direction and its length becomes exactly c. Gradients already shorter than c are untouched.',
        math: '2/5 = 0.4; 0.4 × 3 = 1.2; 0.4 × (−4) = −1.6; √(1.44 + 2.56) = √4 = 2.',
        mistakes: 'Applying the scale even when ‖g‖ ≤ c — that would enlarge small gradients.',
        ask: 'What happens to g = (0.3, 0.4) with c = 2? (Nothing: its norm 0.5 is below 2.)',
        next: 'Compare both on any gradient.',
      },
    },
  }));

  /* 8 ─ experiment (Layout D) */
  const XE = E.explore;
  Deck.slide({
    id: 'c62-08', type: 'interactive-calculator', tag: 'Try it', title: 'Gradient clipping explorer',
    subtitle: 'Grey dashed: original gradient. Orange: clipped by value (square). Navy: by norm (circle).',
    objective: 'Compare clipping by value and by norm for any gradient and threshold.',
    concepts: ['Clip by value', 'Clip by norm'],
    resetOnEnter: false,
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.05"><svg viewBox="0 0 640 600" style="width:100%;height:540px"></svg></div>
      <div class="col card" style="padding:18px 24px;flex:1.15">
        <div class="calc"></div>
        <div class="io-out" style="margin-top:10px"><div class="label">Clipped gradients</div>
          <div class="row" style="gap:26px">
            <div class="readout"><div class="small muted">‖g‖</div><div class="v nv"></div></div>
            <div class="readout"><div class="small muted">by value</div><div class="v vv c-grad" style="font-size:34px"></div></div>
            <div class="readout"><div class="small muted">by norm</div><div class="v nn c-target" style="font-size:34px"></div></div>
          </div>
          <p class="small muted ang" style="margin:8px 0 0"></p></div>
        <div class="btns no-print" style="margin-top:12px;justify-content:flex-end"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-10.5, 10.5], y: [-10.5, 10.5], box: [90, 20, 520, 520], xticks: [-10, -5, 0, 5, 10], yticks: [-10, -5, 0, 5, 10], xlabel: 'g₁ (gradient for weight 1)', ylabel: 'g₂ (weight 2)' });
      const mk = { op: Plot.arrowMarker(svg, Plot.C.op[0]), grad: Plot.arrowMarker(svg, Plot.C.grad[0]), navy: Plot.arrowMarker(svg, Plot.C.navy[0]) };
      const gl = G.layer();
      const arrow = (v, key, w, dash) => { if (Math.hypot(v[0], v[1]) < 1e-9) return; Plot.el('line', { x1: G.sx(0), y1: G.sy(0), x2: G.sx(v[0]), y2: G.sy(v[1]), stroke: Plot.C[key][0], 'stroke-width': w, 'stroke-dasharray': dash || null, 'marker-end': `url(#${mk[key]})` }, gl); };
      UI.controls(body.querySelector('.calc'), [
        { key: 'g1', name: 'g₁', min: XE.g1.min, max: XE.g1.max, step: XE.g1.step, value: XE.g1.value, color: 'grad', decimals: 1 },
        { key: 'g2', name: 'g₂', min: XE.g2.min, max: XE.g2.max, step: XE.g2.step, value: XE.g2.value, color: 'grad', decimals: 1 },
        { key: 'c', name: 'threshold c', min: XE.c.min, max: XE.c.max, step: XE.c.step, value: XE.c.value, color: 'op', decimals: 1 },
      ], ctx, ({ g1, g2, c: cc }) => {
        const gv = [g1, g2], v = P8.clipValue(gv, cc), n = P8.clipNorm(gv, cc);
        gl.innerHTML = '';
        Plot.el('rect', { x: G.sx(-cc), y: G.sy(cc), width: G.sx(cc) - G.sx(-cc), height: G.sy(-cc) - G.sy(cc), fill: Plot.C.grad[1], 'fill-opacity': 0.6, stroke: Plot.C.grad[0], 'stroke-width': 2, 'stroke-dasharray': '6 5' }, gl);
        Plot.el('circle', { cx: G.sx(0), cy: G.sy(0), r: G.sx(cc) - G.sx(0), fill: 'none', stroke: Plot.C.navy[0], 'stroke-width': 2.5 }, gl);
        arrow(gv, 'op', 4, '9 6'); arrow(v, 'grad', 5); arrow(n.g, 'navy', 5);
        body.querySelector('.nv').textContent = f2(n.norm);
        body.querySelector('.vv').textContent = vec(v);
        body.querySelector('.nn').textContent = vec(n.g);
        body.querySelector('.ang').textContent = n.norm === 0 ? 'A zero gradient: nothing to clip.' : `Direction change: by value ${f1(P8.angleDeg(gv, v))}°, by norm ${f1(P8.angleDeg(gv, n.g))}°.`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Build intuition for the two methods.',
      explain: 'The shaded square holds every vector whose components are within ±c: clipping by value pushes the arrow tip into the square. The circle holds every vector of length at most c: clipping by norm slides the tip along the arrow onto the circle.',
      experiments: [
        `Defaults: g = ${vec([XE.g1.value, XE.g2.value])}, c = ${XE.c.value} (the hand example doubled) → by value ${vec(P8.clipValue([XE.g1.value, XE.g2.value], XE.c.value))}, by norm ${vec(P8.clipNorm([XE.g1.value, XE.g2.value], XE.c.value).g)}. Set g = (3, −4), c = 2 to reproduce the hand calculation.`,
        'Set g = (1, −10): by value gives (1, −2) — the small component now dominates the direction (about 52° bent). By norm keeps it pointing almost straight down.',
        'Set g = (5, 5): both methods agree (direction along the diagonal).',
        'Raise c above ‖g‖: nothing is clipped; all three arrows coincide.',
      ],
      mistakes: 'Choosing c far below the usual gradient norm: then every step is clipped and training becomes "normalised gradient descent" with a fixed step size.',
      ask: 'When do the two methods give the same result? (When the gradient points along a diagonal, or when nothing is clipped.)',
      next: 'Back to the bad batch.',
    },
  });

  /* 9 ─ spike fixed (Layout C) */
  Deck.slide(T.derive({
    title: 'The bad batch, with clipping',
    intro: `Same step as before: w = ${SP.w}, g = ${SP.g}, η = ${SP.lr}. Now clip by norm with c = ${SP.c}.`,
    rows: [
      { lhs: '\\cg{g}', rhs: `${SP.g} \\cdot \\dfrac{${SP.c}}{${SP.g}} = ${S.fmt(SC.g[0])}`, why: `‖g‖ = ${SP.g} > ${SP.c}` },
      { lhs: '\\cw{w}', rhs: `${SP.w} - ${SP.lr} \\times ${S.fmt(SC.g[0])} = ${S.fmt(wGood)}`, why: `step capped at η · c = ${S.fmt(SP.lr * SP.c)}` },
      { lhs: 'L', rhs: `(${S.fmt(wGood)} - 3)^2 = ${S.fmt(L(wGood))}`, why: `instead of ${S.fmt(L(wBad))}` },
    ],
    result: `A small detour (loss ${S.fmt(L(SP.w))} → ${S.fmt(L(wGood))}) instead of a disaster (→ ${S.fmt(L(wBad))}).`,
    spec: {
      id: 'c62-09', objective: 'Apply norm clipping to the bad-batch example and compare the outcome.',
      concepts: ['Clip by norm', 'Exploding gradients'],
      notes: {
        objective: 'Close the story.',
        explain: 'With one weight, the norm is just |g|. Clipping caps the step at η × c = 0.5. The step is still in the wrong direction (the batch was bad) but the damage is bounded.',
        math: `w = 2 − 0.1 × 5 = 1.5; L = (−1.5)² = 2.25 vs 441 unclipped. A normal batch (g = −2, norm 2 < 5) is not affected at all.`,
        mistakes: 'Expecting clipping to make the bad step good — it only makes it small.',
        ask: 'Would a normal gradient of −2 be clipped with c = 5? (No.)',
        next: 'Compare the two methods.',
      },
    },
  }));

  /* 10 ─ comparison */
  const cmp = T.compare({
    title: 'Clip by value or clip by norm?',
    cols: ['', 'By value', 'By norm'],
    rows: [
      ['Rule', 'cap each component at ±c', 'scale g so that ‖g‖ ≤ c'],
      ['Direction', 'can change', 'kept'],
      ['Small gradients', 'components below c untouched', 'untouched if ‖g‖ ≤ c'],
      ['Typical use', 'rare today', 'standard in large networks, c ≈ 1'],
    ],
    reveal: true,
    statement: 'Prefer clipping by norm: it shortens the step without bending it.',
    spec: {
      id: 'c62-10', objective: 'Compare clipping by value with clipping by norm.',
      concepts: ['Clip by value', 'Clip by norm'],
      notes: {
        objective: 'Choose a method and a threshold.',
        explain: 'One row per click. To choose c, log the gradient norm for a while and set c a little above its usual values, so only real spikes are clipped.',
        math: 'Clipping by norm applies to the global norm over all parameters, computed after backpropagation and before the optimizer step.',
        ask: 'Where in the training loop does clipping go? (After backpropagation, before the optimizer update.)',
        next: 'A common belief.',
      },
    },
  });
  Deck.slide(Object.assign(cmp, { html: `<style>[data-id="c62-10"] table.data th{text-align:left}</style>` + cmp.html }));

  /* 11 ─ misconception / limitations */
  Deck.slide(T.misconception({
    title: 'Does clipping cure exploding gradients?',
    myth: 'With clipping switched on, exploding gradients are solved.',
    fact: 'Clipping only limits the <b>size of each step</b>. If spikes are frequent, the real cause is still there.',
    why: 'Look for the cause: a too-large η, bad initialization (Ch 58), unscaled inputs (Ch 59), missing normalisation (Ch 60) or a corrupt example.',
    spec: {
      id: 'c62-11', objective: 'Recognise the limitations of gradient clipping.',
      notes: {
        explain: 'Belief, fact, explanation. Clipping also does nothing for vanishing gradients (too small, not too large).',
        math: 'If every step is clipped, the update is η·c·g/‖g‖: a fixed-length step that ignores how steep the loss is.',
        mistakes: 'Setting c very small "to be safe".',
        ask: 'Your log shows 40% of steps clipped. What do you do? (Raise c or find the cause; such frequent clipping means c is too small or something is wrong.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 12 ─ knowledge check */
  const KQ = { g: [6, 8], c: 5 };
  const KV = P8.clipValue(KQ.g, KQ.c), KN = P8.clipNorm(KQ.g, KQ.c);
  Deck.slide(T.check({
    question: `A gradient g = ${vec(KQ.g)} is clipped with c = ${KQ.c}. What is the result by value, and by norm?`,
    work: `<span class="math-sm" style="font-family:var(--font)">By value: cap each component at ±c.<br>By norm: if \\(\\lVert \\mathbf g \\rVert > c\\), multiply by \\(c / \\lVert \\mathbf g \\rVert\\).</span>`,
    answer: `By value: ${KQ.g[0]} → ${KV[0]}, ${KQ.g[1]} → ${KV[1]}: <b class="c-grad">${vec(KV)}</b><br>\\(\\lVert \\mathbf g \\rVert = \\sqrt{${KQ.g[0] ** 2} + ${KQ.g[1] ** 2}} = ${S.fmt(KN.norm)}\\)<br>By norm: (${KQ.c}/${S.fmt(KN.norm)}) × ${vec(KQ.g)} = <b class="c-target">${vec(KN.g)}</b>`,
    spec: {
      id: 'c62-12', objective: 'Clip a gradient by value and by norm.',
      notes: {
        explain: 'Quick transfer: both methods on one vector.',
        expect: 'By value (5, 5): direction bent. By norm (3, 4): length 5, same direction.',
        mistakes: 'Forgetting the square root (scale 5/100).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 13 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'Clipping vocabulary',
    rows: [
      ['a gradient far larger than usual', 'exploding gradient', '—', 'c-grad', 'this chapter'],
      ['length of the gradient arrow', 'gradient norm (L2)', '\\(\\lVert \\mathbf g \\rVert\\)', 'c-grad', 'this chapter'],
      ['the cap', 'clipping threshold', '\\(c\\)', '', 'this chapter'],
      ['cap each component', 'clip by value', '\\(\\min(\\max(g_i, -c),\\, c)\\)', 'c-grad', 'this chapter'],
      ['shrink the whole vector', 'clip by (global) norm', '\\(\\mathbf g \\cdot c/\\lVert \\mathbf g \\rVert\\)', 'c-grad', 'this chapter'],
    ],
    spec: {
      id: 'c62-13', objective: 'Map the chapter’s ideas to standard names and symbols.',
      notes: { explain: 'One row per click. Frameworks call it e.g. clip_grad_norm or clipnorm.', next: 'Summary of the chapter and of Part 8.' },
    },
  }));

  /* 14 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 62 in four takeaways',
    lines: [
      { h: 'One huge gradient, one huge step', d: `loss ${S.fmt(L(SP.w))} → ${S.fmt(L(wBad))} in a single update`, c: 'loss' },
      { h: 'Clip by value', d: 'each component into [−c, c]; bends direction', c: 'grad' },
      { h: 'Clip by norm', d: 'g · c/‖g‖; keeps direction', c: 'grad' },
      { h: 'A safety net', d: 'not a fix for the cause', c: 'pred' },
    ],
    next: { num: 63, title: 'Regression', text: 'Part 9 begins: we have all the tools to train well. Now, which output and loss for which task? First: predicting numbers.' },
    spec: {
      id: 'c62-14', objective: 'Consolidate the chapter and Part 8, and preview Part 9.',
      notes: {
        explain: 'Reveal the four takeaways. Part 8 recap: momentum and adaptive optimizers (how to step), initialization and scaling (where to start, what to feed), normalisation (keeping activations steady), schedules and clipping (controlling step size over time and in emergencies).',
        ask: '"Ravi predicts a price — a number. What output layer and loss suit that?"',
        next: 'Chapter 63: Regression (Part 9 — tasks and outputs).',
      },
    },
  }));
})();

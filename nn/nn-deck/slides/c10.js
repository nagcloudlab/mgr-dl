/* ===========================================================
   Chapter 10 — Multiple-input neurons               (Part 2 · CORE)
   Story: two houses of the same size but different bedrooms. A one-input neuron cannot tell
   them apart; a neuron with two inputs (size, bedrooms), two independent weights and ONE bias can.
   The sequence (§13) continues in the SAME diagram as Chapters 06–09: row A keeps its positions,
   the second input arrives below.
   Numbers: NN.ex.p02.ch10 (NN.data.examples.twoInput: x = [12, 3], w = [2, 4], b = 6 → 42).
   =========================================================== */
(function () {
  const E = NN.ex.p02.ch10, S = NN.scalar, P2 = NN.part02, C = Plot.C, NS = window.NeuronSeq;
  const TW = E.two, V2 = { x: TW.x, w: TW.w, b: TW.b }, f2 = (v) => S.fmt(v, 2);
  const [c1, c2] = TW.contributions;

  Deck.chapter({ id: 'c10', part: 2, num: 10, title: 'Multiple-input neurons', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 10, part: 2, partTitle: 'The single artificial neuron', chapterTitle: 'Multiple-input neurons', questionStep: 1,
    question: 'Two houses are the same size, but one has more bedrooms. How can one neuron use both facts?',
    spec: {
      id: 'c10-01', objective: 'Pose the chapter question: how does a neuron use more than one input?',
      notes: {
        explain: 'Every neuron so far has had one input. Real prices depend on several features (Chapter 02). Today the neuron grows a second input.',
        ask: '"What would the neuron need for each new input?"',
        expect: 'Its own weight.',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'One weight per input', d: 'each chosen independently', c: 'weight' },
      { h: 'Add the contributions', d: 'w₁x₁ + w₂x₂, then one bias', c: 'bias' },
      { h: 'Write it with Σ', d: 'any number of inputs', c: 'input' },
      { h: 'Read the contributions', d: 'how much each input added', c: 'pred' },
    ],
    footnote: 'Outcome: you can compute a multiple-input neuron by hand and explain each part.',
    spec: {
      id: 'c10-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes.', prereq: 'Chapter 09: the complete single-input neuron. Chapter 02: features.', next: 'The problem with one input.' },
    },
  }));

  /* 3 ─ problem: same size, different bedrooms */
  const SS = E.sameSize, OI = E.oneInput;
  Deck.slide({
    id: 'c10-03', type: 'problem-statement', scene: 'Scene 1', title: 'Same size, different bedrooms',
    subtitle: `Two houses of size ${TW.x[0]}. A one-input neuron sees only the size.`,
    objective: 'See that a one-input neuron must give the same prediction to houses that differ only in another feature.',
    concepts: ['Multiple inputs'],
    html: `
    <table class="data" style="width:100%;font-size:34px">
      <tr><th>house</th><th class="c-input">size</th><th class="c-input">bedrooms</th><th>one input: size only</th><th data-step="2">two inputs</th></tr>
      ${SS.map((r, i) => `<tr><td>${'AB'[i]}</td><td class="c-input">${r.x[0]}</td><td class="c-input">${r.x[1]}</td>
        <td data-step="1">\\(\\cw{${OI.w}} \\times \\cx{${OI.x}} \\cb{${S.fmtTerm(OI.b)}} = \\mathbf{${OI.yhat}}\\)</td>
        <td data-step="2" class="c-pred b">${r.yhat}</td></tr>`).join('')}
    </table>
    <div class="statement" data-step="3" style="margin-top:40px">One input cannot tell these houses apart. Two inputs can.</div>`,
    notes: {
      objective: 'Motivation for more inputs.',
      explain: `Step 1: a neuron that sees only size gives ${OI.yhat} to both houses. Step 2: with bedrooms as a second input (weight 4) they get ${SS[0].yhat} and ${SS[1].yhat}: 2 more bedrooms × 4 = 8 more. Step 3: the conclusion.`,
      math: `Two-input neuron: 2 × 12 + 4 × bedrooms + 6. One-input version: 2 × 12 + 6 = ${OI.yhat}.`,
      ask: 'What other inputs might matter? (Age, distance — Chapter 02’s features.)',
      next: 'Build the two-input neuron, one element per slide.',
    },
  });

  /* 4–9 ─ the neuron sequence continues (same diagram, same positions as Chapters 06–09) */
  const SUB10 = `Scene 1’s house B: size ${TW.x[0]} (1,200 sq. ft.), ${TW.x[1]} bedrooms.`;
  const seq = (o) => Deck.slide(NS.slide(Object.assign({ v: V2, eqStep: 1, takeawayStep: 2, subtitle: SUB10 }, o)));
  seq({
    id: 'c10-04', stage: 'inputs2', title: 'A second input: bedrooms',
    eq: `\\cx{x_1} = ${TW.x[0]} \\text{ (size)} \\qquad \\cx{x_2} = ${TW.x[1]} \\text{ (bedrooms)}`,
    takeaway: 'Each input is a separate number entering the neuron.',
    objective: 'Add a second input to the neuron.', concepts: ['Multiple inputs'],
    notes: {
      explain: 'Row A is unchanged from Chapter 09; the new input x₂ appears below. Subscripts number the inputs: x₁ is size, x₂ is bedrooms. The prediction shows “?” because the neuron is not finished.',
      ask: 'Why not just add 12 + 3? (Different units: 100 sq. ft. vs bedrooms. Each needs its own scale — next slide.)',
      next: 'Its weight.',
    },
  });
  seq({
    id: 'c10-05', stage: 'weights2', title: 'Each input gets its own weight',
    eq: `\\cw{w_1} = ${TW.w[0]} \\qquad \\cw{w_2} = ${TW.w[1]}`,
    takeaway: 'Weights are independent: one per input.',
    objective: 'Give each input an independent weight.', concepts: ['Independent weights'],
    notes: {
      explain: 'w₁ = 2: ₹2 lakh per 100 sq. ft. w₂ = 4: ₹4 lakh per bedroom. Changing one does not change the other.',
      math: 'w₁ and w₂ have different units because x₁ and x₂ do; each product w·x is in ₹ lakh.',
      mistakes: 'Using one shared weight for every input.',
      next: 'Each input’s contribution.',
    },
  });
  seq({
    id: 'c10-06', stage: 'contrib', title: 'Each input contributes separately',
    eq: `\\cw{w_1}\\cx{x_1} = \\cw{${TW.w[0]}} \\times \\cx{${TW.x[0]}} = ${c1} \\qquad \\cw{w_2}\\cx{x_2} = \\cw{${TW.w[1]}} \\times \\cx{${TW.x[1]}} = ${c2}`,
    takeaway: 'A contribution is an input times its own weight.',
    objective: 'Compute each input’s weighted contribution.', concepts: ['Weighted contributions'],
    notes: {
      explain: `Size contributes ${c1} lakh; bedrooms contribute ${c2} lakh. Both arrows lead to the same box.`,
      ask: 'Which input contributes more here? (Size: 24 vs 12 — even though its weight is smaller. Chapter 07’s caution.)',
      next: 'Add them up.',
    },
  });
  seq({
    id: 'c10-07', stage: 'sum', title: 'Add the contributions, then one bias',
    eq: `z = ${c1} + ${c2} \\cb{${S.fmtTerm(TW.b)}} = ${TW.z}`,
    takeaway: 'Many weights, but only one bias per neuron.',
    objective: 'Form the weighted sum and add the single bias.', concepts: ['Weighted sum'],
    notes: {
      explain: `Sum of contributions ${TW.sum}; add the bias ${TW.b}: z = ${TW.z}. The bias box becomes “sum + bias”.`,
      math: 'z = w₁x₁ + w₂x₂ + b. The bias is added once, not once per input.',
      ask: 'If a third input were added, how many biases? (Still one.)',
      next: 'The activation.',
    },
  });
  seq({
    id: 'c10-08', stage: 'activation', title: 'The activation: identity for now',
    eq: `f(z) = z \\qquad f(${TW.z}) = \\cy{${TW.yhat}}`,
    takeaway: 'Identity passes the value through unchanged. Part 5 changes this.',
    objective: 'Place the activation function in the neuron and apply the identity.', concepts: ['Activation (identity)'],
    notes: {
      explain: 'The activation sits between the sum and the prediction. For house prices we use the identity: output = input.',
      why: 'Part 5 replaces it with ReLU, sigmoid and others, which bend the output. The diagram already has a place for it.',
      ask: 'What would f do to a negative z with the identity? (Nothing; −5 stays −5.)',
      next: 'The finished neuron.',
    },
  });
  seq({
    id: 'c10-09', stage: 'complete', title: 'One complete artificial neuron',
    eq: `\\cy{\\hat{y}} = f(\\cw{w_1}\\cx{x_1} + \\cw{w_2}\\cx{x_2} + \\cb{b}) = \\cy{${TW.yhat}}`,
    takeaway: 'Inputs, their weights, one bias, one activation, one prediction.',
    objective: 'Recognise the full multiple-input neuron as one unit.', concepts: ['Multiple-input neuron'],
    notes: {
      explain: 'The dashed frame marks everything that belongs to one neuron. Its parameters: w₁, w₂ and b (3 numbers).',
      ask: 'How many parameters for a neuron with 5 inputs? (5 weights + 1 bias = 6.)',
      next: 'The formula.',
    },
  });

  /* 10 ─ formula */
  Deck.slide(T.formula({
    title: 'The two-input neuron formula',
    tex: '\\cy{\\hat{y}} = \\cw{w_1}\\cx{x_1} + \\cw{w_2}\\cx{x_2} + \\cb{b}',
    legend: [
      { tex: '\\cx{x_1}, \\cx{x_2}', meaning: 'inputs: size (100 sq. ft.), bedrooms' },
      { tex: '\\cw{w_1}, \\cw{w_2}', meaning: 'one weight per input' },
      { tex: '\\cb{b}', meaning: 'one bias for the neuron' },
      { tex: '\\cy{\\hat{y}}', meaning: 'prediction (identity activation)' },
    ],
    reveal: true,
    spec: {
      id: 'c10-10', objective: 'Write the two-input neuron formula and name each symbol.',
      concepts: ['Multiple-input neuron'],
      notes: { explain: 'One legend row per click. Subscripts match an input with its weight.', mistakes: 'Pairing w₁ with x₂.', next: 'Compute it by hand.' },
    },
  }));

  /* 11 ─ manual calculation */
  Deck.slide(T.derive({
    title: 'Computing a two-input prediction',
    intro: `\\(\\cx{x_1} = ${TW.x[0]},\\ \\cx{x_2} = ${TW.x[1]}\\); \\(\\cw{w_1} = ${TW.w[0]},\\ \\cw{w_2} = ${TW.w[1]}\\); \\(\\cb{b} = ${TW.b}\\):`,
    rows: [
      { lhs: '\\cy{\\hat{y}}', rhs: `\\cw{${TW.w[0]}} \\times \\cx{${TW.x[0]}} + \\cw{${TW.w[1]}} \\times \\cx{${TW.x[1]}} + \\cb{${TW.b}}`, why: 'substitute' },
      { lhs: '', rhs: `${c1} + ${c2} + \\cb{${TW.b}}`, why: 'each contribution' },
      { lhs: '', rhs: `${TW.sum} + \\cb{${TW.b}}`, why: 'sum of contributions' },
      { lhs: '', rhs: `\\cy{${TW.yhat}}`, why: 'add the bias (identity)' },
    ],
    result: `₹${TW.yhat} lakh for a 1,200 sq. ft., ${TW.x[1]}-bedroom house.`,
    spec: {
      id: 'c10-11', objective: 'Compute a two-input neuron by hand.',
      concepts: ['Weighted sum'],
      notes: { explain: 'Multiply each pair, add, add the bias.', expect: `${c1}, ${c2}, ${TW.sum}, ${TW.yhat}.`, mistakes: 'Adding the bias twice (6 + 6); multiplying the sum by the bias.', next: 'Any number of inputs.' },
    },
  }));

  /* 12 ─ Σ notation, three features (Deep dive) */
  const T3 = E.three, HH = T3.house;
  Deck.slide(T.derive({
    title: 'Any number of inputs: the Σ notation',
    intro: `\\(\\cy{\\hat{y}} = \\sum_{i=1}^{n} \\cw{w_i}\\cx{x_i} + \\cb{b}\\): add \\(\\cw{w_i}\\cx{x_i}\\) for every input \\(i = 1 \\dots n\\). Synthetic case-study house: size ${HH.size}, ${HH.bedrooms} bedrooms, age ${HH.age} years:`,
    rows: [
      { lhs: '\\cy{\\hat{y}}', rhs: `\\cw{${T3.w[0]}} \\times \\cx{${HH.size}} + \\cw{${T3.w[1]}} \\times \\cx{${HH.bedrooms}} + \\cw{(${S.fmt(T3.w[2])})} \\times \\cx{${HH.age}} + \\cb{${T3.b}}`, why: 'n = 3 inputs' },
      { lhs: '', rhs: `${f2(T3.contributions[0])} + ${f2(T3.contributions[1])} - ${f2(-T3.contributions[2])} + \\cb{${T3.b}}`, why: 'contributions' },
      { lhs: '', rhs: `\\cy{${f2(T3.yhat)}}`, why: `actual sale: ${HH.price}` },
    ],
    result: 'Σ means “add up for every input”: the same rule for 2, 3 or 300 inputs.',
    spec: {
      id: 'c10-12', objective: 'Write a neuron with n inputs using Σ and evaluate it for three features.',
      concepts: ['Weighted sum', 'Multiple-input neuron'],
      notes: {
        objective: 'Generalise with Σ.',
        explain: `Σ (sigma) is shorthand for a sum. These are the case study’s true stage-3 weights [1.6, 4, −0.3] and bias 12. Prediction ${f2(T3.yhat)} vs actual ${HH.price}: real sales include noise (Chapter 03), so even the true rule misses slightly.`,
        math: 'Σᵢ wᵢxᵢ is the dot product w · x of Chapter 12; Chapter 11 introduces the vectors x and w.',
        ask: 'Which input pulls this price down? (Age: −2.4 lakh.)',
        next: 'Contributions for several houses.',
      },
    },
  }));

  /* 13 ─ contributions table */
  const TB = E.table;
  Deck.slide({
    id: 'c10-13', type: 'numerical-example', title: 'Where does each prediction come from?',
    subtitle: `Synthetic case-study houses, weights [${T3.w.map((w) => S.fmt(w)).join(', ')}], one bias ${T3.b}.`,
    objective: 'Read each input’s contribution to several predictions and see the shared bias.',
    concepts: ['Weighted contributions'],
    html: `
    <table class="data" style="width:100%;font-size:30px">
      <tr><th>house</th><th class="c-weight">size × ${T3.w[0]}</th><th class="c-weight">bedrooms × ${T3.w[1]}</th><th class="c-weight">age × (${S.fmt(T3.w[2])})</th><th class="c-bias">bias</th><th class="c-pred" style="text-transform:none">ŷ</th><th>actual</th></tr>
      ${TB.map((t, i) => `<tr ${i ? `data-step="${i}"` : ''}><td>${i + 1}</td>${t.contributions.map((c) => `<td>${f2(c)}</td>`).join('')}<td class="c-bias">${T3.b}</td><td class="c-pred b">${f2(t.yhat)}</td><td>${t.h.price}</td></tr>`).join('')}
    </table>
    <div class="statement" data-step="${TB.length}" style="margin-top:36px">Size contributes most; age always subtracts; the bias is the same for every house.</div>`,
    notes: {
      objective: 'Interpreting contributions.',
      explain: 'One house per click. Read across: three contributions, the same bias, the prediction, the actual sale.',
      math: 'Each ŷ = sum of its row’s contributions + 12. Differences between ŷ and the actual price come from noise in the synthetic sales.',
      ask: 'Which house’s prediction is furthest from its sale? (House 1: 55.22 vs 51.5.)',
      next: 'Your turn on the calculator.',
    },
  });

  /* 14 ─ two-input calculator */
  const CA = E.calc;
  Deck.slide({
    id: 'c10-14', type: 'interactive-calculator', tag: 'Try it', title: 'Two-input neuron calculator',
    subtitle: 'Change any input, weight or the bias. Every box updates.',
    objective: 'Use a live calculator to see how two inputs, two weights and one bias produce the prediction.',
    concepts: ['Multiple-input neuron', 'Independent weights', 'Weighted contributions'],
    html: `
    <style>[data-id="c10-14"] .calc{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 40px}</style>
    <div class="row" style="gap:30px;align-items:center">
      <div style="flex:2;min-width:0"><svg class="nseq" viewBox="${NS.viewBox('activation')}" style="width:100%"></svg></div>
      <div class="card" style="flex:1;min-width:0;padding:14px 22px">
        <div class="eqn math-sm"></div>
        <div class="out" style="font-size:54px;font-weight:700;color:var(--pred);line-height:1.15;margin-top:4px"></div>
        <div class="btns no-print" style="margin-top:6px"><button class="btn reset">Reset</button></div>
      </div>
    </div>
    <div class="calc" style="margin-top:8px"></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('.nseq');
      UI.controls(body.querySelector('.calc'), [
        { key: 'x1', name: 'Size x₁', unit: '100 sq. ft.', min: 0, max: 30, step: 0.5, value: CA.x1, color: 'input', decimals: 2 },
        { key: 'w1', name: 'Weight w₁', min: -3, max: 4, step: 0.05, value: CA.w1, color: 'weight', decimals: 2 },
        { key: 'b', name: 'Bias b', unit: '₹ lakh', min: -20, max: 40, step: 0.5, value: CA.b, color: 'bias', decimals: 2 },
        { key: 'x2', name: 'Bedrooms x₂', min: 0, max: 6, step: 1, value: CA.x2, color: 'input', decimals: 2 },
        { key: 'w2', name: 'Weight w₂', min: -5, max: 10, step: 0.5, value: CA.w2, color: 'weight', decimals: 2 },
      ], ctx, ({ x1, x2, w1, w2, b }) => {
        const n = NS.draw(svg, 'activation', { x: [x1, x2], w: [w1, w2], b }, { hl: [] });
        Deck.tex(body.querySelector('.eqn'), `\\cy{\\hat{y}} = ${f2(n.contributions[0])} ${S.fmtTerm(n.contributions[1], 2)} \\cb{${S.fmtTerm(b, 2)}}`);
        body.querySelector('.out').innerHTML = `${f2(n.yhat)} <span style="font-size:26px">lakh</span>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Explore inputs and parameters together.',
      explain: `Starts at x = [12, 3], w = [2, 4], b = 6: 24 + 12 + 6 = ${TW.yhat}.`,
      experiments: [
        'x₂: 3 → 1: prediction 42 → 34 (Scene 1’s two houses).',
        'w₂ = 0: bedrooms ignored; the neuron becomes the one-input neuron (30).',
        'w₂ = −5: more bedrooms now lower the price — the weight sets the direction.',
        'w₁ = 0 and w₂ = 0: the prediction is the bias alone, 6.',
        'Change b: every contribution stays the same; only the total shifts.',
      ],
      math: 'ŷ = w₁x₁ + w₂x₂ + b. Changing x₂ by 1 changes ŷ by w₂, whatever x₁ is: the inputs act independently (until Part 5 activations).',
      ask: 'Which single change turns 42 into 50? (Two more bedrooms, or w₁ from 2 to 2.67, or b from 6 to 14 …)',
      next: 'A common confusion.',
    },
  });

  /* 15 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does every input need its own bias?',
    myth: 'Two inputs means two biases: one starting value for size, one for bedrooms.',
    fact: 'Each input has its own <b class="c-weight">weight</b>, but the neuron has <b class="c-bias">one bias</b>, added once after the contributions are summed.',
    why: 'Two biases would just add together into one number, so a second bias adds nothing. Parameters = n weights + 1 bias.',
    spec: {
      id: 'c10-15', objective: 'Recognise that a neuron has one weight per input but a single bias.',
      notes: { explain: 'Belief, fact (step 1), why (step 2).', math: '(w₁x₁ + b₁) + (w₂x₂ + b₂) = w₁x₁ + w₂x₂ + (b₁ + b₂): the two biases always act as one.', ask: 'Parameters for 3 inputs? (4.)', next: 'Check yourself.' },
    },
  }));

  /* 16 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `A neuron has \\(\\cw{w_1} = ${K.w[0]},\\ \\cw{w_2} = ${K.w[1]}\\) and \\(\\cb{b} = ${K.b}\\), identity activation.<br>Predict for \\(\\cx{x_1} = ${K.x[0]},\\ \\cx{x_2} = ${K.x[1]}\\). How many parameters does it have?`,
    answer: `\\(\\cw{${K.w[0]}} \\times \\cx{${K.x[0]}} + \\cw{${K.w[1]}} \\times \\cx{${K.x[1]}} + \\cb{${K.b}} = ${K.contributions[0]} + ${K.contributions[1]} + ${K.b} = \\mathbf{${K.yhat}}\\)<br>Parameters: 2 weights + 1 bias = <b>3</b>.`,
    spec: {
      id: 'c10-16', objective: 'Compute a two-input neuron and count its parameters.',
      notes: { explain: 'Give 60 seconds.', expect: `${K.yhat}; 3 parameters.`, mistakes: 'Pairing 1.5 with 2; adding the bias twice (33); counting 4 parameters.', next: 'Bridge.' },
    },
  }));

  /* 17 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From several facts about a house to one neuron',
    rows: [
      ['size, bedrooms, age …', 'inputs (features)', '\\(x_1, x_2, \\dots, x_n\\)', 'c-input', 'Ch 02'],
      ['how much each fact is worth', 'weights', '\\(w_1, w_2, \\dots, w_n\\)', 'c-weight', 'Ch 07'],
      ['what each fact adds', 'contributions', '\\(w_i x_i\\)', 'c-weight', 'this chapter'],
      ['the shared starting price', 'bias', '\\(b\\)', 'c-bias', 'Ch 08'],
      ['add them all up', 'weighted sum', '\\(\\sum w_i x_i + b\\)', '', 'Ch 12: dot product'],
      ['the quoted price', 'prediction', '\\(\\hat{y}\\)', 'c-pred', 'Ch 09'],
    ],
    spec: {
      id: 'c10-17', objective: 'Map the multi-feature story to multiple-input neuron terminology.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 18 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 10 in four takeaways',
    lines: [
      { h: 'One weight per input', d: 'independent multipliers', c: 'weight' },
      { h: 'Contributions add up', d: `${c1} + ${c2} + ${TW.b} = ${TW.yhat}`, c: 'pred' },
      { h: 'One bias, one activation', d: 'identity for now (Part 5)', c: 'bias' },
      { h: 'Σ wᵢxᵢ + b', d: 'the same rule for any number of inputs', c: 'input' },
    ],
    next: { num: 11, title: 'Vectors', text: 'Lists of inputs and weights, x = [12, 3] and w = [2, 4], become vectors.' },
    spec: {
      id: 'c10-18', objective: 'Consolidate the chapter and preview Chapter 11 (Vectors).',
      notes: { explain: 'Reveal the four takeaways.', ask: '"Write x and w for Scene 1’s 3-bedroom house." ([12, 3] and [2, 4].)', next: 'Part 3, Chapter 11: vectors.' },
    },
  }));
})();

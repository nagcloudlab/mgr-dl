/* ===========================================================
   Chapter 72 — Dropout                        (Part 10 · OPTIONAL)
   Story: Ravi's agents must not depend on one colleague always being in the office.
   A hidden layer of six neurons for one house; seeded masks; inverted scaling 1/(1 − p).
   Numbers: NN.ex.p10b.ch72; maths NN.part10b.dropoutMask / dropoutApply.
   =========================================================== */
(function () {
  const S = NN.scalar, P = NN.part10b, X = NN.ex.p10b.ch72, U = window.U10b;
  const A = X.a, N = A.length, sum = (v) => v.reduce((s, x) => s + x, 0);
  const sub = (i) => '₁₂₃₄₅₆₇₈₉'[i];

  /* network diagram: 3 inputs → 6 hidden → 1 output, with a value label beside each hidden neuron */
  const drawNet = (svg, o) => {
    o = o || {};
    const net = UI.network(svg, [3, N, 1], { width: o.width || 880, height: o.height || 560, x0: 160, y0: 4, r: 38, gap: 98, fs: 28,
      names: [['x₁', 'x₂', 'x₃'], A.map((_, i) => `h${sub(i)}`), ['ŷ']] });
    ['size', 'beds', 'age'].forEach((t, i) => { const n = net.nodes[0][i]; Plot.el('text', { x: n.x - 50, y: n.y + 9, 'text-anchor': 'end', 'font-size': 26, fill: Plot.C.input[2], text: t }, svg); });
    const labels = net.nodes[1].map((n) => Plot.el('text', { x: n.x + 54, y: n.y + 9, 'font-size': 26, 'font-weight': 700, fill: Plot.C.act[0], text: '' }, svg));
    const cross = net.nodes[1].map((n) => { const g = Plot.el('g', { opacity: 0 }, svg); const d = 24; Plot.el('path', { d: `M${n.x - d},${n.y - d} L${n.x + d},${n.y + d} M${n.x + d},${n.y - d} L${n.x - d},${n.y + d}`, stroke: Plot.C.loss[0], 'stroke-width': 4 }, g); return g; });
    const set = (mask, text) => {
      net.nodes[1].forEach((n, i) => {
        const off = mask && mask[i] === 0;
        n.circle.setAttribute('stroke', off ? '#9AA3AF' : n.color[0]); n.circle.setAttribute('stroke-dasharray', off ? '6 5' : '');
        n.circle.setAttribute('fill', off ? Plot.C.op[1] : '#fff'); n.label.setAttribute('fill', off ? Plot.MUTED : n.color[2]);
        cross[i].setAttribute('opacity', off ? 1 : 0);
        net.edges[0].forEach((row) => row[i].line.setAttribute('opacity', off ? 0.12 : 1));
        net.edges[1][i][0].line.setAttribute('opacity', off ? 0.12 : 1);
        labels[i].textContent = text ? text(i) : '';
        labels[i].setAttribute('fill', off ? Plot.MUTED : Plot.C.act[2]);
      });
    };
    return { net, set };
  };

  Deck.chapter({ id: 'c72', part: 10, num: 72, title: 'Dropout', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 72, part: 10, partTitle: 'Generalization and model quality', chapterTitle: 'Dropout', questionStep: 1,
    question: 'What if, on every training step, some of the network’s neurons simply did not show up for work?',
    spec: {
      id: 'c72-01', objective: 'Pose the chapter question: can randomly switching neurons off make a network generalize better?',
      notes: {
        prereq: 'Chapter 71: regularization reduces overfitting. Chapters 39–43: a hidden layer and its activations.',
        explain: 'Chapter 71 charged the model for large weights. Dropout attacks overfitting differently, and only networks can use it: during training, each hidden neuron is switched off at random.',
        ask: '"Ravi’s agency has six agents. What goes wrong if every deal depends on one particular pair working together?"',
        expect: 'When one is away, the deal fails. A robust team has agents who can each contribute on their own.',
        next: 'Objectives.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Why neurons co-adapt', d: 'and why that overfits', c: 'act' },
      { h: 'Apply a dropout mask', d: 'keep each neuron with probability 1 − p', c: 'input' },
      { h: 'Scale by 1 / (1 − p)', d: 'inverted dropout keeps the average', c: 'weight' },
      { h: 'Training vs inference', d: 'random masks only while training', c: 'pred' },
    ],
    footnote: 'One house, one hidden layer of six neurons, small numbers.',
    spec: {
      id: 'c72-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Hidden activations (Ch 42–43), expected value as a long-run average (informal).', next: 'The problem: co-adaptation.' },
    },
  }));

  /* 3 ─ problem: co-adaptation */
  Deck.slide({
    id: 'c72-03', type: 'problem-statement', scene: 'Scene 1', title: 'Neurons that only work as a team',
    subtitle: 'Size, bedrooms and age feed six hidden neurons, which feed the price.',
    objective: 'Describe co-adaptation: hidden neurons that rely on each other to fit quirks of the training data.',
    concepts: ['Co-adaptation'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.2"><svg viewBox="0 0 900 570" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Say h₅ is wrong on <b>one</b> training house, and h₂ learns to cancel that error.</p>
        <p class="lead" data-step="2">Together they memorise that house.</p>
        <div class="statement" data-step="3" style="margin-top:34px">Partners in a quirk: <b>co-adaptation</b>.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const { net } = drawNet(svg);
      const pair = [1, 4];
      ctx.onStep((s) => pair.forEach((i) => { const n = net.nodes[1][i]; n.circle.setAttribute('stroke-width', s >= 1 ? 6 : 2.5); n.circle.setAttribute('fill', s >= 1 ? Plot.C.act[1] : '#fff'); }));
      const link = Plot.el('path', { d: `M${net.nodes[1][1].x - 40},${net.nodes[1][1].y} C${net.nodes[1][1].x - 120},${net.nodes[1][1].y + 80} ${net.nodes[1][4].x - 120},${net.nodes[1][4].y - 80} ${net.nodes[1][4].x - 40},${net.nodes[1][4].y}`, fill: 'none', stroke: Plot.C.act[0], 'stroke-width': 3, 'stroke-dasharray': '8 6', 'data-step': 2 }, svg);
      const mid = { x: Math.min(net.nodes[1][1].x, net.nodes[1][4].x) - 104, y: (net.nodes[1][1].y + net.nodes[1][4].y) / 2 };
      Plot.el('text', { x: mid.x, y: mid.y + 8, 'text-anchor': 'end', 'font-size': 22, 'font-weight': 600, fill: Plot.C.act[0], stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke', text: 'partners', 'data-step': 2 }, svg);
      void link;
    },
    notes: {
      objective: 'Name the failure dropout prevents.',
      explain: 'A small network for one house: three features, six hidden neurons, one price. During training, neurons can become partners: one learns a large value that is only correct because another cancels it on a particular training house (step 1). Together they memorise that house (step 2). That joint dependence is co-adaptation (step 3).',
      why: 'Co-adapted neurons fit noise, like the big opposing weights of Chapter 71. On a new house the partnership breaks down.',
      math: 'Hidden activations hⱼ = f(zⱼ), zⱼ = Σᵢ xᵢwᵢⱼ + bⱼ (Chapter 43). The output is ŷ = Σⱼ vⱼhⱼ + c. Co-adaptation means the useful signal lives only in particular combinations of the hⱼ.',
      ask: 'How would a sports coach stop two players from only ever passing to each other? (Train them in random line-ups.)',
      next: 'That is exactly dropout.',
    },
  });

  /* 4 ─ concept: dropout */
  Deck.slide({
    id: 'c72-04', type: 'architecture-diagram', title: 'Dropout: switch neurons off at random',
    subtitle: 'One training step, dropout probability p = 0.5.',
    objective: 'Define dropout as removing each hidden neuron at random, independently, on every training step.',
    concepts: ['Random neuron masking', 'Dropout probability'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.2"><svg viewBox="0 0 900 570" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Each hidden neuron is dropped with probability <b>p</b>.</p>
        <p class="lead" data-step="2">A dropped neuron outputs 0. Its connections do nothing this step.</p>
        <div class="statement" data-step="3" style="margin-top:30px">No neuron can count on any partner.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const d = drawNet(body.querySelector('svg'));
      ctx.onStep((s) => d.set(s >= 1 ? X.mask : null));
      d.set(null);
    },
    notes: {
      objective: 'The definition, on a picture.',
      explain: 'Step 1: this step’s random draw switches off h₂, h₄ and h₆ (crossed out). Step 2: their outputs are 0, so neither their incoming nor their outgoing weights affect this step’s prediction — and they get no gradient this step. Next step, a new random set is dropped.',
      why: 'Because any partner may vanish, every neuron must learn something useful on its own. In effect we train many thinned networks that share weights.',
      math: 'p is the dropout probability (chance of being dropped); 1 − p is the keep probability. Typical p for hidden layers: 0.1 to 0.5. The mask is redrawn independently for every neuron, every sample and every training step.',
      mistakes: 'Thinking dropout removes neurons permanently. It removes them for one step only.',
      next: 'Write the switch as numbers: a mask.',
    },
  });

  /* 5 ─ the mask (Layout B) */
  const row = (lbl, vals, cls, step) => `<tr ${step ? `data-step="${step}"` : ''}><td style="text-align:left" class="b">${lbl}</td>${vals.map((v) => `<td class="${cls || ''}">${v}</td>`).join('')}</tr>`;
  Deck.slide({
    id: 'c72-05', type: 'numerical-example', title: 'The mask: a 1 keeps, a 0 drops',
    subtitle: `Six hidden activations for one house, p = ${X.p}.`,
    objective: 'Represent dropout as an element-wise product of the activations with a random 0/1 mask.',
    concepts: ['Random neuron masking', 'Dropout probability'],
    html: `
    <table class="data" style="width:100%;font-size:34px">
      <tr><th style="text-align:left">Neuron</th>${A.map((_, i) => `<th style="text-transform:none;font-size:24px">h${sub(i)}</th>`).join('')}</tr>
      ${row('activation a', A.map((v) => S.fmt(v, 2)), 'c-act')}
      ${row('mask m', X.mask, 'b', 1)}
      ${row('a × m', A.map((v, i) => S.fmt(v * X.mask[i], 2)), 'c-act b', 2)}
    </table>
    <div class="row" style="margin-top:44px;gap:60px;align-items:baseline">
      <div class="math-md" data-step="1">\\(m_i = \\begin{cases} 1 & \\text{probability } 1-p \\\\ 0 & \\text{probability } p \\end{cases}\\)</div>
      <div class="statement" data-step="3" style="flex:1">Kept neurons pass their value; dropped ones pass 0.</div>
    </div>`,
    notes: {
      objective: 'Turn the picture into arithmetic.',
      explain: 'Row 1: the six activations a = (2, 1, 3, 0.5, 1.5, 2). Step 1: a seeded random draw gives the mask m = (1, 0, 1, 0, 1, 0), same as the previous diagram. Step 2: multiply element by element: (2, 0, 3, 0, 1.5, 0).',
      math: 'mᵢ is a Bernoulli random variable with P(mᵢ = 1) = 1 − p. The masked layer is a ⊙ m (element-wise product, Chapter 37 notation). The draw is seeded (NN.part10b.dropoutMask with seed 6) so every screen shows the same mask; real training draws fresh randomness.',
      mistakes: 'Using the same mask for every sample and step. A fixed mask is just a smaller network, not dropout.',
      ask: 'With p = 0.5 and six neurons, how many are dropped on average? (3. This draw dropped exactly 3, but 1 or 5 are possible.)',
      next: 'A problem appears when we add up what reaches the output.',
    },
  });

  /* 6 ─ the problem: totals shrink */
  const kept = sum(A.map((v, i) => v * X.mask[i]));
  Deck.slide(T.concept({
    title: 'Masking alone makes the signal smaller',
    hero: T.compose({
      terms: [
        { lbl: 'all six neurons', val: S.fmt(X.sum, 2), c: 'a' },
        { lbl: 'after the mask', val: S.fmt(kept, 2), c: 'a', step: 1 },
      ],
      ops: ['→'],
      name: 'Sum of activations reaching the output', tex: '\\textstyle\\sum_i a_i \\quad\\text{vs}\\quad \\sum_i a_i m_i', capStep: 1,
    }),
    takeaway: 'At prediction time all neurons are on, so the output layer would see bigger totals than it trained on.', takeawayStep: 2,
    spec: {
      id: 'c72-06', subtitle: 'The six activations and the mask from the last slide.', objective: 'See that masking reduces the expected input to the next layer, creating a train–inference mismatch.',
      concepts: ['Inverted dropout scaling', 'Training versus inference behaviour'],
      notes: {
        objective: 'Motivate the scaling step.',
        explain: 'All six activations sum to 10. After this mask only 2 + 3 + 1.5 = 6.5 gets through (step 1). On average, with p = 0.5, only half of the total arrives during training — but at inference, when nothing is dropped, the full 10 arrives (step 2).',
        why: 'The output weights would be tuned to "half-sized" inputs and then receive double-sized inputs in use. Predictions would be systematically wrong.',
        math: 'E[Σ aᵢmᵢ] = Σ aᵢ E[mᵢ] = (1 − p) Σ aᵢ = 0.5 × 10 = 5 on average.',
        ask: 'How could we make the training-time total match 10 on average? (Multiply the kept values by 2.)',
        next: 'That is inverted dropout.',
      },
    },
  }));

  /* 7 ─ inverted dropout by hand (products before the sum) */
  Deck.slide({
    id: 'c72-07', type: 'step-calculation', title: 'Inverted dropout: scale the survivors',
    subtitle: `Divide every kept value by 1 − p = ${S.fmt(1 - X.p, 2)}.`,
    objective: 'Apply inverted dropout by hand: mask, then divide by the keep probability.',
    concepts: ['Inverted dropout scaling'],
    html: `
    <table class="data" style="width:100%;font-size:34px">
      <tr><th style="text-align:left">Neuron</th>${A.map((_, i) => `<th style="text-transform:none;font-size:24px">h${sub(i)}</th>`).join('')}<th>Sum</th></tr>
      ${row('a', A.map((v) => S.fmt(v, 2)).concat([S.fmt(X.sum, 2)]), 'c-act')}
      ${row('m', X.mask.concat(['']), 'b')}
      ${row('a × m', A.map((v, i) => S.fmt(v * X.mask[i], 2)).concat([S.fmt(kept, 2)]), '', 1)}
      ${row(`÷ ${S.fmt(1 - X.p, 2)}`, X.scaled.map((v) => S.fmt(v, 2)).concat([S.fmt(X.scaledSum, 2)]), 'c-act b', 2)}
    </table>
    <div class="row" style="margin-top:40px;gap:60px;align-items:center">
      <div class="math-lg" data-step="3">\\(\\tilde a_i = \\dfrac{a_i\\, m_i}{1-p}\\)</div>
      <div class="statement" data-step="4" style="flex:1">This step’s total is ${S.fmt(X.scaledSum, 2)}, not ${S.fmt(X.sum, 2)} — but it is right <b>on average</b>.</div>
    </div>`,
    notes: {
      objective: 'One complete inverted-dropout calculation, products before the sum.',
      explain: 'Step 1: the masked values (2, 0, 3, 0, 1.5, 0), total 6.5. Step 2: divide each by 0.5, i.e. double them: (4, 0, 6, 0, 3, 0), total 13. Step 3: the formula. Step 4: one step’s total is not 10 — it is random — but averaged over many masks it is 10 (next slides).',
      math: 'ãᵢ = aᵢmᵢ/(1 − p). With p = 0.5 the scale factor is 1/(1 − p) = 2; with p = 0.2 it is 1.25.',
      mistakes: 'Dividing by p instead of 1 − p (with p = 0.5 they coincide — check with p = 0.2!). Scaling the dropped values too (0 stays 0 anyway).',
      expect: 'ã = (4, 0, 6, 0, 3, 0); total 13.',
      whiteboard: 'Write a, m, a × m, ÷ 0.5 as four rows; add each row.',
      next: 'Why exactly 1 − p?',
    },
  });

  /* 8 ─ why 1/(1−p): expectation (Layout C) */
  Deck.slide(T.derive({
    title: 'Why divide by 1 − p? The average is restored',
    intro: 'Average the scaled value of one neuron over many masks. \\(\\mathbb{E}[\\,\\cdot\\,]\\) means “the average over many random masks”.',
    rows: [
      { lhs: '\\mathbb{E}[\\tilde a_i]', rhs: '(1-p)\\cdot\\dfrac{a_i \\cdot 1}{1-p} \\;+\\; p \\cdot \\dfrac{a_i \\cdot 0}{1-p}', why: 'kept with probability 1 − p, dropped with probability p' },
      { lhs: '', rhs: 'a_i + 0', why: 'the (1 − p) cancels' },
      { lhs: '', rhs: 'a_i', why: 'same as with no dropout' },
      { lhs: '\\mathbb{E}\\big[\\textstyle\\sum_i \\tilde a_i\\big]', rhs: `\\textstyle\\sum_i a_i = ${S.fmt(X.sum, 2)}`, why: 'averages add up' },
    ],
    result: 'On average, the output layer sees exactly what it will see at inference.',
    spec: {
      id: 'c72-08', objective: 'Show that inverted scaling makes the expected training activation equal to the inference activation.',
      concepts: ['Inverted dropout scaling'],
      notes: {
        objective: 'Justify the scale factor with a two-line expectation.',
        prereq: 'Expected value as a probability-weighted average: E[X] = Σ (value × probability).',
        explain: 'A neuron’s scaled value is aᵢ/(1 − p) with probability 1 − p and 0 with probability p. Weighted average: (1 − p) × aᵢ/(1 − p) + p × 0 = aᵢ. Summing over neurons: the expected total is 10.',
        math: '𝔼 means "expected value": the long-run average over many random masks. Linearity: 𝔼[Σ ãᵢ] = Σ 𝔼[ãᵢ].',
        ask: 'With p = 0.2, what are the two possible values of ã for a = 4? (5 with probability 0.8, 0 with probability 0.2. Average 4.)',
        next: 'Watch the average settle over several training steps.',
      },
    },
  }));

  /* 9 ─ player: five steps, five masks */
  Deck.slide({
    id: 'c72-09', type: 'animation', title: 'A new mask on every training step',
    subtitle: 'Same house; only the random mask changes. Beside each kept neuron: value → scaled value.',
    objective: 'See that each training step uses a different mask and that the scaled totals vary around the inference total.',
    concepts: ['Random neuron masking', 'Inverted dropout scaling'],
    resetOnEnter: false,
    html: `
    <div class="row" style="gap:40px;align-items:center">
      <div style="flex:1.15"><svg viewBox="0 0 900 570" style="width:100%"></svg></div>
      <div class="col">
        <table class="data compact hist" style="width:100%"><tr><th style="text-align:left">Step</th><th style="text-align:left">Mask</th><th>Scaled sum</th></tr></table>
        <div class="result" style="margin-top:14px">Running average <b class="avg c-act"></b></div>
        <div class="ply" style="margin-top:18px"></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const d = drawNet(body.querySelector('svg'));
      const tab = body.querySelector('.hist'), rows = X.masks.map(() => tab.insertRow());
      UI.player(body.querySelector('.ply'), X.masks.length, (k) => {
        const m = k ? X.masks[k - 1] : null, sc = m ? P.dropoutApply(A, m, X.p) : null;
        d.set(m, (i) => (m ? (m[i] ? `${S.fmt(A[i], 2)} → ${S.fmt(sc[i], 2)}` : '0') : S.fmt(A[i], 2)));
        rows.forEach((r, j) => { r.innerHTML = j < k ? `<td style="text-align:left">${j + 1}</td><td style="text-align:left" class="mono">${X.masks[j].join(' ')}</td><td class="c-act b">${S.fmt(X.stepSums[j], 2)}</td>` : `<td style="text-align:left" class="muted">${j + 1}</td><td></td><td></td>`; });
        body.querySelector('.avg').textContent = k ? S.fmt(sum(X.stepSums.slice(0, k)) / k, 2) : '—';
      }, ctx);
    },
    notes: {
      objective: 'Make the randomness and its average visible.',
      explain: 'Press Next for each training step. Each step draws a new mask (seeds 6, 7, 28, 34, 47), shows which neurons are off, and the scaled values beside the active ones. Scaled sums: 13, 10, 9, 10, 12. Running average after five steps: 10.8 — close to 10, and closer with more steps.',
      math: 'Each scaled sum is Σ aᵢmᵢ/(1 − p). Averages: 13; 11.5; 10.67; 10.5; 10.8.',
      experiments: ['Step through all five masks and read the running average.', 'Play at 0.5× and ask learners to predict which neurons survive (they cannot — that is the point).'],
      ask: 'Why does the average not equal 10 exactly after five steps? (Five random draws; the average converges only in the long run.)',
      next: 'Change p and the seed yourself.',
    },
  });

  /* 10 ─ experiment (Layout D) */
  Deck.slide({
    id: 'c72-10', type: 'interactive-calculator', tag: 'Try it', title: 'Dropout simulator',
    subtitle: 'Choose the dropout probability p, then flip through training steps to see different random masks.',
    objective: 'Explore how p changes the mask, the scale factor and the variability of the layer’s output, while the average stays fixed.',
    concepts: ['Dropout probability', 'Inverted dropout scaling'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.15"><svg viewBox="0 0 900 570" style="width:100%"></svg></div>
      <div class="col">
        <div class="card" style="padding:16px 24px">
          <div class="calc"></div>
          <div class="row" style="gap:26px;margin-top:6px">
            <div class="readout"><div class="label">Scale 1/(1 − p)</div><div class="v sc" style="font-size:42px"></div></div>
            <div class="readout"><div class="label">This step’s sum</div><div class="v su" style="font-size:42px;color:var(--act)"></div></div>
          </div>
          <div class="readout" style="margin-top:8px"><div class="label">Average over ${X.average.draws} masks</div><div class="v av" style="font-size:42px;color:var(--act)"></div></div>
          <div class="btns" style="margin-top:10px"><button class="btn reset">Reset</button></div>
        </div>
        <p class="note fb" style="margin-top:12px"></p>
      </div>
    </div>`,
    mount(body, ctx) {
      const d = drawNet(body.querySelector('svg'));
      UI.controls(body.querySelector('.calc'), [
        { key: 'p', name: 'Dropout probability p', min: 0, max: 0.9, step: 0.05, value: X.p, color: 'act', decimals: 2 },
        { key: 'seed', name: 'Which training step', hint: '(a new random mask)', min: 1, max: 50, step: 1, value: X.seed, color: 'navy', decimals: 0 },
      ], ctx, ({ p, seed }) => {
        const m = P.dropoutMask(N, p, Math.round(seed)), sc = P.dropoutApply(A, m, p);
        d.set(m, (i) => (m[i] ? `${S.fmt(A[i], 2)} → ${S.fmt(sc[i], 2)}` : '0'));
        body.querySelector('.sc').textContent = S.fmt(1 / (1 - p), 2);
        body.querySelector('.su').textContent = S.fmt(sum(sc), 2);
        body.querySelector('.av').textContent = S.fmt(X.meanOf(p, X.average.draws), 2);
        const off = m.filter((v) => !v).length;
        body.querySelector('.fb').textContent = p === 0 ? 'p = 0: nothing is dropped — this is the inference network.' : off === N ? 'Every neuron dropped this step: the output layer gets nothing. Rare, but possible.' : `${off} of ${N} neurons dropped. The single-step sum moves; the long-run average stays near ${S.fmt(X.sum, 2)}.`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Feel the role of p.',
      explain: 'Top control: dropout probability p. Second: the seed, i.e. which random step we are looking at. The diagram shows the mask and each kept neuron’s value before → after scaling. Readouts: the scale factor, this step’s total, and the average total over 2,000 seeded masks (computed with the same functions).',
      experiments: [
        'p = 0.5, seed 6: neurons 2, 4, 6 off; sum 13; average ≈ 10.',
        'Change the seed 6 → 7 → 8: different masks, sums 10 and 6; the average stays ≈ 10.',
        'p = 0: nothing dropped, scale 1, sum exactly 10 — inference behaviour.',
        'p = 0.9: scale 10; most steps keep one or zero neurons; single sums jump between 0 and 30, average still ≈ 10. Too much noise to learn from.',
        'Type 1 into p: rejected (p must be below 1, otherwise we would divide by 0).',
      ],
      why: 'Larger p → stronger regularization but noisier training. The mean is preserved for every p, the variance grows.',
      next: 'What changes when the model is used for real?',
    },
  });

  /* 11 ─ training vs inference */
  Deck.slide(T.compare({
    title: 'Training versus inference',
    cols: ['', 'Training', 'Inference (prediction)'],
    rows: [
      ['Mask', 'new random mask every step', 'none — every neuron on'],
      ['Scaling', 'kept values × 1/(1 − p)', 'none'],
      ['Output for the same house', 'random, right on average', 'deterministic'],
      ['This example’s sum', `13, 10, 9, 10, 12, …`, `<b class="c-act">${S.fmt(X.sum, 2)}</b>`],
    ],
    reveal: true,
    statement: 'Dropout is switched off when Ravi prices a customer’s house.',
    spec: {
      id: 'c72-11', objective: 'Contrast dropout’s behaviour during training and during inference.',
      concepts: ['Training versus inference behaviour'],
      notes: {
        explain: 'One row per click. Because the scaling happens during training ("inverted" dropout), the inference network needs no change at all: use the trained weights as they are.',
        math: 'Original (non-inverted) dropout instead multiplied the weights by (1 − p) at inference. Inverted dropout moves that correction into training, which is what modern libraries do.',
        mistakes: 'Forgetting to switch dropout off for evaluation: validation loss then becomes noisy and too high. Frameworks call this "train mode" versus "eval mode".',
        ask: 'Should dropout be active when computing validation loss? (No — validation measures the inference model.)',
        next: 'A tempting misunderstanding.',
      },
    },
  }));

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does dropout shrink the network?',
    myth: 'Dropout removes neurons, so the final network is smaller.',
    fact: 'Every neuron is kept. Each is only <b>skipped on some training steps</b>; at inference all six work together.',
    why: 'Each training step trains a smaller version of the network, but they all share the same weights. At inference the full network combines what they learned.',
    spec: {
      id: 'c72-12', objective: 'Correct the belief that dropout permanently removes neurons or parameters.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2).',
        misconception: 'Also: "dropout must be used on every layer". It is usually applied to hidden layers only — never to the output of a regression network.',
        ask: 'How many parameters does the network have after training with dropout? (Exactly as many as before.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const CK = X.check;
  Deck.slide(T.check({
    question: `Activations \\(a = (${CK.a.join(', ')})\\), mask \\(m = (${CK.mask.join(', ')})\\), dropout probability \\(p = ${CK.p}\\).<br>What does inverted dropout pass on during training?`,
    work: `<div class="math-sm">\\(a \\times m = (\\,?,\\ ?\\,)\\)<br>\\(\\text{then divide by } 1 - p = \\;?\\)</div>`,
    answer: `<div class="math-sm" style="line-height:1.7">\\(a \\times m = (${CK.a.map((v, i) => v * CK.mask[i]).join(',\\ ')})\\)<br>\\(1 - p = 1 - ${CK.p} = ${S.fmt(1 - CK.p, 2)}\\)<br>\\((${CK.a.map((v, i) => v * CK.mask[i]).join(',\\ ')}) \\div ${S.fmt(1 - CK.p, 2)} = \\ca{(${CK.out.map((v) => S.fmt(v, 2)).join(',\\ ')})}\\)</div><div class="small" style="margin-top:8px">At inference: (${CK.a.join(', ')}) unchanged.</div>`,
    spec: {
      id: 'c72-13', objective: 'Apply inverted dropout to a new example, including a keep probability other than 0.5.',
      notes: {
        action: '30 seconds, then reveal.',
        expect: '(4, 0) ÷ 0.8 = (5, 0).',
        mistakes: 'Dividing by p = 0.2 (gives 20); multiplying by 0.8 (gives 3.2).',
        next: 'Words and symbols.',
      },
    },
  }));

  /* 14 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['agents relying on one partner', 'co-adaptation', '—', '', 'this chapter'],
      ['who is absent this step', 'dropout mask', '\\(m_i \\in \\{0, 1\\}\\)', '', 'this chapter'],
      ['chance of being absent', 'dropout probability', '\\(p\\)', '', 'this chapter'],
      ['make up for the absent', 'inverted dropout scaling', '\\(a_i m_i / (1 - p)\\)', 'c-act', 'this chapter'],
      ['long-run average', 'expected value', '\\(\\mathbb{E}[\\,\\cdot\\,]\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c72-14', objective: 'Map story words to dropout terms and symbols.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 72 in four takeaways',
    lines: [
      { h: 'Stop co-adaptation', d: 'no neuron can rely on a partner', c: 'act' },
      { h: 'Random 0/1 mask', d: 'drop each neuron with probability p', c: 'input' },
      { h: 'Divide by 1 − p', d: 'the average is unchanged', c: 'weight' },
      { h: 'Training only', d: 'inference uses every neuron, unscaled', c: 'pred' },
    ],
    next: { num: 73, title: 'Early stopping', text: 'The simplest regularizer of all: stop training when validation loss stops improving.' },
    spec: {
      id: 'c72-15', objective: 'Consolidate the chapter and preview Chapter 73.',
      notes: {
        explain: 'Reveal the takeaways in the order of the objectives.',
        ask: '"Why must the scaling be 1/(1 − p) and not 1/p?" (The kept fraction is 1 − p.)',
        next: 'Chapter 73: watch training and validation loss over a real training run and stop at the right moment.',
      },
    },
  }));
})();

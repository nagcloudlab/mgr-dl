/* ===========================================================
   Chapter 24 — Samples, batches, iterations and epochs   (Part 4 · How a neuron learns · CORE)
   Ravi now has 20 noisy sales (Stage 2). How many of them feed each update?
   Counting rules: steps per epoch = ⌈n / B⌉ (the last batch may be incomplete),
   total updates = steps per epoch × epochs.
   Numbers: NN.ex.p04.ch24. Counting: NN.part04.batchSizes / stepsPerEpoch / totalUpdates / epochOrder.
   =========================================================== */
(function () {
  const S = NN.scalar, P = NN.part04, P4E = NN.ex.p04, E = P4E.ch24, P4 = window.P4;
  const D = E.data, SM = E.small, BIG = E.big, K = E.check;
  const PAL = ['input', 'weight', 'pred', 'grad', 'bias', 'act'];   // batch colours, cycled

  Deck.chapter({ id: 'c24', part: 4, num: 24, title: 'Samples, batches, iterations and epochs', complete: true });

  /* a strip of n cells for one epoch: cell k holds sample order[k]; batches coloured in turn */
  const strip = (svg, o) => {
    const { n, B, order, x, y, w, h, current, labels } = o;
    const g = Plot.el('g', {}, svg), cw = w / n, sizes = P.batchSizes(n, B);
    let k = 0;
    sizes.forEach((sz, bi) => {
      const c = Plot.C[PAL[bi % PAL.length]], dim = current != null && bi !== current;
      Plot.el('rect', { x: x + k * cw + 1, y, width: sz * cw - 2, height: h, rx: Math.min(8, cw / 3), fill: c[1], stroke: c[0], 'stroke-width': current === bi ? 4 : 2, opacity: dim ? 0.35 : 1 }, g);
      if (labels && cw >= 42) for (let j = 0; j < sz; j++) P4.text(g, x + (k + j + 0.5) * cw, y + h / 2 + 8, String(order[k + j] + 1), { fs: 22, fill: c[2], halo: false, bold: false });
      k += sz;
    });
    return g;
  };

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 24, part: 4, partTitle: 'How a neuron learns', chapterTitle: 'Samples, batches, iterations and epochs', questionStep: 1,
    question: 'Ravi now has 20 sales. Should every update look at all 20, at one, or at a handful — and how do we count the steps?',
    spec: {
      id: 'c24-01', objective: 'Pose the chapter question: how is the data fed to gradient descent and how are updates counted?',
      notes: {
        prereq: 'Chapter 22: an update from ONE house and full-batch updates from all FIVE houses.',
        explain: 'Vocabulary chapter with exact counting. The words sample, batch, iteration and epoch appear in every training log; learners must be able to compute them.',
        ask: '"If you train for 10 epochs, how many updates happen?" (It depends — on what? That is today.)',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Sample and batch', d: 'one row, and a group of rows for one update', c: 'input' },
      { h: 'Iteration and epoch', d: 'one update, and one full pass', c: 'weight' },
      { h: 'Steps per epoch', d: 'including an incomplete last batch', c: 'grad' },
      { h: 'Total updates', d: 'steps per epoch × epochs', c: 'pred' },
    ],
    footnote: 'Outcome: you can compute steps per epoch and total updates for any dataset size, batch size and epoch count.',
    spec: {
      id: 'c24-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', next: 'Ravi\'s bigger dataset.' },
    },
  }));

  /* 3 ─ the problem: 20 noisy sales (Layout B, graph) */
  Deck.slide({
    id: 'c24-03', type: 'problem-statement', scene: 'Stage 2', title: 'Twenty sales, and they are noisy',
    subtitle: 'Ravi’s next 20 sales (made up for this course). Noisy: they scatter around a line instead of sitting on it.',
    objective: 'Recognise that with more data we must decide how many samples feed each update.',
    concepts: ['Training sample', 'Entire dataset'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.1"><svg viewBox="0 0 760 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Each dot is one <b class="c-input">training sample</b>: a size and a price.</p>
        <p class="lead" data-step="1">All ${D.rows.length} together are the <b>entire dataset</b>.</p>
        <div class="statement" data-step="2" style="margin-top:30px">Use all of them per update, or a few at a time?</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 30], y: [0, 80], box: [100, 20, 620, 420], xticks: [0, 10, 20, 30], yticks: [0, 20, 40, 60, 80], xlabel: 'size (100 sq. ft.)', ylabel: 'price (₹ lakh)', fs: 24 });
      D.rows.forEach((r) => P4.dot(G, r.size, r.price, Plot.C.input[0], 8, G.over));
    },
    notes: {
      objective: 'Motivate batching.',
      explain: 'Stage 2 of the case study: 20 synthetic sales generated from price = 2 × size + 10 plus noise (σ = 4). The points no longer sit on one line.',
      why: 'With 20 rows (or 20 million), computing the gradient over everything for every update can be expensive. Using fewer rows per update is cheaper but noisier (Chapter 25).',
      ask: 'What would Ravi do with 1 million sales? (He cannot afford to look at all of them for every small step.)',
      next: 'Define the units: sample, batch.',
    },
  });

  /* 4 ─ sample, batch, batch size (Layout A with a strip) */
  const ORDER0 = P.epochOrder(SM.n, null);
  Deck.slide({
    id: 'c24-04', type: 'concept', title: 'Sample, batch and batch size',
    subtitle: `The ${SM.n} sales in a row; batch size B = ${SM.B}.`,
    objective: 'Define a batch and the batch size and split a dataset into batches.',
    concepts: ['Training sample', 'Batch and batch size'],
    html: `<svg viewBox="0 0 1720 300" style="width:100%"></svg>
    <div class="row" style="gap:60px;margin-top:20px">
      <p class="lead" data-step="1"><b>Batch</b>: the samples used for <b>one</b> update.</p>
      <p class="lead" data-step="2"><b>Batch size B</b>: how many samples a batch holds.</p>
    </div>
    <div class="statement" data-step="3" style="margin-top:20px">${SM.n} = ${SM.sizes.join(' + ')}: the last batch has only ${SM.sizes[SM.sizes.length - 1]}.</div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const plain = Plot.el('g', {}, svg);
      for (let i = 0; i < SM.n; i++) {
        Plot.el('rect', { x: 20 + i * 84 + 1, y: 90, width: 82, height: 90, rx: 8, fill: Plot.C.op[1], stroke: Plot.C.op[0], 'stroke-width': 2 }, plain);
        P4.text(plain, 20 + (i + 0.5) * 84, 143, String(i + 1), { fs: 24, halo: false, bold: false });
      }
      const col = Plot.el('g', {}, svg); strip(col, { n: SM.n, B: SM.B, order: ORDER0, x: 20, y: 90, w: 1680, h: 90, labels: true });
      let k = 0; SM.sizes.forEach((sz, bi) => { P4.text(col, 20 + (k + sz / 2) * 84, 240, `batch ${bi + 1}: ${sz}`, { fs: 26, fill: Plot.C[PAL[bi]][2] }); k += sz; });
      P4.text(svg, 20, 50, 'sample number', { anchor: 'start', fs: 24, bold: false, fill: Plot.C.op[2] });
      ctx.onStep((s) => { const on = ctx.print || s >= 1; col.style.display = on ? '' : 'none'; plain.style.display = on ? 'none' : ''; });
    },
    notes: {
      objective: 'Batch = one update\'s worth of data.',
      explain: 'Twenty boxes, one per sale. Click 1: cut them into batches of 8. Click 2: name B. Click 3: 8 + 8 = 16, so the third batch gets only the remaining 4 — an incomplete final batch.',
      math: 'For n samples and batch size B: ⌊n / B⌋ full batches, plus one batch of n mod B samples if n mod B ≠ 0 (NN.part04.batchSizes).',
      mistakes: 'Throwing the last 4 samples away silently. Some libraries can drop the last batch (e.g. a drop_last option), but by default it is kept.',
      next: 'One update per batch: an iteration.',
    },
  });

  /* 5 ─ iteration and epoch (formula/definitions, Layout C) */
  Deck.slide(T.compare({
    title: 'Iteration and epoch',
    cols: ['Word', 'Meaning', `Ravi, B = ${SM.B}`],
    rows: [
      ['<b class="c-input">sample</b>', 'one row: (size, price)', `${SM.n} in the dataset`],
      ['<b class="c-weight">batch</b>', 'the samples used for one update', `sizes ${SM.sizes.join(', ')}`],
      ['<b class="c-grad">iteration (step)</b>', 'one batch → one gradient → one update', `${SM.steps} per pass`],
      ['<b class="c-pred">epoch</b>', 'every sample used exactly once', `${SM.steps} iterations`],
    ],
    reveal: true,
    statement: 'An epoch is made of iterations; an iteration is one update.<style>[data-id="c24-05"] table.data th { text-align: left; }</style>',
    spec: {
      id: 'c24-05', objective: 'Define iteration and epoch and relate them to batches.',
      concepts: ['Iteration', 'Epoch', 'Epoch versus iteration'],
      notes: {
        objective: 'The four words, nested.',
        explain: 'One row per click. Sample ⊂ batch ⊂ epoch. An iteration processes one batch and makes ONE update of w and b.',
        math: 'Iteration = step = parameter update (synonyms in this course).',
        mistakes: 'Saying "epoch" when meaning "iteration" — training logs print both, and they differ by a factor of steps-per-epoch.',
        next: 'Count the iterations.',
      },
    },
  }));

  /* 6 ─ steps per epoch (Layout C) */
  Deck.slide(T.derive({
    title: 'Steps per epoch',
    intro: `\\(n = ${SM.n}\\) samples, batch size \\(B = ${SM.B}\\). The brackets \\(\\lceil\\;\\rceil\\) mean “round up”.`,
    rows: [
      { lhs: 'n / B', rhs: `${SM.n} / ${SM.B} = ${S.fmt(SM.n / SM.B)}`, why: 'not a whole number' },
      { lhs: '\\text{full batches}', rhs: `${Math.floor(SM.n / SM.B)} \\text{ of } ${SM.B} = ${Math.floor(SM.n / SM.B) * SM.B}`, why: 'round down' },
      { lhs: '\\text{leftover}', rhs: `${SM.n} - ${Math.floor(SM.n / SM.B) * SM.B} = ${SM.n % SM.B}`, why: 'one incomplete batch' },
      { lhs: '\\text{steps}', rhs: `\\lceil ${SM.n} / ${SM.B} \\rceil = ${SM.steps}`, why: 'round UP' },
    ],
    result: `Steps per epoch = ⌈n / B⌉ = ${SM.steps}.`,
    spec: {
      id: 'c24-06', objective: 'Compute the number of steps per epoch, including an incomplete final batch.',
      concepts: ['Steps per epoch (with incomplete final batch)'],
      notes: {
        objective: 'The ceiling rule.',
        explain: '20 / 8 = 2.5. Two full batches use 16 samples; the remaining 4 form a third, smaller batch. So 3 steps, not 2 and not 2.5.',
        math: 'steps per epoch = ⌈n / B⌉ (ceiling: round up). If B divides n exactly, it is just n / B. NN.part04.stepsPerEpoch(20, 8) = 3.',
        expect: '3.',
        mistakes: 'Rounding 2.5 to the nearest whole number (2 or 3 by luck) instead of always up: 21 / 8 = 2.625 also needs 3 steps, 17 / 8 = 2.125 also needs 3.',
        ask: 'n = 17, B = 8? (⌈2.125⌉ = 3: sizes 8, 8, 1.)',
        next: 'Total updates.',
      },
    },
  }));

  /* 7 ─ total updates (composition) */
  Deck.slide(T.concept({
    title: 'Total parameter updates',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'steps per epoch', val: String(SM.steps), c: 'g' },
        { lbl: 'epochs', val: String(SM.E), c: 'w', step: 1 },
        { lbl: 'total updates', val: String(SM.total), c: 'y', step: 2 },
      ],
      ops: ['×', '='],
      tex: `\\text{updates} = \\lceil n/B \\rceil \\times E = \\lceil ${SM.n}/${SM.B} \\rceil \\times ${SM.E} = ${SM.total}`, capStep: 2,
    })}</div>`,
    takeaway: `${SM.E} epochs = ${SM.total} changes to w and b.`, takeawayStep: 3,
    spec: {
      id: 'c24-07', objective: 'Compute the total number of parameter updates from steps per epoch and epochs.',
      concepts: ['Parameter updates per epoch', 'Epoch versus iteration'],
      notes: {
        objective: 'Multiply.',
        explain: 'Each epoch makes 3 updates; 3 epochs make 9. w and b change 9 times in total.',
        math: 'Total updates = ⌈n / B⌉ × E (NN.part04.totalUpdates). Every sample contributes to exactly E of those updates.',
        expect: '9.',
        next: 'A realistic size.',
      },
    },
  }));

  /* 8 ─ bigger example (Layout C) */
  Deck.slide(T.derive({
    title: 'A realistic dataset',
    intro: `\\(n = ${BIG.n.toLocaleString('en-IN').replace(',', '{,}')}\\), \\(B = ${BIG.B}\\), \\(E = ${BIG.E}\\) epochs:`,
    rows: [
      { lhs: 'n / B', rhs: `${BIG.n} / ${BIG.B} = ${S.fmt(BIG.n / BIG.B, 3)}`, why: 'not whole' },
      { lhs: '\\text{batches}', rhs: `${Math.floor(BIG.n / BIG.B)} \\times ${BIG.B} + ${BIG.sizes[BIG.sizes.length - 1]}`, why: `${Math.floor(BIG.n / BIG.B) * BIG.B} + ${BIG.n % BIG.B} = ${BIG.n}` },
      { lhs: '\\text{steps per epoch}', rhs: `\\lceil ${S.fmt(BIG.n / BIG.B, 3)} \\rceil = ${BIG.steps}`, why: 'round up' },
      { lhs: '\\text{total updates}', rhs: `${BIG.steps} \\times ${BIG.E} = ${BIG.total}`, why: 'steps × epochs' },
    ],
    result: `${BIG.total} updates; the last batch of every epoch has only ${BIG.sizes[BIG.sizes.length - 1]} samples.`,
    spec: {
      id: 'c24-08', objective: 'Apply the counting rules to a realistic dataset size.',
      concepts: ['Steps per epoch (with incomplete final batch)', 'Parameter updates per epoch'],
      notes: {
        objective: 'Same rules, bigger numbers.',
        explain: '1000 / 32 = 31.25: 31 full batches use 992 samples, 8 remain → 32 steps per epoch, 320 updates in 10 epochs.',
        math: '31 × 32 = 992; 1000 − 992 = 8.',
        expect: '32; 320.',
        ask: 'With B = 1000 (all data), how many updates in 10 epochs? (10.) With B = 1? (10,000.)',
        next: 'Try any combination.',
      },
    },
  }));

  /* 9 ─ batch simulator (Layout D) */
  Deck.slide({
    id: 'c24-09', type: 'interactive-calculator', tag: 'Try it', title: 'Batch simulator',
    subtitle: 'Each row is one epoch; each coloured block is one batch, i.e. one update.',
    objective: 'Simulate how a dataset is split into batches over several epochs and count the updates.',
    concepts: ['Batch and batch size', 'Iteration', 'Epoch', 'Steps per epoch (with incomplete final batch)', 'Parameter updates per epoch'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.15"><svg viewBox="0 0 900 640" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 24px">
        <div class="calc"></div>
        <table class="data compact out" style="width:100%;margin-top:6px"></table>
        <div class="btns no-print" style="margin-top:8px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), out = body.querySelector('.out');
      UI.controls(body.querySelector('.calc'), [
        { key: 'n', name: 'Samples', hint: 'n', min: 1, max: 60, step: 1, value: SM.n, color: 'input', decimals: 0 },
        { key: 'B', name: 'Batch size', hint: 'B', min: 1, max: 60, step: 1, value: SM.B, color: 'weight', decimals: 0 },
        { key: 'E', name: 'Epochs', hint: 'E', min: 1, max: 6, step: 1, value: SM.E, color: 'pred', decimals: 0 },
      ], ctx, ({ n, B, E: ep }) => {
        n = Math.round(n); ep = Math.round(ep);
        const Bc = Math.min(Math.round(B), n), sizes = P.batchSizes(n, Bc), steps = P.stepsPerEpoch(n, Bc), total = P.totalUpdates(n, Bc, ep);
        svg.innerHTML = '';
        for (let e = 0; e < ep; e++) {
          const y = 10 + e * 104;
          P4.text(svg, 10, y + 24, `epoch ${e + 1}`, { anchor: 'start', fs: 22, bold: false, fill: Plot.C.op[2] });
          strip(svg, { n, B: Bc, order: P.epochOrder(n, E.seed, e + 1), x: 10, y: y + 36, w: 880, h: 56, labels: true });
        }
        const last = sizes[sizes.length - 1], inc = last < Bc;
        out.innerHTML = `${Bc < Math.round(B) ? `<tr><td colspan="2" class="c-grad">B is capped at n = ${n}</td></tr>` : ''}
          <tr><td>batch sizes</td><td class="b">${sizes.length > 4 ? `${sizes.length - 1} × ${Bc}${inc ? ` + ${last}` : ` + ${Bc}`}` : sizes.join(' + ')}</td></tr>
          <tr><td>steps per epoch</td><td class="b c-grad">${steps}</td></tr>
          <tr><td>last batch</td><td class="b">${inc ? `${last} (incomplete)` : 'full'}</td></tr>
          <tr><td>total updates</td><td class="b c-pred">${total}</td></tr>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'See and count the batches.',
      explain: 'The samples are shuffled differently every epoch (seeded, NN.part04.epochOrder), so the numbers inside the blocks change from row to row. Counting comes from NN.part04.batchSizes / stepsPerEpoch / totalUpdates.',
      experiments: [
        'Defaults n = 20, B = 8, E = 3: blocks 8, 8, 4; 3 steps per epoch; 9 updates.',
        'B = 20: one block per epoch — full-batch gradient descent; 3 updates.',
        'B = 1: twenty blocks per epoch — one sample per update (stochastic, Chapter 25); 60 updates.',
        'B = 5: four equal blocks, no incomplete batch.',
        'n = 50, B = 16, E = 5: 16 + 16 + 16 + 2 → 4 steps, 20 updates (the knowledge check).',
        'B larger than n: capped at n, with a note.',
      ],
      math: 'Steps per epoch = ⌈n / B⌉; total = ⌈n / B⌉ × E.',
      ask: 'Which B gives the most updates per epoch? (B = 1.) The fewest? (B = n.)',
      next: 'Why shuffle?',
    },
  });

  /* 10 ─ shuffling each epoch (Layout A) */
  const O1 = P.epochOrder(SM.n, E.seed, 1), O2 = P.epochOrder(SM.n, E.seed, 2);
  Deck.slide({
    id: 'c24-10', type: 'concept', title: 'Shuffle before every epoch',
    subtitle: 'Same 20 samples, a new order each epoch, so each batch is a fresh mix.',
    objective: 'Explain why samples are reshuffled at the start of each epoch.',
    concepts: ['Epoch', 'Batch and batch size'],
    html: `<svg viewBox="0 0 1720 300" style="width:100%"></svg>
      <div class="statement" data-step="2" style="margin-top:30px">Every sample still appears exactly once per epoch.</div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), gs = [];
      [O1, O2].forEach((o, e) => {
        const g = Plot.el('g', {}, svg);
        P4.text(g, 0, 70 + e * 140, `epoch ${e + 1}`, { anchor: 'start', fs: 24, bold: false, fill: Plot.C.op[2] });
        strip(g, { n: SM.n, B: SM.B, order: o, x: 150, y: 30 + e * 140, w: 1560, h: 72, labels: true });
        gs.push(g);
      });
      ctx.onStep((s) => { gs[1].style.opacity = ctx.print || s >= 1 ? 1 : 0; });
    },
    notes: {
      objective: 'Order matters for batches.',
      explain: 'Epoch 1 and epoch 2 use different random orders (seeded so the slide is reproducible). The batches therefore contain different houses each time.',
      why: 'If the data were sorted (say, by size), every batch would contain only small houses or only big ones, and the gradient would swing from one extreme to the other. Shuffling makes each batch a fair sample of the whole dataset.',
      math: 'An epoch is a permutation of the n samples cut into ⌈n / B⌉ consecutive batches.',
      ask: 'Does shuffling change the number of steps? (No — only which samples share a batch.)',
      next: 'A common confusion.',
    },
  });

  /* 11 ─ epoch vs iteration (comparison) */
  Deck.slide(T.compare({
    title: 'Epoch versus iteration',
    cols: ['', 'Iteration', 'Epoch'],
    rows: [
      ['data used', 'one batch (B samples)', 'all n samples'],
      ['updates of w, b', 'exactly 1', '⌈n / B⌉'],
      [`Ravi, n = ${SM.n}, B = ${SM.B}`, `${SM.B} (or ${SM.sizes[SM.sizes.length - 1]}) samples`, `${SM.steps} updates`],
      ['in a training log', '“step 120”', '“epoch 5 / 10”'],
    ],
    reveal: true,
    statement: 'Epochs measure passes over the data; iterations measure updates.<style>[data-id="c24-11"] table.data th { text-align: left; }</style>',
    spec: {
      id: 'c24-11', objective: 'Distinguish an epoch from an iteration.',
      concepts: ['Epoch versus iteration'],
      notes: {
        objective: 'Two clocks.',
        explain: 'One row per click. Training logs often print both: "epoch 3, step 120".',
        math: 'Iteration count after E epochs = E × ⌈n / B⌉.',
        ask: 'A log says "epoch 2, step 50" with B = 32 and n = 1000. Is step 50 in epoch 2? (Steps 33–64 are epoch 2, so yes.)',
        next: 'A tempting belief.',
      },
    },
  }));

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'More epochs, same number of updates?',
    myth: '“10 epochs” means the weights change 10 times.',
    fact: `Only if B = n. With n = ${BIG.n}, B = ${BIG.B}: ${BIG.steps} updates per epoch, ${BIG.total} in 10 epochs.`,
    why: 'Smaller batches mean more updates per epoch. Comparing runs by epochs alone hides how many steps were taken.',
    spec: {
      id: 'c24-12', objective: 'Correct the belief that the number of epochs equals the number of updates.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2).',
        math: '10 × ⌈1000 / 32⌉ = 320.',
        mistakes: 'Comparing a B = 1000 run and a B = 32 run "after 10 epochs" as if they had trained equally long: 10 vs 320 updates.',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  Deck.slide(T.check({
    question: `n = ${K.n} samples, batch size B = ${K.B}, E = ${K.E} epochs. Give the batch sizes, the steps per epoch and the total updates.`,
    work: `\\(${K.n} / ${K.B} = \\,?\\)<br>\\(\\lceil n/B \\rceil = \\,?\\)<br>\\(\\text{total} = \\lceil n/B \\rceil \\times E = \\,?\\)`,
    answer: `<div class="math-md" style="line-height:1.7">\\(\\text{batches}: ${K.sizes.join(' + ')}\\)<br>\\(\\lceil ${K.n}/${K.B} \\rceil = \\lceil ${S.fmt(K.n / K.B, 3)} \\rceil = \\cg{${K.steps}}\\)<br>\\(\\text{total} = ${K.steps} \\times ${K.E} = \\cl{${K.total}}\\)</div><div class="small" style="margin-top:8px">The last batch has only ${K.sizes[K.sizes.length - 1]} samples, but it still counts as a step.</div>`,
    spec: {
      id: 'c24-13', objective: 'Compute batch sizes, steps per epoch and total updates independently.',
      notes: {
        expect: '16 + 16 + 16 + 2; 4 steps; 20 updates.',
        mistakes: '50 / 16 = 3.125 → 3 steps (forgetting the last 2 samples).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['one sale', 'training sample', '\\((x_i, y_i)\\)', 'c-input', 'this chapter'],
      ['the sales used for one update', 'batch', '\\(B\\)', '', 'this chapter'],
      ['one update of w and b', 'iteration (step)', '\\(t\\)', 'c-grad', 'Chapter 21'],
      ['every sale used once', 'epoch', '\\(E\\)', 'c-pred', 'this chapter'],
      ['updates in one pass', 'steps per epoch', '\\(\\lceil n/B \\rceil\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c24-14', objective: 'Map everyday descriptions to batch and epoch vocabulary.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 24 in four takeaways',
    lines: [
      { h: 'Sample, batch', d: 'one row; the rows used for one update', c: 'input' },
      { h: 'Iteration, epoch', d: 'one update; one full pass over the data', c: 'weight' },
      { h: 'Steps = ⌈n / B⌉', d: '20 / 8 → 8 + 8 + 4 → 3 steps', c: 'grad' },
      { h: 'Updates = ⌈n / B⌉ × E', d: '1,000 / 32, 10 epochs → 320', c: 'pred' },
    ],
    next: { num: 25, title: 'Gradient descent variants', text: 'B = n, B = 1 or something in between: batch, stochastic and mini-batch gradient descent on the same data.' },
    spec: {
      id: 'c24-15', objective: 'Consolidate the chapter and preview Chapter 25.',
      notes: {
        explain: 'Four takeaways, matching the objectives.',
        ask: '"n = 100, B = 30, E = 4: how many updates?" (⌈3.33⌉ = 4 per epoch → 16.)',
        next: 'Chapter 25: what B does to the PATH of gradient descent — smooth, noisy, or in between.',
      },
    },
  }));
})();

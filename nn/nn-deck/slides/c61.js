/* ===========================================================
   Chapter 61 — Learning-rate scheduling                 (Part 8 · OPTIONAL)
   Story: mini-batch SGD on Ravi's 20 noisy sales (case-study stage 2, size standardised).
   With a constant η the loss keeps jumping around near the bottom; shrinking η over time
   lets it settle. Step, exponential, cosine and warm-up schedules by hand, then compared.
   Numbers: NN.ex.p08.ch61. Maths: NN.part08.schedule / sgdMinibatch.
   =========================================================== */
(function () {
  const E = NN.ex.p08.ch61, S = NN.scalar, P8 = NN.part08, D = E.data, SG = E.sgd;
  const f2 = (v) => S.fmt(v, 2), f3 = (v) => S.fmt(v, 3), f4 = (v) => S.fmt(v, 4);
  const lr0 = E.lr0;
  const run = (kind, l0) => P8.sgdMinibatch(D.x, D.y, Object.assign({}, SG, { kind, lr0: l0 == null ? SG.lr0 : l0 }));
  const best = (() => { const sol = P8.linregSolve(D.x.map((v) => [v]), D.y); return NN.loss.mse(D.y, P8.linregPredict(D.x.map((v) => [v]), sol.w, sol.b)); })();
  const RC = run('constant'), RCo = run('cosine');
  const tail = (h) => h.slice(h.length - 10).map((r) => r.loss);
  const NAMES = { constant: 'Constant', step: 'Step decay', exponential: 'Exponential', cosine: 'Cosine', warmup: 'Warm-up + cosine' };
  const COL = { constant: 'op', step: 'weight', exponential: 'bias', cosine: 'grad', warmup: 'act' };
  const DASH = { constant: '9 6', step: null, exponential: '3 5', cosine: null, warmup: '14 5 3 5' };
  const sch = (kind, t, o) => P8.schedule(kind, t, Object.assign({ lr0 }, o));

  Deck.chapter({ id: 'c61', part: 8, num: 61, title: 'Learning-rate scheduling', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 61, part: 8, partTitle: 'Optimization and stable learning', chapterTitle: 'Learning-rate scheduling', questionStep: 1,
    question: 'Early in training we are far from the best weights; at the end we are close. Should every step have the same size?',
    spec: {
      id: 'c61-01', objective: 'Pose the chapter question: should the learning rate change during training?',
      notes: {
        prereq: 'Ch 21–23 (learning rate), Ch 54 (mini-batches, epochs), Ch 57 (Adam).',
        explain: 'Optional chapter. A schedule is simply a rule that gives the learning rate for each epoch. We use mini-batch SGD on the 20 noisy sales of case-study stage 2, with size standardised (Ch 59).',
        ask: '"When parking a car, do you keep the same speed until the wall?"',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Why change η?', d: 'noisy mini-batches never settle with a fixed η', c: 'loss' },
      { h: 'Step and exponential decay', d: 'compute η at any epoch', c: 'weight' },
      { h: 'Cosine and warm-up', d: 'a smooth fall and a gentle start', c: 'grad' },
      { h: 'Compare them', d: 'on the same SGD run', c: 'pred' },
    ],
    footnote: 'Optional chapter. Data: case-study stage 2 (synthetic, seeded).',
    spec: {
      id: 'c61-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', next: 'The problem with a constant η.' },
    },
  }));

  /* shared: log-scale loss graph */
  const LOGT = [10, 30, 100, 300, 1000];
  const lossGraph = (svg, box, xl, extra) => {
    const G = Plot.graph(svg, { x: [0, SG.epochs], y: [1, Math.log10(3000)], box, xticks: [0, 10, 20, 30, 40], yticks: [], xlabel: xl || 'epoch', ylabel: 'loss (MSE)' });
    LOGT.forEach((v) => {
      Plot.el('line', { x1: G.L, x2: G.L + G.W, y1: G.sy(Math.log10(v)), y2: G.sy(Math.log10(v)), stroke: '#EEF0F3', 'stroke-width': 1.5 }, svg);
      Plot.el('text', { x: G.L - 12, y: G.sy(Math.log10(v)) + 7, 'text-anchor': 'end', 'font-size': 22, fill: '#4B5563', text: S.fmt(v) }, svg);
    });
    Plot.el('line', { x1: G.L, x2: G.L + G.W, y1: G.sy(Math.log10(best)), y2: G.sy(Math.log10(best)), stroke: Plot.C.target[0], 'stroke-width': 2, 'stroke-dasharray': '2 5' }, G.plot);
    Plot.legend(svg, box[0], box[1] - 24, (extra || []).concat([{ kind: 'line', color: Plot.C.target[0], dash: '2 5', label: `best possible ${f2(best)} (log scale)` }]), 22);
    return G;
  };
  const lossPath = (G, h, color, dash, host) => Plot.el('path', { d: h.map((r, i) => `${i ? 'L' : 'M'}${G.sx(r.epoch).toFixed(1)},${G.sy(Math.log10(Math.min(3000, r.loss))).toFixed(1)}`).join(''), fill: 'none', stroke: color, 'stroke-width': 3.5, 'stroke-dasharray': dash || null }, host || G.plot);

  /* 3 ─ the problem (Layout B) */
  Deck.slide({
    id: 'c61-03', type: 'graph-exploration', title: 'A constant learning rate never settles',
    subtitle: `Ravi’s ${D.n} noisy sales (case-study stage 2): mini-batch SGD, batches of ${SG.batch} sales, constant η = ${SG.lr0}.`,
    objective: 'See that mini-batch SGD with a constant learning rate keeps bouncing near the minimum.',
    concepts: ['Why change the learning rate'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.5"><svg viewBox="0 0 900 500" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Last 10 epochs: loss between <b class="c-loss">${f2(Math.min(...tail(RC)))}</b> and <b class="c-loss">${f2(Math.max(...tail(RC)))}</b>.</p>
        <p class="lead" data-step="2">Each batch of ${SG.batch} sales pulls the weights its own way. The step is too big to average the pulls out.</p>
        <div class="statement" data-step="3" style="margin-top:20px">Big steps help early. Late, they only add noise.</div>
      </div>
    </div>`,
    mount(body) {
      const G = lossGraph(body.querySelector('svg'), [120, 70, 740, 340], null, [{ kind: 'line', color: Plot.C.op[0], label: 'loss after each epoch' }]);
      lossPath(G, RC, Plot.C.op[0]);
    },
    notes: {
      objective: 'Motivate schedules with real numbers.',
      explain: 'The loss drops from 2,114 to about 15 in a few epochs, then jumps around for the rest of training. Each mini-batch gradient is a noisy estimate; a step of η × (noisy gradient) keeps kicking the weights away from the bottom.',
      math: `Loss at epochs 0, 5, …, 40: ${RC.filter((_, i) => i % 5 === 0).map((r) => f2(r.loss)).join(', ')}. Best possible (least squares) ${f3(best)}. Shuffling is seeded (${SG.seed}).`,
      mistakes: 'Blaming the model: the model can reach 13.85; the optimiser just cannot settle.',
      ask: 'Would a smaller constant η fix it? (It would settle better but start much slower — the next slides get both.)',
      next: 'Step decay.',
    },
  });

  /* 4 ─ step decay (Layout C) */
  const SD = E.step;
  Deck.slide(T.derive({
    title: 'Step decay: cut η at fixed epochs',
    rows: [
      { lhs: '\\eta_t', rhs: `\\eta_0 \\cdot ${SD.drop}^{\\lfloor t / ${SD.every} \\rfloor}`, why: `halve η every ${SD.every} epochs; t = epoch, ⌊ ⌋ = round down` },
      { lhs: '\\eta_{' + SD.t + '}', rhs: `${lr0} \\cdot ${SD.drop}^{\\lfloor ${SD.t} / ${SD.every} \\rfloor} = ${lr0} \\cdot ${SD.drop}^{${Math.floor(SD.t / SD.every)}}`, why: `⌊${SD.t / SD.every}⌋ = ${Math.floor(SD.t / SD.every)}: two cuts so far` },
      { lhs: '', rhs: `${lr0} \\times ${SD.drop ** Math.floor(SD.t / SD.every)} = ${S.fmt(sch('step', SD.t, SD), 4)}`, why: '' },
    ],
    result: `η = ${lr0} for epochs 0–9, ${S.fmt(sch('step', 10, SD), 4)} for 10–19, ${S.fmt(sch('step', 20, SD), 4)} for 20–29, …`,
    spec: {
      id: 'c61-04', objective: 'Compute the learning rate at a given epoch under step decay.',
      concepts: ['Step decay'],
      notes: {
        objective: 'The simplest schedule.',
        explain: 't is the epoch number, starting at 0. ⌊ ⌋ means round down. η stays flat, then drops by the factor every few epochs.',
        math: `η₀ = ${lr0}, drop ${SD.drop}, every ${SD.every}: η₂₅ = 0.1 × 0.5² = ${S.fmt(sch('step', SD.t, SD))}.`,
        mistakes: 'Rounding t/10 to the nearest integer (2.5 → 3) instead of down (2).',
        ask: 'What is η at epoch 30? (0.0125.)',
        next: 'A smooth version.',
      },
    },
  }));

  /* 5 ─ exponential decay (Layout C) */
  const EX = E.exponential;
  Deck.slide(T.derive({
    title: 'Exponential decay: shrink η a little every epoch',
    rows: [
      { lhs: '\\eta_t', rhs: `\\eta_0 \\cdot \\gamma^{t}`, why: `γ = ${EX.gamma}: keep ${S.fmt(EX.gamma * 100)}% each epoch` },
      ...[1, 2, 3].map((t) => ({ lhs: `\\eta_${t}`, rhs: `${t === 1 ? lr0 : S.fmt(sch('exponential', t - 1, EX), 4)} \\times ${EX.gamma} = ${S.fmt(sch('exponential', t, EX), 4)}`, why: t === 1 ? 'multiply by γ each time' : '' })),
    ],
    result: `η₃ = ${lr0} × ${EX.gamma}³ = ${S.fmt(sch('exponential', EX.t, EX), 4)}.`,
    spec: {
      id: 'c61-05', objective: 'Compute exponential-decay learning rates by repeated multiplication.',
      concepts: ['Exponential decay'],
      notes: {
        objective: 'A smooth alternative to steps.',
        explain: 'Same idea as compound interest, but shrinking. Here γ is the decay factor, not the BN scale of Chapter 60 (letters get reused).',
        math: `0.1 → 0.09 → 0.081 → 0.0729. After 20 epochs: 0.1 × 0.9²⁰ ≈ ${f4(sch('exponential', 20, EX))}.`,
        mistakes: 'Choosing γ too small (e.g. 0.5): η collapses within a few epochs and training stalls.',
        ask: 'How many epochs until η halves with γ = 0.9? (About 7: 0.9⁷ ≈ 0.48.)',
        next: 'Cosine: smooth, with a fixed end.',
      },
    },
  }));

  /* 6 ─ cosine (Layout C) */
  const CO = E.cosine;
  Deck.slide(T.derive({
    title: 'Cosine schedule: a smooth fall to zero at epoch T',
    rows: [
      { lhs: '\\eta_t', rhs: `\\dfrac{1}{2}\\,\\eta_0\\,\\bigl(1 + \\cos(\\pi\\, t / T)\\bigr)`, why: `T = ${CO.T} epochs in total; π t/T in radians` },
      ...CO.t.map((t) => ({ lhs: `\\eta_{${t}}`, rhs: `\\dfrac{1}{2} \\cdot ${lr0} \\cdot (1 ${Math.cos(Math.PI * t / CO.T) < -1e-9 ? '-' : '+'} ${S.fmt(Math.abs(Math.cos(Math.PI * t / CO.T)), 3)}) = ${S.fmt(sch('cosine', t, CO), 4)}`, why: t === 0 ? 'cos 0 = 1: full η' : t === CO.T / 2 ? 'halfway: cos(π/2) = 0, half η' : t === CO.T ? 'cos π = −1: zero' : `cos(π/4) ≈ ${S.fmt(Math.cos(Math.PI / 4), 3)}` })),
    ],
    result: 'Slow fall at first, fastest in the middle, gentle landing at the end.',
    spec: {
      id: 'c61-06', objective: 'Evaluate the cosine learning-rate schedule at several epochs.',
      concepts: ['Cosine schedule'],
      notes: {
        objective: 'The most common schedule today.',
        explain: 'The cosine goes from 1 to −1 as t goes from 0 to T, so (1 + cos)/2 goes from 1 to 0. Many versions add a floor η_min: η_t = η_min + ½(η₀ − η_min)(1 + cos(πt/T)).',
        math: `cos(π/4) ≈ 0.707 → 0.05 × 1.707 ≈ ${f4(sch('cosine', 25, CO))}; cos(π/2) = 0 → 0.05; cos(π) = −1 → 0.`,
        mistakes: 'Using degrees on a calculator: cos(π t/T) is in radians (π/4 rad = 45°).',
        ask: 'At which epoch is η exactly 0.05? (T/2 = 50.)',
        next: 'Warm-up: start small.',
      },
    },
  }));

  /* 7 ─ warm-up (Layout C) */
  const WU = E.warmup;
  Deck.slide(T.derive({
    title: `Warm-up: grow η over the first ${WU.warm} epochs`,
    rows: [
      { lhs: '\\eta_t', rhs: `\\eta_0 \\cdot \\dfrac{t + 1}{W} \\quad (t < W)`, why: `W = ${WU.warm} warm-up epochs; then switch to cosine` },
      ...WU.t.map((t) => ({ lhs: `\\eta_{${t}}`, rhs: `${lr0} \\times \\dfrac{${t + 1}}{${WU.warm}} = ${S.fmt(sch('warmup', t, WU), 3)}`, why: t === WU.warm - 1 ? 'full η reached' : '' })),
    ],
    result: 'Small first steps while the gradients and Adam’s averages are still unreliable.',
    spec: {
      id: 'c61-07', objective: 'Compute warm-up learning rates and explain why training starts gently.',
      concepts: ['Warm-up'],
      notes: {
        objective: 'Why start small?',
        explain: `At the start the weights are random, gradients can be large and erratic, and Adam’s running averages (Ch 57) are based on very few steps. A few small steps avoid one early jump that ruins the run. After ${WU.warm} epochs the cosine schedule takes over from η₀ (over the remaining ${WU.T - WU.warm} epochs).`,
        math: `η₀ … η₄ = ${[0, 1, 2, 3, 4].map((t) => S.fmt(sch('warmup', t, WU), 3)).join(', ')}; then η₅ = ${S.fmt(sch('warmup', 5, WU), 3)} (start of the cosine).`,
        mistakes: 'Starting warm-up at η = 0: the first epoch would not learn at all. Hence (t + 1).',
        ask: 'Which part of Chapter 57 also fixes a "bad start"? (Adam’s bias correction.)',
        next: 'See all four shapes.',
      },
    },
  }));

  /* 8 ─ schedule shapes (Layout B) */
  const KINDS = ['constant', 'step', 'exponential', 'cosine', 'warmup'];
  Deck.slide({
    id: 'c61-08', type: 'graph-exploration', title: 'Five schedules, one picture',
    subtitle: `η₀ = ${SG.lr0}, ${SG.epochs} epochs: step halves every ${SG.every}, exponential γ = ${SG.gamma}, warm-up ${SG.warm} epochs.`,
    objective: 'Compare the shapes of the learning-rate schedules over a training run.',
    concepts: ['Step decay', 'Exponential decay', 'Cosine schedule', 'Warm-up'],
    html: `<svg viewBox="0 0 1700 560" style="width:100%"></svg>
    <div class="statement" data-step="1" style="margin-top:10px">All start large or ramp up, and all end small.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, SG.epochs], y: [0, 0.32], box: [130, 70, 1100, 400], xticks: [0, 5, 10, 15, 20, 25, 30, 35, 40], yticks: [0, 0.1, 0.2, 0.3], xlabel: 'epoch t', ylabel: 'learning rate ηₜ' });
      KINDS.forEach((k) => {
        const pts = Array.from({ length: SG.epochs }, (_, t) => [t, P8.schedule(k, t, SG)]);
        const d = k === 'step' ? pts.map((p, i) => `${i ? `L${G.sx(p[0]).toFixed(1)},${G.sy(pts[i - 1][1]).toFixed(1)} L` : 'M'}${G.sx(p[0]).toFixed(1)},${G.sy(p[1]).toFixed(1)}`).join('') : pts.map((p, i) => `${i ? 'L' : 'M'}${G.sx(p[0]).toFixed(1)},${G.sy(p[1]).toFixed(1)}`).join('');
        Plot.el('path', { d, fill: 'none', stroke: Plot.C[COL[k]][0], 'stroke-width': 4, 'stroke-dasharray': DASH[k] }, G.plot);
      });
      KINDS.forEach((k, i) => Plot.legend(svg, 1280, 110 + i * 56, [{ kind: 'line', color: Plot.C[COL[k]][0], dash: DASH[k], label: NAMES[k] }], 24));
    },
    notes: {
      objective: 'Visual summary before the experiment.',
      explain: 'The same η₀ = 0.3 for every schedule, over the 40 epochs of our SGD run (cosine T = 40). Step decay is a staircase; exponential falls fastest at the start; cosine stays high for longer then lands smoothly; warm-up climbs for 5 epochs then follows a cosine over the remaining 35.',
      math: `η at epoch 39: step ${f4(P8.schedule('step', 39, SG))}, exponential ${f4(P8.schedule('exponential', 39, SG))}, cosine ${f4(P8.schedule('cosine', 39, SG))}, warm-up ${f4(P8.schedule('warmup', 39, SG))}.`,
      ask: 'Which schedule spends the most epochs at a large η? (Cosine and warm-up.)',
      next: 'Run them.',
    },
  });

  /* 9 ─ experiment (Layout D) */
  const XE = E.explore;
  Deck.slide({
    id: 'c61-09', type: 'interactive-calculator', tag: 'Try it', title: 'Learning-rate schedule experiment',
    subtitle: `Same data, same shuffles, same η₀: grey is constant η, colour is the chosen schedule.`,
    objective: 'Compare training loss under a constant learning rate and under a schedule.',
    concepts: ['Why change the learning rate', 'Cosine schedule'],
    resetOnEnter: false,
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.4"><svg viewBox="0 0 900 600" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 24px">
        <div class="btns kinds" style="flex-wrap:wrap;gap:8px;margin-bottom:10px"></div>
        <div class="calc"></div>
        <div class="io-out" style="margin-top:10px"><div class="label">Worst loss in the last 10 epochs</div>
          <div class="row" style="gap:28px">
            <div class="readout"><div class="small muted">constant</div><div class="v lc c-loss"></div></div>
            <div class="readout"><div class="small muted sname"></div><div class="v ls c-loss"></div></div>
          </div></div>
        <div class="btns no-print" style="margin-top:12px;justify-content:space-between"><span class="small muted">Best possible ${f2(best)}</span><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const GE = Plot.graph(svg, { x: [0, SG.epochs], y: [0, 0.55], box: [120, 50, 740, 110], xticks: [], yticks: [0, 0.5], xlabel: '', ylabel: '' });
      Plot.el('text', { x: 120, y: 30, 'font-size': 22, 'font-weight': 700, fill: '#14213D', text: 'learning rate ηₜ' }, svg);
      const GL = lossGraph(svg, [120, 230, 740, 280]);
      const ge = GE.layer(), gl = GL.layer();
      let kind = 'cosine', last = { lr0: XE.lr0.value };
      const kb = body.querySelector('.kinds');
      const draw = () => {
        const l0 = last.lr0, hc = run('constant', l0), hs = run(kind, l0);
        ge.innerHTML = ''; gl.innerHTML = '';
        const ep = (k) => Plot.el('path', { d: Array.from({ length: SG.epochs }, (_, t) => `${t ? 'L' : 'M'}${GE.sx(t).toFixed(1)},${GE.sy(P8.schedule(k, t, Object.assign({}, SG, { lr0: l0 }))).toFixed(1)}`).join(''), fill: 'none', stroke: k === 'constant' ? Plot.C.op[0] : Plot.C[COL[k]][0], 'stroke-width': 3.5, 'stroke-dasharray': k === 'constant' ? '9 6' : null }, ge);
        ep('constant'); ep(kind);
        lossPath(GL, hc, Plot.C.op[0], '9 6', gl); lossPath(GL, hs, Plot.C[COL[kind]][0], null, gl);
        const worst = (h) => Math.max(...tail(h));
        body.querySelector('.lc').textContent = f2(worst(hc));
        body.querySelector('.ls').textContent = f2(worst(hs));
        body.querySelector('.sname').textContent = NAMES[kind].toLowerCase();
        kb.querySelectorAll('button').forEach((b) => b.classList.toggle('primary', b.dataset.k === kind));
      };
      kb.innerHTML = KINDS.slice(1).map((k) => `<button class="btn" data-k="${k}">${NAMES[k]}</button>`).join('');
      kb.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { kind = b.dataset.k; draw(); }));
      UI.controls(body.querySelector('.calc'), [
        { key: 'lr0', name: 'starting η₀', min: XE.lr0.min, max: XE.lr0.max, step: XE.lr0.step, value: XE.lr0.value, color: 'op', decimals: 2 },
      ], ctx, (v) => { last = v; draw(); }, { resetButton: body.querySelector('.reset') });
      body.querySelector('.reset').addEventListener('click', () => { kind = 'cosine'; draw(); });
    },
    notes: {
      objective: 'See the schedule remove the late-training noise.',
      explain: 'Top: η for each epoch. Bottom: the full-data loss after each epoch (log scale). Both runs use the same shuffles (seeded), so the only difference is the learning rate.',
      experiments: [
        `Defaults (η₀ = ${SG.lr0}, cosine): worst loss in the last 10 epochs ${f2(Math.max(...tail(RCo)))} vs ${f2(Math.max(...tail(RC)))} for constant η.`,
        ...['step', 'exponential', 'warmup'].map((k) => `${NAMES[k]}: final loss ${f3(run(k)[SG.epochs].loss)}.`),
        'Lower η₀ to 0.05: the constant run is calm too, but the start is slower.',
        'Raise η₀ to 0.5: the constant run is very noisy; every schedule still settles at the end.',
      ],
      math: `Best possible ${f3(best)}. Constant η final ${f3(RC[SG.epochs].loss)}; cosine final ${f3(RCo[SG.epochs].loss)}.`,
      mistakes: 'Judging a schedule by its early epochs only — the benefit appears at the end.',
      ask: 'Why does exponential decay settle earliest? (Its η is already small by epoch 15.) Is that always good? (No: too early a decay can stop learning before reaching the bottom.)',
      next: 'When to use which.',
    },
  });

  /* 10 ─ comparison */
  const cmp = T.compare({
    title: 'Choosing a schedule',
    cols: ['', 'Rule', 'Good for'],
    rows: [
      ['Step decay', 'cut by a factor every few epochs', 'simple; classic image training'],
      ['Exponential', 'multiply by γ every epoch', 'smooth, but can decay too early'],
      ['Cosine', '½η₀(1 + cos πt/T)', 'a fixed budget of T epochs'],
      ['Warm-up', 'grow η for the first few epochs', 'large models, Adam, big batches'],
    ],
    reveal: true,
    statement: 'A common recipe today: a short warm-up, then cosine.',
    spec: {
      id: 'c61-10', objective: 'Compare common learning-rate schedules and when each is used.',
      concepts: ['Step decay', 'Exponential decay', 'Cosine schedule', 'Warm-up'],
      notes: {
        objective: 'Practical guidance.',
        explain: 'One row per click. Warm-up is usually combined with one of the others.',
        mistakes: 'Tuning a schedule before tuning η₀: η₀ still matters most.',
        ask: 'If you do not know how many epochs you will train, which schedule is awkward? (Cosine: it needs T.)',
        next: 'A common belief.',
      },
    },
  });
  Deck.slide(Object.assign(cmp, { html: `<style>[data-id="c61-10"] table.data th{text-align:left}</style>` + cmp.html }));

  /* 11 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does Adam make schedules unnecessary?',
    myth: 'Adam adapts the step size by itself, so the learning rate never needs to change.',
    fact: 'Adam rescales each weight’s step, but every step is still multiplied by the global η. Schedules are routinely used <b>with</b> Adam.',
    why: 'Adam divides by √v̂ (Ch 57): its step stays about η in size even near the minimum. Only shrinking η lets it settle.',
    spec: {
      id: 'c61-11', objective: 'Recognise that adaptive optimizers still benefit from learning-rate schedules.',
      notes: {
        explain: 'Belief, fact, explanation.',
        math: 'Adam step: η m̂/(√v̂ + ε). With a steady gradient, m̂/√v̂ ≈ ±1, so the step is ≈ η regardless of the gradient’s size.',
        ask: 'Which common recipe combines Ch 57 and this chapter? (AdamW with warm-up and cosine decay.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 12 ─ knowledge check */
  const KQ = { lr0: 0.2, drop: 0.5, every: 5, t: 12 };
  Deck.slide(T.check({
    question: `Step decay with η₀ = ${KQ.lr0}, halving every ${KQ.every} epochs. What is η at epoch ${KQ.t}?`,
    work: `<span class="math-sm" style="font-family:var(--font)">Count the halvings so far: ${KQ.t} ÷ ${KQ.every}, rounded down.</span>`,
    answer: `\\(\\lfloor ${KQ.t}/${KQ.every} \\rfloor = \\lfloor ${S.fmt(KQ.t / KQ.every)} \\rfloor = ${Math.floor(KQ.t / KQ.every)}\\) halvings<br>\\(\\eta_{${KQ.t}} = ${KQ.lr0} \\times ${KQ.drop}^{${Math.floor(KQ.t / KQ.every)}} = \\mathbf{${S.fmt(P8.schedule('step', KQ.t, KQ), 4)}}\\)`,
    spec: {
      id: 'c61-12', objective: 'Compute a step-decay learning rate.',
      notes: {
        explain: 'Quick transfer.',
        expect: '0.2 × 0.25 = 0.05.',
        mistakes: 'Rounding 12/5 = 2.4 up to 3 (η = 0.025).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 13 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'Schedule vocabulary',
    rows: [
      ['a rule giving η for each epoch', 'learning-rate schedule', '\\(\\eta_t\\)', '', 'this chapter'],
      ['cut η every few epochs', 'step decay', '\\(\\eta_0 \\cdot 0.5^{\\lfloor t/10 \\rfloor}\\)', 'c-weight', 'this chapter'],
      ['shrink η by a factor each epoch', 'exponential decay', '\\(\\eta_0\\,\\gamma^{t}\\)', 'c-bias', 'this chapter'],
      ['half a cosine wave', 'cosine schedule (cosine annealing)', '\\(\\tfrac{1}{2}\\eta_0(1 + \\cos(\\pi t/T))\\)', 'c-grad', 'this chapter'],
      ['start small, ramp up', 'warm-up', '\\(\\eta_0\\,(t + 1)/W\\)', 'c-act', 'this chapter'],
    ],
    spec: {
      id: 'c61-13', objective: 'Map the chapter’s ideas to standard names and symbols.',
      notes: { explain: 'One row per click. Cosine is often called "cosine annealing", from metal-working where cooling slowly gives a better result.', next: 'Summary.' },
    },
  }));

  /* 14 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 61 in four takeaways',
    lines: [
      { h: 'Constant η keeps bouncing', d: 'noisy mini-batches need smaller late steps', c: 'loss' },
      { h: 'Step and exponential', d: 'cut in jumps or a little every epoch', c: 'weight' },
      { h: 'Cosine and warm-up', d: 'gentle start, smooth landing', c: 'grad' },
      { h: 'Same model, calmer end', d: `worst late loss ${f2(Math.max(...tail(RC)))} → ${f2(Math.max(...tail(RCo)))}`, c: 'pred' },
    ],
    next: { num: 62, title: 'Gradient clipping', text: 'Schedules control η. But what if one batch produces a gigantic gradient?' },
    spec: {
      id: 'c61-14', objective: 'Consolidate the chapter and preview Chapter 62.',
      notes: {
        explain: 'Reveal the four takeaways.',
        ask: '"η = 0.1 is fine — unless the gradient is 200. What happens to the weight then?"',
        next: 'Chapter 62: gradient clipping, by value and by norm.',
      },
    },
  }));
})();

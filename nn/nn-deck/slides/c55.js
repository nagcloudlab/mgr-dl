/* ===========================================================
   Chapter 55 — The complete training lifecycle          (Part 7 · CORE)
   Initialize → forward → loss → backward → update → repeat, on Ravi's 2-2-1 network
   (x = [1.0, 2.0], y = 3.0, η = 0.05; hidden ReLU, output identity).
   §14 items 16–18 recapped as stages, THEN the full simulator (only after every individual calculation).
   Iterations and epochs, backprop vs optimization, training vs inference.
   Numbers: NN.ex.p07.net, ch55 (NN.part07.train).
   =========================================================== */
(function () {
  const N = NN.ex.p07.net, C = NN.ex.p07.ch55, W = N.w, NW = N.newW, f = BP.f, P7 = NN.part07, Net = NN.network;
  const TITLE = 'The complete training lifecycle';
  Deck.chapter({ id: 'c55', part: 7, num: 55, title: TITLE, complete: true });
  const H = C.hist, X = N.x, Y = N.y;
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pow10 = (e) => `10${String(e).split('').map((c) => SUP[c]).join('')}`;
  const sci = (v) => { if (v === 0) return '0'; if (v >= 0.001) return f(v, v < 0.01 ? 5 : 4); const e = Math.floor(Math.log10(v)); return `${f(v / 10 ** e, 2)}×${pow10(e)}`; };

  /* the cycle diagram */
  const STAGES = [['Initialize', 'weight'], ['Forward', 'input'], ['Loss', 'loss'], ['Backward', 'grad'], ['Update', 'pred']];
  const cycle = (svg, on = null, steps = false) => {
    const xs = [130, 400, 670, 940, 1210];
    BP.boxes(svg, {
      nodes: STAGES.map(([t, c], i) => ({ id: `s${i}`, x: xs[i], y: 110, w: 210, h: 90, label: `${i + 1}`, value: t, c, vfs: 32, lfs: 24, bold: on === i, step: steps && i ? i : null })),
      edges: [0, 1, 2, 3].map((i) => ({ from: `s${i}`, to: `s${i + 1}`, step: steps ? i + 1 : null })),
    });
    const g = Plot.el('g', steps ? { 'data-step': 5 } : {}, svg), arrow = Plot.arrowMarker(svg, '#64748B');
    Plot.el('path', { d: `M ${xs[4]} 158 L ${xs[4]} 230 L ${xs[1]} 230 L ${xs[1]} 162`, fill: 'none', stroke: '#64748B', 'stroke-width': 3, 'marker-end': `url(#${arrow})` }, g);
    BP.text(g, (xs[1] + xs[4]) / 2, 266, 'repeat with the new parameters', { c: 'navy', fs: 26, fw: 700, halo: false });
  };

  /* loss curve on a log scale */
  const logCurve = (svg, losses, o = {}) => {
    svg.innerHTML = '';
    const L = 120, T = 30, Wd = o.width || 900, Ht = o.height || 330, lo = o.lo || -8, hi = 2, K = losses.length - 1;
    const sx = (k) => L + (K ? k / K : 0) * Wd, sy = (v) => { const e = Math.max(lo, Math.min(hi, Math.log10(Math.max(v, 1e-30)))); return T + Ht - (e - lo) / (hi - lo) * Ht; };
    for (let e = lo; e <= hi; e += 2) {
      Plot.el('line', { x1: L, x2: L + Wd, y1: sy(10 ** e), y2: sy(10 ** e), stroke: '#EEF0F3', 'stroke-width': 1.5 }, svg);
      BP.text(svg, L - 12, sy(10 ** e) + 8, pow10(e), { c: 'op', fs: 22, fw: 500, anchor: 'end', halo: false });
    }
    Plot.el('line', { x1: L, x2: L + Wd, y1: T + Ht, y2: T + Ht, stroke: '#14213D', 'stroke-width': 2 }, svg);
    Plot.el('line', { x1: L, x2: L, y1: T, y2: T + Ht, stroke: '#14213D', 'stroke-width': 2 }, svg);
    const tickStep = K > 20 ? 5 : K > 10 ? 2 : 1;
    for (let k = 0; k <= K; k += tickStep) BP.text(svg, sx(k), T + Ht + 30, String(k), { c: 'op', fs: 22, fw: 500, halo: false });
    BP.text(svg, L + Wd / 2, T + Ht + 64, 'iteration (update number)', { c: 'navy', fs: 24, fw: 600, halo: false });
    BP.text(svg, 30, T + Ht / 2, 'loss', { c: 'loss', fs: 24, fw: 700, halo: false });
    Plot.el('polyline', { points: losses.map((v, k) => `${sx(k)},${sy(v)}`).join(' '), fill: 'none', stroke: Plot.C.loss[0], 'stroke-width': 4 }, svg);
    losses.forEach((v, k) => { if (K <= 14 || k === K) Plot.el('circle', { cx: sx(k), cy: sy(v), r: 7, fill: Plot.C.loss[0], stroke: '#fff', 'stroke-width': 2 }, svg); });
    (o.labels || []).forEach((k) => BP.text(svg, sx(k) + 14, sy(losses[k]) - 14, sci(losses[k]), { c: 'loss', fs: 23, fw: 700, anchor: 'start' }));
  };

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 55, part: 7, partTitle: 'Backpropagation', chapterTitle: TITLE, questionStep: 1,
    question: 'We can compute every gradient and make one update. How do those pieces become “training” — and what changes when Ravi finally uses the network?',
    spec: {
      id: 'c55-01', objective: 'Pose the chapter question: how forward pass, backpropagation and updates combine into training and inference.',
      notes: {
        explain: 'Last chapter of Part 7. No new derivatives: we assemble everything into the loop that every neural network library runs, and separate training from using the trained model.',
        prereq: 'Ch 52 (one full step), Ch 24 (samples, batches, iterations, epochs), Ch 21 (gradient descent).',
        ask: '"List, in order, everything that happened in Chapter 52."',
        expect: 'Forward, loss, backward (9 gradients), update, forward again.',
        next: 'What you will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'The five stages', d: 'initialize, forward, loss, backward, update', c: 'grad' },
      { h: 'Iterations and epochs', d: 'how often the loop runs', c: 'input' },
      { h: 'Backprop ≠ optimization', d: 'gradients vs. the step rule', c: 'weight' },
      { h: 'Training vs inference', d: 'learning vs. using the network', c: 'pred' },
    ],
    footnote: `Ravi’s 2-2-1 network: x = [${f(X[0], 1)}, ${f(X[1], 1)}], y = ${f(Y, 1)}, η = ${N.lr}.`,
    spec: {
      id: 'c55-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes. The second and fourth reconnect to Part 4 (Chapter 24) and Part 1 (Chapter 01).', next: 'The loop.' },
    },
  }));

  /* 3 ─ the loop */
  Deck.slide({
    id: 'c55-03', type: 'problem-statement', valign: 'center', title: 'Training is one loop, repeated',
    objective: 'Name the five stages of the training loop in order.',
    concepts: ['Initialize → forward → loss → backward → update → repeat'],
    html: `
    <svg viewBox="0 40 1340 250" style="width:100%"></svg>
    <div class="statement" data-step="6" style="margin-top:40px">Initialize once. Then forward, loss, backward, update — again and again.</div>`,
    mount(body) { cycle(body.querySelector('svg'), null, true); },
    notes: {
      objective: 'The whole chapter on one slide.',
      explain: 'Steps 1–4 add the stages; step 5 the loop arrow; step 6 the sentence. Initialization happens once; the other four stages form one iteration.',
      math: 'One iteration: θ ← θ − η∇L(θ), where computing L needs the forward pass and ∇L needs the backward pass.',
      ask: 'Which stages need the target y? (Loss and therefore backward. Forward does not.)',
      next: 'Stage 1.',
    },
  });

  /* 4 ─ stage 1 */
  Deck.slide({
    id: 'c55-04', type: 'concept', valign: 'center', title: 'Stage 1 — initialize the parameters',
    subtitle: 'Every weight and bias needs a starting value before the first forward pass.',
    objective: 'Describe parameter initialization as the first stage of training.',
    concepts: ['Initialize → forward → loss → backward → update → repeat'],
    html: `
    <table class="data" style="margin:10px auto 0;font-size:30px"><tr>${N.names.map((n) => `<th style="text-transform:none">${n}</th>`).join('')}</tr>
      <tr>${N.params.map((v) => `<td>${f(v)}</td>`).join('')}</tr></table>
    <div class="row" style="gap:40px;margin-top:46px">
      <div class="col card" data-step="1" style="flex:1"><div class="label">In this course</div><p style="font-size:29px;margin:8px 0 0">Fixed, simple values, so every calculation can be done by hand.</p></div>
      <div class="col card" data-step="2" style="flex:1"><div class="label">In practice</div><p style="font-size:29px;margin:8px 0 0">Small random values, scaled to keep gradients healthy (Chapter 58).</p></div>
    </div>`,
    notes: {
      objective: 'Stage 1.',
      explain: 'Our nine starting values come from Chapter 43. Real networks start from random numbers: if all weights were equal, all hidden neurons would compute the same thing and receive the same gradient forever (symmetry). Chapter 54 showed why the SCALE matters too.',
      ask: 'What would happen if every weight started at 0? (With ReLU every hidden neuron outputs b, both hidden neurons get identical gradients — and the hidden weights’ gradients δⱼxᵢ start at 0 because vⱼ = 0.)',
      next: 'Stages 2–5, one iteration.',
    },
  });

  /* 5 ─ one iteration, stage by stage (player on the network) */
  const fr = [
    { t: `Forward: a = [${f(N.a[0])}, ${f(N.a[1])}], ŷ = ${f(N.yhat)}`, s: 1, ann: [{ at: 'h1', text: `a₁ = ${f(N.a[0])}`, c: 'act', dy: -74 }, { at: 'h2', text: `a₂ = ${f(N.a[1])}`, c: 'act', dy: 96 }, { at: 'out', text: `ŷ = ${f(N.yhat)}`, c: 'pred', dy: -74 }] },
    { t: `Loss: (${f(N.yhat)} − ${f(Y, 1)})² = ${f(N.loss)}`, s: 2, loss: f(N.loss) },
    { t: `Backward: δ = ${f(N.delta)}, then all nine gradients (Ch 52)`, s: 3, loss: f(N.loss), g: true },
    { t: `Update (η = ${N.lr}): v₁ ${f(W.v1)} → ${f(NW.v1, 3)}, w₂₁ ${f(W.w21)} → ${f(NW.w21, 3)}, …`, s: 4, upd: true },
    { t: `Next iteration starts: forward again → ŷ = ${f(N.newYhat, 3)}, loss ${f(N.newLoss, 4)}`, s: 1, upd: true, loss: f(N.newLoss, 3), ann: [{ at: 'out', text: `ŷ = ${f(N.newYhat, 3)}`, c: 'pred', dy: -74 }] },
  ];
  const grad = { '0-0-0': N.dW1[0][0], '0-0-1': N.dW1[0][1], '0-1-0': N.dW1[1][0], '0-1-1': N.dW1[1][1], '1-0-0': N.dv[0], '1-1-0': N.dv[1] };
  const Wm = [[W.w11, W.w12], [W.w21, W.w22]], NWm = [[NW.w11, NW.w12], [NW.w21, NW.w22]];
  Deck.slide({
    id: 'c55-05', type: 'animation', title: 'One iteration, stage by stage',
    objective: 'Follow one complete training iteration on the network: forward, loss, backward, update.',
    concepts: ['Initialize → forward → loss → backward → update → repeat', 'Forward propagation vs backpropagation'],
    html: `
    <div class="row" style="gap:24px;align-items:center">
      <div style="flex:2"><svg class="net" viewBox="${BP.VB}" style="width:100%;max-height:440px"></svg></div>
      <div style="flex:1"><svg class="cyc" viewBox="0 0 340 470" style="width:100%;max-height:440px"></svg></div>
    </div>
    <div class="row" style="gap:40px;align-items:center;margin-top:8px"><div class="pl"></div><p class="lead now" style="margin:0;flex:1;font-size:28px"></p></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('.net'), cyc = body.querySelector('.cyc'), now = body.querySelector('.now');
      const render = (k) => {
        const F = fr[k - 1] || { s: 0 };
        svg.innerHTML = '';
        const P = F.upd ? NWm : Wm, V = F.upd ? [NW.v1, NW.v2] : [W.v1, W.v2];
        BP.net(svg, {
          edgeLabel: (l, i, j) => ({ text: f(l ? V[i] : P[i][j], F.upd ? 3 : 2), c: F.upd && k === 4 ? 'pred' : 'weight' }),
          edgeGrad: F.g ? (l, i, j) => f(grad[`${l}-${i}-${j}`]) : null,
          edgeColor: F.g ? () => 'grad' : null,
          nodeAnn: F.ann || [], loss: { text: F.loss || 'ℓ' }, efs: 23,
        });
        cyc.innerHTML = '';
        STAGES.slice(1).forEach(([t, c], i) => {
          const y = 40 + i * 104, on = F.s === i + 1;
          Plot.el('rect', { x: 40, y, width: 260, height: 76, rx: 12, fill: on ? Plot.C[c][1] : '#fff', stroke: Plot.C[c][0], 'stroke-width': on ? 5 : 2 }, cyc);
          BP.text(cyc, 170, y + 48, `${i + 2}. ${t}`, { c, fs: 28, fw: on ? 800 : 600, halo: false });
        });
        now.textContent = k ? `${k}. ${F.t}` : 'Press Next: the parameters are initialized; run one iteration.';
      };
      UI.player(body.querySelector('.pl'), fr.length, render, ctx);
    },
    notes: {
      objective: 'Stages 2–5 on the real network (the numbers of Chapters 43 and 52).',
      explain: 'Frame 1: forward values. Frame 2: the loss needs the target. Frame 3: the backward pass fills in all nine gradients (orange) — no parameter changes yet. Frame 4: the update changes all nine at once (green). Frame 5: the next iteration’s forward pass already uses the new values: loss 2.56 → 0.0230.',
      why: 'The stage order is fixed: you cannot backpropagate before the forward pass (the local derivatives need its values), and you must not update before every gradient is computed (Chapters 49, 51).',
      ask: 'Which frames would run if Ravi only wanted a price for a new house? (Frame 1 only: forward.)',
      next: 'Repeat the loop.',
    },
  });

  /* 6 ─ repeated iterations */
  Deck.slide({
    id: 'c55-06', type: 'graph', title: 'Repeat: the loss keeps falling',
    subtitle: `Same house, same η = ${N.lr}; each iteration uses the previous iteration’s parameters.`,
    objective: 'Read the loss over repeated training iterations.',
    concepts: ['Initialize → forward → loss → backward → update → repeat'],
    html: `
    <div class="row" style="gap:30px;align-items:center">
      <div style="flex:1.8"><svg viewBox="0 0 1060 440" style="width:100%"></svg></div>
      <div class="col" style="flex:.8">
        <table class="data" style="font-size:27px"><tr><th>Iteration</th><th>Loss</th><th>ŷ</th></tr>
          ${[0, 1, 2, 3, 4, 6].map((k) => `<tr><td>${k}</td><td class="c-loss b">${sci(H[k].loss)}</td><td>${f(H[k].output[0][0], 4)}</td></tr>`).join('')}</table>
      </div>
    </div>
    <div class="statement" style="margin-top:16px">Each iteration: one forward pass, one backward pass, one update.</div>`,
    mount(body) { logCurve(body.querySelector('svg'), H.map((h) => h.loss), { labels: [0, 1, 2] }); },
    notes: {
      objective: 'From one step to training.',
      explain: 'Loss on a log scale (each gridline = 100×). 2.56 → 0.0230 → 0.0033 → 0.00064 → … The prediction approaches ₹30 lakh, overshooting slightly and settling: 1.4, 2.848, 3.058, 2.975, 3.011, 2.996 …',
      math: 'Near the minimum the error shrinks by a roughly constant factor per step (here ≈ 0.4 in the error, ≈ 0.17 in the loss): a straight line on the log plot.',
      why: 'Training on a single house is a teaching simplification: the network can fit one example perfectly (loss → 0). With many houses the loss levels off above 0, and the question becomes generalization (Part 10).',
      ask: 'Why do later iterations lower the loss by smaller absolute amounts? (Gradients shrink as the error shrinks: δ = 2(ŷ − y).)',
      next: 'Now run the whole loop yourself.',
    },
  });

  /* 7 ─ full training simulator (only after every individual calculation) */
  Deck.slide({
    id: 'c55-07', type: 'interactive-simulator', tag: 'Try it', title: 'Training loop simulator',
    objective: 'Run the complete training loop for a chosen learning rate and number of iterations and inspect the result.',
    concepts: ['Initialize → forward → loss → backward → update → repeat'],
    html: `
    <div class="row" style="gap:26px;align-items:center;height:100%">
      <div style="flex:1.9"><svg viewBox="0 0 1060 440" style="width:100%"></svg>
        <div class="row" style="gap:40px;margin-top:6px;justify-content:center">
          <div class="readout"><div class="label">Prediction ŷ</div><div class="v yh" style="color:var(--pred-t, #15803D)"></div></div>
          <div class="readout"><div class="label">Loss</div><div class="v ll" style="color:var(--loss-t)"></div></div>
          <div class="readout"><div class="label">Passes run</div><div class="v ps" style="font-size:38px"></div></div>
        </div></div>
      <div class="col card" style="flex:.9">
        <div class="io-in calc ctl-host"></div>
        <div class="btns" style="margin-top:10px"><button class="btn step1">+1 iteration</button><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      let ctl = null;
      const draw = (v) => {
        const hist = P7.train(N.net, [X], [Y], v.lr, v.k), last = hist[hist.length - 1];
        const losses = hist.map((h) => h.loss);
        logCurve(svg, losses, { lo: -10, labels: [] });
        const yh = last.output[0][0];
        body.querySelector('.yh').textContent = Number.isFinite(yh) ? f(yh, 4) : 'diverged';
        body.querySelector('.ll').textContent = Number.isFinite(last.loss) ? sci(last.loss) : '∞';
        body.querySelector('.ps').textContent = `${v.k} fwd + ${v.k} bwd`;
      };
      ctl = UI.controls(body.querySelector('.ctl-host'), [
        { key: 'lr', name: 'Learning rate η', min: 0.005, max: 0.2, step: 0.005, value: N.lr, color: 'navy', decimals: 3 },
        { key: 'k', name: 'Iterations', min: 0, max: 40, step: 1, value: C.steps, color: 'grad', decimals: 0 },
      ], ctx, draw);
      ctx.on(body.querySelector('.step1'), 'click', () => { const v = ctl.values(); ctl.set('k', Math.min(40, v.k + 1)); });
      ctx.on(body.querySelector('.reset'), 'click', () => ctl.reset());
    },
    notes: {
      objective: 'The full network simulator — only now, after every stage was computed by hand.',
      explain: 'Every iteration runs NN.network.trainStep: forward, loss, backward (all nine gradients from the current parameters), update. The curve shows the loss after each update (log scale). Iteration 1 reproduces Chapter 52: 2.56 → 0.0230. The final reading includes the forward pass that measures the latest loss.',
      experiments: ['Set iterations to 1 (Chapter 52’s single step), then press "+1 iteration" repeatedly: the loss falls about 5–7× per step.', 'η = 0.01: slow, steady progress.', 'η = 0.055: almost exact after one step (Chapter 52’s best η).', 'η = 0.1: the first step overshoots (loss 2.8, then 7.2) and the loss keeps bouncing around 0.2.', 'η = 0.2: the first step sends the loss to 41; it recovers only slowly — a too-large η wastes iterations (and on other problems diverges, Chapter 23).'],
      ask: 'Which η reaches a loss below 10⁻⁶ in the fewest iterations? (Around 0.05–0.06.)',
      expect: `Default: ${C.steps} iterations, loss ≈ ${sci(H[C.steps].loss)}, ŷ ≈ 3.0000.`,
      next: 'How many iterations make an epoch?',
    },
  });

  /* 8 ─ iterations and epochs */
  const E = C.epoch;
  Deck.slide({
    id: 'c55-08', type: 'concept', valign: 'center', title: 'Iterations and epochs',
    subtitle: `Ravi’s ${E.n} sales, mini-batches of ${E.batch}, ${E.epochs} epochs.`,
    objective: 'Count iterations per epoch and total updates for a dataset, batch size and number of epochs.',
    concepts: ['Iterations and epochs'],
    html: `
    <style>[data-id="c55-08"] .hs{display:inline-flex;gap:8px;padding:10px 14px;border:3px solid var(--input);border-radius:12px;margin-right:16px;font-size:28px;font-weight:700;color:#2563EB}</style>
    <div class="row" style="gap:20px;align-items:center;font-size:28px"><b style="min-width:150px">One epoch:</b>
      <span class="hs">#1 #2</span><span class="hs" data-step="1">#3 #4</span><span class="hs" data-step="2">#5</span>
      <span data-step="3" style="margin-left:10px">→ <b>${E.perEpoch}</b> iterations (${E.n} / ${E.batch}, rounded up)</span></div>
    <div class="math-md" data-step="4" style="margin-top:44px">\\(\\text{updates} = ${E.perEpoch}\\ \\text{iterations/epoch} \\times ${E.epochs}\\ \\text{epochs} = \\mathbf{${E.updates}}\\)</div>
    <div class="statement" data-step="5" style="margin-top:44px">Iteration: one batch, one update. Epoch: every example seen once.</div>`,
    notes: {
      objective: 'Reconnect to Chapter 24 with the training loop in hand.',
      explain: 'Steps 1–3: five houses in batches of two → batches {#1, #2}, {#3, #4}, {#5}: three iterations per epoch (the last batch is smaller). Step 4: four epochs → 12 updates. Each iteration runs forward and backward on its batch only (Chapter 53: the batch gradient is the average over the batch).',
      math: 'iterations per epoch = ⌈n / batch size⌉. Total updates = iterations per epoch × epochs. Usually the examples are shuffled each epoch.',
      ask: 'With batch size 5, how many updates in 4 epochs? (4 — full-batch gradient descent.)',
      next: 'Two words that are often mixed up.',
    },
  });

  /* 9 ─ forward vs backward */
  Deck.slide(T.compare({
    title: 'Forward propagation vs backpropagation',
    cols: ['', 'Forward propagation', 'Backpropagation'],
    rows: [
      ['Direction', 'input → output', 'loss → input'],
      ['Carries', 'values: z, a, ŷ', 'gradients: δ, ∂ℓ/∂θ'],
      ['Needs', 'parameters and input', 'forward values and target'],
      ['Produces', 'prediction and loss', 'one gradient per parameter'],
      ['Used in inference?', 'yes', 'no'],
    ],
    reveal: true,
    statement: 'Backprop is the forward pass’s mirror image, and costs only about two forward passes.',
    spec: {
      id: 'c55-09', objective: 'Distinguish forward propagation from backpropagation by direction, content, inputs and outputs.',
      concepts: ['Forward propagation vs backpropagation'],
      notes: {
        explain: 'One row per click. Backprop depends on forward: it reuses the stored z and a values (Chapter 49: “every value is kept”).',
        math: 'Cost: forward ≈ one multiply-add per weight; backward ≈ two (one for ∂L/∂W, one for ∂L/∂A). Chapter 46’s comparison counted one forward + one backward pass for all gradients.',
        ask: 'Why must the forward values be kept until the backward pass? (Local derivatives like ReLU′(z) and ∂z/∂w = x need them.)',
        next: 'Backprop vs optimization.',
      },
    },
  }));

  /* 10 ─ backprop vs optimization */
  Deck.slide({
    id: 'c55-10', type: 'concept', valign: 'center', title: 'Backpropagation computes; the optimizer decides',
    objective: 'Separate backpropagation (computing gradients) from optimization (choosing the update).',
    concepts: ['Backpropagation vs optimization'],
    html: `
    <div class="row" style="gap:26px;align-items:stretch">
      <div class="col card" style="flex:1;border-top:5px solid #C2410C"><div class="label" style="color:#C2410C">Backpropagation</div>
        <p style="font-size:29px;margin:10px 0 0">Answers: <b>how does the loss change</b> with each parameter?</p>
        <div class="math-md" style="margin-top:14px">\\(\\nabla_\\theta L = [${N.grads.slice(0, 3).map((g) => f(g)).join(',\\ ')},\\ \\ldots]\\)</div></div>
      <div class="col card" data-step="1" style="flex:1;border-top:5px solid #15803D"><div class="label" style="color:#15803D">Optimizer</div>
        <p style="font-size:29px;margin:10px 0 0">Answers: <b>how far should each parameter move?</b></p>
        <div class="math-md" style="margin-top:14px">\\(\\theta \\leftarrow \\theta - \\eta\\,\\nabla_\\theta L\\)</div></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:44px">Same gradients, different optimizers: gradient descent, momentum, Adam (Part 8).</div>`,
    notes: {
      objective: 'Name the two jobs.',
      explain: 'Backprop produced the nine numbers of Chapter 52. Gradient descent turned them into steps with η = 0.05. Part 8 keeps backprop unchanged and replaces only the second box: momentum (Chapter 56) remembers past gradients; adaptive optimizers (Chapter 57) give each parameter its own step size.',
      mistakes: 'Saying “backpropagation updates the weights”. It does not change any weight (next slide).',
      ask: 'If you switch from gradient descent to Adam, does the backward pass change? (No.)',
      next: 'That misconception, explicitly.',
    },
  });

  /* 11 ─ training vs inference */
  const NH = C.newHouse;
  Deck.slide(T.compare({
    title: 'Training vs inference',
    cols: ['', 'Training', 'Inference (using the model)'],
    rows: [
      ['Stages', 'forward, loss, backward, update', 'forward only'],
      ['Needs the target y?', 'yes', 'no — it is unknown'],
      ['Parameters', 'change every iteration', 'fixed (the trained values)'],
      ['Ravi’s example', `house #2: loss 2.56 → ${sci(H[C.steps].loss)}`, `new house ${f(NH.x[0] * 1000, 0)} sq. ft., ${f(NH.x[1], 0)} bed → <b class="c-pred">${f(C.inference, 2)}</b> (₹${f(C.inference * 10, 1)} lakh)`],
    ],
    reveal: true,
    statement: 'Training happens once (or occasionally). Inference happens every time someone asks for a price.',
    spec: {
      id: 'c55-11', objective: 'Distinguish training from inference by stages, data needed and parameter behaviour.',
      concepts: ['Training vs inference'],
      notes: {
        explain: `After ${C.steps} iterations the trained parameters are fixed. For a new house (1,200 sq. ft., 3 bedrooms, synthetic) the network runs one forward pass: ŷ ≈ ${f(C.inference, 3)}, i.e. about ₹${f(C.inference * 10, 1)} lakh. No loss (there is no known price yet), no gradients, no update.`,
        why: 'This closes the loop opened in Chapter 01: the machine learned from past sales and now predicts prices it has never seen. Whether such predictions are GOOD for new houses is generalization (Part 10) — our network saw only one house.',
        ask: 'Which part of the code could you delete in a deployed price app? (Loss, backward and update.)',
        next: 'A common misconception.',
      },
    },
  }));

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Backpropagation updates the weights?',
    myth: 'Backpropagation is the learning algorithm: it goes backwards through the network and adjusts each weight.',
    fact: 'Backpropagation only <b>computes gradients</b>. No parameter changes during it. The optimizer’s update is a separate stage.',
    why: `In Chapter 52 the backward pass produced nine numbers; only the update (η = ${N.lr}) changed the weights.`,
    spec: {
      id: 'c55-12', objective: 'Correct the belief that backpropagation itself updates the parameters.',
      notes: {
        explain: 'The confusion comes from casual language (“train with backprop”). Precisely: training = repeat {forward, loss, backprop, optimizer step}.',
        why: 'Keeping them separate is what allowed Chapters 49 and 51’s rule: all gradients from the original parameters, THEN update.',
        ask: 'Name one optimizer that is not plain gradient descent. (Momentum, Adam — Part 8.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ check */
  Deck.slide(T.check({
    question: 'Ravi now has 1,000 past sales. He trains with mini-batches of 50 for 3 epochs. How many iterations per epoch, how many updates in total, and how many backward passes?',
    answer: 'Iterations per epoch: 1,000 / 50 = <b>20</b><br>Updates: 20 × 3 = <b>60</b><br>Backward passes: <b>60</b> — one per batch (each covers 50 houses at once)',
    spec: {
      id: 'c55-13', objective: 'Count iterations, updates and backward passes for a training configuration.',
      notes: {
        explain: 'One iteration = one batch = one forward pass + one backward pass + one update. Each backward pass is a matrix backward over 50 rows (Chapter 53).',
        expect: '20, 60, 60.',
        mistakes: 'Counting one backward pass per house (3,000): the batch is processed together.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['learning from past sales', 'training loop', '\\(\\text{forward} \\to \\text{loss} \\to \\text{backward} \\to \\text{update}\\)', 'c-grad', 'this chapter'],
      ['one pass over all sales', 'epoch', '\\(\\lceil n / B \\rceil\\ \\text{iterations}\\)', '', 'Chapter 24'],
      ['computing the blame', 'backpropagation', '\\(\\nabla_\\theta L\\)', 'c-grad', 'Chapter 46'],
      ['deciding the step', 'optimizer', '\\(\\theta \\leftarrow \\theta - \\eta\\nabla L\\)', 'c-pred', 'Chapter 21'],
      ['pricing a new house', 'inference', '\\(\\text{forward pass only}\\)', 'c-pred', 'this chapter'],
    ],
    spec: {
      id: 'c55-14', objective: 'Map story words to the terms of the training lifecycle.',
      notes: { explain: 'One row per click. This closes Part 7.', next: 'Summary and Part 8.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 55 in four takeaways',
    lines: [
      { h: 'One loop', d: 'forward → loss → backward → update', c: 'grad' },
      { h: 'Repeat', d: `loss ${f(N.loss)} → ${f(N.newLoss, 4)} → ${sci(H[2].loss)} …`, c: 'loss' },
      { h: 'Backprop ≠ optimizer', d: 'gradients vs. the step rule', c: 'weight' },
      { h: 'Inference = forward only', d: `new house → ₹${f(C.inference * 10, 1)} lakh`, c: 'pred' },
    ],
    next: { num: 56, title: 'Momentum', text: 'Part 8 keeps the gradients and improves the step: momentum remembers where the previous updates were heading.' },
    spec: {
      id: 'c55-15', objective: 'Consolidate the chapter and Part 7, and preview Chapter 56.',
      notes: {
        explain: 'Reveal the four takeaways. Part 7 recap: why backprop (46), chain rule (47), graphs (48), one neuron (49), activations (50), two neurons (51), a full network (52), matrices (53), gradient flow (54), the lifecycle (55).',
        ask: '"In Chapter 52, a larger η overshot. How could an optimizer move fast along steady directions but not overshoot?" (Momentum — next chapter.)',
        next: 'Chapter 56: Momentum.',
      },
    },
  }));
})();

/* ===========================================================
   Chapter 73 — Early stopping                 (Part 10 · CORE)
   Story: Ravi trains a 1-16-1 tanh network on the 10 stage-7 training houses and checks it on the
   10 validation houses after every epoch. When should he stop?
   Numbers: a real seeded training run computed by the library (NN.part10b.trainRun with
   NN.network + NN.optimizer.adam), config in NN.ex.p10b.ch73. Patience rule: NN.part10b.earlyStop.
   =========================================================== */
(function () {
  const S = NN.scalar, P = NN.part10b, X = NN.ex.p10b.ch73, U = window.U10b, D = NN.ex.p10b.stage7;
  const C = X.cfg, EP = Array.from({ length: C.epochs + 1 }, (_, e) => e);
  const R = () => X.run(), B = () => X.best();
  const GRID = Array.from({ length: 161 }, (_, i) => i * 0.2);
  const TRAIN = Plot.C.op[0], VAL = Plot.C.loss[0];
  /** the flat stretch: first stall (patience 1) and the next new best after it */
  const stall = () => { const v = R().val, s = P.earlyStop(v, 1).best; let n = s + 1; while (v[n] >= v[s]) n++; return { from: s, next: n }; };

  /** learning-curve chart: training (grey, dashed) and validation (red) MSE per epoch */
  const curves = (svg, box, o) => {
    o = o || {};
    const G = Plot.graph(svg, { x: o.x || X.plot.x, y: o.y || X.plot.y, box, xticks: o.xticks || X.plot.xticks, yticks: o.yticks || X.plot.yticks, xlabel: 'epoch', ylabel: o.ylabel === false ? null : 'MSE (lakh²)', fs: o.fs || 24 });
    const r = R();
    const gT = Plot.el('g', o.trainStep ? { 'data-step': o.trainStep } : {}, G.plot), gV = Plot.el('g', o.valStep ? { 'data-step': o.valStep } : {}, G.plot);
    U.path(G, EP, r.train, { stroke: TRAIN, 'stroke-dasharray': '10 7' }, gT);
    if (!o.noVal) U.path(G, EP, r.val, { stroke: VAL }, gV);
    return G;
  };
  const vline = (G, e, color, label, step, dy) => {
    const g = Plot.el('g', step ? { 'data-step': step } : {}, G.over);
    Plot.el('line', { x1: G.sx(e), x2: G.sx(e), y1: G.T, y2: G.T + G.H, stroke: color, 'stroke-width': 2.5, 'stroke-dasharray': '4 5' }, g);
    if (label) Plot.el('text', { x: G.sx(e) + 10, y: G.T + (dy || 28), 'font-size': 24, 'font-weight': 700, fill: color, text: label }, g);
    return g;
  };

  Deck.chapter({ id: 'c73', part: 10, num: 73, title: 'Early stopping', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 73, part: 10, partTitle: 'Generalization and model quality', chapterTitle: 'Early stopping', questionStep: 1,
    question: 'Training loss keeps falling for as long as Ravi lets it run. So when should he stop?',
    spec: {
      id: 'c73-01', objective: 'Pose the chapter question: how long should a network be trained?',
      notes: {
        prereq: 'Epochs (Ch 24), the training lifecycle (Ch 55), Adam (Ch 57), validation sets (Ch 68), overfitting (Ch 69).',
        explain: 'Chapters 71–72 changed the loss or the network. Early stopping changes only one thing: how long we train. It is the most widely used regularizer because it costs nothing.',
        ask: '"If you revise for an exam, is more revision always better?"',
        expect: 'Up to a point; then you start memorising last year’s answers instead of understanding.',
        next: 'Objectives.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Read learning curves', d: 'training and validation loss per epoch', c: 'loss' },
      { h: 'Find the best epoch', d: 'where validation loss is lowest', c: 'pred' },
      { h: 'Use patience', d: 'wait a few epochs before giving up', c: 'weight' },
      { h: 'Restore the best parameters', d: 'keep a copy, roll back at the end', c: 'input' },
    ],
    footnote: 'One real, seeded training run: a 1-16-1 tanh network trained with Adam on the stage-7 houses.',
    spec: {
      id: 'c73-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', next: 'Look at the training run.' },
    },
  }));

  /* 3 ─ problem: training loss only goes down */
  Deck.slide({
    id: 'c73-03', type: 'problem-statement', scene: 'Scene 1', title: 'Training loss falls for all 500 epochs',
    subtitle: 'A network with 16 hidden tanh neurons, trained with Adam on Ravi’s 10 training houses.',
    objective: 'See that training loss alone cannot tell us when to stop.',
    concepts: ['Training loss'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.5"><svg viewBox="0 0 900 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">From <b class="c-loss">${S.fmt(R().train[0], 1)}</b> to <b class="c-loss">${S.fmt(R().train[C.epochs], 1)}</b> lakh².</p>
        <p class="lead" data-step="1">Is epoch ${C.epochs} the best model?</p>
        <div class="statement" data-step="2" style="margin-top:30px">Training loss cannot say: it only sees the training houses.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      curves(svg, [100, 56, 760, 410], { noVal: true });
      U.legend(svg, 110, 22, [{ kind: 'dash', color: TRAIN, label: 'training MSE' }]);
    },
    notes: {
      objective: 'Set up the question with real numbers.',
      explain: 'This is a real run, computed in your browser by the course library: 16 tanh hidden neurons, Adam with learning rate 0.003, full-batch, 500 epochs, weights initialised from seed 7. Inputs are scaled (size − 16)/12 and prices (price − 45)/10; losses are shown back in lakh². Training MSE falls from about 26.8 to about 1.5.',
      why: 'A network with 49 parameters can fit 10 noisy points almost perfectly if we let it. Falling training loss is guaranteed; it says nothing about new houses.',
      math: 'Epoch e = the parameters after e full passes over the 10 training houses (epoch 0 = the random start). MSE = (1/10) Σ (ŷᵢ − yᵢ)².',
      ask: 'What extra information do we need to decide when to stop?',
      expect: 'The loss on houses the network does not train on — the validation set.',
      next: 'Add the validation curve.',
    },
  });

  /* 4 ─ concept: both curves */
  Deck.slide({
    id: 'c73-04', type: 'graph-exploration', title: 'Two learning curves tell the story',
    subtitle: 'The same run, also checked on the 10 validation houses after every epoch.',
    objective: 'Read training and validation loss curves together and locate the epoch where validation loss is lowest.',
    concepts: ['Training loss', 'Validation loss', 'Best validation point'],
    html: `
    <div class="row" style="gap:46px;align-items:center">
      <div style="flex:1.55"><svg viewBox="0 0 900 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Validation loss falls, then <b>rises</b>.</p>
        <p class="lead" data-step="2">Lowest at epoch <b>${B().best}</b>: ${S.fmt(B().bestLoss, 1)} lakh².</p>
        <div class="statement" data-step="3" style="margin-top:26px">After that, the network learns noise.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = curves(svg, [100, 56, 760, 410], { valStep: 1 });
      U.legend(svg, 110, 22, [{ kind: 'dash', color: TRAIN, label: 'training MSE' }, { kind: 'line', color: VAL, label: 'validation MSE' }]);
      vline(G, B().best, Plot.C.pred[0], `best: epoch ${B().best}`, 2);
      const g = Plot.el('g', { 'data-step': 3 }, G.over);
      Plot.el('text', { x: G.sx(330), y: G.sy(18), 'font-size': 24, 'font-weight': 600, fill: VAL, text: 'overfitting →' }, g);
    },
    notes: {
      objective: 'The central picture of the chapter.',
      explain: 'Step 1: validation MSE (red) starts at about 39.8, falls to a minimum, then climbs to about 45 by epoch 500 while training MSE keeps falling. Step 2: the minimum is at epoch 74, about 22.7 lakh². Step 3: the widening gap after that is overfitting, the same story as Chapter 69, now told over time instead of over model size.',
      math: 'Both curves are computed every epoch from the same parameters: L_train(e) on the 10 training houses, L_val(e) on the 10 validation houses. Validation houses never produce gradients.',
      ask: 'Why is validation loss above training loss everywhere here? (The network is fitted to the training houses; validation houses carry their own noise, σ = 4 → noise variance 16 lakh².)',
      misconception: 'A rising validation curve does not mean training is broken. Training is doing its job too well.',
      next: 'See what the network looks like at three moments.',
    },
  });

  /* 5 ─ three snapshots */
  Deck.slide({
    id: 'c73-05', type: 'graph-exploration', title: 'The same network at three moments',
    subtitle: 'Green line: the network’s price for every size. Dots: training houses. Squares: validation houses.',
    objective: 'Connect points on the learning curve to the shape of the fitted function: untrained, best, overfitted.',
    concepts: ['Best validation point', 'Validation loss'],
    html: `
    <div class="row" style="gap:20px">
      ${[0, 'best', C.epochs].map((e, i) => `<div class="col" ${i ? `data-step="${i}"` : ''}><svg class="s${i}" viewBox="0 0 520 470" style="width:100%"></svg></div>`).join('')}
    </div>
    <div class="statement" data-step="3" style="margin-top:12px">Stop where the curve follows the trend, not the noise.</div>`,
    mount(body) {
      const r = R();
      [0, B().best, C.epochs].forEach((e, i) => {
        const svg = body.querySelector('.s' + i);
        const G = Plot.graph(svg, { x: D.plot.x, y: D.plot.y, box: [86, 50, 410, 330], xticks: [0, 8, 16, 24, 32], yticks: [0, 20, 40, 60, 80], xlabel: 'size (100 sq. ft.)', ylabel: i ? null : 'price (₹ lakh)', fs: 24 });
        U.path(G, GRID, r.predictMany(e, GRID), { stroke: Plot.C.pred[0] });
        D.train.forEach((h) => Plot.target(G, h.size, h.price, G.plot, 7));
        D.val.forEach((h) => U.valMark(G, h.size, h.price, G.plot, 6));
        Plot.el('text', { x: G.L + G.W / 2, y: 24, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: Plot.C.navy[0], text: `epoch ${e}` }, svg);
        Plot.el('text', { x: G.L + 8, y: G.T + 28, 'font-size': 22, fill: VAL, 'font-weight': 600, text: `validation MSE ${S.fmt(r.val[e], 1)}` }, svg);
      });
    },
    notes: {
      objective: 'Make the learning curve concrete.',
      explain: 'Green: the network’s prediction across all sizes. Filled circles: training houses; squares: validation houses. Epoch 0: random weights, a meaningless curve (validation 39.8). Step 1, epoch 74: a smooth rising curve (validation 22.7). Step 2, epoch 500: the curve bends to touch training points and misses the squares (validation 45.4).',
      why: 'Every epoch is a different model. Early stopping simply chooses which one to keep.',
      ask: 'Where does the epoch-500 curve go wrong most visibly? (Between and beyond the training points, where only validation houses can expose it.)',
      next: 'Scrub through all 500 epochs yourself.',
    },
  });

  /* 6 ─ explorer (Layout D) */
  Deck.slide({
    id: 'c73-06', type: 'interactive-calculator', tag: 'Try it', title: 'Learning-curve explorer',
    subtitle: 'Pick an epoch: the fitted curve and both losses update together.',
    objective: 'Explore how the fitted function and the training and validation losses change over the epochs of a real training run.',
    concepts: ['Training loss', 'Validation loss', 'Best validation point'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.25"><svg class="fit" viewBox="0 0 900 600" style="width:100%"></svg></div>
      <div class="col">
        <div class="card" style="padding:16px 24px">
          <div class="calc"></div>
          <div class="row" style="gap:28px">
            <div class="readout"><div class="label">Training MSE (lakh²)</div><div class="v tr" style="font-size:42px;color:var(--op)"></div></div>
            <div class="readout"><div class="label">Validation MSE (lakh²)</div><div class="v va" style="font-size:42px;color:var(--loss)"></div></div>
          </div>
          <div class="small muted" style="margin-top:8px">Loss per epoch: <span style="color:var(--op)">training (dashed)</span>, <span style="color:var(--loss)">validation</span>; green line = chosen epoch</div>
          <svg class="lc" viewBox="0 0 560 250" style="width:100%;margin-top:2px"></svg>
          <div class="btns"><button class="btn reset">Reset</button></div>
        </div>
      </div>
    </div>`,
    mount(body, ctx) {
      const r = R(), svg = body.querySelector('.fit');
      const G = U.stage7(svg, [96, 56, 770, 440]);
      U.legend(svg, 100, 20, [{ kind: 'target', label: 'training' }, { kind: 'val', label: 'validation' }, { kind: 'line', color: Plot.C.pred[0], label: 'network at this epoch' }]);
      const fit = U.path(G, [0], [0], { stroke: Plot.C.pred[0] }, G.curveLayer);
      const lc = body.querySelector('.lc');
      const L = curves(lc, [70, 14, 470, 170], { fs: 20, ylabel: false, xticks: [0, 250, 500], yticks: [0, 30, 60] });
      const mk = Plot.el('line', { y1: L.T, y2: L.T + L.H, stroke: Plot.C.pred[0], 'stroke-width': 3 }, L.over);
      UI.controls(body.querySelector('.calc'), [
        { key: 'e', name: 'Epoch', min: 0, max: C.epochs, step: 1, value: B().best, color: 'navy', decimals: 0 },
      ], ctx, ({ e }) => {
        e = Math.round(e);
        U.setPath(fit, G, GRID, r.predictMany(e, GRID));
        body.querySelector('.tr').textContent = S.fmt(r.train[e], 1); body.querySelector('.va').textContent = S.fmt(r.val[e], 1);
        mk.setAttribute('x1', L.sx(e)); mk.setAttribute('x2', L.sx(e));
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Let learners see the whole run, epoch by epoch.',
      explain: 'The slider chooses an epoch; the stored parameters of that epoch draw the green curve (a forward pass for 161 sizes). The small chart marks the epoch on both learning curves. Starts at the best epoch, 74.',
      experiments: [
        'Epoch 0: random start — training 26.8, validation 39.8.',
        'Epoch 74: the best validation MSE, 22.7; a smooth curve.',
        'Epoch 200: training 9.6, validation 25.3 — the curve starts to bend towards individual circles.',
        'Epoch 500: training 1.5, validation 45.4 — memorisation.',
        'Type 600: rejected — the run only has 500 epochs.',
      ],
      math: 'The run is deterministic: the same seed gives the same curves on every computer. Different seeds give different curves and a different best epoch — another reason to use a rule rather than eyeballing.',
      next: 'Name the best epoch precisely.',
    },
  });

  /* 7 ─ formula */
  Deck.slide(T.formula({
    title: 'The best epoch',
    tex: 'e^{*} \\;=\\; \\arg\\min_{e} \\; \\cl{L_{\\text{val}}(e)}',
    legend: [
      { tex: 'e', meaning: 'an epoch number: 0, 1, 2, …' },
      { tex: '\\cl{L_{\\text{val}}(e)}', meaning: 'validation loss with the parameters after epoch e' },
      { tex: '\\arg\\min_e', meaning: 'the epoch at which it is smallest (not the smallest value itself)' },
      { tex: 'e^{*}', meaning: `here ${B().best}, with \\(\\cl{L_{\\text{val}}} \\approx ${S.fmt(B().bestLoss, 2)}\\) lakh²` },
    ],
    reveal: true,
    spec: {
      id: 'c73-07', objective: 'Define the best epoch as the argmin of the validation loss.',
      concepts: ['Best validation point'],
      notes: {
        objective: 'Read "arg min" without fear.',
        explain: 'min asks "how small does it get?" (22.72). arg min asks "where does that happen?" (epoch 74). Early stopping needs the where: which parameters to keep.',
        math: 'e* = arg minₑ L_val(e). If two epochs tie, take the earlier one (simpler model, less training).',
        mistakes: 'Using arg min of the training loss: always the last epoch.',
        next: 'But during training we cannot see the future. How do we know epoch 74 was the best while we are still at epoch 80?',
      },
    },
  }));

  /* 8 ─ the bottom is flat (zoom) */
  Deck.slide({
    id: 'c73-08', type: 'graph-exploration', title: 'Near the bottom, the curve is almost flat',
    subtitle: 'Validation MSE, epochs 30 to 130, zoomed in.',
    objective: 'Recognise that validation loss can stall or wobble near its minimum, so the first pause is not the end.',
    concepts: ['Patience', 'Validation loss'],
    html: `
    <div class="row" style="gap:46px;align-items:center">
      <div style="flex:1.55"><svg viewBox="0 0 900 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Epochs ${stall().from + 1}–${stall().next - 1}: no new best.</p>
        <p class="lead" data-step="2">Then it falls again, to epoch ${B().best}.</p>
        <div class="statement" data-step="3" style="margin-top:26px">Do not stop at the first pause. Wait a little: <b>patience</b>.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg'), r = R();
      const G = Plot.graph(svg, { x: [30, 130], y: [22.6, 23.6], box: [150, 40, 710, 420], xticks: [30, 50, 70, 90, 110, 130], yticks: [22.6, 22.8, 23, 23.2, 23.4, 23.6], xlabel: 'epoch', fs: 24 });
      Plot.el('text', { x: G.L - 92, y: G.T + G.H / 2, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 600, fill: '#2B2F36', transform: `rotate(-90 ${G.L - 92} ${G.T + G.H / 2})`, text: 'validation MSE (lakh²)' }, svg);
      U.path(G, EP, r.val, { stroke: VAL });
      const s57 = stall().from;
      const g1 = Plot.el('g', { 'data-step': 1 }, G.plot);
      Plot.el('rect', { x: G.sx(s57), y: G.T, width: G.sx(stall().next - 1) - G.sx(s57), height: G.H, fill: Plot.C.bias[1] }, g1);
      g1.parentNode.insertBefore(g1, g1.parentNode.firstChild);
      Plot.el('text', { x: (G.sx(s57) + G.sx(stall().next - 1)) / 2, y: G.T + G.H - 18, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 600, fill: Plot.C.bias[0], text: 'no new best', 'data-step': 1 }, G.over);
      vline(G, B().best, Plot.C.pred[0], `best: ${B().best}`, 2, 30);
    },
    notes: {
      objective: 'Motivate patience with the real curve.',
      explain: 'Zoomed to a 1-lakh² window. After epoch 57 the validation loss does not set a new record for a few epochs (step 1, shaded) — it is 22.83 at 57 and wobbles in the third decimal. Then it falls again to 22.72 at epoch 74 (step 2). A rule that stops at the first non-improvement would stop at epoch 58 (step 3).',
      why: 'With mini-batches, dropout or noisy validation sets, validation loss is much bumpier than here. Stopping at the first wobble wastes the rest of the improvement.',
      math: 'NN.part10b.earlyStop with patience 1 stops at 58 and keeps epoch 57 (22.83); with patience 20 it keeps epoch 74 (22.72).',
      ask: 'Is a difference of 0.11 lakh² important? (Here, hardly — the bigger risk is the opposite one: training for 400 extra epochs.)',
      next: 'The patience rule, step by step on a small example.',
    },
  });

  /* 9 ─ patience rule player on the small example */
  const CK = X.check;
  Deck.slide({
    id: 'c73-09', type: 'animation', title: 'The patience rule, epoch by epoch',
    subtitle: `Stop after ${CK.patience} epochs in a row without a new best.`,
    objective: 'Apply the patience rule by hand: track the best loss and a counter of epochs since it.',
    concepts: ['Patience', 'Best validation point', 'Restoring best parameters'],
    resetOnEnter: false,
    html: `
    <div class="row" style="gap:56px;align-items:flex-start">
      <div style="flex:1.2">
        <table class="data compact ptab" style="width:100%;font-size:28px"><tr><th style="text-align:left">Epoch</th><th>Validation loss</th><th>Best so far</th><th>Since best</th></tr></table>
      </div>
      <div class="col">
        <p class="lead fb" style="min-height:150px"></p>
        <div class="ply" style="margin-top:20px"></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const tab = body.querySelector(".ptab"), rows = CK.val.map(() => tab.insertRow());
      const res = CK.result;
      UI.player(body.querySelector('.ply'), res.stop + 1, (k) => {
        let best = 0;
        rows.forEach((r, e) => {
          if (e >= k) { r.innerHTML = `<td style="text-align:left" class="muted">${e}</td><td></td><td></td><td></td>`; r.className = ''; return; }
          if (CK.val[e] < CK.val[best]) best = e;
          const since = e - best, isBest = since === 0;
          r.innerHTML = `<td style="text-align:left">${e}</td><td class="${isBest ? 'c-pred b' : ''}">${S.fmt(CK.val[e], 2)}</td><td style="white-space:nowrap">${S.fmt(CK.val[best], 2)} <span class="muted" style="font-size:22px">(epoch ${best})</span></td><td class="${since >= CK.patience ? 'c-loss b' : 'b'}">${since}</td>`;
          r.className = e === k - 1 ? 'hl' : '';
        });
        const fb = body.querySelector('.fb');
        if (k === 0) fb.textContent = 'Press Next to evaluate epoch 0.';
        else if (k === res.stop + 1) fb.innerHTML = `Counter reached ${CK.patience}: <b>stop at epoch ${res.stop}</b> and restore the parameters of epoch <b>${res.best}</b> (loss ${S.fmt(res.bestLoss, 2)}).`;
        else { const e = k - 1; fb.textContent = e === 0 || CK.val[e] < Math.min(...CK.val.slice(0, e)) ? `Epoch ${e}: new best — save these parameters, counter back to 0.` : `Epoch ${e}: no new best — counter goes up.`; }
      }, ctx);
    },
    notes: {
      objective: 'Execute the algorithm exactly.',
      explain: 'Hand-made validation history: 30, 25, 22, 21, 23, 22.5, 24, 26 with patience 3. Press Next for each epoch. New bests at 0, 1, 2, 3 (counter reset to 0 each time, parameters saved). Epoch 4 (23): counter 1. Epoch 5 (22.5 — better than 23 but not better than 21): counter 2. Epoch 6 (24): counter 3 = patience → stop. Restore epoch 3.',
      math: 'Rule: best ← e whenever L_val(e) < L_val(best); stop at the first e with e − best ≥ patience. (NN.part10b.earlyStop.)',
      mistakes: 'Resetting the counter at epoch 5 because 22.5 < 23. The comparison is always with the best so far (21), not with the previous epoch.',
      expect: 'Stop at epoch 6; keep epoch 3 (loss 21). Epoch 7 is never trained.',
      whiteboard: 'Draw the four columns and let learners call out each row.',
      next: 'Now choose the patience on the real run.',
    },
  });

  /* 10 ─ patience experiment on the real run */
  Deck.slide({
    id: 'c73-10', type: 'interactive-calculator', tag: 'Try it', title: 'Choose the patience',
    subtitle: 'The real run from slide 3: where would training stop?',
    objective: 'Explore how patience changes the stopping epoch, the restored epoch and the wasted epochs.',
    concepts: ['Patience', 'Restoring best parameters'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.35"><svg viewBox="0 0 900 590" style="width:100%"></svg></div>
      <div class="col">
        <div class="card" style="padding:16px 24px">
          <div class="calc"></div>
          <div class="row" style="gap:26px">
            <div class="readout"><div class="label">Stops at epoch</div><div class="v st" style="font-size:44px"></div></div>
            <div class="readout"><div class="label">Restores epoch</div><div class="v be" style="font-size:44px;color:var(--pred)"></div></div>
          </div>
          <div class="readout" style="margin-top:8px"><div class="label">Restored validation MSE</div><div class="v bl" style="font-size:44px;color:var(--loss)"></div></div>
          <div class="btns" style="margin-top:10px"><button class="btn reset">Reset</button></div>
        </div>
        <p class="note fb" style="margin-top:12px"></p>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), r = R();
      const G = curves(svg, [100, 56, 760, 440]);
      U.legend(svg, 110, 22, [{ kind: 'dash', color: TRAIN, label: 'training MSE' }, { kind: 'line', color: VAL, label: 'validation MSE' }]);
      const gStop = Plot.el('g', {}, G.over), gBest = Plot.el('g', {}, G.over);
      const shade = Plot.el('rect', { y: G.T, height: G.H, fill: Plot.C.op[1] }, G.plot);
      G.plot.insertBefore(shade, G.plot.firstChild);
      UI.controls(body.querySelector('.calc'), [
        { key: 'p', name: 'Patience', unit: 'epochs', min: X.patience.min, max: X.patience.max, step: 1, value: X.patience.value, color: 'weight', decimals: 0 },
      ], ctx, ({ p }) => {
        const res = P.earlyStop(r.val, Math.round(p));
        gStop.innerHTML = ''; gBest.innerHTML = '';
        vline({ sx: G.sx, T: G.T, H: G.H, over: gStop }, res.stop, Plot.C.op[0], `stop ${res.stop}`, null, G.H - 16);
        vline({ sx: G.sx, T: G.T, H: G.H, over: gBest }, res.best, Plot.C.pred[0], `best ${res.best}`, null, 28);
        shade.setAttribute('x', G.sx(res.stop)); shade.setAttribute('width', G.sx(C.epochs) - G.sx(res.stop));
        body.querySelector('.st').textContent = res.stop; body.querySelector('.be').textContent = res.best; body.querySelector('.bl').textContent = S.fmt(res.bestLoss, 2);
        body.querySelector('.fb').textContent = res.best < B().best ? 'Too impatient: stopped in the flat stretch before the true minimum.' : `Saves ${C.epochs - res.stop} of ${C.epochs} epochs (shaded: never trained).`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Feel the trade-off of the patience setting.',
      explain: 'The slider sets the patience. Grey line: the epoch where training stops; green line: the epoch whose parameters are restored. The shaded region is training that never happens.',
      experiments: [
        'Patience 20 (default): stops at 94, restores 74, validation 22.72; saves 406 epochs.',
        'Patience 1: stops at 58, restores 57 (22.83) — stopped in the flat stretch.',
        'Patience 3: stops at 60, restores 57.',
        'Patience 10: stops at 84, restores 74.',
        'Patience 100: stops at 174, still restores 74 — the same model, just more computation.',
      ],
      why: 'Larger patience never gives a worse restored model on this run, only a later stop; too small patience can stop early in a flat or noisy stretch. Typical values: 5–20 epochs (or "evaluations").',
      next: 'Why "restore" matters.',
    },
  });

  /* 11 ─ restoring the best parameters */
  Deck.slide(T.concept({
    title: 'Keep a copy of the best parameters',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'new best at epoch', val: B().best, c: 'y' },
        { lbl: 'training stops at', val: B().stop, c: 'z', step: 1 },
        { lbl: 'we keep epoch', val: B().best, c: 'y', step: 2 },
      ],
      ops: ['→', '→'],
      name: 'Early stopping with patience 20', tex: `\\cl{L_{\\text{val}}}: ${S.fmt(B().bestLoss, 2)} \\;\\text{at } ${B().best} \\quad\\text{vs}\\quad ${S.fmt(R().val[B().stop], 2)} \\;\\text{at } ${B().stop}`, capStep: 2,
    })}</div>`,
    takeaway: 'The last parameters are not the best ones: roll back to the saved copy.', takeawayStep: 3,
    spec: {
      id: 'c73-11', objective: 'Explain why early stopping saves and restores the parameters of the best epoch.',
      concepts: ['Restoring best parameters'],
      notes: {
        objective: 'Close the algorithm.',
        explain: 'Every new best: save a copy of all 49 parameters. When patience runs out at epoch 94, the current parameters are 20 epochs past the best (validation ≈ 22.83). Restore the copy from epoch 74 (22.72).',
        math: 'Memory cost: one extra copy of the parameter vector. In NN.part10b.trainRun every epoch’s network is stored, so the explorer can show any of them; real training stores only the best.',
        mistakes: 'Stopping but keeping the final weights. Then the patience epochs were not just wasted — they made the model worse.',
        next: 'Early stopping is a regularizer, like L2.',
      },
    },
  }));

  /* 12 ─ early stopping as regularization */
  Deck.slide(T.compare({
    title: 'Three regularizers so far',
    cols: ['', 'L2 penalty (Ch 71)', 'Dropout (Ch 72)', 'Early stopping'],
    rows: [
      ['What changes', 'the loss', 'the network, while training', 'how long we train'],
      ['Setting we choose', 'λ (penalty strength)', 'p (dropout probability)', 'patience'],
      ['Chosen with', 'validation set', 'validation set', 'validation set'],
      ['Extra cost', 'none', 'none', 'saves time'],
    ],
    reveal: true,
    statement: 'They combine: many networks use weight decay, dropout and early stopping together.',
    spec: {
      id: 'c73-12', objective: 'Place early stopping alongside L2 and dropout as a regularizer with its own validation-chosen knob.',
      concepts: ['Validation loss', 'Patience'],
      notes: {
        explain: 'One row per click. All three trade a little training fit for better validation performance, and all three are tuned on the validation set.',
        math: 'For a linear model trained by gradient descent from zero, stopping after t steps behaves much like an L2 penalty with λ ≈ 1/(ηt): fewer steps, smaller weights. (In this run the weights grow from Σw² ≈ 212 at the start to ≈ 287 at epoch 500.)',
        ask: 'Which knob is cheapest to tune? (Patience: one training run gives the whole validation curve.)',
        next: 'A common mistake.',
      },
    },
  }));

  /* 13 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Which loss decides when to stop?',
    myth: 'Stop when the training loss stops falling.',
    fact: 'Stop on the <b>validation</b> loss. Training loss kept falling for all 500 epochs.',
    why: 'And never early-stop on the test set: once it has been used to make a decision, it no longer gives an honest measure of how the model does on new houses.',
    spec: {
      id: 'c73-13', objective: 'Correct two misuses: stopping on training loss, and stopping on test loss.',
      notes: {
        explain: 'Belief, fact (step 1), the test-set warning (step 2).',
        ask: 'After early stopping, which number do we report to Ravi’s manager? (The test MSE of the restored model, measured once.)',
        next: 'Check.',
      },
    },
  }));

  /* 14 ─ knowledge check */
  Deck.slide(T.check({
    question: `Validation losses for epochs 0, 1, 2, …:<br><span class="mono" style="font-size:32px">${CK.val.map((v) => S.fmt(v, 2)).join(', ')}</span><br>Patience ${CK.patience}: stop after ${CK.patience} epochs in a row with no new best. At which epoch does training stop, and which epoch’s parameters are kept?`,
    answer: `Best: epoch <b class="c-pred">${CK.result.best}</b> (loss ${S.fmt(CK.result.bestLoss, 2)}).<br>Epochs 4, 5, 6 bring no new best → stop at epoch <b>${CK.result.stop}</b>.<br>Keep epoch ${CK.result.best}.`,
    spec: {
      id: 'c73-14', objective: 'Apply the patience rule to a validation history independently.',
      notes: {
        action: 'It is the history from slide 9 — ask learners to answer without looking back.',
        expect: 'Stop at 6, keep 3.',
        mistakes: 'Answering "stop at 4" (patience 1). Answering "keep epoch 6" (forgot to restore).',
        next: 'Words and symbols.',
      },
    },
  }));

  /* 15 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['loss on the houses we train on', 'training loss', '\\(L_{\\text{train}}(e)\\)', 'c-loss', 'Ch 68'],
      ['loss on houses kept aside', 'validation loss', '\\(L_{\\text{val}}(e)\\)', 'c-loss', 'Ch 68'],
      ['the best moment', 'best epoch', '\\(e^{*} = \\arg\\min_e L_{\\text{val}}(e)\\)', 'c-pred', 'this chapter'],
      ['how long we wait', 'patience', '—', '', 'this chapter'],
      ['roll back (θ = all the parameters)', 'restore best parameters', '\\(\\theta \\leftarrow \\theta(e^{*})\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c73-15', objective: 'Map story words to early-stopping terms and symbols.',
      notes: { explain: 'One row per click. θ stands for all the network’s parameters together.', next: 'Summary.' },
    },
  }));

  /* 16 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 73 in four takeaways',
    lines: [
      { h: 'Watch both curves', d: 'training falls; validation turns up', c: 'loss' },
      { h: 'Best epoch = lowest validation', d: `here epoch ${B().best}`, c: 'pred' },
      { h: 'Be patient', d: 'stop after several epochs with no new best', c: 'weight' },
      { h: 'Restore the best copy', d: 'the last weights are not the best', c: 'input' },
    ],
    next: { num: 74, title: 'Evaluating predictions', text: 'How good is the model we kept? MAE, RMSE, R² — and for yes/no questions, the confusion matrix.' },
    spec: {
      id: 'c73-16', objective: 'Consolidate the chapter and preview Chapter 74.',
      notes: {
        explain: 'Reveal the takeaways in objective order.',
        ask: '"Training loss is 1.5 at epoch 500. Why don’t we celebrate?" (Validation loss is 45.)',
        next: 'Chapter 74: measuring a model properly, for numbers and for categories.',
      },
    },
  }));
})();

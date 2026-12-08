/* ===========================================================
   Chapter 60 — Normalization inside networks            (Part 8 · DEEP DIVE)
   Story: Ravi's house-price network has a hidden layer of 4 neurons. One batch of 4 houses
   gives a 4 × 4 table of pre-activations z. Batch norm standardises each neuron (column)
   across the batch; layer norm standardises each house (row) across its neurons.
   Numbers: NN.ex.p08.ch60. Maths: NN.part08.batchNorm / layerNorm / runningUpdate / bnInference.
   =========================================================== */
(function () {
  const E = NN.ex.p08.ch60, S = NN.scalar, P8 = NN.part08, St = NN.statistics;
  const f2 = (v) => S.fmt(v, 2), f3 = (v) => S.fmt(v, 3);
  const k = E.Z[0].length, ones = Array(k).fill(1), zeros = Array(k).fill(0);
  const BN0 = P8.batchNorm(E.Z, ones, zeros, E.eps);                                   // γ = 1, β = 0
  const gam = ones.map((v, j) => (j ? 1 : E.gamma)), bet = zeros.map((v, j) => (j ? 0 : E.beta));
  const BN = P8.batchNorm(E.Z, gam, bet, E.eps);                                       // neuron 1 gets γ, β
  const LN = P8.layerNorm(E.Z, ones, zeros, E.eps);
  const col1 = E.Z.map((r) => r[0]), row1 = E.Z[0];
  const mu1 = BN.mean[0], var1 = BN.var[0], sd1 = Math.sqrt(var1);                     // 4, 9, 3 (ε shown separately)
  const zh1 = BN.zhat.map((r) => r[0]), y1 = BN.y.map((r) => r[0]);
  const frac = (v) => { const t = Math.round(v * 3); return Math.abs(v * 3 - t) < 1e-4 && t % 3 ? `${t < 0 ? '−' : ''}${Math.abs(t)}/3` : S.fmt(v, 3); };
  const tex = (s) => String(s).replace(/−/g, '-');
  const thNone = (id) => `<style>[data-id="${id}"] table.data th{text-transform:none;letter-spacing:.02em;font-size:22px}</style>`;
  const sub = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
  // running mean of neuron 1 over three batches, starting from 0
  const runs = [0]; E.batchMeans.forEach((m) => runs.push(P8.runningUpdate(runs[runs.length - 1], m, E.momentum)));
  const inf = P8.bnInference(E.infer.z, mu1, var1, E.gamma, E.beta, E.eps);

  Deck.chapter({ id: 'c60', part: 8, num: 60, title: 'Normalization inside networks', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 60, part: 8, partTitle: 'Optimization and stable learning', chapterTitle: 'Normalization inside networks', questionStep: 1,
    question: 'We standardised the inputs. But after a few updates, the hidden neurons’ values drift again. Can we standardise them too?',
    spec: {
      id: 'c60-01', objective: 'Pose the chapter question: why and how to normalise hidden activations.',
      notes: {
        prereq: 'Ch 59 (standardisation z = (x − μ)/σ), Ch 58 (activation scale through layers), Ch 54 (mini-batches).',
        explain: 'Deep-dive chapter. Inputs are standardised once, before training. Hidden values change every time the weights change, so they cannot be standardised in advance. Normalisation layers do it on the fly, inside the network.',
        ask: '"Which numbers would you use for μ and σ of a hidden neuron?"',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Batch norm by hand', d: 'standardise one neuron across a batch', c: 'act' },
      { h: 'Learnable γ and β', d: 'why the layer can undo the normalisation', c: 'weight' },
      { h: 'Training vs inference', d: 'running averages replace batch statistics', c: 'pred' },
      { h: 'Layer norm by hand', d: 'standardise one house across its neurons', c: 'input' },
    ],
    footnote: 'Deep dive: optional on a first pass.',
    spec: {
      id: 'c60-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', next: 'The batch we will normalise.' },
    },
  }));

  /* 3 ─ the problem: one batch of hidden values (Layout B) */
  Deck.slide({
    id: 'c60-03', type: 'data-table', title: 'One batch through the hidden layer',
    subtitle: 'Made-up, easy pre-activations z of 4 hidden neurons for a batch of 4 houses.',
    objective: 'See that different hidden neurons have different centres and spreads.',
    concepts: ['Internal activation scale'],
    html: `${thNone('c60-03')}
    <table class="data" style="width:100%">
      <tr><th style="text-align:left"></th>${E.Z[0].map((_, j) => `<th class="c-act">neuron ${j + 1}</th>`).join('')}</tr>
      ${E.Z.map((r, i) => `<tr><td style="text-align:left">${E.houses[i]}</td>${r.map((v) => `<td>${S.fmt(v)}</td>`).join('')}</tr>`).join('')}
      <tr data-step="1" style="border-top:2px solid #14213D"><td style="text-align:left" class="b">mean</td>${BN0.mean.map((m) => `<td class="b">${f2(m)}</td>`).join('')}</tr>
      <tr data-step="1"><td style="text-align:left" class="b">spread</td>${BN0.std.map((s) => `<td class="b">${f2(s)}</td>`).join('')}</tr>
    </table>
    <div class="statement" data-step="2" style="margin-top:36px">Every neuron has its own centre and spread, and both drift as the weights change.</div>`,
    notes: {
      objective: 'Ground the idea in one concrete table.',
      explain: 'Rows are houses, columns are hidden neurons. The numbers are chosen to keep the hand arithmetic easy. Reveal the per-neuron mean and spread (population std, as in Ch 59).',
      math: `Means ${BN0.mean.map(f2).join(', ')}; spreads ${BN0.std.map(f2).join(', ')}.`,
      why: 'The next layer’s weights were tuned for the old scale of these values. When earlier weights change, the scale shifts, and the next layer has to keep re-adapting. Normalising keeps each neuron’s values in a steady range, which allows larger learning rates.',
      mistakes: 'Thinking only the inputs need scaling.',
      ask: 'Which column has the widest spread? (Neuron 1: 3.)',
      next: 'The batch-norm recipe.',
    },
  });

  /* 4 ─ BN formula */
  Deck.slide(T.formula({
    title: 'Batch normalisation for one neuron',
    tex: '\\cy{y_i} = \\gamma\\,\\dfrac{\\ca{z_i} - \\mu_B}{\\sqrt{\\sigma_B^2 + \\varepsilon}} + \\beta',
    legend: [
      { tex: '\\mu_B,\\ \\sigma_B^2', meaning: 'mean and variance of this neuron over the batch' },
      { tex: '\\varepsilon', meaning: 'tiny number (10⁻⁵) so we never divide by 0' },
      { tex: '\\gamma', meaning: 'learnable scale, one per neuron, starts at 1' },
      { tex: '\\beta', meaning: 'learnable shift, one per neuron, starts at 0 (not momentum’s β)' },
    ],
    reveal: true,
    spec: {
      id: 'c60-04', objective: 'Define every symbol of the batch-normalisation forward pass.',
      concepts: ['Batch normalization', 'Learnable scale and shift'],
      subtitle: 'Chapter 59’s standardisation, then a learnable scale and shift.',
      notes: {
        objective: 'One formula, applied per neuron.',
        explain: 'For each neuron separately: compute μ_B and σ²_B over the houses in the batch, standardise each value to ẑ, then scale by γ and shift by β. γ and β are trained by gradient descent like weights.',
        math: 'ẑᵢ = (zᵢ − μ_B)/√(σ²_B + ε); yᵢ = γẑᵢ + β. With ε = 10⁻⁵ the square root differs from σ_B in the 6th digit — invisible at slide precision.',
        mistakes: 'Confusing BN’s β (shift) with momentum’s β (Ch 56) or Adam’s β₁, β₂. Same letter, different jobs.',
        ask: 'How many γ values does a layer of 4 neurons have? (4, one per neuron.)',
        next: 'Do it by hand.',
      },
    },
  }));

  /* 5 ─ player: BN by hand on neuron 1 (Layout D) */
  const ops = [
    `\\(\\mu_B = (${col1.join(' + ')}) \\div 4 = ${S.fmt(mu1)}\\)`,
    `\\(\\ca{z} - \\mu_B = ${col1.map((v) => tex(S.fmt(v - mu1))).join(',\\ ')}\\)`,
    `\\(\\sigma_B^2 = (${col1.map((v) => S.fmt((v - mu1) ** 2)).join(' + ')}) \\div 4 = ${S.fmt(var1)}\\)`,
    `\\(\\sqrt{\\sigma_B^2 + \\varepsilon} \\approx ${S.fmt(sd1)}\\)`,
    `\\(\\hat z = (${col1.map((v) => tex(S.fmt(v - mu1))).join(',\\ ')}) \\div ${S.fmt(sd1)} = ${zh1.map((v) => tex(frac(v))).join(',\\ ')}\\)`,
    `\\(\\cy{y} = ${E.gamma}\\,\\hat z + ${E.beta} = ${y1.map((v) => tex(S.fmt(v, 2))).join(',\\ ')}\\)`,
  ];
  Deck.slide({
    id: 'c60-05', type: 'animation', tag: 'Step through', title: 'Batch norm by hand, one operation at a time',
    subtitle: `Neuron 1 over the batch: z = ${col1.join(', ')}. γ = ${E.gamma}, β = ${E.beta}.`,
    objective: 'Carry out the batch-norm forward pass for one neuron, one operation at a time.',
    concepts: ['Batch normalization'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1"><svg viewBox="0 0 820 470" style="width:100%"></svg><div class="pl" style="margin-top:8px"></div></div>
      <div class="col" style="flex:1.05"><div class="oplist ops" style="font-size:23px;font-family:var(--font)"></div>
        <div class="result" style="margin-top:20px">Outputs <b class="yv c-pred"></b></div></div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const lines = [{ y: 90, lab: 'z', vals: col1, c: Plot.C.act[0] }, { y: 240, lab: 'ẑ', vals: zh1, c: Plot.C.input[0] }, { y: 390, lab: 'y', vals: y1, c: Plot.C.pred[0] }];
      const sx = (v) => 130 + (v + 2) * 55;                                      // −2 … 10
      lines.forEach((L) => {
        Plot.el('line', { x1: sx(-2), x2: sx(10), y1: L.y, y2: L.y, stroke: '#9CA3AF', 'stroke-width': 2 }, svg);
        for (let t = -2; t <= 10; t += 2) {
          Plot.el('line', { x1: sx(t), x2: sx(t), y1: L.y - 7, y2: L.y + 7, stroke: '#9CA3AF', 'stroke-width': 2 }, svg);
          Plot.el('text', { x: sx(t), y: L.y + 36, 'text-anchor': 'middle', 'font-size': 22, fill: '#4B5563', text: S.fmt(t) }, svg);
        }
        Plot.el('text', { x: 60, y: L.y + 9, 'text-anchor': 'middle', 'font-size': 30, 'font-style': 'italic', 'font-weight': 700, fill: L.c, text: L.lab }, svg);
      });
      const gl = Plot.el('g', {}, svg);
      const dots = (L, show) => {
        if (!show) return;
        const seen = {};
        L.vals.forEach((v) => { const key = v.toFixed(3); seen[key] = (seen[key] || 0) + 1; Plot.el('circle', { cx: sx(v) + 22 * (seen[key] - 1), cy: L.y, r: 10, fill: L.c, stroke: '#fff', 'stroke-width': 2 }, gl); });
      };
      const list = body.querySelector('.ops');
      list.innerHTML = ops.map((o) => `<div>${o}</div>`).join('');
      const items = list.querySelectorAll('div');
      UI.player(body.querySelector('.pl'), ops.length + 1, (n) => {
        items.forEach((d, i) => { d.className = i < n - 1 ? 'done' : i === n - 1 ? 'cur' : ''; });
        gl.innerHTML = '';
        dots(lines[0], true);
        if (n >= 1) { Plot.el('line', { x1: sx(mu1), x2: sx(mu1), y1: 40, y2: 100, stroke: Plot.C.navy[0], 'stroke-width': 3, 'stroke-dasharray': '6 5' }, gl); Plot.el('text', { x: sx(mu1), y: 30, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: Plot.C.navy[0], text: `μ = ${S.fmt(mu1)}` }, gl); }
        dots(lines[1], n >= 5);
        dots(lines[2], n >= 6);
        body.querySelector('.yv').textContent = n >= 6 ? y1.map((v) => f2(v)).join(', ') : '…';
      }, ctx);
    },
    notes: {
      objective: 'Practise the forward pass slowly.',
      explain: 'Six operations: mean, deviations, variance, spread, standardise, scale-and-shift. The number lines show the four values before (z), after standardising (ẑ, centred on 0 with spread 1) and after γ, β (y, centred on β = 1 with spread γ = 1.5). Two houses share a value, so their dots sit side by side.',
      math: `μ_B = 16/4 = 4. Deviations −3, −1, −1, 5. Squares 9, 1, 1, 25 → 36/4 = 9. √9 = 3 (√9.00001 ≈ 3.0000017). ẑ = −1, −1/3, −1/3, 5/3. y = 1.5ẑ + 1 = ${y1.map(f2).join(', ')}.`,
      expect: 'y = −0.5, 0.5, 0.5, 3.5.',
      mistakes: 'Normalising across a row (one house) instead of down a column (one neuron) — that is layer norm.',
      ask: 'What are the mean and spread of the y values? (β = 1 and γ = 1.5.)',
      whiteboard: 'The column 1, 3, 3, 9 and the three number lines.',
      next: 'The whole batch at once.',
    },
  });

  /* 6 ─ whole batch normalised (Layout B) */
  Deck.slide({
    id: 'c60-06', type: 'numerical-example', title: 'Every neuron gets mean 0 and spread 1',
    subtitle: 'The same recipe, column by column (γ = 1, β = 0).',
    objective: 'Apply batch normalisation to all neurons of the batch and verify each column is standardised.',
    concepts: ['Batch normalization'],
    html: `${thNone('c60-06')}
    <table class="data" style="width:100%">
      <tr><th style="text-align:left">ẑ</th>${E.Z[0].map((_, j) => `<th class="c-act">neuron ${j + 1}</th>`).join('')}</tr>
      ${BN0.zhat.map((r, i) => `<tr><td style="text-align:left">${E.houses[i]}</td>${r.map((v) => `<td class="c-input">${f2(v)}</td>`).join('')}</tr>`).join('')}
      <tr data-step="1" style="border-top:2px solid #14213D"><td style="text-align:left" class="b">mean</td>${BN0.zhat[0].map((_, j) => `<td class="b">${f2(St.mean(BN0.zhat.map((r) => r[j])))}</td>`).join('')}</tr>
      <tr data-step="1"><td style="text-align:left" class="b">spread</td>${BN0.zhat[0].map((_, j) => `<td class="b">${f2(St.std(BN0.zhat.map((r) => r[j])))}</td>`).join('')}</tr>
    </table>
    <div class="statement" data-step="2" style="margin-top:36px">The next layer always sees values on the same scale.</div>`,
    notes: {
      objective: 'See the effect on the whole layer.',
      explain: 'Each column has been standardised using its own μ_B and σ_B. Rows are not standardised: House A’s four values do not have mean 0.',
      math: `Column statistics used: means ${BN0.mean.map(f2).join(', ')}; variances ${BN0.var.map((v) => S.fmt(v, 4)).join(', ')}.`,
      ask: 'Is House A’s row standardised? (No: its ẑ values are −1, 1.26, −1.07, 1.57.)',
      next: 'Why add γ and β back?',
    },
  });

  /* 7 ─ why γ and β (Layout C) */
  Deck.slide(T.derive({
    title: 'γ and β let the layer undo the normalisation',
    intro: 'Forcing mean 0 and spread 1 might hurt. Suppose training learns γ = σ<sub>B</sub> and β = μ<sub>B</sub> for neuron 1:',
    rows: [
      { lhs: '\\cy{y_i}', rhs: `${S.fmt(sd1)}\\,\\hat z_i + ${S.fmt(mu1)}`, why: `γ = ${S.fmt(sd1)}, β = ${S.fmt(mu1)}` },
      { lhs: '', rhs: zh1.map((v) => `${S.fmt(sd1)}(${tex(frac(v))}) + ${S.fmt(mu1)}`).join(',\\; '), why: 'each house' },
      { lhs: '', rhs: P8.batchNorm(col1.map((v) => [v]), [sd1], [mu1], E.eps).y.map((r) => S.fmt(r[0], 2)).join(',\\; '), why: 'the original z values' },
    ],
    result: 'Normalisation never removes what the network can express. It only makes the scale a parameter.',
    spec: {
      id: 'c60-07', objective: 'Show that suitable γ and β recover the un-normalised values, so normalisation does not limit the network.',
      concepts: ['Learnable scale and shift'],
      notes: {
        objective: 'Answer "doesn’t normalising throw information away?"',
        explain: 'With γ = σ_B and β = μ_B the layer outputs exactly its input. So the network can choose any scale and centre it needs; the difference is that scale is now controlled by two clean parameters rather than by every weight before it.',
        math: '3 × (−1) + 4 = 1; 3 × (−1/3) + 4 = 3; 3 × (5/3) + 4 = 9.',
        mistakes: 'Believing BN forces activations to stay at mean 0 for ever.',
        ask: 'What γ and β make y = ẑ? (1 and 0: the starting values.)',
        next: 'Try it.',
      },
    },
  }));

  /* 8 ─ experiment: BN calculator (Layout D) */
  const XE = E.explore;
  Deck.slide({
    id: 'c60-08', type: 'interactive-calculator', tag: 'Try it', title: 'Batch-norm calculator',
    subtitle: 'Neuron 1 over the batch. Change House D’s value and the learnable γ and β.',
    objective: 'Explore how batch statistics, γ and β change the normalised outputs.',
    concepts: ['Batch normalization', 'Learnable scale and shift'],
    resetOnEnter: false,
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.35"><svg viewBox="0 0 900 470" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 24px">
        <div class="calc"></div>
        <div class="io-out" style="margin-top:10px"><div class="label">Batch statistics</div>
          <div class="row" style="gap:28px">
            <div class="readout"><div class="small muted">μ<sub>B</sub></div><div class="v mu"></div></div>
            <div class="readout"><div class="small muted">σ<sub>B</sub></div><div class="v sd"></div></div>
            <div class="readout"><div class="small muted">House A’s y</div><div class="v ya c-pred"></div></div>
          </div></div>
        <div class="btns no-print" style="margin-top:12px;justify-content:flex-end"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const sx = (v) => 110 + (v + 6) * (760 / 30);                                   // −6 … 24
      const rows = [{ y: 110, lab: 'z', c: Plot.C.act[0] }, { y: 330, lab: 'y', c: Plot.C.pred[0] }];
      rows.forEach((L) => {
        Plot.el('line', { x1: sx(-6), x2: sx(24), y1: L.y, y2: L.y, stroke: '#9CA3AF', 'stroke-width': 2 }, svg);
        for (let t = -6; t <= 24; t += 6) {
          Plot.el('line', { x1: sx(t), x2: sx(t), y1: L.y - 7, y2: L.y + 7, stroke: '#9CA3AF', 'stroke-width': 2 }, svg);
          Plot.el('text', { x: sx(t), y: L.y + 38, 'text-anchor': 'middle', 'font-size': 22, fill: '#4B5563', text: S.fmt(t) }, svg);
        }
        Plot.el('text', { x: 50, y: L.y + 10, 'text-anchor': 'middle', 'font-size': 30, 'font-style': 'italic', 'font-weight': 700, fill: L.c, text: L.lab }, svg);
      });
      Plot.el('text', { x: 50, y: 440, 'font-size': 22, fill: '#4B5563', text: 'Letters mark the houses A–D. The dashed line marks the mean.' }, svg);
      const gl = Plot.el('g', {}, svg);
      UI.controls(body.querySelector('.calc'), [
        { key: 'z4', name: 'House D’s z', min: XE.z4.min, max: XE.z4.max, step: XE.z4.step, value: XE.z4.value, color: 'act', decimals: 1 },
        { key: 'gamma', name: 'γ (scale)', min: XE.gamma.min, max: XE.gamma.max, step: XE.gamma.step, value: XE.gamma.value, color: 'weight', decimals: 1 },
        { key: 'beta', name: 'β (shift)', min: XE.beta.min, max: XE.beta.max, step: XE.beta.step, value: XE.beta.value, color: 'bias', decimals: 1 },
      ], ctx, ({ z4, gamma, beta }) => {
        const zc = col1.slice(0, 3).concat([z4]);
        const R = P8.batchNorm(zc.map((v) => [v]), [gamma], [beta], E.eps);
        const ys = R.y.map((r) => r[0]);
        gl.innerHTML = '';
        const draw = (vals, L, mean) => {
          Plot.el('line', { x1: sx(mean), x2: sx(mean), y1: L.y - 70, y2: L.y + 12, stroke: Plot.C.navy[0], 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, gl);
          const seen = {};
          vals.forEach((v, i) => {
            const key = v.toFixed(2); seen[key] = (seen[key] || 0) + 1; const cx = sx(Math.max(-6, Math.min(24, v))) + 24 * (seen[key] - 1);
            Plot.el('circle', { cx, cy: L.y, r: 11, fill: L.c, stroke: '#fff', 'stroke-width': 2 }, gl);
            Plot.el('text', { x: cx, y: L.y - 22, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#14213D', text: 'ABCD'[i] }, gl);
          });
        };
        draw(zc, rows[0], R.mean[0]); draw(ys, rows[1], beta);
        body.querySelector('.mu').textContent = f2(R.mean[0]);
        body.querySelector('.sd').textContent = f2(R.std[0]);
        body.querySelector('.ya').textContent = f2(ys[0]);
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Feel how BN reacts to the batch and to its parameters.',
      explain: 'Top line: neuron 1’s four inputs. Bottom line: the batch-norm outputs. γ stretches the bottom pattern; β slides it. The shape of the pattern never changes: BN is a shift-and-stretch of each column.',
      experiments: [
        `Defaults reproduce the hand calculation: y = ${y1.map(f2).join(', ')}.`,
        'Drag House D’s z up to 20: μ_B and σ_B grow, and House A’s y changes even though House A did not change. Each house’s output depends on the other houses in the batch.',
        'Set γ = 0: every output collapses onto β.',
        'Set House D’s z to 3: then A–D are 1, 3, 3, 3; the outlier is gone and A becomes the odd one out.',
      ],
      mistakes: 'Expecting a house’s output to depend only on that house — not true for BN during training.',
      ask: 'Why might that dependence on the batch be a problem at prediction time, for one single house?',
      next: 'Inference: one house at a time.',
    },
  });

  /* 9 ─ training vs inference (Layout C) */
  Deck.slide(T.derive({
    title: 'At prediction time: stored running averages',
    intro: `During training, keep a running average of μ<sub>B</sub>: 90% of the old value plus ${E.momentum * 100}% of each new batch mean. Neuron 1’s batch means: ${E.batchMeans.map((m) => S.fmt(m)).join(', ')}.`,
    rows: [
      { lhs: '\\mu_{\\text{run}}', rhs: '0.9\\,\\mu_{\\text{run}} + 0.1\\,\\mu_B', why: 'after every training batch' },
      { lhs: '', rhs: runs.map((r) => S.fmt(r, 3)).join(' \\;\\to\\; '), why: 'starting from 0' },
      { lhs: '\\cy{y}', rhs: `${E.gamma}\\cdot\\dfrac{${E.infer.z} - ${S.fmt(mu1)}}{\\sqrt{${S.fmt(var1)}}} + ${E.beta} = ${S.fmt(inf, 2)}`, why: `one new house, z = ${E.infer.z}; after many batches the stored values have settled at μ = ${S.fmt(mu1)}, σ² = ${S.fmt(var1)}` },
    ],
    result: 'Training uses the batch’s statistics; prediction uses the stored averages.',
    spec: {
      id: 'c60-09', objective: 'Explain how batch norm behaves at inference using running statistics.',
      concepts: ['Training versus inference behavior'],
      notes: {
        objective: 'The one place where BN behaves differently in training and inference.',
        explain: 'A single house has no batch to average over. So during training each BN layer keeps a running average of μ_B and σ²_B (the same running-sum idea as momentum’s velocity). At prediction time those stored values are used, and the output of one house no longer depends on any other house.',
        math: `μ_run: 0 → 0.9 × 0 + 0.1 × 4 = 0.4 → 0.9 × 0.4 + 0.1 × 5 = 0.86 → 0.9 × 0.86 + 0.1 × 3.5 = ${f3(runs[3])}. Starting at 0 the average needs many batches to warm up; for the last row we assume training has settled at μ = 4, σ² = 9. ẑ = (7 − 4)/3 = 1; y = 1.5 × 1 + 1 = 2.5. Frameworks also track σ²_run the same way.`,
        mistakes: 'Forgetting to switch the model to evaluation mode, so BN keeps using (and updating) batch statistics at test time.',
        ask: 'If you predict one house in training mode, what is σ_B? (0 — the batch has one value; ε is all that prevents dividing by zero.)',
        next: 'Layer norm: a different direction.',
      },
    },
  }));

  /* 10 ─ layer norm by hand (Layout C) */
  Deck.slide(T.derive({
    title: 'Layer norm: standardise each house across its neurons',
    intro: `${E.houses[0]}’s four hidden values: ${row1.join(', ')}.`,
    rows: [
      { lhs: '\\mu', rhs: `\\dfrac{${row1.join(' + ')}}{4} = ${S.fmt(LN.mean[0])}`, why: 'across the neurons of this house' },
      { lhs: '\\sigma^2', rhs: `\\dfrac{${row1.map((v) => S.fmt((v - LN.mean[0]) ** 2)).join(' + ')}}{4} = ${S.fmt(LN.var[0])}`, why: `spread √${S.fmt(LN.var[0])} = ${S.fmt(Math.sqrt(LN.var[0]))}` },
      { lhs: '\\hat z', rhs: LN.zhat[0].map((v) => S.fmt(v, 2).replace('−', '-')).join(',\\; '), why: '(z − μ)/σ for each neuron' },
    ],
    result: 'No other house is needed: training and prediction work the same way.',
    spec: {
      id: 'c60-10', objective: 'Carry out the layer-normalisation forward pass for one sample by hand.',
      concepts: ['Layer normalization'],
      notes: {
        objective: 'Same recipe, other direction.',
        explain: 'Layer norm computes μ and σ across the neurons of ONE house — a row of the table. Then the same γ, β per neuron as in BN. Because no batch is involved, the output for a house never depends on other houses, and nothing changes at prediction time.',
        math: 'μ = 12/4 = 3; deviations −2, 2, −2, 2; squares 4 each, average 4; σ = 2; ẑ = −1, 1, −1, 1.',
        mistakes: 'Thinking layer norm normalises each layer’s weights. It normalises the layer’s activations for each sample.',
        ask: 'Would layer norm work with a batch of one house? (Yes.)',
        next: 'Batch norm vs layer norm side by side.',
      },
    },
  }));

  /* 11 ─ BN vs LN comparison */
  const cmp = T.compare({
    title: 'Batch norm and layer norm compared',
    cols: ['', 'Batch norm', 'Layer norm'],
    rows: [
      ['Averages over', 'the batch, per neuron (column)', 'the neurons, per sample (row)'],
      ['Needs a batch?', 'yes; small batches give noisy μ, σ', 'no'],
      ['At prediction', 'stored running averages', 'same as training'],
      ['Common in', 'networks for images', 'networks for text (language models)'],
    ],
    reveal: true,
    statement: 'Same arithmetic, different direction through the table.',
    spec: {
      id: 'c60-11', objective: 'Compare batch normalisation and layer normalisation.',
      concepts: ['Batch normalization', 'Layer normalization'],
      notes: {
        objective: 'Choose the right normaliser.',
        explain: 'One row per click. Both standardise and then apply learnable γ, β per neuron.',
        math: 'BN: statistics over axis 0 (samples). LN: statistics over axis 1 (features).',
        mistakes: 'Using BN with batch size 1 or 2 — its statistics become meaningless.',
        ask: 'A model sees one sentence at a time. Which normaliser? (Layer norm.)',
        next: 'A common belief.',
      },
    },
  });
  Deck.slide(Object.assign(cmp, { html: `<style>[data-id="c60-11"] table.data th{text-align:left}</style>` + cmp.html }));

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Is normalisation just input scaling inside the network?',
    myth: 'Batch norm is a fixed preprocessing step: compute μ and σ once, apply them for ever.',
    fact: 'BN recomputes μ<sub>B</sub> and σ<sub>B</sub> for <b>every batch</b> during training, learns γ and β, and switches to stored averages at prediction.',
    why: 'Hidden values change whenever the weights change, so their statistics must be recomputed as training goes. That is the difference from Chapter 59.',
    spec: {
      id: 'c60-12', objective: 'Distinguish batch normalisation from fixed feature scaling.',
      notes: {
        explain: 'Belief, fact, explanation.',
        math: 'Input scaling: μ, σ fitted once on training data (Ch 59). BN: μ_B, σ_B per batch + γ, β learned + running averages for inference.',
        ask: 'Which of the two has parameters trained by gradient descent? (BN: γ and β.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const KQ = { col: [2, 2, 6, 6], gamma: 2, beta: 0.5 };
  const KR = P8.batchNorm(KQ.col.map((v) => [v]), [KQ.gamma], [KQ.beta], E.eps);
  Deck.slide(T.check({
    question: `One neuron’s values over a batch are ${KQ.col.join(', ')}. With γ = ${KQ.gamma} and β = ${KQ.beta}, what is batch norm’s output for the value ${KQ.col[2]}?`,
    work: `<span class="math-sm" style="font-family:var(--font)">Hint: \\(\\hat z = \\dfrac{z - \\mu_B}{\\sigma_B}\\), then \\(\\cy{y} = \\gamma\\,\\hat z + \\beta\\)</span>`,
    answer: `\\(\\mu_B = ${S.fmt(KR.mean[0])},\\ \\sigma_B^2 = ${S.fmt(KR.var[0])},\\ \\sigma_B = ${S.fmt(Math.sqrt(KR.var[0]))}\\)<br>\\(\\hat z = \\dfrac{${KQ.col[2]} - ${S.fmt(KR.mean[0])}}{${S.fmt(Math.sqrt(KR.var[0]))}} = ${S.fmt(KR.zhat[2][0], 2)}\\)<br>\\(\\cy{y} = ${KQ.gamma} \\times ${S.fmt(KR.zhat[2][0], 2)} + ${KQ.beta} = \\mathbf{\\cy{${S.fmt(KR.y[2][0], 2)}}}\\)`,
    spec: {
      id: 'c60-13', objective: 'Compute a batch-norm output for a small batch.',
      notes: {
        explain: 'Quick transfer of the six operations.',
        expect: 'μ = 4, σ² = 4, σ = 2, ẑ = 1, y = 2.5.',
        mistakes: 'Dividing by the variance 4 instead of the spread 2 (ẑ = 0.5).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'Normalisation vocabulary',
    rows: [
      ['standardise each neuron over the batch', 'batch normalisation (BN)', '\\(\\mu_B,\\ \\sigma_B^2\\)', 'c-act', 'this chapter'],
      ['standardise each sample over its neurons', 'layer normalisation (LN)', '\\(\\mu,\\ \\sigma^2\\ \\text{per row}\\)', 'c-act', 'this chapter'],
      ['learnable stretch', 'scale', 'γ', 'c-weight', 'this chapter'],
      ['learnable slide', 'shift', 'β', 'c-bias', 'this chapter'],
      ['averages kept for prediction', 'running mean / variance', '\\(\\mu_{\\text{run}},\\ \\sigma^2_{\\text{run}}\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c60-14', objective: 'Map the chapter’s ideas to standard names and symbols.',
      notes: { explain: 'One row per click. Frameworks name γ "weight" and β "bias" in their normalisation layers.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 60 in four takeaways',
    lines: [
      { h: 'Batch norm', d: 'standardise each neuron over the batch', c: 'act' },
      { h: 'γ and β', d: 'learnable scale and shift; can undo it', c: 'weight' },
      { h: 'Training ≠ prediction', d: 'BN switches to running averages', c: 'pred' },
      { h: 'Layer norm', d: 'standardise each sample; no batch needed', c: 'input' },
    ],
    next: { num: 61, title: 'Learning-rate scheduling', text: 'A steady scale lets us use a bigger η. But must η stay the same for the whole of training?' },
    spec: {
      id: 'c60-15', objective: 'Consolidate the chapter and preview Chapter 61.',
      notes: {
        explain: 'Reveal the four takeaways.',
        ask: '"Early in training we are far from the minimum; late in training we are close. Should the step size be the same?"',
        next: 'Chapter 61: learning-rate schedules — step, exponential, cosine and warm-up.',
      },
    },
  }));
})();

/* ===========================================================
   Chapter 54 — Gradient flow                      (Part 7 · EXPERIMENT)
   A deep chain of one-neuron layers a_l = f(w·a_{l−1} + b), x = a_0 = 1.
   Backprop multiplies one local derivative w·f′(z_l) per layer:
     ∂a_L/∂a_0 = Π_l w·f′(z_l)   → vanishing (factors < 1) or exploding (factors > 1).
   Manual: 0.25³, 0.25¹⁰, 2¹⁰, 0.5¹⁰. Simulator: depth, weight, bias, activation.
   Numbers: NN.ex.p07.ch54, computed by NN.part07.flow.
   =========================================================== */
(function () {
  const C = NN.ex.p07.ch54, P7 = NN.part07, f = BP.f;
  const TITLE = 'Gradient flow';
  Deck.chapter({ id: 'c54', part: 7, num: 54, title: TITLE, complete: true });

  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pow10 = (e) => `10${String(e).split('').map((c) => SUP[c]).join('')}`;
  const sci = (v) => {
    if (v === 0) return '0';
    const a = Math.abs(v);
    if (a >= 0.01 && a < 10000) return f(v, a < 1 ? 4 : 2);
    const e = Math.floor(Math.log10(a)), m = v / 10 ** e;
    return `${f(m, 2)}×${pow10(e)}`;
  };

  /* log-scale bars: gradient arriving at each layer (layer 1 … L) */
  const logBars = (svg, flow, o = {}) => {
    svg.innerHTML = '';
    const L = 120, T = 44, Wd = o.width || 980, Ht = o.height || 330, lo = -10, hi = 4;
    const sy = (e) => T + Ht - (e - lo) / (hi - lo) * Ht;
    for (let e = lo; e <= hi; e += 2) {
      Plot.el('line', { x1: L, x2: L + Wd, y1: sy(e), y2: sy(e), stroke: e === 0 ? '#6B7280' : '#EEF0F3', 'stroke-width': e === 0 ? 2 : 1.5, 'stroke-dasharray': e === 0 ? '8 6' : null }, svg);
      BP.text(svg, L - 12, sy(e) + 8, pow10(e), { c: 'op', fs: 22, fw: 500, anchor: 'end', halo: false });
    }
    Plot.el('line', { x1: L, x2: L + Wd, y1: T + Ht, y2: T + Ht, stroke: '#14213D', 'stroke-width': 2 }, svg);
    Plot.el('line', { x1: L, x2: L, y1: T, y2: T + Ht, stroke: '#14213D', 'stroke-width': 2 }, svg);
    const n = flow.layers.length, bw = Wd / n;
    const vals = flow.layers.map((l) => l.grad * l.local);   // ∂a_L/∂a_{l−1}: gradient arriving at layer l’s input
    vals.forEach((v, i) => {
      const e = v > 0 ? Math.log10(v) : lo, ec = Math.max(lo, Math.min(hi, e));
      const x = L + i * bw + bw * 0.18, w = bw * 0.64, big = v >= 1;
      const y0 = sy(lo), y1 = sy(ec);
      Plot.el('rect', { x, y: Math.min(y0, y1), width: w, height: Math.abs(y0 - y1), rx: 4, fill: big && v > 1.0001 ? '#FCEDED' : '#FDF0E7', stroke: big && v > 1.0001 ? Plot.C.loss[0] : Plot.C.grad[0], 'stroke-width': 2.5 }, svg);
      if (n <= 12) BP.text(svg, x + w / 2, T + Ht + 30, String(i + 1), { c: 'op', fs: 22, fw: 600, halo: false });
    });
    if (n > 12) [1, n].forEach((k) => BP.text(svg, L + (k - 0.5) * bw, T + Ht + 30, String(k), { c: 'op', fs: 22, fw: 600, halo: false }));
    BP.text(svg, L + Wd / 2, T + Ht + 66, o.xlabel || 'layer (1 = closest to the input)', { c: 'navy', fs: 24, fw: 600, halo: false });
    BP.text(svg, L + Wd, T - 8, 'dashed line: × 1 (no change)', { c: 'op', fs: 20, fw: 600, anchor: 'end', halo: false });
    const yl = BP.text(svg, 0, 0, 'gradient size (log scale)', { c: 'navy', fs: 22, fw: 600, halo: false });
    yl.setAttribute('transform', `translate(30 ${T + Ht / 2}) rotate(-90)`);
    return vals;
  };

  /* chain of boxes x → layer 1 → … → layer L → loss (compact) */
  const chainPic = (svg) => {
    const xs = [70, 230, 390, 550, 790, 950, 1110, 1270];
    const lab = ['x', 'a₁', 'a₂', 'a₃', 'a₈', 'a₉', 'a₁₀', 'ℓ'];
    const nodes = xs.map((x, i) => ({ id: `n${i}`, x, y: 120, w: 112, h: 84, label: i === 0 ? 'Input' : i === 7 ? 'Loss' : `Layer ${[1, 2, 3, 8, 9, 10][i - 1]}`, value: lab[i], c: i === 0 ? 'input' : i === 7 ? 'loss' : 'act', lfs: 22, vfs: 34 }));
    const edges = []; for (let i = 0; i < 7; i++) if (i !== 3) edges.push({ from: `n${i}`, to: `n${i + 1}` });
    BP.boxes(svg, { nodes, edges });
    BP.text(svg, 670, 132, '· · ·', { c: 'op', fs: 40, fw: 700, halo: false });
    BP.backArrow(svg, 1330, 20, 250, 'Backward: one factor w·f′(z) per layer', 1);
  };

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 54, part: 7, partTitle: 'Backpropagation', chapterTitle: TITLE, questionStep: 1,
    question: 'Every layer multiplies the gradient by one more local derivative. After ten layers, what is left — a whisper or an explosion?',
    spec: {
      id: 'c54-01', objective: 'Pose the chapter question: what repeated multiplication does to gradients in deep networks.',
      notes: {
        explain: 'Experiment chapter. We already know how to backpropagate; now we watch what happens to the SIZE of the gradient as it travels through many layers.',
        prereq: 'Ch 50 (activation derivatives: ReLU′ ∈ {0, 1}, σ′ ≤ 0.25), Ch 51–52 (the connecting weight is a local derivative).',
        ask: '"What is 0.5 multiplied by itself ten times? 2 multiplied by itself ten times?"',
        expect: '≈ 0.001 and 1,024.',
        next: 'What you will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Multiply local derivatives', d: 'one factor w·f′(z) per layer', c: 'grad' },
      { h: 'Vanishing gradients', d: 'factors below 1 shrink it', c: 'act' },
      { h: 'Exploding gradients', d: 'factors above 1 blow it up', c: 'loss' },
      { h: 'Predict from depth', d: 'activation and weight scale decide', c: 'weight' },
    ],
    footnote: 'Model: a chain of one-neuron layers, a = f(w·a + b), starting from x = 1.',
    spec: {
      id: 'c54-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes. The chain of single neurons is the simplest deep network: every effect we see also happens, per path, in wide networks.', next: 'The deep chain.' },
    },
  }));

  /* 3 ─ problem */
  Deck.slide({
    id: 'c54-03', type: 'problem-statement', valign: 'center', title: 'Ten layers between the first weight and the loss',
    objective: 'See that the gradient reaching an early layer is a product of one local derivative per later layer.',
    concepts: ['Gradients moving through layers', 'Multiplying local derivatives'],
    html: `
    <svg viewBox="0 40 1340 300" style="width:100%"></svg>
    <div class="math-lg" data-step="2" style="text-align:center;margin-top:30px">\\(\\dfrac{\\partial a_{10}}{\\partial x} = \\underbrace{\\cw{w}\\,\\ca{f^{\\prime}(z_{10})}}_{\\text{layer 10}} \\times \\cdots \\times \\underbrace{\\cw{w}\\,\\ca{f^{\\prime}(z_{1})}}_{\\text{layer 1}}\\)</div>
    <div class="statement" data-step="3" style="margin-top:30px">Ten factors. Their size decides everything.</div>`,
    mount(body) { chainPic(body.querySelector('svg')); },
    notes: {
      objective: 'Set up the experiment.',
      explain: 'Each layer: z = w·a + b, a = f(z). Step 1: the backward pass crosses ten layers. Step 2: by the chain rule (Chapter 51: the weight is a local derivative, Chapter 50: so is f′), the gradient at the input is a product of ten factors w·f′(z). Step 3: the punchline.',
      math: '∂aₗ/∂aₗ₋₁ = w·f′(zₗ). Gradient of a weight in layer l: ∂ℓ/∂wₗ = ∂ℓ/∂aₗ · f′(zₗ) · aₗ₋₁ — it inherits the product from all layers above.',
      ask: 'Which layer’s weights receive the smallest or largest gradient? (Layer 1: it is furthest from the loss, so it collects the most factors.)',
      next: 'Do the arithmetic for sigmoid.',
    },
  });

  /* 4 ─ manual: sigmoid */
  Deck.slide(T.derive({
    title: 'Sigmoid: every factor is at most 0.25',
    intro: 'With w = 1, the best a sigmoid layer can do is σ′(0) = 0.25:',
    rows: [
      { lhs: '3\\ \\text{layers}', rhs: `0.25 \\times 0.25 \\times 0.25 = ${f(C.sig3, 6)}`, why: '≈ 1.6%' },
      { lhs: '10\\ \\text{layers}', rhs: `0.25^{10} = ${f(C.sig10 * 1e7, 2)} \\times 10^{-7}`, why: 'about one millionth' },
      { lhs: '\\text{our chain}', rhs: `\\sigma^{\\prime}(z_{10}) \\times \\cdots \\times \\sigma^{\\prime}(z_1) = ${f(C.sigmoid10.toInput * 1e7, 2)} \\times 10^{-7}`, why: `real factors are ${f(Math.min(...C.sigmoid10.layers.map((l) => l.local)), 3)}–${f(Math.max(...C.sigmoid10.layers.map((l) => l.local)), 3)} (z is never exactly 0)` },
    ],
    result: 'The first layer’s gradient is a million times smaller than the last layer’s: it vanishes.',
    spec: {
      id: 'c54-04', objective: 'Compute by hand how a gradient shrinks through 3 and 10 sigmoid layers.',
      concepts: ['Vanishing gradients', 'Multiplying local derivatives'],
      notes: {
        objective: 'Manual calculation first.',
        explain: '0.25³ = 0.015625. 0.25¹⁰ = 1/1,048,576 ≈ 9.54 × 10⁻⁷. In the actual chain (w = 1, b = 0, x = 1), z is never 0, so every factor is below 0.25 (between about 0.197 and 0.225), and the product is even smaller: ≈ 2.8 × 10⁻⁷.',
        math: 'σ′(z) = σ(z)(1 − σ(z)) ≤ 0.25 (Chapter 50). With w = 1 the local derivative is σ′ itself.',
        why: 'Gradient descent moves each weight by η × gradient. A gradient a million times smaller means a step a million times smaller: the early layers practically stop learning.',
        ask: 'Could a large weight w = 4 save sigmoid? (Only if z stays near 0; in practice large w pushes z far out where σ′ ≈ 0 — the simulator shows the product gets even smaller, ≈ 6 × 10⁻¹².)',
        next: 'Now ReLU with different weights.',
      },
    },
  }));

  /* 5 ─ manual: ReLU */
  Deck.slide(T.derive({
    title: 'ReLU: the weight sets the factor',
    intro: 'Active ReLU has slope 1, so each layer multiplies the gradient by its weight w:',
    rows: [
      { lhs: 'w = 1', rhs: '1^{10} = 1', why: 'gradient preserved' },
      { lhs: 'w = 2', rhs: `2^{10} = \\cl{${f(C.relu2_10, 0)}}`, why: 'explodes' },
      { lhs: 'w = 0.5', rhs: `0.5^{10} = ${f(C.relu05_10, 7)}`, why: 'vanishes (≈ 0.001)' },
    ],
    result: 'ReLU itself does not shrink gradients — but weights that are too large or too small still do.',
    spec: {
      id: 'c54-05', objective: 'Compute by hand how weight scale makes gradients explode or vanish through ReLU layers.',
      concepts: ['Exploding gradients', 'Vanishing gradients', 'Effect of depth, activation and initialization'],
      notes: {
        objective: 'The weight’s role in the product.',
        explain: 'ReLU′ = 1 for positive z, so the local derivative is w·1 = w. Ten layers: w¹⁰. w = 2 → 1024 (the first layer’s gradient is 1,024 × larger than the last’s); w = 0.5 → 1/1024.',
        why: 'This is why initialization matters (Chapter 58): weights are chosen so that the factors are close to 1 on average.',
        mistakes: 'Thinking ReLU "solves" vanishing gradients completely. It removes the 0.25 ceiling of sigmoid, but the weights still multiply in — and dead units contribute 0.',
        next: 'See it as a picture.',
      },
    },
  }));

  /* 6 ─ visual: sigmoid bars */
  Deck.slide({
    id: 'c54-06', type: 'graph', title: 'Vanishing: sigmoid, ten layers, w = 1',
    subtitle: 'Height = size of the gradient arriving at each layer (log scale).',
    objective: 'Read a log-scale bar chart of the gradient size at each layer of a deep sigmoid chain.',
    concepts: ['Gradient magnitude', 'Vanishing gradients'],
    html: `
    <svg viewBox="0 0 1140 470" style="width:100%;max-height:500px;display:block;margin:0 auto"></svg>
    <div class="statement" data-step="1" style="margin-top:12px">Each step left loses about 80% of the gradient.</div>`,
    mount(body) { logBars(body.querySelector('svg'), C.sigmoid10); },
    notes: {
      objective: 'Visual: vanishing.',
      explain: 'Bars show |∂a₁₀/∂aₗ₋₁| — how much the network output would move per unit change of the value entering layer l. Layer 10 (next to the output) gets ≈ 0.22; layer 1 gets ≈ 2.8 × 10⁻⁷. Each gridline is a factor of 100.',
      math: 'Log scale: equal steps = equal RATIOS. A straight downward staircase means a constant shrink factor per layer (≈ 0.2).',
      ask: 'If layer 10 learns at a normal speed, how fast does layer 1 learn? (About a million times slower.)',
      next: 'Now you choose the depth, weight and activation.',
    },
  });

  /* 7 ─ simulator (Layout D) */
  const ACTS = { sigmoid: 'Sigmoid', tanh: 'Tanh', relu: 'ReLU', identity: 'Linear' };
  Deck.slide({
    id: 'c54-07', type: 'interactive-simulator', tag: 'Try it', title: 'Gradient flow simulator',
    objective: 'Change depth, weight, bias and activation and predict whether the gradient vanishes or explodes.',
    concepts: ['Effect of depth, activation and initialization', 'Vanishing gradients', 'Exploding gradients'],
    html: `
    <style>[data-id="c54-07"] .abtn{min-width:0;padding-left:12px;padding-right:12px;font-size:21px} [data-id="c54-07"] .abtn.on{border-color:#087477;color:#087477;font-weight:700}</style>
    <div class="row" style="gap:26px;align-items:center;height:100%">
      <div style="flex:2"><svg viewBox="0 0 1140 470" style="width:100%"></svg>
        <div class="row" style="gap:40px;margin-top:6px;justify-content:center">
          <div class="readout"><div class="label">Gradient at layer 1</div><div class="v g1" style="color:var(--grad-t)"></div></div>
          <div class="readout"><div class="label">Verdict</div><div class="v vd" style="font-size:40px"></div></div>
        </div></div>
      <div class="col card" style="flex:.95">
        <div class="btns ab" style="margin-bottom:8px"></div>
        <div class="io-in calc ctl-host"></div>
        <div class="btns" style="margin-top:8px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), ab = body.querySelector('.ab'), st = { act: C.defaults.act };
      ab.innerHTML = Object.keys(ACTS).map((k) => `<button class="btn abtn" data-k="${k}">${ACTS[k]}</button>`).join('');
      let cur = null;
      const draw = (v) => {
        cur = v || cur;
        const fl = P7.flow({ depth: cur.depth, w: cur.w, b: cur.b, x: 1, act: st.act });
        const vals = logBars(svg, fl);
        const g = vals[0];
        body.querySelector('.g1').textContent = sci(g);
        const vd = body.querySelector('.vd');
        vd.textContent = g < 1e-3 ? 'vanishing' : g > 1e3 ? 'exploding' : g > 10 ? 'growing' : g < 0.1 ? 'shrinking' : 'healthy';
        vd.style.color = g < 0.1 ? '#C2410C' : g > 10 ? '#C81E1E' : '#15803D';
        ab.querySelectorAll('.abtn').forEach((b) => b.classList.toggle('on', b.dataset.k === st.act));
      };
      const ctl = UI.controls(body.querySelector('.ctl-host'), [
        { key: 'depth', name: 'Depth (layers)', min: 1, max: 30, step: 1, value: C.defaults.depth, color: 'navy', decimals: 0 },
        { key: 'w', name: 'Weight w (every layer)', min: 0.25, max: 3, step: 0.05, value: C.defaults.w, color: 'weight', decimals: 2 },
        { key: 'b', name: 'Bias b', min: -2, max: 2, step: 0.1, value: C.defaults.b, color: 'bias', decimals: 2 },
      ], ctx, draw);
      ctx.on(ab, 'click', (e) => { const b = e.target.closest('.abtn'); if (!b) return; st.act = b.dataset.k; draw(); });
      ctx.on(body.querySelector('.reset'), 'click', () => { st.act = C.defaults.act; ctl.reset(); });
    },
    notes: {
      objective: 'The chapter’s experiment.',
      explain: 'Every bar is computed by NN.part07.flow: a forward pass through the chain, then the running product of local derivatives w·f′(zₗ) from the top down. Verdict thresholds: below 10⁻³ "vanishing", above 10³ "exploding".',
      experiments: ['Sigmoid, w = 1: vanishing at depth 10; try depth 3 (≈ 0.01) and 30 (≈ 10⁻²⁰, off the chart).', 'ReLU, w = 1: every bar is exactly 1 — perfect flow.', 'ReLU, w = 2: exploding (1,024 at depth 10). w = 1.5: 57.7. w = 0.5: vanishing.', 'ReLU, b = −2 with w = 1: z ≤ 0 from the first layer, every unit dead, gradient 0.', 'Tanh, w = 1: gentler than sigmoid (≈ 0.04 at depth 10) because tanh′(0) = 1.', 'Linear, w = 1: product exactly 1 — but a linear chain cannot learn non-linear patterns (Chapter 26).'],
      ask: 'Which single setting keeps the gradient near 1 at depth 30? (ReLU or linear with w = 1.)',
      expect: 'Default (sigmoid, w = 1, depth 10): ≈ 2.8 × 10⁻⁷, vanishing.',
      next: 'What vanishing means for learning.',
    },
  });

  /* 8 ─ vanishing: consequences */
  const card = (h, d, c, st) => `<div class="col card" data-step="${st}" style="flex:1;border-top:5px solid ${Plot.C[c][0]}"><div class="label" style="color:${Plot.C[c][2]}">${h}</div><p style="font-size:30px;margin:10px 0 0">${d}</p></div>`;
  Deck.slide({
    id: 'c54-08', type: 'concept', valign: 'center', title: 'Vanishing gradients: early layers stop learning',
    objective: 'Explain the training consequences, causes and remedies of vanishing gradients.',
    concepts: ['Vanishing gradients', 'Effect of depth, activation and initialization'],
    html: `
    <p class="lead" style="margin:0 0 36px">Updates are η × gradient. When the gradient reaching layer 1 is 10⁻⁷, its weights barely move — however wrong they are.</p>
    <div class="row" style="gap:30px;align-items:stretch">
      ${card('Symptom', 'Loss falls slowly, then stalls. Early-layer weights hardly change.', 'grad', 1)}
      ${card('Causes', 'Saturated sigmoid or tanh, small weights, dead ReLUs, great depth.', 'act', 2)}
      ${card('Remedies (Part 8)', 'ReLU-type activations, good initialization, normalization.', 'pred', 3)}
    </div>
    <div class="statement" data-step="4" style="margin-top:40px">The last layers learn; the first layers starve.</div>`,
    notes: {
      objective: 'From numbers to behaviour.',
      explain: 'Step by step: symptom, causes, remedies. In the 1990s, deep sigmoid networks could not be trained well for exactly this reason. ReLU, careful initialization (Ch 58) and normalization (Ch 60) made depth practical; residual connections (Part 11) let gradients skip layers.',
      math: 'With η = 0.1 and gradient 10⁻⁷, a weight changes by 10⁻⁸ per step: a million steps to move it by 0.01.',
      ask: 'Is the last layer affected? (No: it receives the gradient almost directly. Only early layers starve.)',
      next: 'The opposite problem.',
    },
  });

  /* 9 ─ exploding */
  Deck.slide({
    id: 'c54-09', type: 'graph', title: 'Exploding: ReLU, ten layers, w = 2',
    subtitle: 'Every layer doubles the gradient on the way back.',
    objective: 'Read the bar chart of an exploding gradient and connect it to unstable training.',
    concepts: ['Exploding gradients', 'Gradient magnitude'],
    html: `
    <svg viewBox="0 0 1140 470" style="width:100%;max-height:500px;display:block;margin:0 auto"></svg>
    <div class="statement" data-step="1" style="margin-top:12px">Layer 1 gets a gradient of ${f(C.relu2.toInput, 0)}: one update throws its weights far away.</div>`,
    mount(body) { logBars(body.querySelector('svg'), C.relu2); },
    notes: {
      objective: 'Visual: exploding.',
      explain: 'Red bars are above 1. The staircase rises by × 2 per layer: 2, 4, … 1,024. The forward values also grow (aₗ = 2ˡ), so the loss is huge too.',
      math: 'With η = 0.05 and gradient 1,024 a weight would jump by about 51 in one step — far beyond any sensible value. Next forward pass: even larger outputs, larger gradients: divergence, often ending in "NaN" (not a number) once values exceed the floating-point range.',
      why: 'Exploding gradients are why training sometimes "blows up" suddenly. Remedies: initialization (Ch 58), normalization (Ch 60), gradient clipping (Ch 62).',
      ask: 'What would w = 1.5 give at depth 10? (1.5¹⁰ ≈ 57.7.)',
      next: 'All settings side by side.',
    },
  });

  /* 10 ─ comparison table */
  const rows = [['Sigmoid', 'w = 1', C.sigmoid10], ['Sigmoid', 'w = 4', C.sigmoid4], ['Tanh', 'w = 1', C.tanh1], ['ReLU', 'w = 0.5', C.relu05], ['ReLU', 'w = 1', C.relu1], ['ReLU', 'w = 1.5', C.relu15], ['ReLU', 'w = 2', C.relu2]];
  Deck.slide(T.compare({
    title: 'Ten layers: which settings let the gradient through?',
    cols: ['Activation', 'Weight', 'Gradient at layer 1', 'Verdict'],
    rows: rows.map(([a, w, fl]) => { const g = fl.toInput; return [a, w, sci(g), g < 1e-3 ? '<b class="c-grad">vanishing</b>' : g > 1e3 ? '<b class="c-loss">exploding</b>' : (g > 10 ? '<b class="c-loss">growing</b>' : g < 0.1 ? '<b class="c-grad">shrinking</b>' : '<b class="c-pred">healthy</b>')]; }),
    reveal: true,
    statement: 'Healthy flow needs local derivatives close to 1, layer after layer.',
    spec: {
      id: 'c54-10', objective: 'Compare the gradient reaching the first layer for different activations and weight scales.',
      concepts: ['Effect of depth, activation and initialization', 'Vanishing gradients', 'Exploding gradients'],
      notes: {
        explain: 'All rows: depth 10, b = 0, x = 1, computed by NN.part07.flow (and pinned in the tests). Sigmoid with a larger weight is WORSE (saturation). Tanh is better than sigmoid but still shrinks. ReLU is exactly wᴸ.',
        math: 'Values: sigmoid 2.8×10⁻⁷, sigmoid w = 4 6×10⁻¹², tanh 0.041, ReLU 0.5 → 0.00098, 1 → 1, 1.5 → 57.7, 2 → 1,024.',
        ask: 'Which rows would get worse at depth 30? (Every row except ReLU w = 1: the effect is exponential in depth.)',
        next: 'A common misreading.',
      },
    },
  }));

  /* 11 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Tiny gradients mean those layers are already good?',
    myth: 'If layer 1’s gradient is 10⁻⁷, its weights must already be near their best values.',
    fact: 'The gradient is a product. A tiny product can come from <b>later layers’ factors</b> (σ′ ≤ 0.25 each), not from layer 1 being right.',
    why: 'Check the loss and compare layers: if the loss is high but early gradients are tiny, the signal vanished on the way.',
    spec: {
      id: 'c54-11', objective: 'Distinguish a small gradient caused by vanishing from one caused by a good parameter value.',
      notes: {
        explain: 'Same lesson as the dead ReLU in Chapter 50, now across layers: gradient size measures how well the error signal ARRIVES, not only how wrong a weight is.',
        ask: 'How would you tell the two cases apart in practice? (Monitor per-layer gradient norms: vanishing shows a steady decrease towards the input.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 12 ─ check */
  Deck.slide(T.check({
    question: 'Each layer multiplies the gradient by its factor w·f′(z). Multiply all the factors to predict the gradient reaching layer 1: (a) 5 sigmoid layers, w = 1, each at its best slope 0.25; (b) 6 active ReLU layers, w = 1.5; (c) 20 active ReLU layers, w = 1.',
    answer: `(a) 0.25⁵ = <b>${f(0.25 ** 5, 6)}</b> ≈ 0.001: vanishing<br>(b) 1.5⁶ = <b>${f(1.5 ** 6, 2)}</b>: growing<br>(c) 1²⁰ = <b>1</b>: healthy`,
    spec: {
      id: 'c54-12', objective: 'Predict vanishing or exploding gradients from depth and local derivatives.',
      notes: {
        explain: 'Raise the per-layer factor to the power of the depth.',
        expect: '≈ 0.00098, ≈ 11.39, 1.',
        mistakes: 'Adding factors instead of multiplying (5 × 0.25 = 1.25 would wrongly suggest growth).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 13 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['how the blame travels back', 'gradient flow', '\\(\\partial\\ell/\\partial a_l\\)', 'c-grad', 'this chapter'],
      ['a whisper by the first layer', 'vanishing gradient', '\\(\\text{all } w f\'(z) \\text{ multiplied} \\ll 1\\)', 'c-grad', 'this chapter'],
      ['a shout by the first layer', 'exploding gradient', '\\(\\text{all } w f\'(z) \\text{ multiplied} \\gg 1\\)', 'c-loss', 'this chapter'],
      ['flat ends of sigmoid/tanh', 'saturation', '\\(f\'(z) \\approx 0\\)', 'c-act', 'Chapter 50'],
    ],
    spec: {
      id: 'c54-13', objective: 'Map story words to the terms of gradient flow.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 14 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 54 in four takeaways',
    lines: [
      { h: 'One factor per layer', d: 'gradient = product of every w·f′(z)', c: 'grad' },
      { h: 'Below 1 → vanishes', d: `sigmoid: 0.25¹⁰ ≈ ${sci(C.sig10)}`, c: 'act' },
      { h: 'Above 1 → explodes', d: `ReLU, w = 2: 2¹⁰ = ${f(C.relu2_10, 0)}`, c: 'loss' },
      { h: 'Keep factors near 1', d: 'activation + initialization (Part 8)', c: 'pred' },
    ],
    next: { num: 55, title: 'The complete training lifecycle', text: 'Forward, loss, backward, update — repeated over batches and epochs until Ravi’s network prices houses well.' },
    spec: {
      id: 'c54-14', objective: 'Consolidate the chapter and preview Chapter 55.',
      notes: { explain: 'Reveal the four takeaways.', ask: '"One update cut the loss from 2.56 to 0.023. What would ten updates do?"', next: 'Chapter 55.' },
    },
  }));
})();

/* ===========================================================
   Chapter 58 — Weight initialization                 (Part 8 · CORE)
   Story: Ravi rebuilds his 2-2-1 network from scratch. What should the weights be
   before the first update? Zero fails, equal values fail (symmetry), random values
   work only at the right SCALE: Xavier for tanh, He for ReLU.
   Numbers: NN.ex.p08.ch58 (the 2-2-1 example of Ch 43–54, x = [1, 2], y = 3, η = 0.05).
   Maths: NN.network.trainStep; NN.part08.sumVar / xavierVar / heVar / sampleNormal / histogram / initStats
   (seeded RNG: NN.caseStudy.rng).
   =========================================================== */
(function () {
  const E = NN.ex.p08.ch58, S = NN.scalar, P8 = NN.part08, Nw = NN.network;
  const f1 = (v) => S.fmt(v, 1), f2 = (v) => S.fmt(v, 2), f3 = (v) => S.fmt(v, 3), f4 = (v) => S.fmt(v, 4);
  const Z = Nw.trainStep(E.zeroNet, [E.x], [E.y], E.lr);
  const same = [E.sameNet]; for (let i = 0; i < 3; i++) same.push(Nw.trainStep(same[i], [E.x], [E.y], E.lr).next);
  const S1 = Nw.trainStep(E.sameNet, [E.x], [E.y], E.lr);
  const R1 = Nw.trainStep(NN.data.examples.net221.net, [E.x], [E.y], E.lr);
  const VR = E.variance, varZ = P8.sumVar(VR.n, VR.varW, VR.varX);
  const xv = P8.xavierVar(E.xavier.nIn, E.xavier.nOut), hv = P8.heVar(E.he.nIn);
  const samp = P8.sampleNormal(E.sample.n, Math.sqrt(hv), E.sample.seed), hist = P8.histogram(samp, -0.5, 0.5, 20);
  const XP = E.explorer;
  const thNone = (id) => `<style>[data-id="${id}"] table.data th{text-transform:none;letter-spacing:.02em;font-size:22px}</style>`;

  Deck.chapter({ id: 'c58', part: 8, num: 58, title: 'Weight initialization', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 58, part: 8, partTitle: 'Optimization and stable learning', chapterTitle: 'Weight initialization', questionStep: 1,
    question: 'Before the first update, every weight needs some value. Does it matter which?',
    spec: {
      id: 'c58-01', objective: 'Pose the chapter question: do the starting weights affect whether a network can learn?',
      notes: {
        prereq: 'The 2-2-1 network and its backpropagation (Ch 43–54); variance and standard deviation (Ch 59 revisits them; here only the idea "spread of numbers").',
        explain: 'Every optimizer from Chapters 56–57 starts from somewhere. The training loop of Chapter 55 began with "initialise". Today we fill in that step.',
        ask: '"Why not start every weight at 0? It feels neutral."',
        expect: 'Most learners will say 0 is fine. Keep the answer; slide 3 tests it.',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Why zero fails', d: 'no gradient reaches the hidden weights', c: 'loss' },
      { h: 'Symmetry breaking', d: 'equal weights stay equal; random ones do not', c: 'weight' },
      { h: 'Scale through layers', d: 'too small vanishes, too large explodes', c: 'act' },
      { h: 'Xavier or He', d: 'pick the variance from the activation', c: 'pred' },
    ],
    footnote: 'All numbers today come from the same 2-2-1 network and from seeded random draws.',
    spec: {
      id: 'c58-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, returned to in the summary.', next: 'Experiment 1: start at zero.' },
    },
  }));

  /* 3 ─ zero initialisation (Layout B) */
  const g = (T1, l, i, j) => T1.grads[l].dW[i][j];
  const zRows = [['w₁₁, w₂₁, w₁₂, w₂₂', 'hidden weights', [g(Z, 0, 0, 0), g(Z, 0, 1, 0), g(Z, 0, 0, 1), g(Z, 0, 1, 1)]], ['b₁, b₂', 'hidden biases', Z.grads[0].db], ['v₁, v₂', 'output weights', [g(Z, 1, 0, 0), g(Z, 1, 1, 0)]], ['c', 'output bias', Z.grads[1].db]];
  Deck.slide({
    id: 'c58-03', type: 'problem-statement', scene: 'Scene 1', title: 'Start every weight at zero',
    subtitle: `Ravi’s 2-2-1 network from Chapters 43–54: house x = (${E.x.join(', ')}) (1,000 sq ft, 2 bedrooms), target y = ${E.y[0]}. All nine parameters start at 0.`,
    objective: 'Show with numbers that zero initialisation gives the hidden weights zero gradient.',
    concepts: ['Why initialization matters', 'Zero initialization'],
    html: `${thNone('c58-03')}
    <div class="row" style="gap:70px;align-items:flex-start">
      <div class="col" style="flex:0.8">
        <p class="lead">Prediction <b class="c-pred">ŷ = ${f2(Z.cache.output[0][0])}</b></p>
        <p class="lead">Loss <b class="c-loss">ℓ = ${f2(Z.loss)}</b></p>
        <p class="lead" data-step="2">Every hidden output is 0, and every output weight is 0, so no signal flows back.</p>
      </div>
      <div class="col" style="flex:1.2" data-step="1">
        <table class="data" style="width:100%"><tr><th style="text-align:left">Parameters</th><th style="text-align:left">Role</th><th>Gradient</th></tr>
          ${zRows.map((r) => `<tr><td style="text-align:left">${r[0]}</td><td style="text-align:left" class="muted">${r[1]}</td><td class="c-grad b">${r[2].map(f2).join(', ')}</td></tr>`).join('')}</table>
      </div>
    </div>
    <div class="statement" data-step="3" style="margin-top:34px">Only the output bias can learn. The hidden layer is frozen.</div>`,
    notes: {
      objective: 'Feel why "neutral" zero is a trap.',
      explain: 'Forward: every z is 0, ReLU(0) = 0, ŷ = 0·0 + 0·0 + 0 = 0, loss (0 − 3)² = 9. Backward (step 1): ∂ℓ/∂ŷ = 2(0 − 3) = −6 reaches the output bias c, but the output weights’ gradients are −6 × a = 0, and the signal sent back to the hidden layer is −6 × v = 0.',
      why: 'Backpropagation multiplies by the weights on the way back (Ch 52). Zero weights block every path.',
      math: `After one update (η = ${E.lr}): c = 0 − 0.05 × (−6) = ${f2(Z.next.layers[1].b[0])}; everything else stays 0 — and stays 0 at every later step, because the same argument repeats. The ReLU derivative at z = 0 is undefined; the engine uses 0 by convention, but the gradient is 0 here anyway because v = 0.`,
      mistakes: 'Thinking the output bias moving means the network is learning. It can only learn the average price.',
      expect: 'ŷ = 0, ℓ = 9, all weight gradients 0, ∂ℓ/∂c = −6.',
      ask: 'What would the network predict after 1,000 steps? (The constant 3, for every house: the best constant.)',
      next: 'Then avoid zeros: start every weight at 0.5.',
    },
  });

  /* 4 ─ symmetry (Layout B) */
  const wrow = (net, k) => `<tr ${k ? `data-step="${k}"` : ''}><td style="text-align:left">${k}</td>${[[0, 0], [1, 0]].map(([i, j]) => `<td class="c-weight">${f4(net.layers[0].W[i][j])}</td>`).join('')}<td style="border-left:2px solid var(--rule)"></td>${[[0, 1], [1, 1]].map(([i, j]) => `<td class="c-weight">${f4(net.layers[0].W[i][j])}</td>`).join('')}</tr>`;
  Deck.slide({
    id: 'c58-04', type: 'numerical-example', title: 'Equal starting weights stay equal forever',
    subtitle: `Every weight starts at ${E.same}, biases at 0. Left: hidden neuron 1. Right: hidden neuron 2.`,
    objective: 'Show that neurons with identical starting weights receive identical gradients and never differ.',
    concepts: ['Symmetry breaking'],
    html: `${thNone('c58-04')}
    <table class="data" style="width:100%">
      <tr><th style="text-align:left">Update</th><th>w₁₁</th><th>w₂₁</th><th></th><th>w₁₂</th><th>w₂₂</th></tr>
      ${same.map((n, k) => wrow(n, k)).join('')}
    </table>
    <p class="lead" data-step="4" style="margin-top:30px">Gradients at the start: neuron 1 <b class="c-grad">(${f2(S1.grads[0].dW[0][0])}, ${f2(S1.grads[0].dW[1][0])})</b>, neuron 2 <b class="c-grad">(${f2(S1.grads[0].dW[0][1])}, ${f2(S1.grads[0].dW[1][1])})</b>.</p>
    <div class="statement" data-step="5" style="margin-top:20px">Two identical neurons are one neuron used twice: the symmetry never breaks.</div>`,
    notes: {
      objective: 'Name the symmetry problem.',
      explain: 'Each row is one gradient-descent update with the same house. The two hidden neurons start identical, so they compute the same z, the same a, get the same gradient, and receive the same update. They change — but always together.',
      math: `First forward pass: z₁ = z₂ = 0.5 × 1 + 0.5 × 2 = 1.5, a₁ = a₂ = 1.5, ŷ = 0.5 × 1.5 + 0.5 × 1.5 = 1.5, ℓ = 2.25. ∂ℓ/∂ŷ = −3; ∂ℓ/∂v₁ = ∂ℓ/∂v₂ = −3 × 1.5 = −4.5; δ₁ = δ₂ = −3 × 0.5 = −1.5, so ∂ℓ/∂w₁ⱼ = −1.5 × 1 and ∂ℓ/∂w₂ⱼ = −1.5 × 2 = −3 for both neurons j.`,
      mistakes: 'Believing a different learning rate or more data would separate them. Any deterministic update treats identical neurons identically.',
      expect: 'Column pairs identical in every row: 0.5/0.5 → 0.575/0.65 → 0.5766/0.6533 → 0.5758/0.6516.',
      ask: 'With 100 hidden neurons all started at 0.5, how many different features can the layer learn? (One.)',
      next: 'Break the symmetry.',
    },
  });

  /* 5 ─ random breaks symmetry (Layout A) */
  Deck.slide(T.concept({
    title: 'Different starting weights, different gradients',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'neuron 1: ∂ℓ/∂w₁₁', val: f2(R1.grads[0].dW[0][0]), c: 'g' },
        { lbl: 'neuron 2: ∂ℓ/∂w₁₂', val: f2(R1.grads[0].dW[0][1]), c: 'g', step: 1 },
      ],
      ops: ['≠'],
      name: 'Random starting values break the symmetry', tex: `\\cw{\\mathbf{W}^{(1)}} = \\begin{pmatrix} ${NN.data.examples.net221.net.layers[0].W.map((r) => r.map((v) => S.fmt(v).replace('−', '-')).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`, capStep: 2,
    })}</div>`,
    takeaway: 'Each neuron starts somewhere different, so each can learn something different.', takeawayStep: 3,
    spec: {
      id: 'c58-05', subtitle: 'The same 2-2-1 network with the starting weights used in Chapters 43–54.', objective: 'Explain how random initial weights break symmetry so neurons can specialise.',
      concepts: ['Symmetry breaking', 'Random initialization'],
      notes: {
        objective: 'Name the cure: symmetry breaking.',
        explain: 'The example network of Chapters 43–54 had different hidden weights, so its two neurons got different gradients (−2.24 vs −1.92) and move apart. In practice we draw the starting weights at random, which makes identical neurons essentially impossible.',
        math: `All hidden-weight gradients for this network: neuron 1 (${f2(R1.grads[0].dW[0][0])}, ${f2(R1.grads[0].dW[1][0])}), neuron 2 (${f2(R1.grads[0].dW[0][1])}, ${f2(R1.grads[0].dW[1][1])}). Biases may start at 0: the random weights already break the symmetry.`,
        mistakes: 'Making the random numbers huge “to break symmetry harder”: symmetry is broken, but the scale problem of the next slides appears.',
        ask: 'Does it matter how big the random numbers are? (Yes — next slides.)',
        next: 'How big should random weights be?',
      },
    },
  }));

  /* 6 ─ scale: variance of a weighted sum (Layout C) */
  Deck.slide(T.derive({
    title: 'A weighted sum multiplies the spread',
    intro: `Variance (Var) = average squared distance from the mean; std = √Var. One neuron, n = ${VR.n} inputs of variance 1, random weights centred on 0:`,
    rows: [
      { lhs: '\\operatorname{Var}(z)', rhs: 'n\\cdot\\operatorname{Var}(\\cw{w})\\cdot\\operatorname{Var}(\\cx{x})', why: 'n products wx, their variances add up' },
      { lhs: '', rhs: `${VR.n}\\cdot ${VR.varW}\\cdot ${VR.varX} = ${S.fmt(varZ)}`, why: 'weights with variance 1 (std 1)' },
      { lhs: '\\operatorname{std}(z)', rhs: `\\sqrt{${S.fmt(varZ)}} = ${S.fmt(Math.sqrt(varZ))}`, why: 'ten times the input spread — every layer' },
      { lhs: '\\operatorname{Var}(\\cw{w})', rhs: `\\dfrac{1}{n} = ${S.fmt(1 / VR.n, 2)}`, why: 'the choice that keeps Var(z) = Var(x)' },
    ],
    result: 'Too large: signals explode or tanh saturates. Too small: they vanish. Scale by 1/n.',
    spec: {
      id: 'c58-06', objective: 'Derive how the variance of z depends on the number of inputs and the weight variance.',
      concepts: ['Small and large weights', 'Random initialization'],
      notes: {
        objective: 'The one formula behind every initialization rule.',
        prereq: 'Variance = average squared distance from the mean; std = √variance (Ch 59 computes them by hand).',
        explain: 'z = w₁x₁ + … + wₙxₙ. Each product wᵢxᵢ has variance Var(w)·Var(x) when both have mean 0 and are independent, and variances of independent terms add up: n of them.',
        math: `Var(z) = ${VR.n} × 1 × 1 = ${S.fmt(varZ)}, std 10. Ten layers like this would multiply the spread by 10¹⁰. With Var(w) = 0.0001 (std 0.01): Var(z) = ${S.fmt(P8.sumVar(VR.n, 0.0001, 1), 2)}, std 0.1 — divided by 10 every layer: 10⁻¹⁰ after ten layers. Gradients flow back through the same weights, so they explode or vanish the same way (Ch 54).`,
        mistakes: 'Adding standard deviations instead of variances.',
        expect: 'Var(z) = 100, std(z) = 10; Var(w) = 1/n = 0.01 restores Var(z) = 1.',
        ask: 'With n = 400 inputs, which std should the weights have? (√(1/400) = 0.05.)',
        whiteboard: 'Draw a bell curve getting 10× wider per layer, and one getting 10× narrower.',
        next: 'Two named rules refine 1/n.',
      },
    },
  }));

  /* 7 ─ Xavier and He (Layout C) */
  Deck.slide(T.derive({
    title: 'Xavier and He initialization',
    intro: `A layer with n<sub>in</sub> = ${E.xavier.nIn} inputs and n<sub>out</sub> = ${E.xavier.nOut} neurons:`,
    rows: [
      { lhs: '\\text{Xavier: } \\operatorname{Var}(\\cw{w})', rhs: '\\dfrac{2}{n_{\\text{in}} + n_{\\text{out}}}', why: 'tanh, sigmoid (Glorot and Bengio, 2010)' },
      { lhs: '', rhs: `\\dfrac{2}{${E.xavier.nIn} + ${E.xavier.nOut}} = ${S.fmt(xv, 2)} \\quad\\Rightarrow\\quad \\text{std} = ${S.fmt(Math.sqrt(xv), 2)}`, why: 'balances the forward and backward pass' },
      { lhs: '\\text{He: } \\operatorname{Var}(\\cw{w})', rhs: '\\dfrac{2}{n_{\\text{in}}}', why: 'ReLU (He et al., 2015)' },
      { lhs: '', rhs: `\\dfrac{2}{${E.he.nIn}} = ${S.fmt(hv, 2)} \\quad\\Rightarrow\\quad \\text{std} \\approx ${S.fmt(Math.sqrt(hv), 3)}`, why: 'twice 1/n: ReLU zeroes half its inputs' },
    ],
    result: 'Match the initialization to the activation: Xavier for tanh, He for ReLU.',
    spec: {
      id: 'c58-07', objective: 'Compute Xavier and He weight variances for a given layer.',
      concepts: ['Xavier/Glorot', 'He initialization'],
      notes: {
        objective: 'The two standard rules, with numbers.',
        explain: 'Xavier averages the forward requirement (1/n_in) and the backward one (1/n_out): 2/(n_in + n_out). When n_in = n_out it equals 1/n. He doubles 1/n_in because ReLU outputs 0 for half of its inputs, halving the average square that reaches the next layer.',
        math: `Xavier: 2/200 = ${S.fmt(xv, 2)}, std ${S.fmt(Math.sqrt(xv), 2)}. He: 2/100 = ${S.fmt(hv, 2)}, std √0.02 ≈ ${f4(Math.sqrt(hv))}. Uniform version of Xavier: w ~ U(−a, a) with a = √(6/(n_in + n_out)) = ${f4(P8.xavierUniformLimit(E.xavier.nIn, E.xavier.nOut))}, which has the same variance a²/3.`,
        mistakes: 'Using the variance as the standard deviation when sampling: std = √Var.',
        expect: 'Xavier 0.01 → std 0.1; He 0.02 → std ≈ 0.141.',
        ask: 'Which would you use for a ReLU layer with 50 inputs? (He: Var = 2/50 = 0.04, std 0.2.)',
        next: 'Why exactly a factor 2 for ReLU?',
      },
    },
  }));

  /* 8 ─ ReLU halves the signal (Layout A) */
  Deck.slide(T.concept({
    title: 'ReLU keeps only half the signal',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'average z² in', val: '1', c: 'z' },
        { lbl: 'ReLU keeps half', val: '½', c: 'a', step: 1 },
        { lbl: 'average a² out', val: '0.5', c: 'a', step: 1 },
      ],
      ops: ['×', '='],
      name: 'He doubles the weight variance to compensate', tex: '\\operatorname{Var}(\\cw{w}) = \\dfrac{2}{n_{\\text{in}}} = 2 \\times \\dfrac{1}{n_{\\text{in}}}', capStep: 2,
    })}</div>`,
    takeaway: 'Half the neurons output 0, so each surviving signal must be √2 times stronger.', takeawayStep: 3,
    spec: {
      id: 'c58-08', objective: 'Explain the factor 2 in He initialization from ReLU zeroing negative inputs.',
      concepts: ['He initialization'],
      notes: {
        objective: 'Understand, not memorise, the 2.',
        explain: 'If z is symmetric around 0, half its values are negative and ReLU turns them into 0. The positive half is unchanged. So the average of a² is half the average of z². The next layer’s variance is n·Var(w)·E[a²]: to keep it at 1 we need Var(w) = 2/n.',
        math: 'E[ReLU(z)²] = ½ E[z²] for z symmetric about 0. Note E[a²] (average square), not Var(a): ReLU outputs have a positive mean. Standard-deviation factor: √2 ≈ 1.414.',
        mistakes: 'Using He for tanh: tanh does not zero half its inputs, so the extra factor 2 makes signals grow.',
        ask: 'Leaky ReLU keeps a small part (α) of negative inputs. Should its factor be more or less than 2? (Slightly less: 2/(1 + α²).)',
        next: 'Draw the random weights.',
      },
    },
  }));

  /* 9 ─ random sampling (Layout B, histogram) */
  const sStd = NN.statistics.std(samp), sMean = NN.statistics.mean(samp);
  Deck.slide({
    id: 'c58-09', type: 'graph-exploration', title: 'Drawing 1,000 He weights',
    subtitle: `Random draws from a bell-shaped (normal) curve with std √(2/${E.he.nIn}) ≈ ${f3(Math.sqrt(hv))}. A fixed seed (${E.sample.seed}) gives the same draw every run.`,
    objective: 'See that randomly drawn weights have the intended spread, and that a seed makes them reproducible.',
    concepts: ['Random initialization', 'He initialization'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.5"><svg viewBox="0 0 900 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Target std <b>${f3(Math.sqrt(hv))}</b></p>
        <p class="lead" data-step="1">Sample std <b class="c-weight">${f3(sStd)}</b>, mean <b class="c-weight">${f3(sMean)}</b></p>
        <div class="statement" data-step="2" style="margin-top:28px">Most weights are small, positive and negative, and all different.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const top = Math.max(...hist.counts);
      const G = Plot.graph(svg, { x: [-0.5, 0.5], y: [0, Math.ceil(top / 50) * 50], box: [100, 30, 760, 400], xticks: [-0.4, -0.2, 0, 0.2, 0.4], yticks: [0, 50, 100, 150], xlabel: 'starting weight value', ylabel: 'number of weights' });
      hist.counts.forEach((c, k) => Plot.el('rect', { x: G.sx(hist.edges[k]) + 1.5, y: G.sy(c), width: G.sx(hist.edges[k + 1]) - G.sx(hist.edges[k]) - 3, height: G.sy(0) - G.sy(c), fill: Plot.C.weight[0], 'fill-opacity': 0.75 }, G.plot));
      const sd = Math.sqrt(hv);
      [-sd, sd].forEach((v) => Plot.el('line', { x1: G.sx(v), x2: G.sx(v), y1: G.T, y2: G.T + G.H, stroke: Plot.C.navy[0], 'stroke-width': 2.5, 'stroke-dasharray': '7 6' }, G.plot));
      Plot.el('text', { x: G.sx(sd) + 10, y: G.T + 26, 'font-size': 22, fill: Plot.C.navy[0], 'font-weight': 700, text: '+1 std' }, svg);
      Plot.el('text', { x: G.sx(-sd) - 10, y: G.T + 26, 'font-size': 22, fill: Plot.C.navy[0], 'font-weight': 700, 'text-anchor': 'end', text: '−1 std' }, svg);
    },
    notes: {
      objective: 'Make "random initialization" concrete and reproducible.',
      explain: 'A histogram of 1,000 weights drawn for one layer with 100 inputs. About two-thirds lie between the dashed lines (±1 std).',
      math: `Sample mean ${f4(sMean)}, sample std ${f4(sStd)} vs target ${f4(Math.sqrt(hv))}: random samples never match exactly. ${hist.below + hist.above} of 1,000 fall outside ±0.5. The generator is mulberry32 with Box–Muller normals (NN.caseStudy.rng): the same seed always gives the same weights, so every run of this deck is identical.`,
      mistakes: 'Thinking "random" means "unpredictable experiment". With a fixed seed, training is repeatable; change the seed to test robustness.',
      ask: 'Why would two training runs with different seeds end at slightly different networks? (Different starting points, different paths.)',
      next: 'What happens deep inside a network with different scales?',
    },
  });

  /* 10 ─ initialization explorer (Layout D) */
  const LOGS = [-4, -3, -2, -1, 0, 1, 2];
  const supP = (e) => String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  Deck.slide({
    id: 'c58-10', type: 'interactive-calculator', tag: 'Try it', title: 'Initialization explorer',
    subtitle: `A made-up deep network: ${XP.layers} layers × ${XP.width} neurons, ${XP.batch} random inputs with std 1.`,
    objective: 'Explore how the weight scale and the activation change the spread of activations through a deep network.',
    concepts: ['Small and large weights', 'Xavier/Glorot', 'He initialization'],
    resetOnEnter: false,
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.4"><svg viewBox="0 0 900 540" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 24px">
        <div class="label">Activation</div>
        <div class="btns acts" style="margin-bottom:10px"><button class="btn" data-a="tanh">tanh</button><button class="btn" data-a="relu">ReLU</button></div>
        <div class="calc"></div>
        <p class="small muted" style="margin:4px 0 10px">Xavier: k = 1 · He: k = √2 ≈ 1.41</p>
        <div class="io-out"><div class="label">Spread after layer ${XP.layers}</div><div class="readout"><div class="v out"></div></div><p class="small verdict" style="margin:6px 0 0"></p></div>
        <div class="btns no-print" style="margin-top:12px;justify-content:flex-end"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, XP.layers], y: [-4, 2], box: [120, 30, 740, 400], xticks: Array.from({ length: XP.layers + 1 }, (_, i) => i), yticks: [], xlabel: 'layer (0 = input)', ylabel: 'spread of outputs (std, log scale)' });
      LOGS.forEach((e) => {
        Plot.el('line', { x1: G.L, x2: G.L + G.W, y1: G.sy(e), y2: G.sy(e), stroke: '#EEF0F3', 'stroke-width': 1.5 }, svg);
        Plot.el('text', { x: G.L - 12, y: G.sy(e) + 7, 'text-anchor': 'end', 'font-size': 22, fill: '#4B5563', text: e === 0 ? '1' : e === 1 ? '10' : `10${supP(e)}` }, svg);
      });
      Plot.el('line', { x1: G.L, x2: G.L + G.W, y1: G.sy(0), y2: G.sy(0), stroke: Plot.C.pred[0], 'stroke-width': 2, 'stroke-dasharray': '8 6' }, G.plot);
      Plot.el('text', { x: G.L + G.W - 8, y: G.sy(0) - 12, 'text-anchor': 'end', 'font-size': 22, fill: Plot.C.pred[0], 'font-weight': 700, text: 'healthy: about 1' }, svg);
      const gl = G.layer(), off = G.layer(G.over);
      const st = ctx.state; st.act = st.act || 'tanh';
      const btns = body.querySelectorAll('.acts .btn');
      let api;
      const draw = (k) => {
        btns.forEach((b) => b.classList.toggle('primary', b.dataset.a === st.act));
        const rows = P8.initStats({ layers: XP.layers, width: XP.width, batch: XP.batch, seed: XP.seed, k, act: st.act });
        gl.innerHTML = ''; off.innerHTML = '';
        const pts = rows.map((r) => [r.layer, Math.log10(Math.max(r.std, 1e-300))]);
        Plot.el('path', { d: pts.map((p, i) => `${i ? 'L' : 'M'}${G.sx(p[0]).toFixed(1)},${G.sy(p[1]).toFixed(1)}`).join(''), fill: 'none', stroke: Plot.C.act[0], 'stroke-width': 4 }, gl);
        pts.forEach((p) => Plot.el('circle', { cx: G.sx(p[0]), cy: G.sy(p[1]), r: 7, fill: Plot.C.act[0], stroke: '#fff', 'stroke-width': 2 }, gl));
        pts.filter((p) => p[1] < -4 || p[1] > 2).forEach((p) => Plot.offscreen(G, p[0], p[1], off));
        off.querySelectorAll('text').forEach((t, i) => { const r = rows.filter((q) => Math.log10(q.std) < -4 || Math.log10(q.std) > 2)[i]; if (r) t.textContent = r.std < 1 ? r.std.toExponential(0).replace('-', '−') : f1(r.std); });
        const last = rows[rows.length - 1].std;
        body.querySelector('.out').textContent = last < 1e-3 || last >= 1e3 ? last.toExponential(1).replace('-', '−') : f3(last);
        const v = body.querySelector('.verdict');
        v.textContent = last < 0.1 ? 'Vanishing: deep layers see almost nothing.' : last > 5 ? 'Exploding: deep layers see huge values.' : 'Stable: the signal survives every layer.';
        v.className = 'small verdict ' + (last < 0.1 || last > 5 ? 'c-loss' : 'c-pred');
      };
      api = UI.controls(body.querySelector('.calc'), [
        { key: 'k', name: 'Weight scale k (std = k/√64)', min: XP.k.min, max: XP.k.max, step: XP.k.step, value: XP.k.value, color: 'weight', decimals: 2 },
      ], ctx, ({ k }) => draw(k));
      btns.forEach((b) => ctx.on(b, 'click', () => { st.act = b.dataset.a; draw(api.values().k); }));
      ctx.on(body.querySelector('.reset'), 'click', () => { st.act = 'tanh'; api.reset(); });
    },
    notes: {
      objective: 'Discover vanishing and exploding signals, and the cure.',
      explain: 'A real forward pass: 64 random inputs through 8 layers of 64 neurons, with seeded random weights of std k/√64. The curve is the standard deviation of each layer’s outputs on a logarithmic axis: each grid line is 10× the one below.',
      experiments: [
        'tanh, k = 0.5: the spread falls by about 2× per layer: ≈ 0.003 after 8 layers (vanishing).',
        'tanh, k = 1 (Xavier): stays within one order of magnitude (≈ 0.24 at layer 8; tanh compresses a little).',
        'ReLU, k = 1: ≈ 0.05 after 8 layers — Xavier is too small for ReLU.',
        'ReLU, k = 1.41 (He): stays near 1.',
        'ReLU, k = 2: ≈ 14 after 8 layers and growing (exploding). With k = 2.5 even faster.',
        'tanh, k = 2.5: the spread stays near 0.75 but tanh is saturated (most outputs near ±1): gradients vanish instead.',
      ],
      math: 'Each layer: Z = A·W, A = f(Z), W ~ N(0, k²/64), biases 0 (NN.part08.initStats). Per layer the spread is multiplied by roughly k (tanh, small values) or k/√2 (ReLU).',
      mistakes: 'Reading a flat line as "nothing happens": flat is exactly the goal.',
      ask: 'Why can a shallow network with a bad scale still train, but a deep one cannot? (The factor compounds with depth: 0.5⁸ ≈ 0.004.)',
      next: 'A summary rule of thumb.',
    },
  });

  /* 11 ─ comparison: which initialization */
  const cmp = T.compare({
    title: 'Which initialization for which layer?',
    cols: ['Start', 'Weights', 'Result'],
    rows: [
      ['<b>All zeros</b>', '0', '<span class="c-loss">hidden layer never learns</span>'],
      ['<b>All equal</b>', 'e.g. 0.5', '<span class="c-loss">neurons stay identical</span>'],
      ['<b>Random, wrong scale</b>', 'std 1 or std 0.01', '<span class="c-loss">explodes or vanishes in deep nets</span>'],
      ['<b>Xavier</b>', '\\(\\operatorname{Var} = 2/(n_{\\text{in}} + n_{\\text{out}})\\)', '<span class="c-pred">tanh, sigmoid, linear layers</span>'],
      ['<b>He</b>', '\\(\\operatorname{Var} = 2/n_{\\text{in}}\\)', '<span class="c-pred">ReLU and its relatives</span>'],
    ],
    reveal: true,
    statement: 'Biases can start at 0: the random weights already break the symmetry.',
    spec: {
      id: 'c58-11', objective: 'Choose an initialization scheme for a given activation.',
      concepts: ['Xavier/Glorot', 'He initialization', 'Zero initialization'],
      notes: {
        objective: 'A decision table.',
        explain: 'One row per click. The last two rows are the defaults in practice.',
        math: 'Both rules exist in a normal form (std = √Var) and a uniform form (limit √(3·Var)).',
        mistakes: 'Initialising biases randomly "to be safe": harmless but unnecessary. For ReLU some people start biases at a small positive value (e.g. 0.01) so fewer neurons start dead.',
        ask: 'Our 2-2-1 network uses ReLU in the hidden layer with 2 inputs: He std? (√(2/2) = 1.)',
        next: 'A tempting belief.',
      },
    },
  });
  Deck.slide(Object.assign(cmp, { html: `<style>[data-id="c58-11"] table.data th{text-align:left}</style>` + cmp.html }));

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Is zero a safe, neutral start?',
    myth: 'Starting every weight at 0 is neutral: the network will learn the right values anyway.',
    fact: 'Zero weights block every backward path, and any equal start keeps neurons <b>identical</b>. Learning needs <b>different</b>, well-scaled starts.',
    why: 'In our 2-2-1 network, all-zero weights let only the output bias move; all weights at 0.5 kept the two hidden neurons equal after every update.',
    spec: {
      id: 'c58-12', objective: 'Correct the belief that zero or equal initial weights are harmless.',
      notes: {
        explain: 'Belief, fact, evidence from slides 3–4.',
        ask: 'Is it ever fine to start at zero? (Yes for biases, and for a model with no hidden layer — e.g. Ravi’s single neuron in Ch 21: one neuron has no symmetry to break.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const KC = { nIn: 50 };
  Deck.slide(T.check({
    question: `A hidden layer uses ReLU and receives n<sub>in</sub> = ${KC.nIn} inputs. Which initialization, and what standard deviation (std) should its weights have?`,
    work: `<span class="math-sm" style="font-family:var(--font)">Xavier: \\(\\operatorname{Var}(\\cw{w}) = \\dfrac{2}{n_{\\text{in}} + n_{\\text{out}}}\\)<br>He: \\(\\operatorname{Var}(\\cw{w}) = \\dfrac{2}{n_{\\text{in}}}\\)<br>\\(\\text{std} = \\sqrt{\\operatorname{Var}}\\)</span>`,
    answer: `He initialization:<br>Var(w) = 2 / ${KC.nIn} = ${S.fmt(P8.heVar(KC.nIn), 2)}<br>std = √${S.fmt(P8.heVar(KC.nIn), 2)} = <b class="c-weight">${S.fmt(Math.sqrt(P8.heVar(KC.nIn)), 2)}</b>`,
    spec: {
      id: 'c58-13', objective: 'Compute the He standard deviation for a given layer.',
      notes: {
        explain: 'Give 30 seconds, then reveal.',
        expect: 'Var 0.04, std 0.2.',
        mistakes: 'Answering 0.04 as the std; using Xavier for ReLU.',
        ask: 'And with tanh and 50 neurons in the next layer? (Xavier: 2/100 = 0.02, std ≈ 0.141.)',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'Initialization vocabulary',
    rows: [
      ['identical neurons stay identical', 'symmetry problem', '—', '', 'this chapter'],
      ['random starts fix it', 'symmetry breaking', '—', 'c-weight', 'this chapter'],
      ['spread of the starting weights', 'weight variance', '\\(\\operatorname{Var}(w)\\)', 'c-weight', 'this chapter'],
      ['inputs into / neurons in a layer', 'fan-in / fan-out', '\\(n_{\\text{in}},\\ n_{\\text{out}}\\)', '', 'this chapter'],
      ['the two standard rules', 'Xavier (Glorot), He', '\\(2/(n_{\\text{in}}+n_{\\text{out}}),\\ 2/n_{\\text{in}}\\)', 'c-weight', 'this chapter'],
    ],
    spec: {
      id: 'c58-14', objective: 'Map the chapter’s ideas to standard names and symbols.',
      notes: { explain: 'One row per click. "Fan-in" is the number of inputs feeding a neuron; "fan-out" the number of neurons in the layer.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 58 in four takeaways',
    lines: [
      { h: 'Zero blocks learning', d: 'no gradient reaches the hidden weights', c: 'loss' },
      { h: 'Random breaks symmetry', d: 'equal neurons would stay equal forever', c: 'weight' },
      { h: 'Var(z) = n·Var(w)·Var(x)', d: 'so scale the weight variance by 1/n', c: 'act' },
      { h: 'Xavier for tanh, He for ReLU', d: 'Var(w) = 2/(n<sub>in</sub> + n<sub>out</sub>) and 2/n<sub>in</sub>', c: 'pred' },
    ],
    next: { num: 59, title: 'Feature scaling', text: 'The weights are now well scaled. The inputs are not: size, bedrooms and age live on very different ranges.' },
    spec: {
      id: 'c58-15', objective: 'Consolidate the chapter and preview Chapter 59.',
      notes: {
        explain: 'Reveal the four takeaways.',
        ask: '"Initialization assumed inputs with spread 1. Do Ravi’s features have spread 1?"',
        next: 'Chapter 59: feature scaling — standardise the inputs so gradient descent sees a round bowl, not a ravine.',
      },
    },
  }));
})();

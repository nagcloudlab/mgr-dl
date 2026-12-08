/* ===========================================================
   Chapter 39 — Dense layers                      (Part 6 · CORE)
   Story: Ravi's three neurons become one LAYER. First neuron by neuron (Ch 36),
   then the whole layer in one line: z = xW + b, a = f(z); then two houses at once:
   Z = XW + b (b added to every row), A = f(Z).
   Numbers: NN.ex.p06.ch39 (W, b from Ch 37; house [12, 3]; houses [[12, 3], [10, 2]]).
   =========================================================== */
(function () {
  const E = NN.ex.p06.ch39, S = NN.scalar, M = NN.matrix, N = NN.network, P6 = window.P6, f2 = P6.f2, tn = P6.tn, bm = P6.bm;
  const L = E.layer, W = L.W, b = L.b, x = E.x, X = E.X;
  const net = { layers: [L] };
  const one = N.forward(net, x), xW = M.matmul([x], W)[0], z = one.Z[0][0], a = one.output[0];
  const batch = N.forward(net, X), XW = M.matmul(X, W), Z = batch.Z[0], A = batch.output;
  const steps = NN.part06.layerSteps(x, W, b, L.act);
  const [nIn, nOut] = M.shape(W);
  const cw = (i, j, t) => `\\cw{${t}}`, cb = (i, j, t) => `\\cb{${t}}`, cx = (i, j, t) => `\\cx{${t}}`, ca = (i, j, t) => `\\ca{${t}}`;

  Deck.chapter({ id: 'c39', part: 6, num: 39, title: 'Dense layers', complete: true });

  /* 1 ─ opener */
  Deck.slide(T.opener({
    num: 39, part: 6, partTitle: 'From neurons to layered networks', chapterTitle: 'Dense layers', questionStep: 1,
    question: 'Three neurons, two houses, six outputs. Can one line of mathematics compute them all?',
    spec: {
      id: 'c39-01', objective: 'Pose the chapter question: how is a whole layer written in one line?',
      notes: {
        prereq: 'Ch 36 (neuron by neuron), Ch 37 (W is inputs × neurons, b one entry per neuron), Ch 38 (XW).',
        explain: 'XW gave every weighted sum at once. A neuron also adds its bias and applies its activation. Today: the complete layer.',
        ask: '"What two steps are missing from XW to get neuron outputs?"',
        expect: 'Add the bias, apply the activation.',
        next: 'What learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'A dense layer', d: 'every input connects to every neuron', c: 'act' },
      { h: 'Its parameters', d: 'weight matrix W and bias vector b', c: 'weight' },
      { h: 'One house', d: 'z = xW + b, a = f(z)', c: 'input' },
      { h: 'Many houses', d: 'Z = XW + b, A = f(Z), houses as rows', c: 'pred' },
    ],
    footnote: 'Outcome: you can compute a dense layer neuron by neuron, then as Z = XW + b.',
    spec: {
      id: 'c39-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Ch 36–38.', next: 'The problem.' },
    },
  }));

  /* 3 ─ problem */
  Deck.slide({
    id: 'c39-03', type: 'problem-statement', scene: 'Scene 1', title: 'Neuron by neuron does not scale',
    objective: 'See that computing a layer neuron by neuron is long, and that a compact form is needed.',
    concepts: ['Individual neuron calculations'],
    valign: 'center',
    html: `<div class="calc-steps" style="font-size:38px">
      ${steps.map((s, j) => `<div ${j ? `data-step="${j}"` : ''}>neuron ${j + 1}: ${s.products.map((p, k) => (k ? S.fmtTerm(p) : f2(p))).join(' ')} <span class="c-bias">${S.fmtTerm(b[j])}</span> = ${f2(s.z)} → <span class="c-act">ReLU</span> → <b class="c-act">${f2(s.a)}</b></div>`).join('')}</div>
      <p class="lead" data-step="3" style="margin-top:40px">One house, three neurons: 15 operations. A real layer: 100 neurons, 1,000 houses.</p>
      <div class="statement" data-step="4" style="margin-top:24px">We need the whole layer in one line.</div>`,
    notes: {
      objective: 'Feel the cost of the scalar view.',
      explain: 'The Ch 36 house (12, 3) through the three neurons, line by line. Step 3: scale it up. Step 4: the goal.',
      math: 'Per neuron: 2 products, 1 sum, 1 bias, 1 activation = 5 operations; × 3 neurons = 15.',
      ask: 'How many multiplications for 1,000 houses, 10 inputs and 100 neurons? (1,000 × 10 × 100 = 1,000,000.)',
      next: 'First, name the structure: a dense layer.',
    },
  });

  /* 4 ─ dense = fully connected */
  Deck.slide({
    id: 'c39-04', type: 'architecture-diagram', title: 'A dense layer: every input to every neuron',
    objective: 'Recognise a dense (fully connected) layer.',
    concepts: ['Layer of neurons', 'Fully connected architecture'],
    html: `<svg viewBox="0 0 1400 560" style="width:100%;max-height:560px"></svg>
      <div class="statement" data-step="1" style="margin-top:0">Dense = fully connected: ${nIn} × ${nOut} = ${nIn * nOut} connections.</div>`,
    mount(body) {
      P6.net(body.querySelector('svg'), {
        sizes: [nIn, nOut], cols: [300, 1050], cy: 255, gap: [240, 170], r: 52, capY: 540,
        tops: [['size x₁', 'bedrooms x₂'], ['neuron 1', 'neuron 2', 'neuron 3']], names: [['x₁', 'x₂'], ['a₁', 'a₂', 'a₃']],
        colors: ['input', 'act'], caps: ['Input features', 'Dense layer'],
      });
    },
    notes: {
      objective: 'Name the architecture.',
      explain: 'The Ch 36 picture, now called a layer. "Dense" or "fully connected" means no connection is missing.',
      why: 'Other layer types (Ch 77–79: convolutional, recurrent) deliberately leave connections out or share weights. The dense layer is the general case.',
      math: 'Number of connections = number of weights = n_in × n_out = 2 × 3 = 6 = the entries of W.',
      ask: 'If neuron 2 ignored the size, would the layer still be dense? (Strictly, the connection exists with weight 0; a layer is dense when every connection is present.)',
      next: 'The parameters of the layer.',
    },
  });

  /* 5 ─ W and b */
  Deck.slide({
    id: 'c39-05', type: 'concept', title: 'A layer’s parameters: W and b',
    objective: 'Identify the weight matrix W and the bias vector b of a layer.',
    concepts: ['Weight matrix W', 'Bias vector b'],
    valign: 'center',
    html: `<div class="row" style="gap:110px;align-items:center;justify-content:center">
      <div style="text-align:center"><div class="math-lg" style="font-size:54px">\\(\\cw{\\mW} = ${bm(W, { wrap: cw })}\\)</div><div class="lead" style="margin-top:16px">${nIn} × ${nOut}: inputs × neurons</div></div>
      <div style="text-align:center" data-step="1"><div class="math-lg" style="font-size:54px">\\(\\cb{\\vb} = ${bm(b, { wrap: cb })}\\)</div><div class="lead" style="margin-top:16px">1 × ${nOut}: one bias per neuron</div></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:60px">Column j of W and entry j of b belong to neuron j.</div>`,
    notes: {
      objective: 'Two objects hold every parameter of the layer.',
      explain: 'W from Ch 37. Step 1: the biases of the three neurons, (6, 2, −4), as a row vector b. Step 2: how to find one neuron inside them.',
      math: 'b ∈ ℝ^{1×3} (also written ℝ³). Its length equals the number of columns of W.',
      mistakes: 'Giving b one entry per input. It has one entry per neuron.',
      ask: 'Neuron 3’s parameters? (Column 3 of W: 0.5, 2; and b₃ = −4.)',
      next: 'One house through the layer, the long way first.',
    },
  });

  /* 6 ─ vectorised, one house (Layout C) */
  Deck.slide(T.derive({
    title: 'One house through the layer in one line',
    intro: `House \\(\\cx{\\vx} = ${bm(x, { wrap: cx })}\\): size 12, 3 bedrooms.`,
    rows: [
      { lhs: '\\vz', rhs: '\\cx{\\vx}\\cw{\\mW} + \\cb{\\vb}', why: 'whole layer, before activation' },
      { lhs: '', rhs: `${bm(x, { wrap: cx })}${bm(W, { wrap: cw })} + ${bm(b, { wrap: cb })}`, why: 'substitute' },
      { lhs: '', rhs: `${bm(xW)} + ${bm(b, { wrap: cb })}`, why: 'xW: one dot product per column' },
      { lhs: '', rhs: bm(z), why: 'add b entry by entry' },
      { lhs: '\\ca{\\mathbf{a}}', rhs: `\\mathrm{ReLU}(\\vz) = ${bm(a, { wrap: ca })}`, why: 'activation on each entry' },
    ],
    result: `Same numbers as neuron by neuron: (${a.map(f2).join(', ')}).`,
    spec: {
      id: 'c39-06', objective: 'Compute a dense layer for one sample as z = xW + b, a = f(z).',
      concepts: ['Vectorized Z = XW + b, A = f(Z)', 'Activation vector'],
      notes: {
        objective: 'The vectorised form gives exactly the Ch 36 numbers.',
        prereq: 'Row vector × matrix (Ch 38); vector addition (Ch 11).',
        explain: 'General form, substitution, the product xW = (24 + 12, 12 − 15, 6 + 6) = (36, −3, 12), plus b, then ReLU applied to each entry separately.',
        math: `z = xW + b = (36, −3, 12) + (6, 2, −4) = (${z.map(f2).join(', ')}). a = ReLU(z) = (${a.map(f2).join(', ')}). Shapes: (1×2)(2×3) + (1×3) → 1×3.`,
        mistakes: 'Adding b before multiplying (x + b makes no sense: different lengths). Applying ReLU to the whole vector as if it were one number.',
        expect: `z = (${z.map(f2).join(', ')}), a = (${a.map(f2).join(', ')}).`,
        whiteboard: 'Write x above W; draw each column as a neuron; write the three results under the columns; add b below; apply ReLU.',
        next: 'What exactly does "apply ReLU to a vector" mean?',
      },
    },
  }));

  /* 7 ─ activation vector */
  Deck.slide(T.concept({
    title: 'The activation acts on every entry separately',
    hero: `<div class="math-lg" style="font-size:54px">\\[\\begin{aligned} \\mathrm{ReLU}\\!\\left(${bm(z)}\\right) &= \\begin{bmatrix} \\mathrm{ReLU}(${tn(z[0])}) & \\mathrm{ReLU}(${tn(z[1])}) & \\mathrm{ReLU}(${tn(z[2])}) \\end{bmatrix} \\\\[6pt] &= ${bm(a, { wrap: ca })} \\end{aligned}\\]</div>`,
    line: 'Each neuron’s activation uses only its own z.',
    takeaway: 'a = f(z) is element-wise: one value in, one value out, per neuron.', takeawayStep: 1,
    spec: {
      id: 'c39-07', objective: 'Apply an element-wise activation to a vector of weighted sums.',
      concepts: ['Activation vector'],
      notes: {
        objective: 'Element-wise activation.',
        explain: 'The activation vector a lists the outputs of the layer. ReLU, sigmoid and tanh act entry by entry.',
        math: 'aⱼ = f(zⱼ). Exception (Ch 64): softmax is a VECTOR function — every output depends on every z. It is never applied entry by entry.',
        ask: 'With the identity activation, what is a? (a = z = (42, −1, 8).)',
        next: 'Now two houses at once.',
      },
    },
  }));

  /* 8 ─ batch: bias broadcasting */
  Deck.slide(T.derive({
    title: 'Two houses at once: Z = XW + b',
    intro: `Each row of \\(\\cx{\\mX}\\) is one house: \\(${bm(X, { wrap: cx })}\\)`,
    rows: [
      { lhs: '\\mZ', rhs: '\\cx{\\mX}\\cw{\\mW} + \\cb{\\vb}', why: 'the same b is added to every row (“broadcasting”)' },
      { lhs: '', rhs: `${bm(XW)} + ${bm([b, b], { wrap: cb })}`, why: 'XW, and b copied to each row' },
      { lhs: '', rhs: bm(Z), why: 'add' },
      { lhs: '\\ca{\\mathbf{A}}', rhs: `\\mathrm{ReLU}(\\mZ) = ${bm(A, { wrap: ca })}`, why: 'element-wise' },
    ],
    result: 'Row 1 is the house above; row 2 is the new house.',
    spec: {
      id: 'c39-08', objective: 'Compute a dense layer for a batch, adding the bias vector to every row (broadcasting).',
      concepts: ['Vectorized Z = XW + b, A = f(Z)', 'Consistent orientation (samples as rows)'],
      notes: {
        objective: 'Batch form with broadcasting.',
        explain: 'XW is 2 × 3; b is 1 × 3. "Broadcasting" means b is used for every row: both houses share the same neurons, so the same biases.',
        math: `XW = [[${XW.map((r) => r.map(f2).join(', ')).join('], [')}]]; Z = [[${Z.map((r) => r.map(f2).join(', ')).join('], [')}]]; A = [[${A.map((r) => r.map(f2).join(', ')).join('], [')}]]. House 2: 2·10 + 4·2 + 6 = 34; 1·10 − 5·2 + 2 = 2; 0.5·10 + 2·2 − 4 = 5.`,
        mistakes: 'Writing XW + b as a mismatched-shape addition. Strictly, it is XW + 1b where 1 is a column of ones; broadcasting is the shorthand.',
        expect: 'Row 1 = (42, 0, 8) exactly as before; row 2 = (34, 2, 5).',
        ask: 'Why is row 1 unchanged from the single-house computation? (Rows do not interact: each house is computed independently.)',
        next: 'The general formula with shapes.',
      },
    },
  }));

  /* 9 ─ formula with shapes */
  Deck.slide(T.formula({
    title: 'A dense layer in two lines',
    tex: `\\mZ = \\cx{\\mX}\\cw{\\mW} + \\cb{\\vb}, \\qquad \\ca{\\mathbf{A}} = \\ca{f}(\\mZ)`,
    legend: [
      { tex: '\\cx{\\mX}', meaning: 'inputs: n samples × n<sub>in</sub> features (here 2 × 2)' },
      { tex: '\\cw{\\mW}', meaning: 'weights: n<sub>in</sub> inputs × n<sub>out</sub> neurons (2 × 3)' },
      { tex: '\\cb{\\vb}', meaning: 'biases: 1 × n<sub>out</sub>, added to every row (1 × 3)' },
      { tex: '\\mZ,\\ \\ca{\\mathbf{A}}', meaning: 'weighted sums and activations: n × n<sub>out</sub> (2 × 3)' },
    ],
    reveal: true,
    spec: {
      id: 'c39-09', objective: 'State the vectorised dense-layer equations with the shape of every symbol.',
      concepts: ['Vectorized Z = XW + b, A = f(Z)', 'Consistent orientation (samples as rows)'],
      notes: {
        objective: 'The formula used for every layer from now on.',
        explain: 'Reveal each symbol with its shape. Samples are always rows: that is the course orientation.',
        math: '(n × n_in)(n_in × n_out) + (1 × n_out) → n × n_out. f acts element-wise (except softmax).',
        mistakes: 'Writing WX: shapes (2 × 3)(2 × 2) fail. Data on the left.',
        ask: 'For 5 houses, 3 features and 4 neurons: shapes of X, W, b, Z? (5×3, 3×4, 1×4, 5×4.)',
        next: 'Try the layer yourself.',
      },
    },
  }));

  /* 10 ─ dense layer calculator (Layout D) */
  Deck.slide({
    id: 'c39-10', type: 'interactive-calculator', tag: 'Try it', title: 'Dense layer calculator',
    objective: 'Change a house’s features and the activation and watch z and a of the whole layer update.',
    concepts: ['Layer of neurons', 'Activation vector', 'Individual neuron calculations'],
    html: `<div class="row" style="gap:40px;align-items:flex-start">
      <div style="flex:1.25">
        <div class="eqw math-md" style="margin-top:6px"></div>
        <div class="eqz math-md" style="margin-top:14px"></div>
        <div class="eqa math-md" style="margin-top:14px"></div>
        <table class="data per" style="width:100%;margin-top:26px"></table>
      </div>
      <div class="col card" style="padding:16px 22px">
        <div class="calc io-in"></div>
        <div class="btns no-print" style="margin-top:10px"><span class="small muted">Activation:</span><button class="btn" data-act="relu">ReLU</button><button class="btn" data-act="identity">identity</button></div>
        <div class="btns no-print" style="margin-top:12px;justify-content:flex-end"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const st = ctx.state; st.act = st.act || L.act;
      let api;
      const draw = (v) => {
        const xx = [v.x1, v.x2], f = N.forward({ layers: [{ W, b, act: st.act }] }, xx), zz = f.Z[0][0], aa = f.output[0], xw = M.matmul([xx], W)[0];
        Deck.tex(body.querySelector('.eqw'), `${bm(xx, { wrap: cx })}\\cw{\\mW} = ${bm(xw)}`);
        Deck.tex(body.querySelector('.eqz'), `\\vz = \\cx{\\vx}\\cw{\\mW} + \\cb{\\vb} = ${bm(zz)}`);
        Deck.tex(body.querySelector('.eqa'), `\\ca{\\mathbf{a}} = \\mathrm{${st.act === 'relu' ? 'ReLU' : 'identity'}}(\\vz) = ${bm(aa, { wrap: ca })}`);
        body.querySelector('.per').innerHTML = '<tr style="text-transform:none"><th>Neuron</th><th style="text-transform:none">x₁w₁ⱼ</th><th style="text-transform:none">x₂w₂ⱼ</th><th style="text-transform:none">bⱼ</th><th style="text-transform:none">zⱼ</th><th style="text-transform:none">aⱼ</th></tr>' +
          NN.part06.layerSteps(xx, W, b, st.act).map((s, j) => `<tr><td>${j + 1}</td><td>${f2(s.products[0])}</td><td>${f2(s.products[1])}</td><td class="c-bias">${f2(b[j])}</td><td>${f2(s.z)}</td><td class="c-act b">${f2(s.a)}</td></tr>`).join('');
        body.querySelectorAll('[data-act]').forEach((bt) => bt.classList.toggle('primary', bt.dataset.act === st.act));
      };
      api = UI.controls(body.querySelector('.calc'), [
        { key: 'x1', name: 'Size x₁', unit: '100 sq. ft.', min: 1, max: 30, step: 0.5, value: x[0], color: 'input' },
        { key: 'x2', name: 'Bedrooms x₂', min: 1, max: 6, step: 1, value: x[1], color: 'input' },
      ], ctx, draw);
      ctx.on(body, 'click', (e) => { const bt = e.target.closest('[data-act]'); if (bt) { st.act = bt.dataset.act; draw(api.values()); } });
      ctx.on(body.querySelector('.reset'), 'click', () => { st.act = L.act; api.reset(); });
    },
    notes: {
      objective: 'Connect the one-line form to the per-neuron table.',
      explain: 'The top line is the whole layer; the table shows the same numbers neuron by neuron. Toggle the activation to see what ReLU changes.',
      experiments: ['Default (12, 3), ReLU: z = (42, −1, 8), a = (42, 0, 8).', 'Switch to identity: a = z = (42, −1, 8) — the negative value passes through.', 'Bedrooms 2 (house 2): z = (38, 4, 6).', 'Size 10, bedrooms 2: z = (34, 2, 5), the second row of the batch example.'],
      math: 'Computed with NN.network.forward on a one-layer network; the table uses NN.part06.layerSteps. Both agree.',
      ask: 'Find a house where two neurons are switched off by ReLU. (E.g. size 1, bedrooms 1: z₂ = 1 − 5 + 2 = −2 → 0 and z₃ = 0.5 + 2 − 4 = −1.5 → 0.)',
      next: 'A common confusion about b.',
    },
  });

  /* 11 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does each house get its own bias?',
    myth: 'b must have one row per house, the same shape as Z.',
    fact: 'b belongs to the <b>neurons</b>: one entry per neuron, shared by every house.',
    why: 'The same three neurons judge every house, so they use the same biases. Broadcasting adds the one row b to every row of XW. Training learns 3 biases (one per neuron), however many houses there are.',
    spec: {
      id: 'c39-11', objective: 'Recognise that the bias vector is per neuron and shared across samples.',
      concepts: ['Bias vector b'],
      notes: {
        explain: 'Belief, fact, then why.',
        math: 'Parameters do not depend on the number of samples. W is 2 × 3 and b is 1 × 3 whether we process 1 house or 1,000.',
        ask: 'How many parameters does this layer have? (6 weights + 3 biases = 9 — Chapter 41.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 12 ─ knowledge check */
  const KX = [[2, 2], [20, 1]], KF = N.forward(net, KX);
  Deck.slide(T.check({
    question: `Same layer, with ReLU:<div style="white-space:nowrap;font-size:30px;margin:6px 0 10px">\\(\\cw{\\mW} = ${bm(W, { wrap: cw })},\\quad \\cb{\\vb} = ${bm(b, { wrap: cb })}\\)</div>Two houses: \\(\\cx{\\mX} = ${bm(KX, { wrap: cx })}\\).<p style="margin-top:16px">1. Shape of Z?<br>2. Compute A.</p>`,
    answer: `1. \\(2 \\times 3\\) (houses × neurons)<br>2. \\(\\mZ = \\cx{\\mX}\\cw{\\mW} + \\cb{\\vb} = ${bm(KF.Z[0])}\\)<div style="font-size:24px;margin:6px 0 10px">e.g. house 1, neuron 2: \\(${KX[0][0]}\\cdot${W[0][1]} ${W[1][1] < 0 ? '-' : '+'} ${KX[0][1]}\\cdot${Math.abs(W[1][1])} + ${b[1]} = ${tn(KF.Z[0][0][1])}\\)</div>\\(\\ca{\\mathbf{A}} = \\mathrm{ReLU}(\\mZ) = ${bm(KF.output, { wrap: ca })}\\)<div style="font-size:24px;margin-top:6px">ReLU turns the negative entry into 0.</div>`,
    spec: {
      id: 'c39-12', objective: 'Compute a dense layer for a small batch and state the output shape.',
      notes: {
        explain: 'A tiny flat (size 2, 2 bedrooms) and a large one-bedroom house (size 20).',
        expect: `Z = [[${KF.Z[0].map((r) => r.map(f2).join(', ')).join('], [')}]]; A = [[${KF.output.map((r) => r.map(f2).join(', ')).join('], [')}]].`,
        mistakes: 'House 1 neuron 2: 2 − 10 + 2 = −6 → ReLU 0. House 2 neuron 2: 20 − 5 + 2 = 17.',
        next: 'Summary.',
      },
    },
  }));

  /* 13 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['a team of neurons reading the same facts', 'dense (fully connected) layer', '\\(\\mZ = \\cx{\\mX}\\cw{\\mW} + \\cb{\\vb}\\)', '', 'this chapter'],
      ['all the weights of the team', 'weight matrix', '\\(\\cw{\\mW}\\ (n_{\\text{in}} \\times n_{\\text{out}})\\)', 'c-weight', 'Chapter 37'],
      ['each member’s starting point', 'bias vector', '\\(\\cb{\\vb}\\ (1 \\times n_{\\text{out}})\\)', 'c-bias', 'this chapter'],
      ['the team’s verdicts on one house', 'activation vector', '\\(\\ca{\\mathbf{a}} = \\ca{f}(\\vz)\\)', 'c-act', 'this chapter'],
      ['using the same b for every house', 'broadcasting', '\\(\\cx{\\mX}\\cw{\\mW} + \\cb{\\vb}\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c39-13', objective: 'Map the story words to dense-layer terms and symbols.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 14 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 39 in four takeaways',
    lines: [
      { h: 'Dense layer', d: 'every input to every neuron', c: 'act' },
      { h: 'Parameters', d: 'W (inputs × neurons) and b (one per neuron)', c: 'weight' },
      { h: 'One house', d: 'z = xW + b, a = f(z)', c: 'input' },
      { h: 'Many houses', d: 'Z = XW + b, A = f(Z): rows are houses', c: 'pred' },
    ],
    next: { num: 40, title: 'Neural network architecture', text: 'Stack layers: input, hidden and output layers, width and depth.' },
    spec: {
      id: 'c39-14', objective: 'Consolidate the chapter and preview Chapter 40.',
      notes: {
        explain: 'Reveal the takeaways.',
        ask: '"What if the activations A became the inputs of another layer?" (That is a network — Chapter 40.)',
        next: 'Chapter 40: architecture.',
      },
    },
  }));
})();

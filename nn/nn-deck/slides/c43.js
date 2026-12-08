/* ===========================================================
   Chapter 43 — Forward propagation               (Part 6 · CORE)
   The shared 2–2–1 worked example (NN.data.examples.net221), used again in Part 7:
     x = [1.0, 2.0], y = 3.0; hidden ReLU, output identity.
     z⁽¹⁾ = [1.2, 0.6], h = [1.2, 0.6], ŷ = 1.4, ℓ = (ŷ − y)² = 2.56   (MSE, no ½)
   Names: wᵢⱼ (input i → hidden j), b₁ b₂, v₁ v₂, c.
   Every operation is shown: by hand per neuron, then a 16-step UI.player with an op table.
   Numbers: NN.ex.p06.ch43, NN.part06.forwardOps, NN.network.forward / loss.
   =========================================================== */
(function () {
  const E = NN.ex.p06.ch43, S = NN.scalar, N = NN.network, P6 = window.P6, C = Plot.C, f2 = P6.f2, bm = P6.bm, tn = P6.tn;
  const EX = NN.data.examples.net221;
  const net = E.net, [L1, L2] = net.layers, x = E.x, y = E.y[0];
  const fw = N.forward(net, [x]), z1 = fw.Z[0][0], h = fw.A[1][0], yhat = fw.output[0][0];
  const loss = N.loss(fw.output, [E.y], net);
  const ops = NN.part06.forwardOps(net, x, E.y);
  const NM = E.names;                                   // TeX names
  const U = { w: [['w₁₁', 'w₁₂'], ['w₂₁', 'w₂₂']], b: ['b₁', 'b₂'], v: ['v₁', 'v₂'], c: 'c' };   // plain-text names for SVG
  const v = L2.W.map((r) => r[0]), c = L2.b[0];
  const hs = NN.part06.layerSteps(x, L1.W, L1.b, L1.act), os = NN.part06.layerSteps(h, L2.W, L2.b, L2.act)[0];
  const f1 = (q) => (Number.isInteger(q) ? q.toFixed(1) : f2(q));   // 1.0, 2.0, 3.0 as in the worked example
  const cx = (i, j, t) => `\\cx{${t}}`, cw = (i, j, t) => `\\cw{${t}}`, cb = (i, j, t) => `\\cb{${t}}`, ca = (i, j, t) => `\\ca{${t}}`;

  /** the 2-2-1 diagram. o: { vals: [[x1,x2],[h1,h2],[ŷ]] (strings or null), values (show parameter values), hiEdge(l,i,j), hiNode(l,i), step… } */
  const diagram = (svg, o = {}) => {
    const R = P6.net(svg, {
      sizes: [2, 2, 1], cols: o.compact ? [80, 490, 900] : [190, 690, 1190], cy: o.cy || (o.compact ? 250 : 245), gap: [250, 250, 0], r: o.r || 58, capY: o.capY || 500,
      tops: [['x₁', 'x₂'], ['h₁', 'h₂'], ['ŷ']], vals: o.vals || [[null, null], [null, null], [null]],
      names: [['', ''], ['', ''], ['']], caps: o.caps === false ? null : ['Input features', 'Hidden layer (ReLU)', 'Output (identity)'],
      fsIn: o.fsIn || 32, fsTop: 28, fsCap: 26,
      edge: (l, i, j) => ({
        label: l === 0 ? (o.values ? `${U.w[i][j]} = ${f2(L1.W[i][j])}` : U.w[i][j]) : (o.values ? `${U.v[i]} = ${f2(v[i])}` : U.v[i]),
        t: l === 0 ? (o.compact ? 0.33 : 0.3) : 0.45, fs: o.compact ? 27 : 24, hi: o.hiEdge ? o.hiEdge(l, i, j) : false, step: o.edgeStep ? o.edgeStep(l, i, j) : null,
      }),
      hi: o.hiNode, nodeStep: o.nodeStep,
    });
    // biases below their neurons, in the bias colour
    const bl = [[0, 0, `${U.b[0]} = ${f2(L1.b[0])}`], [1, 0, `${U.b[1]} = ${f2(L1.b[1])}`], [0, 1, `c = ${f2(c)}`]];
    bl.forEach(([i, l0, t]) => {
      const p = R.pos[l0 + 1][i];
      Plot.el('text', { x: p.x, y: p.y + (o.r || 58) + 34, 'text-anchor': 'middle', 'font-size': o.compact ? 27 : 24, 'font-weight': 700, fill: C.bias[2], text: o.values === false ? t.split(' =')[0] : t }, svg);
    });
    return R;
  };

  Deck.chapter({ id: 'c43', part: 6, num: 43, title: 'Forward propagation', complete: true });

  /* 1 ─ opener */
  Deck.slide(T.opener({
    num: 43, part: 6, partTitle: 'From neurons to layered networks', chapterTitle: 'Forward propagation', questionStep: 1,
    question: 'One house enters a 2–2–1 network. What happens, operation by operation, until we know how wrong it is?',
    spec: {
      id: 'c43-01', objective: 'Pose the chapter question: what exactly does a forward pass compute?',
      notes: {
        prereq: 'Neuron: products, sum, bias, activation (Ch 36). Dense layer z = xW + b (Ch 39). 2–2–1 architecture (Ch 40). MSE (Part 3).',
        explain: 'Forward propagation = computing the prediction and the loss from the inputs, layer by layer. This exact example returns in Part 7 for backpropagation, so every number matters.',
        ask: '"How many multiplications does a 2–2–1 network do for one house?"',
        expect: '6: four in the hidden layer, two in the output layer.',
        next: 'What learners will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Hidden layer', d: 'z₁, z₂ and ReLU, by hand', c: 'act' },
      { h: 'Output', d: 'ŷ from the hidden values', c: 'pred' },
      { h: 'Loss', d: 'ℓ = (ŷ − y)²', c: 'loss' },
      { h: 'Matrix form', d: 'the same pass in two lines', c: 'weight' },
    ],
    footnote: 'Outcome: you can run a full forward pass through a 2–2–1 network and compute its loss.',
    spec: {
      id: 'c43-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Ch 36–41.', next: 'Meet the network.' },
    },
  }));

  /* 3 ─ the network with names */
  Deck.slide({
    id: 'c43-03', type: 'architecture-diagram', title: 'The worked example: a 2–2–1 network',
    subtitle: `An illustrative house: x₁ = ${f1(x[0])} (size, 1,000 sq. ft.), x₂ = ${f1(x[1])} bedrooms; true price y = ${f1(y)} (₹${S.fmt(y * 10, 0)} lakh).`,
    objective: 'Name every parameter of the 2–2–1 network.',
    concepts: ['2-input, 2-hidden, 1-output network'],
    html: `<svg viewBox="0 0 1400 520" style="width:100%;max-height:520px"></svg>
      <div class="statement" data-step="2" style="margin-top:0;font-size:32px">wᵢⱼ: from input i to hidden neuron j. Trainable parameters: (2 × 2 + 2) + (2 × 1 + 1) = 9.</div>`,
    mount(body) {
      diagram(body.querySelector('svg'), { values: false, edgeStep: (l) => (l === 0 ? null : 1), nodeStep: (l) => (l === 2 ? 1 : null), vals: [[f1(x[0]), f1(x[1])], [null, null], [null]] });
      body.querySelectorAll('svg > text').forEach((t) => { if (/^c$/.test(t.textContent)) t.setAttribute('data-step', 1); });
    },
    notes: {
      objective: 'Fix the names before any arithmetic.',
      explain: 'Inputs x₁ = 1.0 (a 1,000 sq. ft. house) and x₂ = 2.0 (bedrooms). Hidden weights wᵢⱼ: the first index is the INPUT, the second the hidden NEURON — so w₂₁ connects x₂ to h₁. Hidden biases b₁, b₂. Step 1: the output neuron with weights v₁, v₂ and bias c.',
      why: 'These same names are used in Part 7 for the gradients ∂ℓ/∂w₁₁ … ∂ℓ/∂c.',
      math: 'In matrix form, W⁽¹⁾ = [[w₁₁, w₁₂], [w₂₁, w₂₂]] (rows = inputs, columns = hidden neurons), b⁽¹⁾ = [b₁, b₂], W⁽²⁾ = [[v₁], [v₂]], b⁽²⁾ = c.',
      mistakes: 'Reading w₁₂ as "neuron 1, input 2". Here it is input 1 → neuron 2, matching the row-column position in W.',
      ask: 'Which weight connects x₂ to h₂? (w₂₂.)',
      next: 'The values of the nine parameters.',
    },
  });

  /* 4 ─ parameter values */
  Deck.slide({
    id: 'c43-04', type: 'concept', title: 'The nine parameter values',
    objective: 'Read the parameter values of the worked example from the diagram and the matrices.',
    concepts: ['2-input, 2-hidden, 1-output network'],
    valign: 'center',
    html: `<div class="row" style="gap:30px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 1000 520" style="width:100%"></svg></div>
      <div class="col" style="gap:22px">
        <div class="math-md" style="font-size:36px">\\(\\cw{\\mW^{(1)}} = ${bm(L1.W, { wrap: cw })}\\)</div>
        <div class="math-md" style="font-size:36px">\\(\\cb{\\vb^{(1)}} = ${bm(L1.b, { wrap: cb })}\\)</div>
        <div class="math-md" style="font-size:36px" data-step="1">\\(\\cw{\\mW^{(2)}} = ${bm(L2.W, { wrap: cw })},\\ \\cb{c} = \\cb{${tn(c)}}\\)</div>
      </div></div>`,
    mount(body) { diagram(body.querySelector('svg'), { compact: true, values: true, caps: false, capY: 520, vals: [[f1(x[0]), f1(x[1])], [null, null], [null]] }); },
    notes: {
      objective: 'Values on the diagram match the matrices.',
      explain: `w₁₁ = ${f2(L1.W[0][0])}, w₁₂ = ${f2(L1.W[0][1])}, w₂₁ = ${f2(L1.W[1][0])}, w₂₂ = ${f2(L1.W[1][1])}; b₁ = ${f2(L1.b[0])}, b₂ = ${f2(L1.b[1])}; v₁ = ${f2(v[0])}, v₂ = ${f2(v[1])}; c = ${f2(c)}.`,
      math: 'Column j of W⁽¹⁾ holds the weights INTO hidden neuron j: column 1 = (w₁₁, w₂₁) = (0.5, 0.3).',
      ask: 'Which column of W⁽¹⁾ belongs to h₂? (Column 2: −0.2, 0.4.)',
      next: 'Compute h₁ by hand.',
    },
  });

  /* 5, 6 ─ hidden neurons by hand (products before the sum) */
  const hiddenSlide = (j) => {
    const s = hs[j], wn = (i) => `w${P6.sub(i + 1)}${P6.sub(j + 1)}`;
    const rows = EX.inputNames.map((nm, i) => ({ name: nm.split(' ')[0] + ' ' + nm.split(' ')[1], x: x[i], w: L1.W[i][j], p: s.products[i] }));
    return {
      id: `c43-0${5 + j}`, type: 'step-calculation', title: `Hidden neuron ${j + 1}, by hand`, valign: 'center',
      objective: `Compute z${P6.sub(j + 1)} and h${P6.sub(j + 1)} for the worked example.`,
      concepts: ['Weighted products and sums per hidden neuron', 'Hidden activations'],
      html: `<div class="row" style="gap:70px;align-items:flex-start">
        <div style="flex:1.15">${P6.productTable(rows, { wsym: `w_{i${j + 1}}`, pStep: 1, fs: 38, fx: f1 })}</div>
        <div class="col calc-steps" style="font-size:46px;line-height:1.8;padding-top:10px">
          <div data-step="2">${s.products.map((p, k) => (k ? S.fmtTerm(p) : f2(p))).join(' ')} = ${f2(s.sum)}</div>
          <div data-step="3">${f2(s.sum)} <span class="c-bias">+ ${f2(L1.b[j])}</span> = <b>${f2(s.z)}</b> <span class="small muted">= z${P6.sub(j + 1)}</span></div>
          <div data-step="4"><span class="c-act">ReLU</span>(${f2(s.z)}) = <b class="c-act">${f2(s.a)}</b> <span class="small muted">= h${P6.sub(j + 1)}</span></div>
        </div></div>
        <div class="statement" data-step="5" style="margin-top:46px">${j === 0 ? `h₁ = ${f2(s.a)}: z₁ is positive, so ReLU passes it unchanged.` : `h₂ = ${f2(s.a)}: a negative product, but z₂ is still positive.`}</div>`,
      notes: {
        objective: `Hidden neuron ${j + 1} step by step.`,
        explain: `Products first (${wn(0)}·x₁ and ${wn(1)}·x₂), then the sum, then the bias b${P6.sub(j + 1)}, then ReLU.`,
        math: `z${P6.sub(j + 1)} = ${wn(0)}x₁ + ${wn(1)}x₂ + b${P6.sub(j + 1)} = ${f2(L1.W[0][j])}·${f1(x[0])} + ${S.paren(L1.W[1][j])}·${f1(x[1])} + ${f2(L1.b[j])} = ${s.products.map((p, k) => (k ? S.fmtTerm(p) : f2(p))).join(' ')} + ${f2(L1.b[j])} = ${f2(s.z)}. h${P6.sub(j + 1)} = ReLU(${f2(s.z)}) = ${f2(s.a)}.`,
        mistakes: j === 0 ? 'Using w₁₂ instead of w₂₁ for x₂ → h₁. Into h₁ go w₁₁ and w₂₁ (column 1 of W⁽¹⁾).' : 'Thinking a negative weight makes the neuron output 0: only a negative z does.',
        expect: `z${P6.sub(j + 1)} = ${f2(s.z)}, h${P6.sub(j + 1)} = ${f2(s.a)}.`,
        whiteboard: 'Four-column table; fill products, then sum, bias, ReLU.',
        ask: j === 0 ? 'Before step 2: what is 0.5 + 0.6? (1.1.)' : 'Would h₂ be 0 if b₂ were −1? (z₂ = −0.4 → yes.)',
        next: j === 0 ? 'Hidden neuron 2.' : 'The output neuron.',
      },
    };
  };
  Deck.slide(hiddenSlide(0));
  Deck.slide(hiddenSlide(1));

  /* 7 ─ output neuron by hand */
  Deck.slide({
    id: 'c43-07', type: 'step-calculation', title: 'The output neuron, by hand', valign: 'center',
    objective: 'Compute the prediction ŷ from the hidden values.',
    concepts: ['Output neuron computation', 'Final prediction'],
    html: `<div class="row" style="gap:70px;align-items:flex-start">
      <div style="flex:1.15"><table class="data" style="width:100%;font-size:38px">
        <tr><th>Feature</th><th>Input ${P6.tx('\\ca{h_j}')}</th><th>Weight ${P6.tx('\\cw{v_j}')}</th><th data-step="1">Product</th></tr>
        ${[0, 1].map((j) => `<tr><td>h${P6.sub(j + 1)}</td><td class="c-act">${f2(h[j])}</td><td class="c-weight">${f2(v[j])}</td><td class="b" data-step="1">${f2(os.products[j])}</td></tr>`).join('')}</table></div>
      <div class="col calc-steps" style="font-size:46px;line-height:1.8;padding-top:10px">
        <div data-step="2">${os.products.map((p, k) => (k ? S.fmtTerm(p) : f2(p))).join(' ')} = ${f2(os.sum)}</div>
        <div data-step="3">${f2(os.sum)} <span class="c-bias">+ ${f2(c)}</span> = <b class="c-pred">${f2(os.z)}</b></div>
        <div data-step="4"><span class="small muted">identity:</span> ŷ = <b class="c-pred">${f2(yhat)}</b></div>
      </div></div>
      <div class="statement" data-step="5" style="margin-top:46px">The network predicts ŷ = ${f2(yhat)} (₹14 lakh). The true price is ${f1(y)}.</div>`,
    notes: {
      objective: 'The output neuron reads h₁, h₂ exactly like a neuron reads inputs.',
      explain: 'Inputs to this neuron are the hidden values (teal), weights v₁, v₂, bias c. Identity activation: ŷ = z.',
      math: `ŷ = v₁h₁ + v₂h₂ + c = ${f2(v[0])}·${f2(h[0])} + ${f2(v[1])}·${f2(h[1])} + ${f2(c)} = ${f2(os.products[0])} + ${f2(os.products[1])} + ${f2(c)} = ${f2(yhat)}.`,
      mistakes: 'Using the inputs x instead of h. The output layer never sees x directly.',
      expect: `ŷ = ${f2(yhat)}.`,
      ask: 'Is the prediction too high or too low? (Too low: 1.4 < 3.0.)',
      next: 'How wrong, as one number.',
    },
  });

  /* 8 ─ loss */
  Deck.slide(T.derive({
    title: 'The loss for this house',
    intro: 'Squared error for one house: the MSE of Part 3 with just one house.',
    rows: [
      { lhs: '\\cl{\\ell}', rhs: '(\\cy{\\hat{y}} - \\ct{y})^2', why: 'squared error' },
      { lhs: '', rhs: `(\\cy{${tn(yhat)}} - \\ct{${f1(y)}})^2`, why: 'substitute' },
      { lhs: '', rhs: `(${tn(yhat - y)})^2`, why: 'error ŷ − y' },
      { lhs: '', rhs: `\\cl{${tn(loss)}}`, why: 'square' },
    ],
    result: `Forward propagation ends here: ℓ = ${f2(loss)}.`,
    spec: {
      id: 'c43-08', objective: 'Compute the squared-error loss of the forward pass.',
      concepts: ['Final prediction'],
      notes: {
        objective: 'The last step of the forward pass.',
        explain: 'Error = 1.4 − 3.0 = −1.6; squared = 2.56. The sign disappears, which is why the loss alone cannot say "too low" — the gradient will (Part 7).',
        math: `ℓ = (ŷ − y)² = (${f2(yhat)} − ${f1(y)})² = (${f2(yhat - y)})² = ${f2(loss)}. Some books use ½(ŷ − y)² = 1.28; this course does not use the ½.`,
        mistakes: 'Squaring only the 1.6 and keeping the minus sign: (−1.6)² = +2.56.',
        expect: `${f2(loss)}.`,
        ask: 'What ŷ would make the loss 0? (3.0.)',
        next: 'All 16 operations in order.',
      },
    },
  }));

  /* 9 ─ every operation (UI.player + op table) */
  const nodeOfOp = (o) => (o.kind === 'loss' ? null : o.layer === 0 ? [1, o.neuron] : [2, 0]);
  Deck.slide({
    id: 'c43-09', type: 'animation', title: 'Forward propagation, one operation at a time',
    objective: 'Follow all 16 operations of the forward pass in order.',
    concepts: ['Weighted products and sums per hidden neuron', 'Hidden activations', 'Output neuron computation', 'Final prediction'],
    html: `<div class="row" style="gap:30px;align-items:flex-start">
      <div style="flex:1.05"><svg viewBox="0 0 1000 540" style="width:100%"></svg>
        <p class="now" style="font-size:28px;margin:6px 0 0;min-height:44px;color:var(--navy)"></p></div>
      <div class="col" style="flex:1">
        <table class="data optab" style="width:100%;font-size:28px"></table>
        <div class="lossrow" style="font-size:28px;margin-top:12px"></div>
        <div class="pl" style="margin-top:14px"></div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), tab = body.querySelector('.optab'), now = body.querySelector('.now');
      const kinds = [['product', 0], ['product', 1], ['sum'], ['bias'], ['act']];
      const rowsDef = [[0, 0, 'h₁'], [0, 1, 'h₂'], [1, 0, 'ŷ']];
      const render = (k) => {
        const done = ops.slice(0, k), cur = k ? ops[k - 1] : null;
        const got = (l, j) => { const o = done.find((d) => d.layer === l && d.neuron === j && d.kind === 'act'); return o ? f2(o.value) : null; };
        svg.innerHTML = '';
        const cn = cur && nodeOfOp(cur);
        diagram(svg, {
          compact: true, values: true, caps: false, capY: 540, r: 56, fsIn: 30,
          vals: [[f1(x[0]), f1(x[1])], [got(0, 0), got(0, 1)], [got(1, 0)]],
          hiNode: (l, i) => !!cn && cn[0] === l && cn[1] === i,
          hiEdge: (l, i, j) => !!cur && cur.kind === 'product' && cur.layer === l && cur.neuron === j && cur.i === i,
        });
        tab.innerHTML = `<tr style="text-transform:none"><th>Neuron</th><th style="text-transform:none">1st ×</th><th style="text-transform:none">2nd ×</th><th>Sum</th><th style="text-transform:none">z</th><th style="text-transform:none">f(z)</th></tr>` +
          rowsDef.map(([l, j, nm]) => `<tr><td class="${l ? 'c-pred' : 'c-act'} b" style="text-transform:none">${nm}</td>${kinds.map(([kind, i]) => {
            const idx = ops.findIndex((o) => o.layer === l && o.neuron === j && o.kind === kind && (kind !== 'product' || o.i === i));
            const on = idx < k, isCur = idx === k - 1;
            return `<td class="${kind === 'act' ? (l ? 'c-pred b' : 'c-act b') : ''}" style="${isCur ? 'background:var(--bias-l);font-weight:700' : ''}">${on ? f2(ops[idx].value) : '·'}</td>`;
          }).join('')}</tr>`).join('');
        const lo = ops[ops.length - 1];
        body.querySelector('.lossrow').innerHTML = k === ops.length ? `<span class="c-loss b" style="background:var(--bias-l);padding:2px 8px;border-radius:6px">ℓ = (${f2(lo.prediction[0])} − ${f1(lo.target[0])})² = ${f2(lo.value)}</span>` : '<span class="muted">ℓ = ·</span>';
        if (!cur) { now.innerHTML = '<span class="muted">Press Next: h₁ multiplies first.</span>'; return; }
        const nm = cur.kind === 'loss' ? '' : rowsDef.find(([l, j]) => l === cur.layer && j === cur.neuron)[2];
        const wname = cur.kind === 'product' ? (cur.layer === 0 ? U.w[cur.i][cur.neuron] : U.v[cur.i]) : '';
        const iname = cur.kind === 'product' ? (cur.layer === 0 ? `x${P6.sub(cur.i + 1)}` : `h${P6.sub(cur.i + 1)}`) : '';
        now.innerHTML = cur.kind === 'product' ? `${nm}: ${iname} × ${wname} = ${f2(cur.input)} × ${S.paren(cur.weight)} = <b>${f2(cur.value)}</b>`
          : cur.kind === 'sum' ? `${nm}: add the products → <b>${f2(cur.value)}</b>`
            : cur.kind === 'bias' ? `${nm}: add the bias <span class="c-bias">${cur.layer ? 'c' : U.b[cur.neuron]} = ${f2(cur.bias)}</span> → z = <b>${f2(cur.value)}</b>`
              : cur.kind === 'act' ? (cur.act === 'relu' ? `${nm}: <span class="c-act">ReLU</span>(${f2(cur.z)}) = <b class="c-act">${f2(cur.value)}</b>` : `ŷ: identity(${f2(cur.z)}) = <b class="c-pred">${f2(cur.value)}</b>`)
                : `Loss: (${f2(cur.prediction[0])} − ${f1(cur.target[0])})² = <b class="c-loss">${f2(cur.value)}</b>`;
      };
      UI.player(body.querySelector('.pl'), ops.length, render, ctx);
    },
    notes: {
      objective: 'The complete forward pass, nothing hidden.',
      explain: `${ops.length} operations: h₁ (2 products, sum, bias, ReLU), h₂ (same), ŷ (same with identity), then the loss. The diagram highlights the neuron and the connection in use; the table fills cell by cell.`,
      why: 'Backpropagation (Part 7) walks this exact list BACKWARDS. Learners who can replay it forwards are ready for the chain rule.',
      math: `Values in order: ${ops.map((o) => f2(o.value)).join(', ')}.`,
      expect: 'Pause after h₂’s ReLU and ask for ŷ before revealing it (0.84 + 0.36 + 0.2 = 1.4).',
      experiments: ['Play at 0.5× once; then use Prev/Next to revisit the negative product −0.2 (x₁ × w₁₂).'],
      ask: 'Which operations could run at the same time? (h₁ and h₂ — they do not depend on each other. ŷ must wait for both.)',
      next: 'The same pass in matrix form.',
    },
  });

  /* 10 ─ matrix form */
  Deck.slide(T.derive({
    title: 'The same forward pass in matrix form',
    rows: [
      { lhs: '\\vz^{(1)}', rhs: `\\cx{\\vx}\\cw{\\mW^{(1)}} + \\cb{\\vb^{(1)}} = ${bm(x, { wrap: cx, fmt: f1 })}${bm(L1.W, { wrap: cw })} + ${bm(L1.b, { wrap: cb })} = ${bm(z1)}`, why: 'shape 1×2' },
      { lhs: '\\ca{\\mathbf{h}}', rhs: `\\mathrm{ReLU}(\\vz^{(1)}) = ${bm(h, { wrap: ca })}`, why: 'element-wise' },
      { lhs: '\\cy{\\hat{y}}', rhs: `\\ca{\\mathbf{h}}\\cw{\\mW^{(2)}} + \\cb{c} = ${bm(h, { wrap: ca })}${bm(L2.W, { wrap: cw })} + \\cb{${tn(c)}} = \\cy{${tn(yhat)}}`, why: 'shape 1×1' },
      { lhs: '\\cl{\\ell}', rhs: `(\\cy{\\hat{y}} - \\ct{y})^2 = \\cl{${tn(loss)}}`, why: 'loss' },
    ],
    result: 'Four lines, the same numbers as the 16 operations.',
    spec: {
      id: 'c43-10', objective: 'Write the forward pass of the 2–2–1 network in matrix form and check the shapes.',
      concepts: ['Same computation with matrices', 'Hidden output vector', 'Shapes at every stage'],
      notes: {
        objective: 'Matrix form = compact bookkeeping for the same arithmetic.',
        explain: 'xW⁽¹⁾ = (1·0.5 + 2·0.3, 1·(−0.2) + 2·0.4) = (1.1, 0.6). Add b⁽¹⁾ = (0.1, 0): (1.2, 0.6). ReLU leaves both. hW⁽²⁾ = 0.84 + 0.36 = 1.2; + c = 1.4.',
        math: 'Shapes: (1×2)(2×2) → 1×2; (1×2)(2×1) → 1×1.',
        ask: 'Where are the 6 multiplications hidden? (4 inside xW⁽¹⁾, 2 inside hW⁽²⁾.)',
        next: 'Change the house and watch everything update.',
      },
    },
  }));

  /* 11 ─ forward-pass simulator (Layout D) */
  Deck.slide({
    id: 'c43-11', type: 'interactive-calculator', tag: 'Try it', title: 'Forward-pass simulator',
    objective: 'Change the inputs and target and follow how every value in the forward pass changes.',
    concepts: ['Hidden output vector', 'Final prediction'],
    html: `<div class="row" style="gap:30px;align-items:flex-start">
      <div style="flex:1.5"><svg viewBox="0 0 1000 540" style="width:100%"></svg>
        <div class="calc-steps steps" style="font-size:26px;line-height:1.55;margin-top:4px"></div></div>
      <div class="col card" style="padding:14px 22px">
        <div class="calc io-in"></div>
        <div class="io-out out" style="margin-top:10px;font-size:30px"></div>
        <div class="btns no-print" style="margin-top:8px;justify-content:flex-end"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), Rg = E.range;
      UI.controls(body.querySelector('.calc'), [
        { key: 'x1', name: 'Size x₁', unit: '1,000 sq. ft.', min: Rg.x1[0], max: Rg.x1[1], step: 0.1, value: x[0], color: 'input' },
        { key: 'x2', name: 'Bedrooms x₂', min: Rg.x2[0], max: Rg.x2[1], step: 1, value: x[1], color: 'input' },
        { key: 'y', name: 'True price y', unit: '₹10 lakh', min: Rg.y[0], max: Rg.y[1], step: 0.1, value: y, color: 'target' },
      ], ctx, (val) => {
        const xx = [val.x1, val.x2], f = N.forward(net, [xx]), z = f.Z[0][0], hh = f.A[1][0], yh = f.output[0][0], l = N.loss(f.output, [[val.y]], net);
        svg.innerHTML = '';
        diagram(svg, { compact: true, values: true, caps: false, capY: 540, r: 56, fsIn: 30, vals: [xx.map(f1), hh.map(f2), [f2(yh)]], hiNode: (L, i) => L === 1 && hh[i] === 0 });
        body.querySelector('.steps').innerHTML = `<div>z₁ = ${f2(L1.W[0][0] * xx[0])} ${S.fmtTerm(L1.W[1][0] * xx[1])} + ${f2(L1.b[0])} = ${f2(z[0])} → h₁ = ${f2(hh[0])}</div>
          <div>z₂ = ${f2(L1.W[0][1] * xx[0])} ${S.fmtTerm(L1.W[1][1] * xx[1])} + ${f2(L1.b[1])} = ${f2(z[1])} → h₂ = ${f2(hh[1])}${hh[1] === 0 ? ' <span class="c-loss">(ReLU off)</span>' : ''}</div>
          <div>ŷ = ${f2(v[0] * hh[0])} + ${f2(v[1] * hh[1])} + ${f2(c)} = <b class="c-pred">${f2(yh)}</b></div>`;
        body.querySelector('.out').innerHTML = `ŷ = <b class="c-pred">${f2(yh)}</b><br>ℓ = (${f2(yh)} − ${f1(val.y)})² = <b class="c-loss">${f2(l)}</b>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Own the forward pass by changing it.',
      explain: 'The weights stay fixed; only the house and its target change. A hidden neuron whose ReLU is off is highlighted.',
      experiments: [
        `Default (1, 2), y = 3: z = (1.2, 0.6), ŷ = 1.4, ℓ = 2.56.`,
        'x = (3, 1) (the knowledge check): z₂ = −0.6 + 0.4 = −0.2 → h₂ = 0; ŷ = 0.7·1.9 + 0.2 = 1.53.',
        'Find a house with ŷ ≈ 3 (loss ≈ 0 for y = 3): x₁ = 2.1, x₂ = 5 gives ŷ = 3.00 (while both ReLUs are on, ŷ = 0.23x₁ + 0.45x₂ + 0.27).',
        'Set y = 1.4: the loss becomes 0 — the network is exactly right for this target.',
      ],
      math: 'Computed with NN.network.forward and NN.network.loss (MSE, no ½).',
      ask: 'Increase x₂ by 1: by how much does ŷ change while both hidden neurons are on? (0.3·0.7 + 0.4·0.6 = 0.45.)',
      next: 'A common confusion.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does the forward pass learn anything?',
    myth: 'Running the network forward improves its weights.',
    fact: 'The forward pass only <b>computes</b> ŷ and ℓ. All nine parameters are unchanged afterwards.',
    why: 'Learning needs to know how ℓ changes when each weight changes: the gradients. Computing them is backpropagation (Part 7), and gradient descent then updates the weights.',
    spec: {
      id: 'c43-12', objective: 'Distinguish computing a prediction from learning.',
      concepts: ['Final prediction'],
      notes: {
        explain: 'Belief, fact, why.',
        math: 'One training step = forward pass (ℓ = 2.56) → backward pass (gradients) → update w ← w − η ∂ℓ/∂w with η = 0.05 (Part 7).',
        ask: 'After the forward pass, what is w₁₁? (Still 0.5.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const K = E.check.x, KF = N.forward(net, [K]), KS = NN.part06.layerSteps(K, L1.W, L1.b, L1.act);
  Deck.slide(T.check({
    question: `Same network:<div style="white-space:nowrap;font-size:28px;margin:6px 0">\\(\\cw{\\mW^{(1)}} = ${bm(L1.W, { wrap: cw })},\\ \\cb{\\vb^{(1)}} = ${bm(L1.b, { wrap: cb })}\\)</div><div style="white-space:nowrap;font-size:28px;margin:0 0 8px">\\(\\cw{v_1} = \\cw{${tn(v[0])}},\\ \\cw{v_2} = \\cw{${tn(v[1])}},\\ \\cb{c} = \\cb{${tn(c)}}\\)</div>A new house: \\(\\cx{\\vx} = ${bm(K, { wrap: cx })}\\).<p style="margin-top:16px">1. Compute z₁ and z₂.<br>2. Compute h₁ and h₂ (ReLU).<br>3. Compute ŷ (identity).</p>`,
    answer: `<div style="font-size:28px;line-height:1.75">${KS.map((s, j) => `${j ? '&nbsp;&nbsp;&nbsp;&nbsp;' : '1. '}\\(z_${j + 1} = ${tn(L1.W[0][j])}\\cdot ${tn(K[0])} + ${L1.W[1][j] < 0 ? `(${tn(L1.W[1][j])})` : tn(L1.W[1][j])}\\cdot ${tn(K[1])} + ${tn(L1.b[j])} = ${tn(s.z)}\\)`).join('<br>')}<br>2. \\(\\ca{h_1} = \\mathrm{ReLU}(${tn(KS[0].z)}) = ${tn(KS[0].a)}\\)<br>&nbsp;&nbsp;&nbsp;&nbsp;\\(\\ca{h_2} = \\mathrm{ReLU}(${tn(KS[1].z)}) = ${tn(KS[1].a)}\\)<br>3. \\(\\cy{\\hat{y}} = ${tn(v[0])}\\cdot ${tn(KS[0].a)} + ${tn(v[1])}\\cdot ${tn(KS[1].a)} + ${tn(c)} = \\mathbf{${tn(KF.output[0][0])}}\\)</div>`,
    spec: {
      id: 'c43-13', objective: 'Run a forward pass for a new input, including a ReLU that switches off.',
      notes: {
        explain: 'Three steps; h₂ is switched off.',
        expect: `z = (${f2(KF.Z[0][0][0])}, ${f2(KF.Z[0][0][1])}), h = (${f2(KF.A[1][0][0])}, ${f2(KF.A[1][0][1])}), ŷ = ${f2(KF.output[0][0])}.`,
        mistakes: 'Keeping h₂ = −0.2. ReLU makes it 0, so v₂ contributes nothing.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['the house’s facts going in', 'input vector', '\\(\\cx{\\vx} = (\\cx{x_1}, \\cx{x_2})\\)', 'c-input', 'Chapter 11'],
      ['the network’s intermediate judgements', 'hidden activations', '\\(\\ca{\\mathbf{h}} = \\mathrm{ReLU}(\\cx{\\vx}\\cw{\\mW^{(1)}} + \\cb{\\vb^{(1)}})\\)', 'c-act', 'this chapter'],
      ['the quoted price', 'prediction', '\\(\\cy{\\hat{y}} = \\ca{\\mathbf{h}}\\cw{\\mW^{(2)}} + \\cb{c}\\)', 'c-pred', 'this chapter'],
      ['how wrong the quote is', 'loss', '\\(\\cl{\\ell} = (\\cy{\\hat{y}} - \\ct{y})^2\\)', 'c-loss', 'this chapter'],
      ['running all of it, left to right', 'forward propagation', '\\(\\cx{\\vx} \\to \\vz \\to \\ca{\\mathbf{h}} \\to \\cy{\\hat{y}} \\to \\cl{\\ell}\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c43-14', objective: 'Map the story words to forward-propagation terms.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 43 in four takeaways',
    lines: [
      { h: 'Hidden layer', d: `z = (${z1.map(f2).join(', ')}), h = ReLU(z)`, c: 'act' },
      { h: 'Output', d: `ŷ = v₁h₁ + v₂h₂ + c = ${f2(yhat)}`, c: 'pred' },
      { h: 'Loss', d: `ℓ = (${f2(yhat)} − ${f1(y)})² = ${f2(loss)}`, c: 'loss' },
      { h: 'Matrix form', d: 'same pass: z = xW + b per layer', c: 'weight' },
    ],
    next: { num: 44, title: 'Tensors and shapes', text: 'Scalars, vectors, matrices and beyond: the shape of every array in a network.' },
    spec: {
      id: 'c43-15', objective: 'Consolidate the chapter and preview Chapter 44.',
      notes: {
        explain: 'Reveal the takeaways. Ask learners to write the four numbers 1.2, 0.6, 1.4, 2.56 in their notes — Part 7 starts from them.',
        ask: '"What shape is h? What shape would it be for 3 houses?" (1 × 2; 3 × 2 — Chapters 44–45.)',
        next: 'Chapter 44: tensors and shapes.',
      },
    },
  }));
})();

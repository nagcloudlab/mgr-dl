/* ===========================================================
   Prototype sample slides (Phase 6). Each demonstrates a reusable component
   and the intended quality for a future chapter. Every number is computed by
   the math engine (NN.*) from NN.data — nothing is hard-coded.
   =========================================================== */
(function () {
  const S = NN.scalar, V = NN.vector, M = NN.matrix, A = NN.activation, Lo = NN.loss, Net = NN.network, Opt = NN.optimizer;
  const H = NN.data.houses5, EX = NN.data.examples;
  const f2 = (v) => S.fmt(v, 2), f4 = (v) => S.fmt(v, 4);

  Deck.chapter({ review: true, id: 'samples', part: 'S', num: null, title: 'Prototype sample slides' });

  /* ───────── S1: neuron build-up (4 slides, fixed positions, only the new element highlighted) ───────── */
  const NB = EX.neuronBuild;
  const build = [
    { title: 'The neuron, step 1: an input', fresh: 'x', text: 'An input is one number about the house: its size.', calc: `output = x = ${NB.x}` },
    { title: 'The neuron, step 2: multiply by a weight', fresh: 'w', text: 'The weight scales the input: how much each unit of size is worth.', calc: `${NB.x} × <span class="c-weight b">${NB.w}</span> = ${NB.x * NB.w}` },
    { title: 'The neuron, step 3: add a bias', fresh: 'b', text: 'The bias shifts the result: a starting amount, independent of size.', calc: `${NB.x * NB.w} <span class="c-bias b">${S.fmtTerm(NB.b)}</span> = ${NB.x * NB.w + NB.b}` },
    { title: 'The neuron, step 4: apply an activation', fresh: 'f', text: 'The activation reshapes the sum. ReLU keeps positive values and turns negatives into 0.', calc: `ReLU(${NB.x * NB.w + NB.b}) = <span class="c-pred b">${A.relu.f(NB.x * NB.w + NB.b)}</span>` },
  ];
  build.forEach((b, i) => Deck.slide({
    id: 'samples-neuron-' + (i + 1), type: 'architecture-diagram', tag: 'Sample · Ch 06–09', title: b.title,
    objective: ['Identify the input of a neuron.', 'Compute input × weight.', 'Add a bias to the weighted input.', 'Apply ReLU to the neuron sum.'][i],
    concepts: ['artificial neuron', 'input', 'weight', 'bias', 'activation'].slice(0, i + 2),
    html: `<svg viewBox="0 0 1440 220" style="width:100%"></svg>
      <div class="row" style="margin-top:50px;gap:80px"><div class="col"><p class="lead">${b.text}</p></div>
      <div class="col"><div class="label">Calculation</div><div class="calc-steps" style="font-size:36px">${b.calc}</div></div></div>
      ${i === 3 ? '<p class="note" style="margin-top:40px">Same positions on all four slides — only the new element (marked NEW) is added.</p>' : ''}`,
    mount(body) { UI.neuronChain(body.querySelector('svg'), NB, i + 1, b.fresh); },
    notes: {
      explain: ['Input only: the output equals the input.', 'Weight: multiplication. Ask what happens if w = 0 (output 0) or w = −2 (output −20).', 'Bias: addition after the weighted input. Ask what changes if b becomes 20.', 'Activation: for positive sums ReLU changes nothing; it matters when the sum is negative (Chapter 31).'][i],
      why: 'The diagram never moves; learners track one new idea per slide.',
      next: i < 3 ? 'Add the next element.' : 'Explore weight and bias freely.',
    },
  }));

  /* ───────── S2: weight and bias explorer ───────── */
  Deck.slide({
    id: 'samples-wb', type: 'interactive-calculator', tag: 'Sample · Ch 07–09', title: 'Weight tilts the line; bias shifts it',
    objective: 'See that w controls the slope of ŷ = wx + b and b controls where it crosses the vertical axis.',
    concepts: ['weight', 'bias', 'slope', 'intercept'],
    html: `
    <div class="row" style="gap:50px">
      <div style="flex:1.15"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <div class="calc io-in"></div>
        <div class="eq formula" style="font-size:32px;margin:18px 0 10px"></div>
        <div class="io-out"><div class="label">At x = 10</div><div class="calc-steps sub"></div></div>
        <div class="btns no-print" style="margin-top:14px"><button class="btn reset">Reset</button><button class="btn" data-w="0">w = 0</button><button class="btn" data-w="-1">w = −1</button><button class="btn" data-b="0">b = 0</button></div>
        <p class="note obs" style="margin-top:14px"></p>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 30], y: [-40, 80], box: [90, 40, 740, 430], xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [-40, -20, 0, 20, 40, 60, 80], xlabel: 'x  (house size, 100 sq. ft.)', ylabel: 'ŷ  (₹ lakh)' });
      Plot.legend(svg, 100, 8, [{ kind: 'line', color: Plot.C.pred[0], label: 'ŷ = wx + b' }, { kind: 'line', color: '#C9CED6', label: 'w = 2, b = 10 (reference)', dash: '8 6' }], 17);
      G.line(2, 10, { stroke: '#C9CED6', 'stroke-width': 3, 'stroke-dasharray': '8 6' });
      const ln = G.line(2, 10, { stroke: Plot.C.pred[0] });
      const bdot = Plot.el('circle', { r: 9, fill: Plot.C.bias[0] }, G.plot);
      const pt = Plot.pred(G, 10, 30, G.plot);
      const ctl = UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight <span class="mono c-weight">w</span>', min: -3, max: 4, step: 0.1, value: 2, color: 'weight' },
        { key: 'b', name: 'Bias <span class="mono c-bias">b</span>', min: -30, max: 40, step: 1, value: 10, color: 'bias' },
      ], ctx, ({ w, b }) => {
        G.setLine(ln, w, b);
        bdot.setAttribute('cx', G.sx(0)); bdot.setAttribute('cy', G.sy(b));
        const y = w * 10 + b; Plot.movePred(pt, G, 10, y);
        body.querySelector('.formula').innerHTML = `ŷ = <span class="w">${f2(w)}</span>x <span class="b">${S.fmtTerm(b)}</span>`;
        body.querySelector('.sub').innerHTML = `${S.paren(w)} × 10 ${S.fmtTerm(b)} = <b class="c-pred">${f2(y)}</b>`;
        body.querySelector('.obs').textContent = w === 0 ? 'w = 0: size has no influence — the line is flat at b.' : w < 0 ? 'w < 0: bigger houses predict LOWER prices — the line falls.' : b === 0 ? 'b = 0: the line is forced through the origin.' : 'Amber dot: where the line crosses x = 0. That height is b.';
      }, { resetButton: body.querySelector('.reset') });
      ctx.on(body, 'click', (e) => { const t = e.target.closest('[data-w],[data-b]'); if (!t) return; if (t.dataset.w != null) ctl.set('w', +t.dataset.w); else ctl.set('b', +t.dataset.b); });
    },
    notes: {
      experiments: ['w = 0 → flat line at height b (prediction ignores size).', 'w = −1 → line falls; at x = 10: −10 + 10 = 0.', 'b from 10 to 30 → whole line moves up 20, slope unchanged.', 'b = 0 → line passes through the origin (the "limitation of zero intercept").'],
      math: 'Weight = slope (rise per unit of x); bias = intercept (value at x = 0). Substitution shows negatives in brackets: (−1) × 10.',
      next: 'Measure how well a line fits the houses.',
    },
  });

  /* ───────── S3: prediction graph with residuals and MSE (reference PDF page 2) ───────── */
  Deck.slide({
    id: 'samples-fit', type: 'graph-exploration', tag: 'Sample · Ch 14–16', title: 'Find the line with the smallest error',
    objective: 'Compute residuals and MSE for any (w, b) and discover the minimum manually.',
    concepts: ['residual', 'squared error', 'mean squared error'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.05"><svg viewBox="0 0 860 560" style="width:100%"></svg></div>
      <div class="col">
        <div class="calc io-in"></div>
        <div class="btns no-print" style="margin:4px 0 10px"><button class="btn" data-p="1,5">Initial: w = 1, b = 5</button><button class="btn" data-p="2,10">Best: w = 2, b = 10</button><button class="btn reset">Reset</button></div>
        <table class="data compact tab" style="width:100%"></table>
        <div class="result mse" style="margin-top:10px;font-size:26px"></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: H.plot.x, y: [0, 80], box: [90, 40, 730, 430], xticks: H.plot.xticks, yticks: [0, 20, 40, 60, 80], xlabel: 'House size x (100 sq. ft.)', ylabel: 'Price (₹ lakh)' });
      Plot.legend(svg, 100, 8, [{ kind: 'target', label: 'actual y' }, { kind: 'pred', label: 'prediction ŷ' }, { kind: 'residual', label: 'residual r = y − ŷ' }], 17);
      const gR = G.layer(), ln = G.line(1, 5, { stroke: Plot.C.pred[0] }), gT = G.layer(), gP = G.layer(), off = G.layer(G.over);
      H.rows.forEach((r) => Plot.target(G, r.size, r.price, gT));
      const preds = H.rows.map(() => Plot.pred(G, 0, 0, gP)), res = H.rows.map(() => Plot.el('line', { stroke: Plot.C.loss[0], 'stroke-width': 3, 'stroke-dasharray': '6 5' }, gR));
      const ctl = UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight <span class="mono c-weight">w</span>', min: 0, max: 4, step: 0.1, value: 1, color: 'weight' },
        { key: 'b', name: 'Bias <span class="mono c-bias">b</span>', min: -20, max: 40, step: 1, value: 5, color: 'bias' },
      ], ctx, ({ w, b }) => {
        const yhat = H.X.map((x) => w * x + b), r = Lo.residuals(H.Y, yhat), mse = Lo.mse(H.Y, yhat);
        G.setLine(ln, w, b); off.innerHTML = '';
        H.rows.forEach((row, i) => {
          Plot.movePred(preds[i], G, row.size, yhat[i]);
          Object.entries({ x1: G.sx(row.size), x2: G.sx(row.size), y1: G.sy(row.price), y2: G.sy(yhat[i]) }).forEach(([k, v]) => res[i].setAttribute(k, v));
          if (!G.inside(row.size, yhat[i])) Plot.offscreen(G, row.size, yhat[i], off);
        });
        body.querySelector('.tab').innerHTML = `<tr><th>x</th><th>y</th><th>ŷ</th><th>r = y − ŷ</th><th>r²</th></tr>` +
          H.rows.map((row, i) => `<tr><td>${row.size}</td><td>${row.price}</td><td class="c-pred">${f2(yhat[i])}</td><td class="c-loss">${f2(r[i])}</td><td>${f2(r[i] ** 2)}</td></tr>`).join('') +
          `<tfoot><tr><td colspan="4">Sum of r²</td><td>${f2(Lo.sse(H.Y, yhat))}</td></tr></tfoot>`;
        body.querySelector('.mse').innerHTML = `MSE = ${f2(Lo.sse(H.Y, yhat))} ÷ 5 = <b class="${mse < 1e-9 ? 'c-pred' : 'c-loss'}">${f2(mse)}</b>`;
      }, { resetButton: body.querySelector('.reset') });
      ctx.on(body, 'click', (e) => { const t = e.target.closest('[data-p]'); if (!t) return; const [w, b] = t.dataset.p.split(',').map(Number); ctl.set('w', w); ctl.set('b', b); });
    },
    notes: {
      experiments: ['Initial (1, 5): residuals 10, 15, 20, 25, 30 → r² sum 2250 → MSE <b>450</b>.', 'w = 2, b = 5: every residual is 5 → MSE <b>25</b>.', 'Best (2, 10): MSE <b>0</b>.', 'w = 4: predictions leave the chart; arrows show the true values.'],
      math: 'Residual r = y − ŷ (actual minus predicted). MSE = (1/n) Σ r². Squaring removes the sign and punishes large misses more.',
      ask: 'Before pressing "Best": which single change helps most from (1, 5)?',
      expect: 'Raising w towards 2 — the residuals grow with size, which is a slope problem.',
      next: 'Combining several inputs needs the dot product.',
    },
  });

  /* ───────── S4: dot product, operation by operation ───────── */
  const TI = EX.twoInput;
  Deck.slide({
    id: 'samples-dot', type: 'animation', tag: 'Sample · Ch 10–12', title: 'Dot product: multiply pairs, then add',
    objective: 'Compute w · x + b for two inputs, one operation at a time.',
    concepts: ['vector', 'dot product', 'weighted sum'],
    html: `
    <div class="row" style="gap:60px">
      <div class="col" style="flex:1.25">
        <table class="data dv" style="width:100%;font-size:30px"></table>
        <div class="calc-steps line" style="margin-top:26px;font-size:32px;min-height:110px"></div>
        <div class="pl" style="margin-top:16px"></div>
      </div>
      <div class="col"><div class="calc io-in grid"></div><div class="btns no-print" style="margin-top:8px"><button class="btn reset">Reset values</button></div></div>
    </div>`,
    mount(body, ctx) {
      let vals = null, player = null;
      const render = (k) => {
        const x = [vals.x1, vals.x2], w = [vals.w1, vals.w2], b = vals.b;
        const { products, sum } = V.dotSteps(x, w);
        const show = (n) => k >= n;
        body.querySelector('.dv').innerHTML = `<tr><th>Feature</th><th>Input x</th><th>Weight w</th><th>x × w</th></tr>` +
          TI.features.map((ft, i) => `<tr style="${k === i + 2 ? 'background:var(--bias-l)' : ''}"><td>${ft.name} <span class="unit">${ft.unit}</span></td><td class="c-input">${f2(x[i])}</td><td class="c-weight">${f2(w[i])}</td><td>${show(i + 2) ? f2(products[i]) : '·'}</td></tr>`).join('') +
          `<tfoot><tr><td colspan="3">Sum of products</td><td>${show(4) ? f2(sum) : '·'}</td></tr></tfoot>`;
        const lines = [
          '𝐱 = [x₁, x₂],  𝐰 = [w₁, w₂]',
          `𝐰 · 𝐱 = w₁x₁ + w₂x₂`,
          `= ${S.paren(w[0])} × ${S.paren(x[0])} + ${S.paren(w[1])} × ${S.paren(x[1])}`,
          `= ${f2(products[0])} + ${S.paren(products[1])}`,
          `= ${f2(sum)}`,
          `ŷ = 𝐰 · 𝐱 + b = ${f2(sum)} ${S.fmtTerm(b)} = <b class="c-pred">${f2(sum + b)}</b>`,
        ];
        body.querySelector('.line').innerHTML = lines.slice(0, k + 1).slice(-2).join('<br>');
      };
      UI.controls(body.querySelector('.calc'), [
        { key: 'x1', name: 'x₁ size', min: 0, max: 40, step: 1, value: TI.x[0], color: 'input' },
        { key: 'x2', name: 'x₂ bedrooms', min: 0, max: 6, step: 1, value: TI.x[1], color: 'input' },
        { key: 'w1', name: 'w₁', min: -5, max: 5, step: 0.5, value: TI.w[0], color: 'weight' },
        { key: 'w2', name: 'w₂', min: -5, max: 5, step: 0.5, value: TI.w[1], color: 'weight' },
        { key: 'b', name: 'b', min: -20, max: 20, step: 1, value: TI.b, color: 'bias' },
      ], ctx, (v) => { vals = v; if (player) render(player.k); }, { resetButton: body.querySelector('.reset') });
      player = UI.player(body.querySelector('.pl'), 5, render, ctx);
    },
    notes: {
      explain: 'Use Next to perform one operation at a time: write the vectors, pair the elements, multiply each pair, add the products, add the bias.',
      experiments: ['Defaults: 12 × 2 = 24, 3 × 4 = 12, sum 36, + 6 → <b>42</b>.', 'Set w₂ = 0: bedrooms no longer matter → 30.', 'Set w₂ = −1: 24 − 3 + 6 = 27.'],
      math: 'The dot product needs vectors of equal length; the engine raises an error otherwise.',
      next: 'Many neurons at once: matrix multiplication.',
    },
  });

  /* ───────── S5: matrix multiplication as many dot products ───────── */
  const MM = EX.matmul;
  Deck.slide({
    id: 'samples-matmul', type: 'interactive-calculator', tag: 'Sample · Ch 37–39', title: 'Matrix multiplication = one dot product per cell',
    objective: 'Compute any cell of Z = X·W as row i of X dot column j of W, and check the shapes.',
    concepts: ['matrix', 'matrix multiplication', 'shape'],
    html: `
    <div class="mm" style="display:flex;gap:36px;align-items:flex-start;font-size:28px"></div>
    <div class="row" style="margin-top:34px;gap:60px">
      <div class="col"><div class="label">Selected cell</div><div class="calc-steps cell" style="font-size:30px"></div></div>
      <div class="col"><div class="label">Shapes</div><div class="calc-steps shp" style="font-size:26px"></div><div class="pl" style="margin-top:20px"></div></div>
    </div>
    <style>.mtx{border-collapse:collapse}.mtx td{width:84px;height:58px;text-align:center;border:1px solid var(--rule);font-family:var(--mono);cursor:default}
      .mtx td.sel{background:var(--bias-l);border-color:var(--bias)}.mtx td.done{color:var(--navy)}.mtx td.pend{color:var(--faint)}
      .mcap{font-size:18px;color:var(--muted);margin-top:8px;text-align:center}.op{font-size:44px;padding-top:70px;color:var(--faint)}
      .mtx.z td{cursor:pointer}</style>`,
    mount(body, ctx) {
      const Z = M.matmul(MM.X, MM.W);
      const [r, n] = M.shape(MM.X), [, c] = M.shape(MM.W);
      const cells = []; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) cells.push([i, j]);
      const tbl = (A, cls, cap, cellCls) => `<div><table class="mtx ${cls}">${A.map((row, i) => `<tr>${row.map((v, j) => `<td class="${cellCls(i, j)}" data-i="${i}" data-j="${j}">${cls === 'z' && cellCls(i, j) === 'pend' ? '?' : f2(v)}</td>`).join('')}</tr>`).join('')}</table><div class="mcap">${cap}</div></div>`;
      const render = (k) => {
        const [si, sj] = cells[Math.max(0, k - 1)] || [0, 0];
        const doneIdx = (i, j) => cells.findIndex(([a, b]) => a === i && b === j) < k;
        body.querySelector('.mm').innerHTML =
          tbl(MM.X, 'x', `X: houses × features (${M.shapeText(MM.X)})`, (i) => (k && i === si ? 'sel' : '')) + '<div class="op">·</div>' +
          tbl(MM.W, 'w', `W: inputs × neurons (${M.shapeText(MM.W)})`, (i, j) => (k && j === sj ? 'sel' : '')) + '<div class="op">=</div>' +
          tbl(Z, 'z', `Z (${M.shapeText(Z)})`, (i, j) => (k && i === si && j === sj ? 'sel' : doneIdx(i, j) ? 'done' : 'pend'));
        if (!k) { body.querySelector('.cell').innerHTML = '<span class="muted">Press Next, or click a cell of Z.</span>'; }
        else {
          const st = M.cellSteps(MM.X, MM.W, si, sj);
          body.querySelector('.cell').innerHTML = `Z[${si + 1},${sj + 1}] = row ${si + 1} of X · column ${sj + 1} of W<br>= ${st.row.map((v, t) => `${f2(v)} × ${f2(st.col[t])}`).join(' + ')}<br>= ${st.products.map(f2).join(' + ')} = <b class="c-pred">${f2(st.sum)}</b>`;
        }
        body.querySelector('.shp').innerHTML = `(${r} × ${n}) · (${n} × ${c}) → (${r} × ${c})<br>inner sizes ${n} = ${n} ✓<div class="small muted" style="font-family:var(--font);margin-top:6px">rows of Z = houses (${MM.rowNames.join(', ')}) · columns = neurons (${MM.neuronNames.join(', ')})</div>`;
      };
      const player = UI.player(body.querySelector('.pl'), cells.length, render, ctx);
      ctx.on(body, 'click', (e) => { const td = e.target.closest('.mtx.z td'); if (!td) return; player.pause(); player.go(cells.findIndex(([a, b]) => a === +td.dataset.i && b === +td.dataset.j) + 1); });
    },
    notes: {
      explain: 'Each output cell is one neuron\'s weighted sum for one house. Row i = the house, column j = the neuron.',
      experiments: ['Cell (1,1): 5 × 2 + 1 × 4 = 14.', 'Cell (2,1): 10 × 2 + 2 × 4 = 28 — house B is house A doubled, so its row of Z doubles too.', 'Click any cell of Z to jump to it.'],
      math: 'Shape rule: (r × n)·(n × c) gives (r × c); the inner sizes must match. Orientation used all course: X is samples × features, W is inputs × neurons.',
      next: 'What each neuron does with its sum: activation functions.',
    },
  });

  /* ───────── S6: activation function explorer ───────── */
  Deck.slide({
    id: 'samples-act', type: 'graph-exploration', tag: 'Sample · Ch 26–34', title: 'Activation functions and their derivatives',
    objective: 'Read f(z) and its slope f′(z) for common activations, including where the slope vanishes.',
    concepts: ['activation function', 'derivative', 'saturation', 'ReLU', 'sigmoid', 'tanh'],
    html: `
    <div class="btns acts no-print" style="margin-bottom:10px"></div>
    <div class="row" style="gap:40px">
      <div style="flex:1"><svg class="g1" viewBox="0 0 640 440" style="width:100%"></svg></div>
      <div style="flex:1"><svg class="g2" viewBox="0 0 640 440" style="width:100%"></svg></div>
      <div style="flex:.72"><div class="calc io-in"></div><div class="calc-steps read" style="font-size:26px;margin-top:12px"></div><p class="note nd" style="margin-top:12px"></p></div>
    </div>`,
    mount(body, ctx) {
      const names = ['identity', 'step', 'sigmoid', 'tanh', 'relu', 'leakyRelu', 'gelu', 'silu'];
      const st = ctx.state; st.fn = st.fn || 'sigmoid';
      body.querySelector('.acts').innerHTML = names.map((k) => `<button class="btn" data-fn="${k}">${A[k].name.replace(/ \(.*\)/, '')}</button>`).join('');
      const opt = (cls, ylab, yr, yt) => Plot.graph(body.querySelector(cls), { x: [-5, 5], y: yr, box: [80, 20, 530, 340], xticks: [-4, -2, 0, 2, 4], yticks: yt, xlabel: 'z', ylabel: ylab });
      let G1, G2, z = 0;
      const draw = () => {
        ['.g1', '.g2'].forEach((c) => { body.querySelector(c).innerHTML = ''; });
        const F = A[st.fn];
        const big = ['identity', 'relu', 'leakyRelu', 'gelu', 'silu'].includes(st.fn);
        G1 = opt('.g1', 'f(z)', big ? [-2, 5] : [-1.2, 1.2], big ? [-2, 0, 2, 4] : [-1, 0, 1]);
        G2 = opt('.g2', "f′(z)", [-0.4, 1.2], [0, 0.5, 1]);
        G1.curve(F.f, { stroke: Plot.C.act[0] });
        G2.curve(F.df, { stroke: Plot.C.grad[0] });
        Plot.el('text', { x: 90, y: 14, 'font-size': 18, 'font-weight': 700, fill: Plot.C.act[0], text: F.name + ' — f(z)' }, body.querySelector('.g1'));
        Plot.el('text', { x: 90, y: 14, 'font-size': 18, 'font-weight': 700, fill: Plot.C.grad[0], text: 'slope f′(z)' }, body.querySelector('.g2'));
        body.querySelectorAll('.acts .btn').forEach((b) => b.classList.toggle('primary', b.dataset.fn === st.fn));
        mark();
      };
      const mark = () => {
        const F = A[st.fn];
        [[G1, F.f(z), Plot.C.act[0]], [G2, F.df(z), Plot.C.grad[0]]].forEach(([G, y, c]) => {
          if (G.inside(z, y)) Plot.el('circle', { cx: G.sx(z), cy: G.sy(y), r: 9, fill: c, stroke: '#fff', 'stroke-width': 2 }, G.plot);
          Plot.el('line', { x1: G.sx(z), x2: G.sx(z), y1: G.T, y2: G.T + G.H, stroke: '#6B7280', 'stroke-dasharray': '4 4' }, G.plot);
        });
        body.querySelector('.read').innerHTML = `z = ${f2(z)}<br>f(z) = <b class="c-act">${f4(F.f(z))}</b><br>f′(z) = <b class="c-grad">${f4(F.df(z))}</b>`;
        body.querySelector('.nd').textContent = (F.nondiff || []).includes(z) ? `At z = 0, ${F.name} has a corner: the derivative is undefined. This course (and most libraries) uses ${S.fmt(F.df(0), 2)}.` : `Range: ${F.range}`;
      };
      UI.controls(body.querySelector('.calc'), [{ key: 'z', name: 'Input <span class="mono">z</span>', min: -5, max: 5, step: 0.1, value: 1, color: 'act' }], ctx, (v) => { z = v.z; if (G1) draw(); });
      ctx.on(body, 'click', (e) => { const b = e.target.closest('[data-fn]'); if (b) { st.fn = b.dataset.fn; draw(); } });
      draw();
    },
    notes: {
      experiments: ['Sigmoid at z = 0: f = 0.5, f′ = 0.25 (its largest slope).', 'Sigmoid at z = 5: f′ ≈ 0.0066 — saturation; gradients almost vanish.', 'ReLU at z = −2: f = 0, f′ = 0 (a "dead" input region). At z = 0 the note explains the convention.', 'Tanh at 0: f′ = 1, zero-centred output.'],
      math: 'All curves are drawn from NN.activation; derivatives are verified against finite differences in the test suite.',
      next: 'How a neuron uses slopes to learn: gradient descent.',
    },
  });

  /* ───────── S7: gradient descent on L(w) = (w − 3)² ───────── */
  const GD = EX.gd1d;
  Deck.slide({
    id: 'samples-gd', type: 'animation', tag: 'Sample · Ch 21–23', title: 'Gradient descent, one step at a time',
    objective: 'Apply w_new = w − η·dL/dw repeatedly and compare learning rates.',
    concepts: ['gradient descent', 'learning rate', 'oscillation', 'divergence'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.1"><svg viewBox="0 0 860 540" style="width:100%"></svg></div>
      <div class="col">
        <div class="eq" style="font-size:26px;margin-bottom:6px">L(w) = (w − 3)²   dL/dw = 2(w − 3)</div>
        <div class="calc io-in"></div>
        <div class="btns no-print rates" style="margin:2px 0 10px"></div>
        <div class="calc-steps upd" style="font-size:24px;line-height:1.6"></div>
        <table class="data compact tab" style="width:100%;margin-top:8px"></table>
        <div class="pl" style="margin-top:10px"></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const f = (w) => (w - GD.target) ** 2, df = (w) => 2 * (w - GD.target);
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-3, 9], y: [0, 30], box: [90, 30, 730, 420], xticks: [-3, -1, 1, 3, 5, 7, 9], yticks: [0, 10, 20, 30], xlabel: 'weight w', ylabel: 'loss L(w)' });
      G.curve(f, { stroke: Plot.C.loss[0], 'stroke-width': 3 });
      Plot.el('circle', { cx: G.sx(3), cy: G.sy(0), r: 8, fill: Plot.C.pred[0] }, G.plot);
      Plot.el('text', { x: G.sx(3), y: G.sy(0) - 18, 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 700, fill: Plot.C.pred[2], text: 'minimum' }, svg);
      const path = G.layer(), off = G.layer(G.over);
      let rows = [], vals = null, player = null;
      const N = 12;
      const render = (k) => {
        path.innerHTML = ''; off.innerHTML = '';
        for (let t = 0; t <= k; t++) {
          const p = rows[t];
          if (t > 0) Plot.el('line', { x1: G.sx(rows[t - 1].w), y1: G.sy(rows[t - 1].loss), x2: G.sx(p.w), y2: G.sy(p.loss), stroke: Plot.C.grad[0], 'stroke-width': 2, 'stroke-dasharray': '5 4' }, path);
          if (G.inside(p.w, p.loss)) { Plot.el('circle', { cx: G.sx(p.w), cy: G.sy(p.loss), r: t === k ? 11 : 7, fill: t === k ? Plot.C.grad[0] : '#fff', stroke: Plot.C.grad[0], 'stroke-width': 3 }, path); }
          else if (t === k) Plot.offscreen(G, Math.max(-3, Math.min(9, p.w)), p.loss, off);
        }
        const p = rows[k], nx = p.w - vals.eta * p.grad;
        body.querySelector('.upd').innerHTML = `step ${k}: w = ${f4(p.w)}, L = ${f4(p.loss)}<br>gradient = 2(${f4(p.w)} − 3) = <b class="c-grad">${f4(p.grad)}</b><br>w_new = ${f4(p.w)} − ${S.fmt(vals.eta, 3)} × ${S.paren(p.grad, 4)} = <b>${f4(nx)}</b>`;
        const shown = rows.slice(Math.max(0, k - 2), k + 1);
        body.querySelector('.tab').innerHTML = '<tr><th>Step</th><th>w</th><th>L(w)</th></tr>' + shown.map((r) => `<tr><td>${r.step}</td><td>${f4(r.w)}</td><td class="c-loss">${f4(r.loss)}</td></tr>`).join('');
      };
      const recompute = (v) => { vals = v; rows = Opt.trajectory1D(f, df, v.w0, v.eta, N); if (player) { player.pause(); player.go(0); } };
      const ctl = UI.controls(body.querySelector('.calc'), [
        { key: 'w0', name: 'Initial weight <span class="mono c-weight">w₀</span>', min: -3, max: 9, step: 0.5, value: GD.w0, color: 'weight' },
        { key: 'eta', name: 'Learning rate <span class="mono">η</span>', min: 0.01, max: 1.2, step: 0.01, value: GD.lr, color: 'op', decimals: 3 },
      ], ctx, recompute);
      body.querySelector('.rates').innerHTML = GD.rates.concat([1.1]).map((r) => `<button class="btn" data-eta="${r}">η = ${r}</button>`).join('');
      ctx.on(body, 'click', (e) => { const b = e.target.closest('[data-eta]'); if (b) ctl.set('eta', +b.dataset.eta); });
      player = UI.player(body.querySelector('.pl'), N, render, ctx);
    },
    notes: {
      experiments: ['η = 0.1: −2 → −1 → −0.2 → 0.44 → 0.952 … steady approach (matches the reference table).', 'η = 0.01: barely moves — too slow.', 'η = 0.5: one step lands exactly on 3.', 'η = 1.0: jumps −2 → 8 → −2 → 8 — oscillation forever.', 'η = 1.1: each jump is 1.2× larger — divergence; the arrow shows the value off the chart.'],
      math: 'Update: w_new = w − η·dL/dw. For this loss, w_new − 3 = (1 − 2η)(w − 3): converges when |1 − 2η| < 1, i.e. 0 < η < 1.',
      misconception: 'A bigger learning rate is not always faster: past η = 0.5 it overshoots.',
      next: 'From one neuron to layers: network architecture.',
    },
  });

  /* ───────── S8: layered network builder with parameter counting ───────── */
  Deck.slide({
    id: 'samples-arch', type: 'interactive-calculator', tag: 'Sample · Ch 40–41', title: 'Build a network, count its parameters',
    objective: 'Count parameters per layer as inputs × neurons + neurons and relate width and depth to the total.',
    concepts: ['architecture', 'layer', 'parameter count', 'depth', 'width'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.45"><svg viewBox="0 0 1000 520" style="width:100%"></svg></div>
      <div class="col"><div class="calc io-in"></div><div class="btns no-print"><button class="btn reset">Reset</button></div>
        <table class="data compact tab" style="width:100%;margin-top:14px"></table></div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      UI.controls(body.querySelector('.calc'), [
        { key: 'i', name: 'Inputs', min: 1, max: 6, step: 1, value: 2, color: 'input', decimals: 0 },
        { key: 'h1', name: 'Hidden layer 1', min: 1, max: 8, step: 1, value: 3, color: 'act', decimals: 0 },
        { key: 'h2', name: 'Hidden layer 2', hint: '(0 = none)', min: 0, max: 8, step: 1, value: 0, color: 'act', decimals: 0 },
        { key: 'o', name: 'Outputs', min: 1, max: 4, step: 1, value: 1, color: 'pred', decimals: 0 },
      ], ctx, (v) => {
        const sizes = [v.i, v.h1, v.h2, v.o].filter((n, k) => k === 0 || n > 0).map((n) => Math.round(n));
        svg.innerHTML = '';
        const names = sizes.map((n, l) => Array.from({ length: n }, (_, k) => (l === 0 ? `x${k + 1}` : l === sizes.length - 1 ? (n > 1 ? `ŷ${k + 1}` : 'ŷ') : `h${k + 1}`)));
        UI.network(svg, sizes, { width: 1000, height: 440, y0: 20, r: 26, gap: 58, fs: 17, names });
        sizes.forEach((n, l) => Plot.el('text', { x: 90 + l * (1000 - 180) / (sizes.length - 1), y: 505, 'text-anchor': 'middle', 'font-size': 18, fill: '#4B5563', text: l === 0 ? 'input' : l === sizes.length - 1 ? 'output' : `hidden ${l}` }, svg));
        const pc = Net.paramCount(sizes);
        body.querySelector('.tab').innerHTML = '<tr><th>Layer</th><th>Weights</th><th>Biases</th><th>Total</th></tr>' +
          pc.layers.map((L, k) => `<tr><td>${k === pc.layers.length - 1 ? 'output' : 'hidden ' + (k + 1)}</td><td class="c-weight">${L.inputs} × ${L.neurons} = ${L.weights}</td><td class="c-bias">${L.biases}</td><td>${L.total}</td></tr>`).join('') +
          `<tfoot><tr><td colspan="3">Total parameters</td><td>${pc.total}</td></tr></tfoot>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      experiments: ['2–3–1: (2×3 + 3) + (3×1 + 1) = 9 + 4 = <b>13</b>.', 'Add hidden layer 2 with 3 neurons: 9 + 12 + 4 = <b>25</b>.', 'Width 8 in hidden 1: count grows with inputs × neurons — width multiplies.'],
      math: 'Layer parameters = inputs × neurons + neurons. Depth = number of layers with weights; width = neurons in a layer.',
      next: 'Push numbers through a small network: forward propagation.',
    },
  });

  /* ───────── shared 2-2-1 network for S9/S10 ───────── */
  const E = EX.net221;
  const T1 = Net.trainStep(E.net, E.x, E.y, E.lr);
  const W1 = E.net.layers[0].W, b1 = E.net.layers[0].b, W2 = E.net.layers[1].W, b2 = E.net.layers[1].b;
  const z1 = T1.cache.Z[0][0], a1 = T1.cache.A[1][0], yhat = T1.cache.output[0][0], y = E.y[0], x = E.x;
  const g2 = T1.grads[1], g1 = T1.grads[0];
  function netDiagram(svg) {
    const D = UI.network(svg, [2, 2, 1], { width: 860, height: 360, x0: 90, y0: 40, r: 40, gap: 200, names: [['x₁', 'x₂'], ['h₁', 'h₂'], ['ŷ']] });
    const wl = [], gl = [];
    const lab = (e, txt, col, t, dy) => Plot.el('text', { x: e.a.x + (e.b.x - e.a.x) * t, y: e.a.y + (e.b.y - e.a.y) * t + dy, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: col, text: txt }, svg);
    D.edges[0].forEach((row, i) => row.forEach((e, j) => { wl.push(lab(e, `w${'₁₂'[i]}${'₁₂'[j]}=${f2(W1[i][j])}`, Plot.C.weight[0], i === j ? 0.3 : 0.36, -10)); gl.push({ e, i, j, l: 1 }); }));
    D.edges[1].forEach((row, i) => row.forEach((e) => { wl.push(lab(e, `v${'₁₂'[i]}=${f2(W2[i][0])}`, Plot.C.weight[0], 0.45, -12)); gl.push({ e, i, l: 2 }); }));
    const val = (n, txt, col, dy) => Plot.el('text', { x: n.x, y: n.y + (dy || 66), 'text-anchor': 'middle', 'font-size': 18, 'font-family': 'var(--mono)', 'font-weight': 700, fill: col, text: txt }, svg);
    return { D, val, gl };
  }

  /* ───────── S9: forward propagation, operation by operation ───────── */
  Deck.slide({
    id: 'samples-forward', type: 'animation', tag: 'Sample · Ch 43–45', title: 'Forward propagation through a 2–2–1 network',
    objective: 'Compute every intermediate value from inputs to prediction and loss, with shapes.',
    concepts: ['forward propagation', 'hidden layer', 'ReLU', 'shape'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.25"><svg viewBox="0 0 860 470" style="width:100%"></svg><div class="pl" style="margin-top:6px"></div></div>
      <div class="col"><div class="label">Operation</div><div class="calc-steps now" style="font-size:25px;min-height:150px"></div>
        <div class="label" style="margin-top:14px">Shapes</div><div class="calc-steps shp" style="font-size:21px;line-height:1.55"></div></div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const ops = [
        ['Inputs', `x = [${x.map(f2).join(', ')}]  (x₁ size in 1,000 sq. ft., x₂ bedrooms)`],
        ['h₁ products', `x₁·w₁₁ = ${f2(x[0])} × ${f2(W1[0][0])} = ${f2(x[0] * W1[0][0])}<br>x₂·w₂₁ = ${f2(x[1])} × ${f2(W1[1][0])} = ${f2(x[1] * W1[1][0])}`],
        ['h₁ weighted sum', `${f2(x[0] * W1[0][0])} + ${f2(x[1] * W1[1][0])} = ${f2(x[0] * W1[0][0] + x[1] * W1[1][0])}`],
        ['h₁ add bias', `z₁ = ${f2(x[0] * W1[0][0] + x[1] * W1[1][0])} ${S.fmtTerm(b1[0])} = ${f2(z1[0])}`],
        ['h₁ activation', `a₁ = ReLU(${f2(z1[0])}) = <b class="c-act">${f2(a1[0])}</b>`],
        ['h₂ (same steps)', `z₂ = ${f2(x[0])} × ${S.paren(W1[0][1])} + ${f2(x[1])} × ${f2(W1[1][1])} ${S.fmtTerm(b1[1])} = ${f2(z1[1])}<br>a₂ = ReLU(${f2(z1[1])}) = <b class="c-act">${f2(a1[1])}</b>`],
        ['Hidden vector', `a = [${a1.map(f2).join(', ')}]`],
        ['Output products', `a₁·v₁ = ${f2(a1[0])} × ${f2(W2[0][0])} = ${f2(a1[0] * W2[0][0])}<br>a₂·v₂ = ${f2(a1[1])} × ${f2(W2[1][0])} = ${f2(a1[1] * W2[1][0])}`],
        ['Output sum + bias', `ŷ = ${f2(a1[0] * W2[0][0])} + ${f2(a1[1] * W2[1][0])} ${S.fmtTerm(b2[0])} = <b class="c-pred">${f2(yhat)}</b>  (linear output)`],
        ['Loss', `ℓ = (ŷ − y)² = (${f2(yhat)} − ${f2(y)})² = <b class="c-loss">${f4(T1.loss)}</b>  (y = ₹30 lakh → 3.0)`],
      ];
      const shapes = ['x: 1 × 2', 'W⁽¹⁾: 2 × 2 → z: 1 × 2', 'a: 1 × 2', 'W⁽²⁾ (v): 2 × 1 → ŷ: 1 × 1'];
      const render = (k) => {
        svg.innerHTML = '';
        const { D, val } = netDiagram(svg);
        const hi = (n) => n.circle.setAttribute('stroke-width', 5);
        if (k >= 1) { val(D.nodes[0][0], f2(x[0]), Plot.C.input[0]); val(D.nodes[0][1], f2(x[1]), Plot.C.input[0]); }
        if (k >= 4) val(D.nodes[1][0], `z=${f2(z1[0])}`, Plot.C.op[0], -52);
        if (k >= 5) val(D.nodes[1][0], `a=${f2(a1[0])}`, Plot.C.act[0]);
        if (k >= 6) { val(D.nodes[1][1], `z=${f2(z1[1])}`, Plot.C.op[0], 66); val(D.nodes[1][1], `a=${f2(a1[1])}`, Plot.C.act[0], 90); }
        if (k >= 9) val(D.nodes[2][0], `ŷ=${f2(yhat)}`, Plot.C.pred[0]);
        Plot.el('text', { x: D.nodes[1][0].x, y: D.nodes[1][0].y - 86, 'text-anchor': 'middle', 'font-size': 19, fill: Plot.C.bias[2], 'font-weight': 700, text: k >= 4 ? `b₁=${f2(b1[0])}` : '' }, svg);
        Plot.el('text', { x: D.nodes[2][0].x, y: D.nodes[2][0].y - 52, 'text-anchor': 'middle', 'font-size': 19, fill: Plot.C.bias[2], 'font-weight': 700, text: k >= 9 ? `c=${f2(b2[0])}` : '' }, svg);
        if (k >= 2 && k <= 5) { hi(D.nodes[1][0]); D.edges[0][0][0].line.setAttribute('stroke', Plot.C.op[0]); D.edges[0][1][0].line.setAttribute('stroke', Plot.C.op[0]); }
        if (k === 6) { hi(D.nodes[1][1]); D.edges[0][0][1].line.setAttribute('stroke', Plot.C.op[0]); D.edges[0][1][1].line.setAttribute('stroke', Plot.C.op[0]); }
        if (k >= 8 && k <= 9) { hi(D.nodes[2][0]); D.edges[1][0][0].line.setAttribute('stroke', Plot.C.op[0]); D.edges[1][1][0].line.setAttribute('stroke', Plot.C.op[0]); }
        body.querySelector('.now').innerHTML = k ? `<div class="small muted">${k}. ${ops[k - 1][0]}</div>${ops[k - 1][1]}` : '<span class="muted">Press Next to start at the inputs.</span>';
        body.querySelector('.shp').innerHTML = shapes.slice(0, k >= 9 ? 4 : k >= 7 ? 3 : k >= 2 ? 2 : k >= 1 ? 1 : 0).join('<br>');
      };
      UI.player(body.querySelector('.pl'), ops.length, render, ctx);
    },
    notes: {
      explain: 'Ten operations, one per click. Weights on input→hidden edges are wᵢⱼ (input i to hidden neuron j); output weights are v₁, v₂ and the output bias is c.',
      math: `Verified in tests/math.test.cjs: z = [1.2, 0.6], a = [1.2, 0.6], ŷ = 1.4, ℓ = 2.56.`,
      ask: 'Before step 9: what will ŷ be? (0.84 + 0.36 + 0.2)',
      expect: '1.4 — well below the target 3.0, so the loss is large.',
      next: 'Which parameters caused the error? Backpropagation.',
    },
  });

  /* ───────── S10: backpropagation, operation by operation ───────── */
  Deck.slide({
    id: 'samples-backprop', type: 'animation', tag: 'Sample · Ch 49–53', title: 'Backpropagation: gradients flow backwards',
    objective: 'Compute every parameter gradient with the chain rule using the forward-pass parameters, then update.',
    concepts: ['backpropagation', 'chain rule', 'gradient', 'parameter update'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.2"><svg viewBox="0 0 860 470" style="width:100%"></svg><div class="pl" style="margin-top:6px"></div></div>
      <div class="col"><div class="label">Operation</div><div class="calc-steps now" style="font-size:24px;min-height:140px"></div>
        <table class="data compact gt" style="width:100%;margin-top:10px;font-size:19px"></table></div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const d = g2.dZ[0][0];
      const names = [['w₁₁', 0, 0], ['w₂₁', 1, 0], ['w₁₂', 0, 1], ['w₂₂', 1, 1]];
      const ops = [
        ['Start at the loss', `∂ℓ/∂ŷ = 2(ŷ − y) = 2(${f2(yhat)} − ${f2(y)}) = <b class="c-grad">${f2(d)}</b>`],
        ['Output is linear', `∂ŷ/∂z = 1  →  δ = ${f2(d)} × 1 = <b class="c-grad">${f2(d)}</b>`],
        ['Output weight gradients', `∂ℓ/∂v₁ = δ·a₁ = ${f2(d)} × ${f2(a1[0])} = <b class="c-grad">${f2(g2.dW[0][0])}</b><br>∂ℓ/∂v₂ = δ·a₂ = ${f2(d)} × ${f2(a1[1])} = <b class="c-grad">${f2(g2.dW[1][0])}</b>`],
        ['Output bias gradient', `∂ℓ/∂c = δ × 1 = <b class="c-grad">${f2(g2.db[0])}</b>`],
        ['Into the hidden layer', `∂ℓ/∂a₁ = δ·v₁ = ${f2(d)} × ${f2(W2[0][0])} = ${f2(g2.dA_in[0][0])}<br>∂ℓ/∂a₂ = δ·v₂ = ${f2(d)} × ${f2(W2[1][0])} = ${f2(g2.dA_in[0][1])}<br><span class="small muted">uses the ORIGINAL v₁, v₂</span>`],
        ['ReLU derivatives', `z₁ = ${f2(z1[0])} > 0 → ReLU′ = ${g1.fprime[0][0]}; z₂ = ${f2(z1[1])} > 0 → ${g1.fprime[0][1]}<br>δ₁ = ${f2(g1.dZ[0][0])}, δ₂ = ${f2(g1.dZ[0][1])}`],
        ['h₁ weight gradients', `∂ℓ/∂w₁₁ = δ₁·x₁ = ${f2(g1.dZ[0][0])} × ${f2(x[0])} = <b class="c-grad">${f2(g1.dW[0][0])}</b><br>∂ℓ/∂w₂₁ = δ₁·x₂ = ${f2(g1.dZ[0][0])} × ${f2(x[1])} = <b class="c-grad">${f2(g1.dW[1][0])}</b>`],
        ['h₂ weight gradients', `∂ℓ/∂w₁₂ = δ₂·x₁ = <b class="c-grad">${f2(g1.dW[0][1])}</b><br>∂ℓ/∂w₂₂ = δ₂·x₂ = <b class="c-grad">${f2(g1.dW[1][1])}</b>`],
        ['Hidden bias gradients', `∂ℓ/∂b₁ = δ₁ = <b class="c-grad">${f2(g1.db[0])}</b>,  ∂ℓ/∂b₂ = δ₂ = <b class="c-grad">${f2(g1.db[1])}</b>`],
        ['Optimizer: update all', `θ_new = θ − η · ∂ℓ/∂θ,  η = ${E.lr}<br><span class="small muted">only now are parameters changed</span>`],
        ['New forward pass', `ŷ: ${f2(yhat)} → <b class="c-pred">${f4(T1.after.output[0][0])}</b><br>ℓ: ${f4(T1.loss)} → <b class="c-loss">${f4(T1.newLoss)}</b>`],
      ];
      const rows = [
        ...names.map(([n, i, j]) => [n, W1[i][j], g1.dW[i][j], T1.next.layers[0].W[i][j], 7 + (j ? 1 : 0)]),
        ['b₁', b1[0], g1.db[0], T1.next.layers[0].b[0], 9], ['b₂', b1[1], g1.db[1], T1.next.layers[0].b[1], 9],
        ['v₁', W2[0][0], g2.dW[0][0], T1.next.layers[1].W[0][0], 3], ['v₂', W2[1][0], g2.dW[1][0], T1.next.layers[1].W[1][0], 3],
        ['c', b2[0], g2.db[0], T1.next.layers[1].b[0], 4],
      ];
      const render = (k) => {
        svg.innerHTML = '';
        const { D, val } = netDiagram(svg);
        val(D.nodes[2][0], `ŷ=${f2(yhat)}`, Plot.C.pred[0]);
        val(D.nodes[1][0], `a=${f2(a1[0])}`, Plot.C.act[0]); val(D.nodes[1][1], `a=${f2(a1[1])}`, Plot.C.act[0], 66);
        if (k >= 1) val(D.nodes[2][0], `δ=${f2(d)}`, Plot.C.grad[0], -52);
        if (k >= 5) { val(D.nodes[1][0], `∂a=${f2(g2.dA_in[0][0])}`, Plot.C.grad[0], -52); val(D.nodes[1][1], `∂a=${f2(g2.dA_in[0][1])}`, Plot.C.grad[0], 92); }
        const edgeG = (e, v, t) => Plot.el('text', { x: e.a.x + (e.b.x - e.a.x) * t, y: e.a.y + (e.b.y - e.a.y) * t + 24, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: Plot.C.grad[0], text: f2(v) }, svg);
        if (k >= 3) D.edges[1].forEach((row, i) => { row[0].line.setAttribute('stroke', Plot.C.grad[0]); edgeG(row[0], g2.dW[i][0], 0.55); });
        if (k >= 7) D.edges[0].forEach((row, i) => { row[0].line.setAttribute('stroke', Plot.C.grad[0]); edgeG(row[0], g1.dW[i][0], i ? 0.7 : 0.62); });
        if (k >= 8) D.edges[0].forEach((row, i) => { row[1].line.setAttribute('stroke', Plot.C.grad[0]); edgeG(row[1], g1.dW[i][1], i ? 0.62 : 0.7); });
        Plot.el('text', { x: 430, y: 462, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: Plot.C.grad[0], text: k ? '◀ backward pass: gradients (orange)' : '' }, svg);
        body.querySelector('.now').innerHTML = k ? `<div class="small muted">${k}. ${ops[k - 1][0]}</div>${ops[k - 1][1]}` : '<span class="muted">Forward pass done (ŷ = 1.4, ℓ = 2.56). Press Next to go backwards.</span>';
        body.querySelector('.gt').innerHTML = '<tr><th>Param</th><th>Value</th><th>Gradient</th><th>Updated</th></tr>' +
          rows.map(([n, v, g, nv, at]) => `<tr><td class="${n[0] === 'b' || n === 'c' ? 'c-bias' : 'c-weight'}">${n}</td><td>${f2(v)}</td><td class="c-grad">${k >= at ? f2(g) : '·'}</td><td>${k >= 10 ? S.fmt(nv, 3) : '·'}</td></tr>`).join('');
      };
      UI.player(body.querySelector('.pl'), ops.length, render, ctx);
    },
    notes: {
      explain: 'The loss is computed at the output; its gradient flows back through each operation. Every local derivative multiplies in (chain rule).',
      math: 'All gradients use the forward-pass parameters; step 5 multiplies by the ORIGINAL v₁ = 0.7, v₂ = 0.6. Only step 10 changes parameters (η = 0.05). Verified against finite differences in the tests: loss 2.56 → 0.0230.',
      misconception: 'Backpropagation computes gradients; it does not update anything. The optimizer (step 10) does the update.',
      ask: 'Why are all gradients negative here?',
      expect: 'ŷ is below the target, and every weight/activation is positive: increasing any parameter would increase ŷ and reduce the loss.',
      next: 'This completes the sample set.',
    },
  });
})();

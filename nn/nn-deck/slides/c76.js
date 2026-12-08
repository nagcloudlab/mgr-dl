/* ===========================================================
   Chapter 76 — Convolutional neural networks   (Part 11 · OPTIONAL)
   Story: Ravi wants his model to look at listing photos. A photo is a grid of numbers; a dense layer
   on a grid needs far too many weights. A small window of shared weights (a kernel) slides over it.
   Numbers: NN.ex.p11.ch76 (a 5 × 5 patch where a bright wall meets a dark window); maths NN.part11.
   Note: deep-learning "convolution" is cross-correlation (the kernel is not flipped).
   =========================================================== */
(function () {
  const S = NN.scalar, P = NN.part11, X = NN.ex.p11.ch76;
  const IMG = X.img, K = X.K, OUT = X.out;
  const sx = (v) => S.fmt(v, 0);

  /* ---------- shared grid helper for Part 11 (also used by Chapters 79–80) ---------- */
  const U = window.U11 = window.U11 || {};
  /** draw a matrix as a grid of cells. o: {x, y, M, cell, kind: 'img'|'weight'|'act'|'grad'|'plain', fs, label, step, fmt, blank} */
  U.grid = (parent, o) => {
    const g = Plot.el('g', o.step ? { 'data-step': o.step } : {}, parent), cs = o.cell || 70, fs = o.fs || 28;
    const C = Plot.C[o.kind === 'img' ? 'neutral' : o.kind] || Plot.C.op;
    if (o.label) Plot.el('text', { x: o.x + (o.M[0].length * cs) / 2, y: o.y - 16, 'text-anchor': 'middle', 'font-size': o.lfs || 24, 'font-weight': 700, fill: o.lcolor || Plot.INK, text: o.label }, g);
    const cells = o.M.map((row, r) => row.map((v, c) => {
      const rect = Plot.el('rect', { x: o.x + c * cs, y: o.y + r * cs, width: cs, height: cs, fill: '#FFFFFF', stroke: o.kind === 'img' ? Plot.MUTED : C[0], 'stroke-width': 1.5 }, g);
      const text = Plot.el('text', { x: o.x + c * cs + cs / 2, y: o.y + r * cs + cs / 2 + fs * 0.36, 'text-anchor': 'middle', 'font-size': fs, 'font-weight': 600, fill: Plot.INK, text: '' }, g);
      if (o.kind === 'img') text.setAttribute('class', 'no-audit');   // white-on-dark pixel text: the audit assumes a white background
      return { rect, text };
    }));
    const api = {
      g, cells, cs, x: o.x, y: o.y,
      set(r, c, v) {
        const cell = cells[r][c];
        cell.text.textContent = v == null ? '' : (o.fmt || sx)(v);
        if (o.kind === 'img') { const t = v / 9, L = Math.round(30 + 225 * t); cell.rect.setAttribute('fill', `rgb(${L},${L},${L})`); cell.text.setAttribute('fill', t > 0.55 ? Plot.INK : '#FFFFFF'); }
        else { cell.rect.setAttribute('fill', v == null ? '#FFFFFF' : C[1]); cell.text.setAttribute('fill', C[2]); }
      },
      fill(M) { M.forEach((row, r) => row.forEach((v, c) => api.set(r, c, v))); },
      box(r0, c0, h, w, color) {
        if (!api.hi) api.hi = Plot.el('rect', { fill: 'none', 'stroke-width': 6, rx: 4 }, g);
        api.hi.setAttribute('x', o.x + c0 * cs); api.hi.setAttribute('y', o.y + r0 * cs);
        api.hi.setAttribute('width', w * cs); api.hi.setAttribute('height', h * cs); api.hi.setAttribute('stroke', color || Plot.C.grad[0]);
        api.hi.style.display = '';
      },
      hide() { if (api.hi) api.hi.style.display = 'none'; },
    };
    if (!o.blank) api.fill(o.M);
    return api;
  };
  U.op = (parent, x, y, t, step) => Plot.el('text', Object.assign({ x, y, 'text-anchor': 'middle', 'font-size': 48, 'font-weight': 700, fill: Plot.MUTED, text: t }, step ? { 'data-step': step } : {}), parent);

  /** the convolution scene: image ⊙ kernel = products → sum → feature map */
  const scene = (svg, o) => {
    o = o || {};
    const img = U.grid(svg, { x: 30, y: 70, M: IMG, cell: 72, kind: 'img', label: 'image (5 × 5)' });
    const ker = U.grid(svg, { x: 470, y: 142, M: K, cell: 72, kind: 'weight', label: 'kernel (3 × 3)', lcolor: Plot.C.weight[2], step: o.kStep });
    U.op(svg, 430, 268, '⊙', o.kStep);
    const prod = U.grid(svg, { x: 780, y: 142, M: K, cell: 72, kind: 'grad', label: 'products', lcolor: Plot.C.grad[2], blank: true, step: o.pStep });
    U.op(svg, 740, 268, '=', o.pStep);
    const sumT = Plot.el('text', { x: 1084, y: 268, 'font-size': 34, 'font-weight': 700, fill: Plot.C.act[2], text: '' }, svg);
    if (o.sStep) sumT.setAttribute('data-step', o.sStep);
    const out = U.grid(svg, { x: 1250, y: 142, M: OUT, cell: 72, kind: 'act', label: 'feature map (3 × 3)', lcolor: Plot.C.act[2], blank: true, step: o.oStep });
    return {
      img, ker, prod, out, sumT,
      show(Kk, r, c, upto) {
        ker.fill(Kk);
        const cell = P.convCell(IMG, Kk, r, c), full = P.conv2d(IMG, Kk);
        img.box(r, c, 3, 3); prod.fill(cell.products);
        sumT.textContent = `Σ → ${sx(cell.sum)}`;
        full.forEach((row, i) => row.forEach((v, j) => out.set(i, j, i * 3 + j < upto ? v : null)));
        out.box(r, c, 1, 1, Plot.C.act[0]);
        return cell;
      },
    };
  };

  Deck.chapter({ id: 'c76', part: 11, num: 76, title: 'Convolutional neural networks', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 76, part: 11, partTitle: 'Advanced architectures', chapterTitle: 'Convolutional neural networks', questionStep: 1,
    question: 'Ravi wants his model to look at the listing photos too. A photo is millions of numbers. How can a network read it without millions of weights per neuron?',
    spec: {
      id: 'c76-01', objective: 'Pose the chapter question: how can a network process images efficiently?',
      notes: {
        prereq: 'A neuron as a weighted sum plus bias (Ch 05–09), dense layers and parameter counts (Ch 37–40), ReLU (Ch 31).',
        explain: 'Part 11 leaves Ravi’s table of features for data with structure: images (this chapter) and sequences (77–79). The neurons are the same; only the wiring changes. We stay with Ravi’s business: photos of the houses he sells.',
        ask: '"How many numbers describe a 1,000 × 1,000 colour photo?"',
        expect: '1,000 × 1,000 × 3 = 3 million (red, green, blue for each pixel).',
        next: 'Objectives.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Images as grids', d: 'one number per pixel', c: 'input' },
      { h: 'Convolve by hand', d: '3 × 3 kernel on a 5 × 5 image', c: 'weight' },
      { h: 'Stride, padding, size', d: 'predict how big the output is', c: 'act' },
      { h: 'Pooling and sharing', d: '10 weights instead of 234', c: 'pred' },
    ],
    footnote: 'Optional chapter: the ideas behind image models, computed on a tiny synthetic image.',
    spec: { id: 'c76-02', objective: 'State what learners will be able to do by the end of the chapter.', notes: { explain: 'Four outcomes, in order.', next: 'A tiny photo.' } },
  }));

  /* 3 ─ image representation */
  Deck.slide({
    id: 'c76-03', type: 'concept', scene: 'Scene 1', title: 'A photo is a grid of numbers',
    subtitle: 'A 5 × 5 patch of a listing photo where a bright wall meets a dark window.',
    objective: 'Represent a greyscale image as a matrix of pixel brightness values.',
    concepts: ['Image representation'],
    html: `
    <div class="row" style="gap:60px;align-items:center">
      <div style="flex:1"><svg viewBox="0 0 820 470" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Brightness from <b>0</b> (black) to <b>9</b> (white).</p>
        <p class="lead" data-step="1">Colour photos: three grids — red, green, blue (<b>channels</b>).</p>
        <div class="statement" data-step="2" style="margin-top:26px">Neighbouring pixels belong together: position matters.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      U.grid(svg, { x: 20, y: 60, M: IMG, cell: 78, kind: 'img', label: 'what the camera sees' });
      U.grid(svg, { x: 450, y: 60, M: IMG, cell: 66, kind: 'plain', label: 'what the network gets', fs: 28, step: 0 });
      Plot.el('text', { x: 450 + 165, y: 60 + 66 * 5 + 50, 'text-anchor': 'middle', 'font-size': 22, fill: Plot.MUTED, text: '25 numbers' }, svg);
    },
    notes: {
      objective: 'Images are just numbers on a grid.',
      explain: 'A synthetic 5 × 5 patch: the left three columns are wall (bright, 8–9), the right two are window glass (dark, 0–1). Step 1: real photos have three channels; 224 × 224 × 3 ≈ 150,000 numbers is a typical network input. Step 2: unlike Ravi’s table, where column order is arbitrary, here neighbours carry meaning.',
      math: 'Greyscale image = matrix I with I[r][c] ∈ [0, 9] here (0–255 in a real 8-bit image). Row r counts from the top, column c from the left.',
      why: 'Why leave the house table? Because photos (and later sequences) have structure a table does not: position and order. The architectures of Part 11 are built to exploit it.',
      next: 'Why not just use a dense layer?',
    },
  });

  /* 4 ─ dense layer problem */
  const PR = X.params;
  Deck.slide({
    id: 'c76-04', type: 'problem-statement', title: 'A dense layer on a photo needs too many weights',
    subtitle: 'In a dense layer every neuron has one weight for every input number (Chapter 37).',
    objective: 'Count the parameters of a dense layer on image input and see why it does not scale.',
    concepts: ['Local connectivity and parameter sharing'],
    html: `
    <table class="data" style="width:100%;font-size:32px">
      <tr><th style="text-align:left">Input</th><th style="text-align:left">Dense layer</th><th>Weights + biases</th></tr>
      <tr><td style="text-align:left">5 × 5 patch = 25 numbers</td><td style="text-align:left">9 neurons</td><td class="c-weight b">25 × 9 + 9 = ${S.fmt(PR.dense, 0)}</td></tr>
      <tr data-step="1"><td style="text-align:left">224 × 224 × 3 photo</td><td style="text-align:left">64 neurons</td><td class="c-loss b">${PR.photoDense.toLocaleString("en-US")}</td></tr>
    </table>
    <div class="statement" data-step="2" style="margin-top:50px">Almost 10 million weights for one small layer — and each neuron must learn “edge” separately for every position.</div>`,
    notes: {
      objective: 'Motivate convolution by counting.',
      explain: 'A dense neuron connects to every input pixel (Chapter 37). 25 inputs × 9 neurons + 9 biases = 234. Step 1: a modest photo 224 × 224 × 3 = 150,528 inputs; × 64 neurons + 64 biases = 9,633,856. Step 2: worse, a window edge at the top-left and one at the bottom-right are different inputs to a dense neuron, so it must learn the same pattern again for every position.',
      math: 'Dense parameters = n_in × n_out + n_out (NN.part11.denseParams).',
      next: 'The fix: a small window of weights.',
    },
  });

  /* 5 ─ kernel concept */
  Deck.slide({
    id: 'c76-05', type: 'concept', title: 'A kernel: a small window of weights',
    objective: 'Describe a convolution kernel as a small grid of weights that looks at one neighbourhood at a time.',
    concepts: ['Filters and kernels', 'Local connectivity and parameter sharing'],
    html: `
    <div class="row" style="gap:60px;align-items:center">
      <div style="flex:0 0 380px"><svg viewBox="0 0 330 330" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead"><b class="c-weight">+1</b> on the left, <b class="c-weight">−1</b> on the right, <b class="c-weight">0</b> in the middle.</p>
        <p class="lead" data-step="1">Bright-left, dark-right → a large positive number.<br>Uniform brightness → about 0.</p>
        <div class="statement" data-step="2" style="margin-top:26px">This kernel is a <b>vertical-edge detector</b>.</div>
      </div>
    </div>`,
    mount(body) { U.grid(body.querySelector('svg'), { x: 30, y: 60, M: K, cell: 90, kind: 'weight', label: 'kernel K (3 × 3)', lcolor: Plot.C.weight[2], fs: 34 }); },
    notes: {
      objective: 'The kernel is just weights — a 3 × 3 neuron.',
      explain: 'The kernel (or filter) is nine weights. Placed over a 3 × 3 neighbourhood, it multiplies each pixel by the weight on top of it and adds: left column minus right column. Step 1: on a uniform wall the plus and minus cancel; across the wall–window boundary they do not. Step 2: we wrote this kernel by hand; a CNN learns its kernels by gradient descent.',
      math: 'A kernel is a k × k weight matrix K plus one bias b. Here k = 3, b = 0.',
      next: 'Compute one output cell.',
    },
  });

  /* 6 ─ one cell by hand (products before the sum) */
  const CELL = X.cell;
  Deck.slide({
    id: 'c76-06', type: 'step-calculation', title: 'One output cell, computed by hand',
    subtitle: 'Place the kernel over rows 1–3, columns 2–4. ⊙ = multiply cell by cell; Σ = add them all.',
    objective: 'Compute one convolution output by multiplying a window element-wise with the kernel and summing the products.',
    concepts: ['Convolution operation'],
    html: `<svg viewBox="0 0 1500 520" style="width:100%"></svg>
      <div class="math-md" data-step="3" style="text-align:center;margin-top:4px"></div>`,
    mount(body) {
      const sc = scene(body.querySelector('svg'), { kStep: 1, pStep: 2, sStep: 3, oStep: 3 });
      sc.show(K, 0, 1, 0); sc.out.set(0, 1, CELL.sum);
      const terms = CELL.products.flat();
      Deck.tex(body.querySelector('.math-md'), `${terms.map((v) => (v < 0 ? `(\\cg{${'{-' + Math.abs(v) + '}'}})` : `\\cg{${v}}`)).join(' + ')} = \\ca{${CELL.sum}}`);
    },
    notes: {
      objective: 'The heart of the chapter: multiply, then add.',
      explain: 'The orange box marks the window: rows 1–3, columns 2–4 (counting from 1). Step 1: the kernel. Step 2: the products, cell by cell: 9×1 = 9, 8×0 = 0, 1×(−1) = −1; 8, 0, 0; 9, 0, −1. Step 3: add the nine products: 9 + 0 − 1 + 8 + 0 + 0 + 9 + 0 − 1 = 24 — the feature-map cell in row 1, column 2.',
      math: 'out[r][c] = Σᵢ Σⱼ I[r + i][c + j] · K[i][j] + b, with i, j = 0, 1, 2 (NN.part11.convCell). This is a dot product between the flattened window and the flattened kernel — exactly a neuron’s weighted sum (Chapter 07).',
      mistakes: 'Flipping the kernel. In mathematics, "convolution" flips it; deep-learning libraries do not (strictly this is cross-correlation). Since kernels are learned, the difference does not matter — but be consistent.',
      expect: '24.',
      next: 'Slide the window to every position.',
    },
  });

  /* 7 ─ player: all nine positions */
  Deck.slide({
    id: 'c76-07', type: 'animation', title: 'Slide the window: nine positions, one feature map',
    subtitle: 'Same nine weights at every position; the window moves one pixel at a time.',
    objective: 'Build the full feature map by sliding the kernel one pixel at a time and repeating the multiply-and-add.',
    concepts: ['Convolution operation', 'Feature maps'],
    html: `<svg viewBox="0 0 1500 520" style="width:100%"></svg><div class="ply" style="margin-top:6px"></div>`,
    mount(body, ctx) {
      const sc = scene(body.querySelector('svg'));
      UI.player(body.querySelector('.ply'), 9, (k) => {
        if (!k) { sc.img.hide(); sc.prod.fill(K.map((r) => r.map(() => null))); sc.sumT.textContent = ''; OUT.forEach((row, i) => row.forEach((_, j) => sc.out.set(i, j, null))); sc.out.hide(); return; }
        const r = Math.floor((k - 1) / 3), c = (k - 1) % 3;
        sc.show(K, r, c, k);
      }, ctx);
    },
    notes: {
      objective: 'See the feature map fill in, position by position.',
      explain: 'Press Next: the window moves one column right; after three positions it drops one row. Each position is the same multiply-and-add with the same nine weights. Values: row 1: 0, 24, 25; row 2: 0, 25, 25; row 3: 0, 24, 25.',
      why: 'The feature map is large exactly where the wall meets the window (columns 2 and 3) and 0 over the uniform wall (column 1): the kernel has located the vertical edge.',
      experiments: ['Before each Next, ask learners to predict the value.', 'Ask: what would the output be if the image were flipped left-to-right? (Negative numbers: the kernel detects bright-left/dark-right only.)'],
      next: 'Your turn with other kernels.',
    },
  });

  /* 8 ─ convolution calculator */
  Deck.slide({
    id: 'c76-08', type: 'interactive-calculator', tag: 'Try it', title: 'Convolution calculator',
    subtitle: 'Pick a kernel and a window position.',
    objective: 'Explore how different kernels respond to the same image at different positions.',
    concepts: ['Convolution operation', 'Filters and kernels', 'Feature maps'],
    html: `
    <div class="row" style="gap:36px">
      <div style="flex:1.75"><svg viewBox="0 0 1500 520" style="width:100%"></svg></div>
      <div class="col">
        <div class="card" style="padding:14px 22px">
          <div class="calc"></div>
          <div class="readout"><div class="label">Kernel</div><div class="kn b" style="font-size:30px;color:var(--weight)"></div></div>
          <div class="readout" style="margin-top:6px"><div class="label">Output at this position</div><div class="v sum" style="font-size:52px;color:var(--act)"></div></div>
          <div class="btns" style="margin-top:8px"><button class="btn reset">Reset</button></div>
        </div>
      </div>
    </div>`,
    mount(body, ctx) {
      const sc = scene(body.querySelector('svg'));
      UI.controls(body.querySelector('.calc'), [
        { key: 'k', name: 'Kernel', hint: '1 vertical · 2 horizontal · 3 blur', min: 1, max: 3, step: 1, value: 1, color: 'weight', decimals: 0 },
        { key: 'r', name: 'Window row', min: 1, max: 3, step: 1, value: 1, color: 'input', decimals: 0 },
        { key: 'c', name: 'Window column', min: 1, max: 3, step: 1, value: 2, color: 'input', decimals: 0 },
      ], ctx, ({ k, r, c }) => {
        const kk = X.kernels[X.kernelList[Math.round(k) - 1]];
        const cell = sc.show(kk.K, Math.round(r) - 1, Math.round(c) - 1, 9);
        body.querySelector('.kn').textContent = kk.name; body.querySelector('.sum').textContent = sx(cell.sum);
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Different kernels → different features of the same image.',
      explain: 'Kernel 1 is the vertical-edge kernel. Kernel 2 (top row +1, bottom row −1) responds to horizontal changes: on this image, whose rows are nearly alike, it stays near 0 (−1 … 2). Kernel 3 (all ones) adds up the window: a blurred, brighter-is-bigger copy (78 on the wall, 28–29 near the window).',
      experiments: [
        'Kernel 1, row 1, column 1: window entirely on the wall → 0.',
        'Kernel 1, column 3: window across the boundary → 25.',
        'Kernel 2 anywhere: small values — no horizontal edge here.',
        'Kernel 3, column 1 versus column 3: 78 versus 29 — average brightness.',
      ],
      why: 'A CNN layer has many kernels (say 64), each producing its own feature map; training decides what each one detects.',
      next: 'Bigger steps: stride.',
    },
  });

  /* 9 ─ stride and padding */
  Deck.slide({
    id: 'c76-09', type: 'concept', title: 'Stride and padding change the output size',
    objective: 'Explain how stride skips positions and zero-padding adds a border, and compute the resulting feature maps.',
    concepts: ['Stride and padding', 'Feature maps'],
    html: `<svg viewBox="0 0 1500 560" style="width:100%"></svg>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const g1 = Plot.el('g', {}, svg);
      Plot.el('text', { x: 30, y: 40, 'font-size': 30, 'font-weight': 700, fill: Plot.INK, text: 'Stride 2: jump two pixels' }, g1);
      Plot.el('text', { x: 30, y: 110 + 5 * 62 + 40, 'font-size': 22, fill: Plot.MUTED, text: 'solid box: 1st position · dashed: 2nd' }, g1);
      const a = U.grid(g1, { x: 30, y: 110, M: IMG, cell: 62, kind: 'img' });
      a.box(0, 0, 3, 3); Plot.el('rect', { x: 30 + 2 * 62, y: 110, width: 3 * 62, height: 3 * 62, fill: 'none', stroke: Plot.C.grad[0], 'stroke-width': 4, 'stroke-dasharray': '10 7' }, g1);
      U.grid(g1, { x: 400, y: 172, M: X.stride2, cell: 72, kind: 'act', label: '2 × 2 output', lcolor: Plot.C.act[2] });
      const g2 = Plot.el('g', { 'data-step': 1 }, svg);
      Plot.el('text', { x: 720, y: 40, 'font-size': 30, 'font-weight': 700, fill: Plot.INK, text: 'Padding 1: a ring of zeros' }, g2);
      const padded = P.pad(IMG, 1);
      const b = U.grid(g2, { x: 720, y: 110, M: padded, cell: 46, kind: 'img', fs: 22 });
      padded.forEach((row, r) => row.forEach((_, c) => { if (r === 0 || c === 0 || r === 6 || c === 6) { b.cells[r][c].rect.setAttribute('fill', Plot.C.op[1]); b.cells[r][c].text.setAttribute('fill', Plot.MUTED); } }));
      U.grid(g2, { x: 1080, y: 110, M: X.padded, cell: 76, kind: 'act', label: '5 × 5 output', lcolor: Plot.C.act[2], fs: 24 });
      Plot.el('text', { x: 720, y: 110 + 7 * 46 + 44, 'font-size': 22, fill: Plot.MUTED, text: 'Grey ring = added zeros.' }, g2);
      Plot.el('text', { x: 720, y: 110 + 7 * 46 + 74, 'font-size': 22, fill: Plot.MUTED, text: 'The −17 and −26 come from' }, g2);
      Plot.el('text', { x: 720, y: 110 + 7 * 46 + 104, 'font-size': 22, fill: Plot.MUTED, text: 'that border, not from the photo.' }, g2);
    },
    notes: {
      objective: 'Two knobs on the window’s movement.',
      explain: 'Left: stride 2 — the window moves two pixels at a time (solid box, then dashed box), so only positions (1, 1), (1, 3), (3, 1), (3, 3) are used: output [[0, 25], [0, 25]]. Step 1, right: padding 1 adds a border of zeros (grey), so the kernel can sit centred on every original pixel: output 5 × 5, the same size as the input ("same" padding).',
      math: 'Stride s: positions 0, s, 2s, …. Padding p: p rings of zeros. Both feed the output-size formula on the next slide.',
      mistakes: 'Reading the large negative numbers in the first column of the padded output (−26) as an edge in the photo. They come from the artificial zero border: bright wall next to black padding. Padding keeps the size but can create border effects.',
      next: 'One formula for every case.',
    },
  });

  /* 10 ─ output-size formula + calculator */
  Deck.slide({
    id: 'c76-10', type: 'interactive-calculator', tag: 'Try it', title: 'The output-size formula',
    objective: 'Compute the output size of a convolution from input size, kernel size, padding and stride.',
    concepts: ['Stride and padding'],
    html: `
    <div class="row" style="gap:50px">
      <div class="col" style="flex:1.2">
        <div class="math-lg f0" style="margin:10px 0 20px"></div>
        <table class="data" style="font-size:28px;width:100%"><tr><th style="text-align:left">Symbol</th><th style="text-align:left">Meaning</th></tr>
          <tr><td style="text-align:left">n</td><td style="text-align:left">input side length</td></tr><tr><td style="text-align:left">k</td><td style="text-align:left">kernel side length</td></tr>
          <tr><td style="text-align:left">p</td><td style="text-align:left">padding (rings of zeros)</td></tr><tr><td style="text-align:left">s</td><td style="text-align:left">stride (step)</td></tr>
          <tr><td style="text-align:left">⌊ ⌋</td><td style="text-align:left">round down (floor)</td></tr></table>
      </div>
      <div class="col">
        <div class="card" style="padding:14px 22px"><div class="calc"></div>
          <div class="math-md work" style="margin:6px 0"></div>
          <div class="readout"><div class="label">Output size</div><div class="v osz" style="font-size:52px;color:var(--act)"></div></div>
          <p class="small muted fb" style="margin:4px 0 0"></p>
          <div class="btns" style="margin-top:6px"><button class="btn reset">Reset</button></div></div>
      </div>
    </div>`,
    mount(body, ctx) {
      Deck.tex(body.querySelector('.f0'), '\\text{out} = \\left\\lfloor \\dfrac{n + 2p - k}{s} \\right\\rfloor + 1');
      const L = X.calc;
      UI.controls(body.querySelector('.calc'), [
        { key: 'n', name: 'Input n', min: L.n[0], max: L.n[1], step: 1, value: 5, color: 'input', decimals: 0 },
        { key: 'k', name: 'Kernel k', min: L.k[0], max: L.k[1], step: 1, value: 3, color: 'weight', decimals: 0 },
        { key: 'p', name: 'Padding p', min: L.p[0], max: L.p[1], step: 1, value: 0, color: 'op', decimals: 0 },
        { key: 's', name: 'Stride s', min: L.s[0], max: L.s[1], step: 1, value: 1, color: 'grad', decimals: 0 },
      ], ctx, ({ n, k, p, s }) => {
        [n, k, p, s] = [n, k, p, s].map(Math.round);
        const fb = body.querySelector('.fb');
        if (n + 2 * p < k) { body.querySelector('.osz').textContent = '—'; Deck.tex(body.querySelector('.work'), `${n} + 2 \\cdot ${p} - ${k} < 0`); fb.textContent = 'The kernel does not fit inside the padded input.'; return; }
        const o = P.outSize(n, k, p, s);
        Deck.tex(body.querySelector('.work'), `\\left\\lfloor \\dfrac{${n} + ${2 * p} - ${k}}{${s}} \\right\\rfloor + 1 = \\lfloor ${S.fmt(o.span / s, 2)} \\rfloor + 1`);
        body.querySelector('.osz').textContent = `${o.size} × ${o.size}`;
        fb.textContent = o.exact ? 'The window fits exactly.' : 'Not exact: the last row and column of the input are never fully covered.';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'One formula covers every convolution and pooling layer.',
      explain: 'n + 2p is the padded width; minus k leaves the room the window can travel; divided by s is the number of steps; + 1 counts the starting position.',
      experiments: [
        'n 5, k 3, p 0, s 1 → 3 (our feature map).',
        's = 2 → ⌊2/2⌋ + 1 = 2.',
        'p = 1, s = 1 → 5: "same" size.',
        'n 32, k 5, p 0, s 1 → 28 (the classic LeNet first layer).',
        'n 6, k 3, s 2 → ⌊3/2⌋ + 1 = 2, not exact.',
      ],
      math: 'Verified by NN.part11.outSize; e.g. a 224-pixel photo with k = 3, p = 1, s = 2 gives ⌊223/2⌋ + 1 = 112.',
      next: 'Shrinking on purpose: pooling.',
    },
  });

  /* 11 ─ pooling */
  Deck.slide({
    id: 'c76-11', type: 'concept', title: 'Pooling: keep the strongest response',
    subtitle: '2 × 2 max pooling, stride 2, on a new example: a 4 × 4 feature map.',
    objective: 'Compute 2 × 2 max pooling and explain why it reduces size and adds tolerance to small shifts.',
    concepts: ['Pooling', 'Feature maps'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.3"><svg viewBox="0 0 900 430" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Each 2 × 2 block → its largest value.</p>
        <p class="lead" data-step="2">16 numbers → 4. No weights to learn.</p>
        <div class="statement" data-step="3" style="margin-top:20px">“Is there an edge somewhere here?” matters more than its exact pixel.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg'), cols = [Plot.C.input[0], Plot.C.pred[0], Plot.C.weight[0], Plot.C.grad[0]];
      const a = U.grid(svg, { x: 30, y: 60, M: X.fmap, cell: 84, kind: 'act', label: 'feature map (4 × 4)', lcolor: Plot.C.act[2] });
      [[0, 0], [0, 2], [2, 0], [2, 2]].forEach(([r, c], i) => Plot.el('rect', { x: a.x + c * 84 + 3, y: a.y + r * 84 + 3, width: 168 - 6, height: 168 - 6, fill: 'none', stroke: cols[i], 'stroke-width': 5, rx: 4 }, svg));
      U.op(svg, 440, 245, '→', 1);
      const b = U.grid(svg, { x: 560, y: 145, M: X.pool, cell: 96, kind: 'act', label: 'max pool (2 × 2)', lcolor: Plot.C.act[2], step: 1, fs: 34 });
      [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([r, c], i) => b.cells[r][c].rect.setAttribute('stroke', cols[i]));
    },
    notes: {
      objective: 'A fixed, weight-free summary step.',
      explain: 'Four coloured blocks; each becomes one number: max(0, 24, 2, 25) = 25; max(25, 1, 24, 0) = 25; max(0, 3, 1, 0) = 3; max(1, 22, 2, 26) = 26. Average pooling would give 12.75, 12.5, 1, 12.75 instead.',
      why: 'Pooling halves width and height (quarter of the numbers), so later layers see a wider area of the photo for the same kernel size, and a feature that moves by one pixel usually gives the same pooled value.',
      math: 'Output size with the same formula: ⌊(4 − 2)/2⌋ + 1 = 2. Pooling has no parameters; its gradient passes back only to the maximum in each block.',
      next: 'Why convolution needs so few weights.',
    },
  });

  /* 12 ─ parameter sharing compared */
  Deck.slide(T.compare({
    title: 'Local connections and shared weights',
    cols: ['', 'Dense layer', 'Convolution layer'],
    rows: [
      ['each output looks at', 'every pixel', 'a 3 × 3 neighbourhood (<b>local</b>)'],
      ['weights per position', 'different', 'the same nine (<b>shared</b>)'],
      ['5 × 5 patch → 9 outputs', `<b class="c-loss">25 × 9 + 9 = ${PR.dense}</b>`, `<b class="c-pred">3 × 3 + 1 = ${PR.conv}</b>`],
      ['photo 224 × 224 × 3 → 64', `<b class="c-loss">${PR.photoDense.toLocaleString("en-US")}</b>`, `<b class="c-pred">3 × 3 × 3 × 64 + 64 = ${PR.photoConv.toLocaleString("en-US")}</b>`],
      ['edge learned at', 'each position separately', 'once, found everywhere'],
    ],
    reveal: true,
    statement: 'Same weighted sum as a neuron — reused at every position of the image.',
    spec: {
      id: 'c76-12', objective: 'Compare the parameter counts of dense and convolution layers and explain local connectivity and parameter sharing.',
      concepts: ['Local connectivity and parameter sharing'],
      notes: {
        explain: 'One row per click. Our 3 × 3 output from a dense layer would need 234 parameters; the convolution needs 10 (9 weights + 1 bias) for the same output shape. For the photo, 64 kernels of size 3 × 3 × 3 (they span all three colour channels) plus 64 biases = 1,792, versus about 9.6 million.',
        math: 'Convolution parameters = k × k × C_in × C_out + C_out (NN.part11.convParams), independent of the image size.',
        why: 'The assumption built in: a useful pattern (an edge, a corner, a window) is useful wherever it appears. This is called translation equivariance: shift the image, and the feature map shifts with it.',
        next: 'Putting the pieces together.',
      },
    },
  }));

  /* 13 ─ CNN architecture */
  Deck.slide({
    id: 'c76-13', type: 'architecture-diagram', title: 'A CNN: from pixels to a price',
    objective: 'Describe a typical CNN architecture as alternating convolution and pooling layers followed by dense layers.',
    concepts: ['CNN architecture'],
    html: `<svg viewBox="0 0 1600 470" style="width:100%"></svg>
      <div class="statement" data-step="4" style="margin-top:10px">Early layers find edges; later layers combine them into windows, roofs, rooms.</div>`,
    mount(body) {
      const nodes = [
        { id: 'i', x: 120, label: 'Photo', sub: '224 × 224 × 3', color: 'input', step: 0 },
        { id: 'c1', x: 390, label: 'Conv + ReLU', sub: '32 kernels 3 × 3', color: 'weight', step: 1 },
        { id: 'p1', x: 650, label: 'Pool', sub: '÷ 2', color: 'act', step: 1 },
        { id: 'c2', x: 910, label: 'Conv + ReLU', sub: '64 kernels', color: 'weight', step: 2 },
        { id: 'p2', x: 1170, label: 'Pool → flatten', sub: 'one long vector', color: 'act', step: 2 },
        { id: 'd', x: 1440, label: 'Dense', sub: 'price (₹ lakh)', color: 'pred', step: 3 },
      ].map((n) => Object.assign(n, { y: 170, w: 220, h: 120, fs: 28, sfs: 22 }));
      Plot.flow(body.querySelector('svg'), { nodes, edges: nodes.slice(1).map((n, i) => ({ from: nodes[i].id, to: n.id, step: n.step })) });
      const svg = body.querySelector('svg');
      [['feature extraction', 390, 1170, 1], ['prediction', 1440, 1440, 3]].forEach(([t, a, b, st]) => {
        const g = Plot.el('g', { 'data-step': st }, svg);
        Plot.el('path', { d: `M${a - 110},275 L${a - 110},295 L${b + 110},295 L${b + 110},275`, fill: 'none', stroke: Plot.MUTED, 'stroke-width': 2 }, g);
        Plot.el('text', { x: (a + b) / 2, y: 335, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 600, fill: Plot.MUTED, text: t }, g);
      });
    },
    notes: {
      objective: 'Where the pieces sit in a real network.',
      explain: 'Step 1: a convolution layer with 32 kernels (each produces one feature map; ReLU is applied to each cell) and a pooling layer. Step 2: a second block whose kernels look at the 32 feature maps at once. Step 3: flatten the final maps into one vector and use the dense layers of Parts 6–9 — here a regression output for the price (Chapter 63).',
      why: 'Everything you learned still applies: forward propagation, MSE loss, backpropagation (the gradient of a shared weight is the sum of its gradients at every position), Adam, regularization.',
      math: 'Sizes shrink through pooling (224 → 112 → 56 …) while the number of channels grows (3 → 32 → 64 …).',
      next: 'A common belief.',
    },
  });

  /* 14 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Who designs the kernels?',
    myth: 'Engineers write edge, corner and window detectors by hand, like our +1 / −1 kernel.',
    fact: 'The kernel entries are <b>weights</b>: they start random and are <b>learned by gradient descent</b>, exactly like every other weight.',
    why: 'We wrote one kernel by hand only to see what a kernel can detect. Trained first-layer kernels often do end up looking like edge detectors — nobody told them to.',
    spec: {
      id: 'c76-14', objective: 'Recognise that convolution kernels are learned parameters, not hand-designed filters.',
      notes: { explain: 'Belief, fact, then the reason.', ask: 'How is ∂L/∂K computed for a kernel used at nine positions? (Sum the gradient contributions from all nine positions — the chain rule with a shared weight.)', next: 'Check.' },
    },
  }));

  /* 15 ─ knowledge check */
  const CK = X.check;
  Deck.slide(T.check({
    question: `A ${CK.n} × ${CK.n} image, a ${CK.k} × ${CK.k} kernel, padding ${CK.p}, stride ${CK.s}.<br>What is the size of the feature map? How many parameters does one such kernel have (with its bias)?`,
    prompt: 'Use out = ⌊(n + 2p − k) ÷ s⌋ + 1. A kernel has one weight per cell, plus one bias.',
    answer: `<div class="math-sm" style="line-height:1.8">\\(\\left\\lfloor \\dfrac{${CK.n} + 2 \\times ${CK.p} - ${CK.k}}{${CK.s}} \\right\\rfloor + 1 = \\lfloor ${(CK.n + 2 * CK.p - CK.k) / CK.s} \\rfloor + 1 = \\mathbf{${CK.out}}\\)<br>feature map ${CK.out} × ${CK.out}<br>\\(${CK.k} \\times ${CK.k} + 1 = \\mathbf{${CK.k * CK.k + 1}}\\) parameters</div>`,
    spec: {
      id: 'c76-15', objective: 'Apply the output-size formula and count kernel parameters independently.',
      notes: { expect: '3 × 3 output; 10 parameters.', mistakes: 'Forgetting the + 1 (answer 2). Counting one weight per output cell.', next: 'Vocabulary.' },
    },
  }));

  /* 16 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['a photo as numbers', 'image, channels', '\\(I\\ \\ (n \\times n \\times C)\\)', 'c-input', 'this chapter'],
      ['the small window of weights', 'kernel, filter', '\\(K\\ \\ (k \\times k)\\)', 'c-weight', 'this chapter'],
      ['multiply and add at each position', 'convolution', '\\(\\sum I_{r+i,\\,c+j}\\,K_{i,j} + b\\)', 'c-act', 'this chapter'],
      ['step size / border of zeros', 'stride / padding', '\\(s,\\ p\\)', '', 'this chapter'],
      ['strongest in each block', 'max pooling', '<span style="font-family:var(--font)">max over 2 × 2</span>', 'c-act', 'this chapter'],
      ['same weights everywhere', 'parameter sharing', '\\(k \\cdot k \\cdot C_{\\text{in}} \\cdot C_{\\text{out}} + C_{\\text{out}}\\)', 'c-pred', 'this chapter'],
    ],
    spec: { id: 'c76-16', objective: 'Map story words to CNN terminology and symbols.', notes: { explain: 'One row per click.', next: 'Summary.' } },
  }));

  /* 17 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 76 in four takeaways',
    lines: [
      { h: 'Images are grids', d: 'position matters', c: 'input' },
      { h: 'Multiply, then add', d: 'one window at a time: 24', c: 'weight' },
      { h: '⌊(n + 2p − k)/s⌋ + 1', d: 'stride and padding set the size', c: 'act' },
      { h: 'Share the weights', d: '10 parameters instead of 234', c: 'pred' },
    ],
    next: { num: 77, title: 'Recurrent neural networks', text: 'From grids to sequences: Ravi’s monthly prices, read one month at a time with a memory.' },
    spec: {
      id: 'c76-17', objective: 'Consolidate the chapter and preview Chapter 77.',
      notes: { explain: 'Reveal the takeaways.', ask: '"What does a CNN assume about images that a dense network does not?" (Local patterns matter, wherever they appear.)', next: 'Chapter 77: sequences.' },
    },
  }));
})();

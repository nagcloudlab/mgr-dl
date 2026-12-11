(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Other architectures worth knowing' });
  Deck.slide(T.opener({ question: 'What else should you recognise after the major families?', notes: { time: '15 s', say: 'Chapter 12: specialised architectures and how real systems combine them.' } }));
  {
    let g = box(40, 200, 150, 90, { t: 'x', c: C.data }) + arr(194, 245, 280, 245) + box(284, 200, 230, 90, { t: 'conv + ReLU', c: C.ai }) + arr(518, 245, 590, 245, 'ai') + box(594, 200, 230, 90, { t: 'conv', c: C.ai }) + arr(828, 245, 910, 245, 'ai');
    g += node(960, 245, 44, '+', { c: C.ok, size: 40 }) + arr(1006, 245, 1090, 245, 'ok') + box(1094, 200, 150, 90, { t: 'out', c: C.ok });
    g += `<g${st(1)}><path class="ar ok" d="M115 196V90H960V196" style="fill:none;stroke-width:4" marker-end="url(#dg-h-ok)"/>${txt(540, 70, 'skip connection: add the input back', { size: 28, w: 600, fill: C.ok })}</g>`;
    g += `<g${st(2)}>${txt(640, 390, 'ordinary block: y = F(x)      residual block: y = F(x) + x', { size: 28, w: 600, fill: C.navy })}${txt(640, 440, '∂y/∂x = ∂F(x)/∂x + 1: the “+ 1” is a direct gradient path', { size: 28, w: 600, fill: C.ok })}${txt(640, 486, 'so 50, 101 or 152 layers still train', { size: 26, w: 500, fill: C.muted })}</g>`;
    Deck.slide(T.diagram({ title: 'ResNet: add the input back', svg: SVG(1280, 520, g, 'Residual block'),
      notes: { time: '3 min', say: 'Deeper used to mean worse: training stalled. ResNet (2015) fixed it with one line of maths.', explain: 'Part 1’s vanishing gradients: multiplying many small slopes kills the signal. The identity shortcut adds 1 to the local slope, so the gradient can pass through even if F’s slope is tiny. Residual connections are now everywhere, including every Transformer block.' } }));
  }
  {
    const W = 1600, H = 600; let g = '';
    const xs = [170, 370, 570, 800], ys = [80, 200, 320, 440], ws = [220, 170, 120, 100], lab = ['image', '½ size', '¼', '⅛'];
    [0, 1, 2, 3].forEach((i) => { g += box(xs[i] - ws[i] / 2, ys[i], ws[i], 80, { t: lab[i], c: C.ai, size: 26, r: 10 }); if (i) g += arr(xs[i - 1] + 30, ys[i - 1] + 84, xs[i] - 20, ys[i] - 4, 'ai'); });
    const xr = [1430, 1230, 1030], rl = ['mask', '½ size', '¼'];
    [0, 1, 2].forEach((i) => { g += box(xr[i] - ws[i] / 2, ys[i], ws[i], 80, { t: rl[i], c: C.ok, size: 26, r: 10 }); });
    g += arr(850, ys[3] + 20, xr[2] - 30, ys[2] + 84, 'ok') + arr(xr[2] + 30, ys[2] - 4, xr[1] - 40, ys[1] + 84, 'ok') + arr(xr[1] + 40, ys[1] - 4, xr[0] - 40, ys[0] + 84, 'ok');
    g += `<g${st(1)}>${[0, 1, 2].map((i) => arr(xs[i] + ws[i] / 2 + 6, ys[i] + 40, xr[i] - ws[i] / 2 - 8, ys[i] + 40, 'data')).join('')}${txt(800, 186, 'skip links carry fine detail across', { size: 26, w: 600, fill: C.data })}</g>`;
    g += txt(330, 580, 'encoder: what is it?', { size: 28, w: 600, fill: C.ai }) + txt(1270, 580, 'decoder: where exactly?', { size: 28, w: 600, fill: C.ok });
    Deck.slide(T.diagram({ title: 'U-Net: a CNN shaped like a U', svg: SVG(W, H, g, 'U-Net'),
      notes: { time: '2 min', say: 'Squeeze down to understand, expand back up to draw a full-size mask.', explain: 'Built in 2015 for medical scans, where data is scarce and every pixel matters. The skip links give the decoder sharp detail. The same shape is the denoiser inside most diffusion models.' } }));
  }
  {
    const W = 1500, H = 560, n = 8, xs = Array.from({ length: n }, (_, i) => 160 + i * 170), ys = [480, 350, 220, 90]; let g = '';
    const D = [1, 2, 4];
    ys.forEach((y, l) => xs.forEach((x, t) => { g += `<circle cx="${x}" cy="${y}" r="20" style="fill:#fff;stroke:${l ? C.ai : C.data};stroke-width:3"${st(l)}/>`; }));
    D.forEach((d, l) => xs.forEach((x, t) => { if (t >= d) { const on = t === n - 1 || (l === 1 && (t === 7 || t === 5)) || (l === 0 && [7, 6, 5, 4, 3, 2, 1].includes(t));
      g += `<g${st(l + 1)}><line x1="${xs[t - d]}" y1="${ys[l] - 20}" x2="${x}" y2="${ys[l + 1] + 20}" style="stroke:${C.faint};stroke-width:2"/><line x1="${x}" y1="${ys[l] - 20}" x2="${x}" y2="${ys[l + 1] + 20}" style="stroke:${C.faint};stroke-width:2"/></g>`; } }));
    ['input', 'dilation 1', 'dilation 2', 'dilation 4'].forEach((t, l) => { g += txt(40, ys[l] + 8, t, { a: 'start', size: 22, w: 600, fill: l ? C.ai : C.data, step: l }); });
    g += `<g${st(4)}><circle cx="${xs[7]}" cy="${ys[3]}" r="24" style="fill:${C.ok};opacity:.9"/>${txt(xs[7] - 40, ys[3] - 40, 'sees all 8 past steps, none of the future', { a: 'end', size: 26, w: 600, fill: C.ok })}</g>`;
    Deck.slide(T.diagram({ title: 'TCN: convolutions over time, no recurrence', svg: SVG(W, H, g, 'Temporal convolutional network'),
      notes: { time: '2 min', say: 'Each layer is a 1-D convolution that only looks backwards (causal). Click by click, the gaps double: 1, 2, 4.', explain: 'Temporal convolutional network. Dilation lets three small layers cover 8 time steps; more layers grow the window exponentially. All time steps compute in parallel, unlike an RNN. A strong alternative to LSTMs for forecasting.' } }));
  }
  NT.rows(({
    title: 'More names you will meet',
    cols: ['Architecture', 'Category', 'When to use'],
    rows: [['Mixture of Experts', 'conditional computation', 'huge models that run only a few experts per input'], ['State-space model', 'sequence modelling', 'efficient processing of long sequences'], ['Physics-informed NN', 'scientific ML', 'problems constrained by physical equations'], ['Self-organising map', 'unsupervised learning', 'clustering and visualisation'], ['Hopfield network', 'associative memory', 'retrieving stored patterns'], ['Spiking neural network', 'neuromorphic computing', 'event-based, low-power computation']],
    reveal: true,
    notes: { time: '3 min', say: 'Learn these after the major families. Recognise the names; you rarely need them first.', explain: 'Mixture of experts matters most today: many frontier language models use it to grow parameters without growing the work per token. Mamba is the best-known state-space model.' },
  }));
  Deck.slide(T.process({
    title: 'Transfer learning: start from a pretrained network',
    steps: [{ h: 'Pretrain', d: 'someone trains on millions of images or texts', icon: 'globe', kind: 'data' }, { h: 'Download', d: 'ResNet, ViT, BERT, Llama…', icon: 'cloud' }, { h: 'Replace the head', d: 'new output layer for your classes', icon: 'tool', kind: 'ai' }, { h: 'Fine-tune', d: 'train on your 2,000 cheque images', icon: 'gear', kind: 'ctl' }, { h: 'Validate', d: 'check on held-out images', icon: 'check', kind: 'ok' }],
    next: { label: 'Rule of thumb', title: 'Pretrained first', text: 'With little data, a fine-tuned pretrained model almost always beats one trained from scratch.' },
    notes: { time: '2 min', say: 'This is how most real projects start today.', explain: 'Early layers learn general features (edges, word meanings) that transfer. Only the last layers need your data. Foundation models push this further: one big pretrained model, adapted to many jobs.' },
  }));
  NT.rows(({
    title: 'Real systems mix families',
    cols: ['System', 'Families inside'],
    rows: [['Photo captioning', 'CNN or ViT encoder + Transformer decoder'], ['Stable Diffusion', 'Transformer text encoder + U-Net + VAE'], ['Video activity recognition', 'CNN per frame + LSTM or Transformer over time'], ['Speech recognition (Whisper)', 'CNN front-end + Transformer'], ['Molecule property prediction', 'GNN + MLP head']],
    reveal: true,
    notes: { time: '2 min', say: 'Families are building blocks, not rivals.', explain: 'The pattern: a family that fits each data shape becomes an encoder; their outputs are joined; an MLP or a Transformer makes the final decision.' },
  }));
})();

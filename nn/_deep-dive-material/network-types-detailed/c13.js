(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Choosing a network' });
  Deck.slide(T.define({
    title: 'Three questions before choosing',
    term: 'Start from the problem', icon: 'target', def: 'Look at the data and the objective, not at the newest model name.',
    points: ['<b>What kind of data do I have?</b> Rows, images, sequences, text, a graph?', '<b>What relationships must the network learn?</b> Between features, neighbours, time steps, words, entities?', '<b>What output do I want?</b> A number, a class, a reconstruction, a similarity, a new example?'],
    caption: 'Then check the limits: how much labelled data, compute and speed you have, and whether a pretrained model exists.',
    notes: { time: '2 min', say: 'Three questions, in this order.', explain: 'The data and relationships pick the architecture; the output picks the final activation and the loss.' },
  }));
  Deck.slide(T.opener({ question: 'Given a new problem, where do you start?', notes: { time: '15 s', say: 'Chapter 13: putting it all together.' } }));
  {
    const W = 1720, H = 620; let g = '';
    g += box(660, 20, 400, 84, { t: 'Create new data?', c: C.navy, size: 30 });
    g += `<g${st(1)}>${arr(760, 108, 330, 176, 'ok')}${txt(520, 130, 'yes', { size: 24, w: 600, fill: C.ok })}${box(60, 180, 520, 130, { t: 'Generate', sub: 'diffusion · GAN · VAE · decoder Transformer', c: C.ok, size: 30, ssize: 22 })}</g>`;
    g += `<g${st(2)}>${arr(960, 108, 1230, 176, 'data')}${txt(1130, 130, 'no: predict, detect, compare', { a: 'start', size: 24, w: 600, fill: C.data })}${box(980, 180, 520, 90, { t: 'What does one example look like?', c: C.data, size: 28 })}</g>`;
    const L = [['features', 'MLP'], ['image', 'CNN / ViT'], ['sequence', 'LSTM / GRU / TCN'], ['text', 'Transformer'], ['graph', 'GNN'], ['normal only', 'autoencoder'], ['a pair', 'Siamese']];
    L.forEach(([a, b], i) => { const x = 14 + i * 244;
      g += `<g${st(3 + Math.floor(i / 2))}>${arr(1240, 274, x + 115, 446, 'data')}${box(x, 450, 230, 130, { t: a, sub: b, c: C.ai, size: 27, ssize: 22 })}</g>`; });
    Deck.slide(T.diagram({ title: 'An architecture selection guide', svg: SVG(W, H, g, 'Decision tree for choosing a network'),
      notes: { time: '4 min', say: 'Generating or not? Then: what does one example look like?', explain: 'Starting candidates, not absolute rules. “Normal only” means you only have examples of normal behaviour: reconstruct and flag deviations. “A pair” means the task is to compare two inputs.' } }));
  }
  const DC = [
    ['Predict house prices', 'MLP', 'The relationship is mainly between fixed-size numerical features.', ['numerical property features', 'a continuous value', 'ReLU hidden layers, linear output', 'MSE or MAE']],
    ['Recognise handwritten digits', 'CNN', 'Local spatial patterns such as edges and curves identify digits.', ['image tensor', '10 class probabilities', 'ReLU hidden layers, softmax output', 'categorical cross-entropy']],
    ['Forecast server CPU utilisation', 'LSTM / GRU / TCN', 'The order and evolution of earlier observations matter.', ['a window of historical metrics', 'future CPU utilisation', 'gates or ReLU, linear output', 'MSE or MAE']],
    ['Build an intelligent chatbot', 'Decoder-only Transformer', 'Attention builds context-aware representations of tokens.', ['a sequence of token IDs', 'a next-token distribution', 'GELU or SwiGLU, output logits', 'token-level cross-entropy']],
    ['Detect fraud across linked accounts', 'GNN', 'Relationships between accounts and entities carry the signal.', ['graph nodes, edges, features', 'node or transaction risk score', 'ReLU hidden layers, sigmoid output', 'binary cross-entropy']],
    ['Detect unusual infrastructure metrics', 'Autoencoder', 'Trained on healthy patterns, it rebuilds anomalies badly.', ['normalised metric vectors or windows', 'the reconstructed input', 'ReLU hidden, suitable output', 'reconstruction MSE']],
    ['Verify two signatures', 'Siamese network', 'Compare learned representations rather than assign fixed identities.', ['two signature images', 'a similarity or distance', 'shared CNN encoder', 'contrastive or other metric loss']],
    ['Generate images from text', 'Conditional diffusion model', 'A learned reverse-noising process creates new samples.', ['random noise + text conditioning', 'a generated image', 'architecture-specific (SiLU, GELU)', 'noise-prediction MSE']],
  ];
  DC.forEach(([task, arch, why, d], i) => NT.rows(({
    title: `Design card ${i + 1} of 8: ${task}`,
    intro: `<b class="c-ai" style="font-size:40px">${arch}</b><br>${why}`,
    cols: ['Design decision', 'Typical configuration'],
    rows: [['Input', d[0]], ['Expected output', d[1]], ['Activation functions', d[2]], ['Loss function', d[3]]],
    reveal: true,
    notes: { time: '2 min', ask: 'Before revealing: what output, activation and loss would you pick?', explain: 'The architecture follows the data; the output activation and loss follow the output type: linear + MSE for numbers, softmax + cross-entropy for classes, sigmoid + binary cross-entropy for yes/no.' },
  })));

  Deck.slide(T.interactive({
    title: 'Try it: the network chooser',
    html: `<div class="live"><div class="ctls"><div class="note" style="margin-bottom:6px">One example is…</div><div class="c-shape"></div><div class="note" style="margin:18px 0 6px">The job is…</div><div class="c-job"></div><div class="note" style="margin:18px 0 6px">Labelled data</div><div class="c-data"></div></div><div class="c-out" style="height:100%;display:flex;flex-direction:column;justify-content:center;gap:22px"></div></div>`,
    mount(body, ctx) {
      const s = { shape: 'row', job: 'predict', data: 'little' };
      const pick = () => {
        let fam, why, alt;
        if (s.job === 'generate') { fam = s.shape === 'text' ? 'Decoder Transformer (GPT-style)' : s.shape === 'image' ? 'Diffusion model' : 'VAE or GAN'; why = 'You want new examples, not a prediction.'; alt = s.shape === 'image' ? 'GAN if it must run in real time' : 'Use a pretrained generator'; }
        else if (s.job === 'pair') { fam = 'Siamese network'; why = 'Two inputs through one shared encoder; compare the embeddings.'; alt = 'Pretrained embedding model + cosine similarity'; }
        else if (s.job === 'odd') { fam = 'Autoencoder'; why = 'Learn “normal” from unlabelled data, flag what it cannot rebuild.'; alt = 'Isolation forest for small tables'; }
        else { const M = { row: ['Gradient-boosted trees, then MLP', 'Tables: trees are strong; MLP for large or mixed data.', 'MLP with embeddings'], image: ['CNN (fine-tuned ResNet or EfficientNet)', 'Built for grids: shared filters, few weights.', 'Vision Transformer with lots of data'], seq: ['LSTM, GRU or TCN', 'Order and evolution matter; compact and streaming-friendly.', 'Transformer for long sequences'], text: ['Pretrained Transformer (BERT-style)', 'Attention links words far apart.', 'Fine-tune or prompt a large model'], graph: ['GNN (GraphSAGE or GAT)', 'Learns from neighbours via message passing.', 'Hand-made graph features + trees'] }[s.shape]; [fam, why, alt] = M; }
        const warn = s.data === 'little' ? 'Little data: start from a pretrained model, or a simpler non-neural baseline.' : 'Plenty of data: training a larger model is realistic.';
        body.querySelector('.c-out').innerHTML = `<div class="tag ai" style="font-size:40px;padding:22px 30px">${fam}</div><div style="font-size:28px">${why}</div><div style="font-size:26px;color:${C.muted}">Also consider: ${alt}</div><div class="tag ${s.data === 'little' ? 'ctl' : 'ok'}" style="font-size:24px">${warn}</div>`; };
      UI.choice(body.querySelector('.c-shape'), [{ key: 'row', label: 'Row' }, { key: 'image', label: 'Image' }, { key: 'seq', label: 'Sequence' }, { key: 'text', label: 'Text' }, { key: 'graph', label: 'Graph' }], ctx, (k) => { s.shape = k; pick(); }, 'shape');
      UI.choice(body.querySelector('.c-job'), [{ key: 'predict', label: 'Predict' }, { key: 'odd', label: 'Find odd ones' }, { key: 'pair', label: 'Compare two' }, { key: 'generate', label: 'Generate' }], ctx, (k) => { s.job = k; pick(); }, 'job');
      UI.choice(body.querySelector('.c-data'), [{ key: 'little', label: 'Little' }, { key: 'lots', label: 'Lots' }], ctx, (k) => { s.data = k; pick(); }, 'data');
      return {};
    },
    notes: { time: '5 min', demo: 'Ask the room for a problem, then click through it. Try: cheque digits (image, predict); complaint emails (text, predict); server metrics (row, find odd ones); signatures (image, compare two); synthetic cheques (image, generate).', explain: 'A starting point, not an oracle. The real test is a validation score against a simple baseline.' },
  }));
  {
    const W = 1700, H = 640, cx = 850, cy = 320;
    const U = [['Loan eligibility', 'MLP', 'features'], ['Cheque image reading', 'CNN', 'spatial patterns'], ['Transaction forecasting', 'LSTM / TCN', 'temporal patterns'], ['Support assistant', 'Transformer', 'language'], ['Fraud ring detection', 'GNN', 'linked entities'], ['Infrastructure anomalies', 'Autoencoder', 'deviation from normal'], ['Signature verification', 'Siamese', 'similarity'], ['Synthetic document images', 'Diffusion / GAN', 'generation']];
    let g = box(cx - 150, cy - 60, 300, 120, { t: 'One bank', sub: 'eight learning problems', c: C.navy, size: 34 });
    U.forEach(([t, a, r], i) => { const ang = -Math.PI / 2 + i * Math.PI / 4, x = cx + Math.cos(ang) * 600, y = cy + Math.sin(ang) * 240;
      g += `<g${st(i + 1)}>${line(cx + Math.cos(ang) * 170, cy + Math.sin(ang) * 70, x - Math.cos(ang) * 150, y - Math.sin(ang) * 50, { c: C.faint })}${box(x - 185, y - 52, 370, 104, { t: a, sub: t, c: [C.data, C.ai, C.ctl, C.ok][i % 4], size: 28, ssize: 22 })}</g>`; });
    Deck.slide(T.diagram({ title: 'One domain, eight networks: an AI-powered bank', svg: SVG(W, H, g, 'Eight networks in one banking platform'),
      notes: { time: '3 min', say: 'One spoke per click. We do not force every requirement into one type of network.', explain: 'Each model is chosen by its specific learning problem: features → MLP, cheque images → CNN, volumes over time → LSTM/TCN, conversations → Transformer, linked accounts and devices → GNN, healthy-only server data → autoencoder, signature pairs → Siamese, synthetic training documents → diffusion or GAN.' } }));
  }
  Deck.slide(T.misconception({
    title: 'Myth: the newest network is always best',
    myth: 'Use a Transformer for everything; older families are obsolete.',
    fact: 'The best model fits the data, the amount of data and the limits. Trees still win many tables, CNNs many small vision tasks, GRUs many sensor streams.',
    notes: { time: '1 min', say: 'Always compare with a simple baseline.', explain: 'A Transformer trained from scratch on 2,000 rows will usually lose to gradient-boosted trees. Newer is better only when its assumptions and data needs fit your problem.' },
  }));
})();

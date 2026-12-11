(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'The big picture' });
  Deck.slide(T.opener({ question: 'After thirteen architectures: what actually changed, and what never did?', notes: { time: '15 s', say: 'Chapter 14: the big picture.' } }));
  {
    const F = ['Trainable weights', 'Weighted transformations', 'Nonlinear activations', 'Forward pass', 'Loss function', 'Backpropagation', 'Gradient-based optimisation', 'Architecture hyperparameters'], A = ['MLP', 'CNN', 'LSTM', 'Transformer', 'GNN'];
    const W = 1500, H = 600, x0 = 520, cw = 190, rh = 62; let g = '';
    A.forEach((a, j) => { g += txt(x0 + j * cw + cw / 2, 40, a, { size: 28, w: 600, fill: C.ai }); });
    F.forEach((f, i) => { const y = 70 + i * rh; g += `<g${st(i + 1)}>${txt(x0 - 30, y + 40, f, { a: 'end', size: 27, w: 500 })}${A.map((_, j) => `<rect x="${x0 + j * cw + 10}" y="${y + 6}" width="${cw - 20}" height="${rh - 12}" rx="10" style="fill:#EAF5EE"/>` + txt(x0 + j * cw + cw / 2, y + 42, '✓', { size: 30, w: 600, fill: C.ok })).join('')}</g>`; });
    Deck.slide(T.diagram({ title: 'Do the fundamentals change? No.', svg: SVG(W, H, g, 'Fundamentals shared by every architecture'),
      notes: { time: '2 min', say: 'One row per click. Every column is all ticks.', explain: 'Everything from Part 1 applies to every architecture. What changes is how the computation is organised. That is why Part 1 was the foundation, not a detour.' } }));
  }
  NT.rows({
    title: 'What changes: the extra hyperparameters',
    cols: ['Architecture', 'Important extra hyperparameters'],
    rows: [['MLP', 'hidden layers, neurons per layer'], ['CNN', 'filter count, kernel size, stride, padding'], ['LSTM', 'memory units, recurrent layers'], ['Transformer', 'embedding size, attention heads, blocks, context length'], ['GNN', 'message-passing layers, aggregation'], ['Diffusion', 'noise schedule, denoiser, sampling steps']],
    notes: { time: '1 min per slide', say: 'One card per click.', explain: 'Learning rate, batch size, epochs and the optimiser apply to all of them, as in Part 1.' },
  });
  const PATH = [['ANN / MLP', 'neurons, nonlinearity, training', 'layers'], ['CNN', 'filters, feature maps, pooling', 'grid'], ['ResNet', 'deep networks, residual connections', 'layers'], ['RNN', 'sequences, backprop through time', 'clock'], ['LSTM and GRU', 'gates, cell state, long memory', 'memory'], ['Autoencoder', 'compression, latent space', 'vector'], ['Embeddings', 'vectors and semantic similarity', 'vector'], ['Attention', 'query, key, value', 'eye'], ['Transformer', 'multi-head attention, blocks', 'layers'], ['BERT, GPT, T5', 'encoder, decoder, encoder-decoder', 'chat'], ['Large language models', 'tokens, pretraining, fine-tuning', 'model'], ['Generative models', 'GAN, VAE, diffusion', 'spark'], ['Advanced', 'GNN, MoE, state-space, multimodal', 'link']];
  [[0, 5], [5, 9], [9, 13]].forEach(([a, b], k) => Deck.slide(T.process({
    title: `Learning path, zero to generative AI · ${k + 1} of 3`,
    steps: PATH.slice(a, b).map(([h, d, icon], i) => ({ h: `${String(a + i + 1).padStart(2, '0')} · ${h}`, d, icon, kind: ['data', 'ai', 'ctl', 'ok', 'fail'][(a + i) % 5] })),
    notes: { time: '1 min', say: 'A recommended order: each step builds on the previous one.', explain: 'The next deep dive should be CNNs from zero: convolution maths, filters, feature maps, stride, padding, pooling, channels, layered CNNs, forward pass, backprop, image classification.' },
  })));
  const MM = [['MLP', 'learn from features', 'data'], ['CNN', 'learn from neighbourhoods', 'ai'], ['RNN', 'learn from sequences', 'ctl'], ['LSTM', 'learn what to remember', 'ok'], ['Transformer', 'learn what to attend to', 'fail'], ['Autoencoder', 'learn compact representations', 'data'], ['GNN', 'learn from relationships', 'ai'], ['Siamese', 'learn similarities', 'ctl'], ['GAN', 'learn through competition', 'ok'], ['Diffusion', 'learn to reverse noise', 'fail']];
  [MM.slice(0, 5), MM.slice(5)].forEach((part, k) => Deck.slide(grid({
    title: `The final mental model · ${k + 1} of 2`, cols: 1,
    items: part.map(([t, sub, kind], i) => ({ t: `${t}: ${sub}`, kind, step: i + 1 })),
    notes: { time: '1 min', say: 'One line per architecture. If students remember one slide, make it this pair.', explain: 'We choose an architecture from the structure of the data, the relationships to learn and the objective of the model.' },
  })));
  Deck.slide(T.terminology({ title: 'Words to keep', terms: ['Inductive bias', 'Convolution', 'Weight sharing', 'Hidden state', 'Gate', 'Attention', 'Latent space', 'Message passing', 'Siamese network', 'Discriminator', 'Diffusion', 'Transfer learning'], cols: 4,
    notes: { time: '2 min', say: 'One per click. Press G any time for the full glossary.', explain: 'Tiles come from the deck glossary.' } }));
  Deck.slide(T.summary({
    items: [
      { h: 'Same neuron and training; the wiring fits the data' },
      { h: 'Features: MLP · Images: CNN · Sequences: LSTM, GRU, TCN' },
      { h: 'Text: Transformer · Graphs: GNN' },
      { h: 'Normal only: autoencoder · Pairs: Siamese' },
      { h: 'Generate: diffusion, GAN, VAE, decoder Transformer' },
      { h: 'Start pretrained; beat a simple baseline' },
    ],
    notes: { time: '2 min', say: 'Six takeaways, one per click.', next: 'Questions.' },
  }));
  Deck.slide(T.end({ kicker: 'Complete', title: 'Questions?', lead: 'Choose the architecture from the structure of the data, the relationships to learn and the output you need.', character: { name: 'hand-up', h: 300 }, notes: { time: '—', say: 'Thank the room. Next: CNNs from zero to advanced.' } }));
})();

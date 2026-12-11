(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'The map' });
  Deck.slide(grid({
    title: 'Seven families of popular networks', cols: 4,
    items: [['Feedforward', 'Perceptron · MLP · DNN', 'data'], ['Convolutional', 'CNN · ResNet · U-Net', 'ai'], ['Sequential', 'RNN · LSTM · GRU · TCN', 'ctl'], ['Attention', 'Transformer · BERT · GPT · ViT', 'ok'], ['Graph', 'GNN · GCN · GAT', 'fail'], ['Representation', 'Autoencoder · Siamese', 'data'], ['Generative', 'GAN · VAE · Diffusion', 'ai']].map(([t, sub, kind], i) => ({ t, sub, kind, step: i + 1 })),
    notes: { time: '2 min', say: 'One family per click. A practical taxonomy: the families overlap; they are not mutually exclusive.', explain: 'A diffusion model contains a U-Net (convolutional) and a Transformer text encoder, so one system can sit in three boxes.' },
  }));
  Deck.slide(grid({
    title: 'Decode the acronyms · 1 of 2', cols: 3,
    items: [
      { t: 'MLP', sub: 'Multilayer Perceptron', kind: 'data', step: 1 },
      { t: 'CNN', sub: 'Convolutional Neural Network', kind: 'ai', step: 2 },
      { t: 'RNN', sub: 'Recurrent Neural Network', kind: 'ctl', step: 3 },
      { t: 'LSTM', sub: 'Long Short-Term Memory', kind: 'ok', step: 4 },
      { t: 'GRU', sub: 'Gated Recurrent Unit', kind: 'data', step: 5 },
      { t: 'TCN', sub: 'Temporal Convolutional Network', kind: 'ai', step: 6 },
    ],
    notes: { time: '1 min', say: 'Say each full name aloud once; the alphabet soup stops being scary.', ask: 'Which of these have you already heard of?' },
  }));
  Deck.slide(grid({
    title: 'Decode the acronyms · 2 of 2', cols: 3,
    items: [
      { t: 'GNN', sub: 'Graph Neural Network', kind: 'data', step: 1 },
      { t: 'GAN', sub: 'Generative Adversarial Network', kind: 'ai', step: 2 },
      { t: 'VAE', sub: 'Variational Autoencoder', kind: 'ctl', step: 3 },
      { t: 'ViT', sub: 'Vision Transformer', kind: 'ok', step: 4 },
      { t: 'GPT', sub: 'Generative Pre-trained Transformer', kind: 'data', step: 5 },
      { t: 'BERT', sub: 'Bidirectional Encoder Representations from Transformers', kind: 'ai', step: 6 },
    ],
    notes: { time: '1 min', say: 'Say each full name aloud once; the alphabet soup stops being scary.', ask: 'Which of these have you already heard of?' },
  }));
  Deck.slide(T.define({
    title: 'Words often mixed up · 1 of 4: ANN',
    term: 'Artificial neural network', icon: 'layers', def: 'The umbrella term: any artificial neural network.',
    points: ['<b>Covers:</b> every network in this deck', '<b>Use it when:</b> you mean “neural network” in general'],
    notes: { time: '30 s', say: 'One label per slide; students mix these up constantly.', ask: 'Is a CNN a DNN? Yes, if it is deep.' },
  }));
  Deck.slide(T.define({
    title: 'Words often mixed up · 2 of 4: DNN',
    term: 'Deep neural network', icon: 'layers', def: 'Any network with multiple learned layers.',
    points: ['<b>Examples:</b> a 10-layer MLP, a deep CNN', '<b>Says:</b> how deep, not how it is wired'],
    notes: { time: '30 s', say: 'One label per slide; students mix these up constantly.', ask: 'Is a CNN a DNN? Yes, if it is deep.' },
  }));
  Deck.slide(T.define({
    title: 'Words often mixed up · 3 of 4: CNN, RNN, Transformer',
    term: 'Architectures', icon: 'flow', def: 'A particular way of wiring the computation.',
    points: ['<b>Examples:</b> ResNet, LSTM, GPT', '<b>Says:</b> how neurons are connected'],
    notes: { time: '30 s', say: 'One label per slide; students mix these up constantly.', ask: 'Is a CNN a DNN? Yes, if it is deep.' },
  }));
  Deck.slide(T.define({
    title: 'Words often mixed up · 4 of 4: Autoencoder, GAN, diffusion',
    term: 'Model types', icon: 'spark', def: 'A way of learning or generating; can use any architecture inside.',
    points: ['<b>Example:</b> a GAN built from CNNs', '<b>Says:</b> what the model is trained to do'],
    caption: 'So a deep CNN is both a CNN and a DNN: the labels describe different things.',
    notes: { time: '30 s', say: 'One label per slide; students mix these up constantly.', ask: 'Is a CNN a DNN? Yes, if it is deep.' },
  }));
  Deck.slide(grid({
    title: 'Each family builds in an assumption', cols: 1,
    items: [
      { t: 'Every architecture assumes something about the data', sub: 'before it sees a single example', kind: 'data', step: 1 },
      { t: 'Experts call it the inductive bias', kind: 'ai', step: 2 },
      { t: 'Right assumption = head start', sub: 'less data, faster training, better results', kind: 'ok', step: 3 },
    ],
    notes: { time: '1 min', say: 'Next four slides: one assumption each.', explain: 'Inductive bias: the built-in preferences that help a model generalise.' },
  }));
  Deck.slide(T.define({
    title: 'Built-in assumption · 1 of 4: MLP',
    term: 'MLP assumes', icon: 'target', def: 'None: every input connects to every neuron.',
    points: ['<b>Why it helps:</b> flexible, but needs lots of data to find structure', '<b>If the assumption is wrong:</b> the network wastes data or misses the pattern'],
    notes: { time: '30 s', say: 'Experts call this the inductive bias: what the wiring assumes before it sees any data.', explain: 'The right assumption is a head start. Less assumption (Transformer) needs more data to make up for it.' },
  }));
  Deck.slide(T.define({
    title: 'Built-in assumption · 2 of 4: CNN',
    term: 'CNN assumes', icon: 'target', def: 'Nearby pixels belong together; a pattern means the same anywhere.',
    points: ['<b>Why it helps:</b> far fewer weights; works on any image size', '<b>If the assumption is wrong:</b> the network wastes data or misses the pattern'],
    notes: { time: '30 s', say: 'Experts call this the inductive bias: what the wiring assumes before it sees any data.', explain: 'The right assumption is a head start. Less assumption (Transformer) needs more data to make up for it.' },
  }));
  Deck.slide(T.define({
    title: 'Built-in assumption · 3 of 4: RNN and LSTM',
    term: 'RNN and LSTM assumes', icon: 'target', def: 'Order matters; the past shapes the present.',
    points: ['<b>Why it helps:</b> handles sequences of any length', '<b>If the assumption is wrong:</b> the network wastes data or misses the pattern'],
    notes: { time: '30 s', say: 'Experts call this the inductive bias: what the wiring assumes before it sees any data.', explain: 'The right assumption is a head start. Less assumption (Transformer) needs more data to make up for it.' },
  }));
  Deck.slide(T.define({
    title: 'Built-in assumption · 4 of 4: Transformer',
    term: 'Transformer assumes', icon: 'target', def: 'Anything may relate to anything; learn which.',
    points: ['<b>Why it helps:</b> long-range links, trains in parallel, but needs more data', '<b>If the assumption is wrong:</b> the network wastes data or misses the pattern'],
    notes: { time: '30 s', say: 'Experts call this the inductive bias: what the wiring assumes before it sees any data.', explain: 'The right assumption is a head start. Less assumption (Transformer) needs more data to make up for it.' },
  }));
})();

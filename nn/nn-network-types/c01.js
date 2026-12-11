(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Why so many networks?' });
  Deck.slide(T.title({
    title: 'Neural network architectures:<br>which one, when',
    notes: { time: '1 min', say: 'Part 1 built the engine: one neuron, layers, backprop. Today: the whole range of vehicles built from that engine, and when to drive which.', next: 'The roadmap.' },
  }));
  Deck.slide(T.agenda({
    title: 'Today in 45 minutes',
    items: [{ h: 'Why so many networks?', d: 'data decides', now: true }, { h: 'The map', d: 'seven families' }, { h: 'Features and grids', d: 'MLP, CNN' }, { h: 'Sequences', d: 'RNN, LSTM, GRU, TCN' }, { h: 'Attention', d: 'Transformer' }, { h: 'Relationships and representations', d: 'GNN, autoencoder, Siamese' }, { h: 'Generative', d: 'GAN, VAE, diffusion' }, { h: 'Choosing', d: 'guide, quiz, one bank' }, { h: 'Wrap-up', d: 'and what comes next' }],
    notes: { time: '30 s', say: 'Not how each network works inside: that comes in deep-dive sessions. Today is the map and the decision.', next: 'A quick check of what you already use.' },
  }));
  Deck.slide(T.opener({ question: 'How many neural network architectures have you used since you woke up?', notes: { time: '15 s', say: 'Let them guess. Most say zero or one.' } }));
  Deck.slide(grid({
    title: 'You used several before breakfast', cols: 4,
    items: [['Face unlock', 'CNN + Siamese', 'data'], ['ChatGPT, Claude, Gemini', 'Transformer', 'ai'], ['Google Maps arrival time', 'graph neural network', 'ctl'], ['Midjourney, DALL·E', 'diffusion model', 'ok'], ['Keyboard next word', 'LSTM, now Transformers', 'fail'], ['Card-fraud alert', 'autoencoder, GNN, MLP', 'data'], ['YouTube, Netflix picks', 'MLP + embeddings', 'ai'], ['Photo upscaling, filters', 'GAN', 'ctl']].map(([t, sub, kind], i) => ({ t, sub, kind, step: i + 1 })),
    notes: { time: '2 min', say: 'One tile per click. Ask the room to raise a hand for each one they used today.', explain: 'Eight products, at least seven different architectures. None of them is “just a neural network”: each was chosen for its kind of data.' },
  }));
  Deck.slide(grid({
    title: 'Same neuron, different wiring', cols: 1,
    items: [
      { t: 'Every architecture is built from the neuron you know', sub: 'weighted sum + bias + activation', kind: 'data', step: 1 },
      { t: 'Training never changes', sub: 'loss, backprop, gradient descent: identical everywhere', kind: 'ok', step: 2 },
      { t: 'What changes: how the neurons are connected', kind: 'ai', step: 3 },
      { t: 'The wiring matches the data', sub: 'features · neighbouring pixels · time steps · words · linked entities', kind: 'ctl', step: 4 },
    ],
    notes: { time: '1 min', say: 'Four points, one per click.', explain: 'If an MLP can in principle approximate any function, why specialise? Because the right wiring needs far less data and compute to learn the right thing.' },
  }));

  Deck.slide(T.translate({
    title: 'Four problems, four kinds of relationship',
    left: 'Problem', right: 'Relationship → architecture',
    rows: [
      { icon: 'building', from: 'Predict a house price', to: 'MLP', d: 'independent numerical features' },
      { icon: 'eye', from: 'Recognise a handwritten digit', to: 'CNN', d: 'spatial relationships' },
      { icon: 'pulse', from: 'Forecast electricity consumption', to: 'LSTM, TCN', d: 'temporal relationships' },
      { icon: 'chat', from: 'Understand a sentence', to: 'Transformer', d: 'contextual relationships' },
    ],
    notes: { time: '2 min', say: 'One row per click. Ask: what relationship must the network learn?', explain: 'These are starting candidates, not laws. The rest of the deck explains why each fits.' },
  }));
  Deck.slide(T.translate({
    title: 'Four more: detect, generate, compare',
    left: 'Problem', right: 'Relationship → architecture',
    rows: [
      { icon: 'bank', from: 'Detect a fraud ring of accounts', to: 'GNN', d: 'relationships between entities' },
      { icon: 'alert', from: 'Detect unusual machine behaviour', to: 'Autoencoder', d: 'learned normal patterns' },
      { icon: 'spark', from: 'Generate realistic images', to: 'Diffusion, GAN', d: 'the data distribution' },
      { icon: 'user', from: 'Find similar faces', to: 'Siamese network', d: 'similarity between representations' },
    ],
    notes: { time: '2 min', say: 'Together with the last slide: eight problems, eight starting architectures.', explain: 'The autoencoder needs no labels, the generators create rather than predict, and the Siamese network compares two inputs rather than classifying one.' },
  }));  {
    const W = 1760, H = 580, Y0 = 300;
    const ev = [[1958, 'Perceptron', 'one neuron'], [1986, 'Backpropagation', 'trains many layers'], [1997, 'LSTM', 'long memory'], [1998, 'LeNet', 'CNN reads digits'], [2012, 'AlexNet', 'deep CNN wins ImageNet'], [2014, 'GAN · GRU', 'generators, simpler gates'], [2015, 'ResNet · U-Net', 'very deep, skip links'], [2017, 'Transformer', '“Attention is all you need”'], [2020, 'ViT · Diffusion', 'images as tokens; denoising'], [2022, 'ChatGPT · Stable Diffusion', 'generative AI goes public']];
    let g = `<line x1="40" y1="${Y0}" x2="${W - 40}" y2="${Y0}" style="stroke:${C.navy};stroke-width:3"/>`;
    ev.forEach(([y, h, d], i) => { const up = i % 2 === 0, ty = up ? Y0 - 150 + (i % 4 === 0 ? -60 : 0) : Y0 + 110 + (i % 4 === 1 ? 70 : 0), x = 200 + i * 151;
      g += `<g${st(i + 1)}><line x1="${x}" y1="${Y0}" x2="${x}" y2="${up ? ty + 30 : ty - 36}" style="stroke:${C.faint};stroke-width:2"/><circle cx="${x}" cy="${Y0}" r="10" style="fill:${C.ai}"/>${txt(x, ty, y + ' · ' + h, { size: 25, w: 600, fill: C.navy })}${txt(x, ty + 28, d, { size: 23, w: 500, fill: C.muted })}</g>`; });
    Deck.slide(T.diagram({
      title: 'Sixty-five years in ten steps',
      svg: SVG(W, H, g, 'Timeline of neural network families'),
      notes: { time: '2 min', say: 'One milestone per click. Notice the pace after 2012: data and GPUs arrived.', explain: 'Most ideas are old; they became practical when large datasets and GPU computing made training deep networks feasible. Today many systems combine families.' },
    }));
  }
})();

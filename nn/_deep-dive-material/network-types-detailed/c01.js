(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'The landscape' });
  Deck.slide(T.title({
    title: 'Network architectures:<br>which one, when',
    notes: { time: '1 min', say: 'Part 1 was the engine. Part 2 is the range of vehicles built from it.', next: 'The roadmap.' },
  }));
  Deck.slide(T.agenda({
    title: 'The roadmap',
    items: [
      { h: 'The landscape', d: 'data decides the architecture', now: true }, { h: 'MLP', d: 'learn from features' }, { h: 'CNN', d: 'learn from neighbourhoods' },
      { h: 'RNN', d: 'learn from sequences' }, { h: 'LSTM and GRU', d: 'learn what to remember' }, { h: 'Transformer', d: 'learn what to attend to' },
      { h: 'Autoencoder', d: 'learn compact representations' }, { h: 'GNN', d: 'learn from relationships' }, { h: 'Siamese network', d: 'learn similarities' },
      { h: 'GAN and VAE', d: 'learn to generate' }, { h: 'Diffusion', d: 'learn to reverse noise' }, { h: 'Other architectures', d: 'ResNet, U-Net, TCN, MoE…' },
      { h: 'Choosing a network', d: 'selector, design cards, a bank' }, { h: 'The big picture', d: 'what changes, what never does' },
    ],
    notes: { time: '1 min', say: 'Fourteen chapters. Each architecture chapter follows one pattern: why we need it, how it works, a worked example, when to use it.', next: 'The central question.' },
  }));
  Deck.slide(T.opener({ question: 'If an MLP can approximate any function, why invent CNNs, RNNs and Transformers?', notes: { time: '15 s', say: 'Chapter 1: the landscape.' } }));
  Deck.slide(T.statement({
    title: 'Same neuron, different wiring',
    big: 'Every architecture reuses the neuron from Part 1. <span class="c-ai">What changes is how neurons are organised, connected and used.</span>',
    sub: 'The organisation matches the relationships hidden in the data: between features, neighbouring pixels, time steps, words or connected entities.', subStep: 1,
    notes: { time: '1 min', say: 'Weighted sum, bias, activation, loss, backprop, gradient descent: all unchanged.', explain: 'A CNN shares weights across an image; an RNN reuses weights across time; a Transformer lets every token attend to every other. Training is the same loop.' },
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
  }));
  Deck.slide(grid({
    title: 'Seven families of popular networks', cols: 4,
    items: [['Feedforward', 'Perceptron · MLP · DNN', 'data'], ['Convolutional', 'CNN · ResNet · U-Net', 'ai'], ['Sequential', 'RNN · LSTM · GRU · TCN', 'ctl'], ['Attention', 'Transformer · BERT · GPT · ViT', 'ok'], ['Graph', 'GNN · GCN · GAT', 'fail'], ['Representation', 'Autoencoder · Siamese', 'data'], ['Generative', 'GAN · VAE · Diffusion', 'ai']].map(([t, sub, kind], i) => ({ t, sub, kind, step: i + 1 })),
    notes: { time: '2 min', say: 'One family per click. A practical taxonomy: the families overlap; they are not mutually exclusive.', explain: 'A diffusion model contains a U-Net (convolutional) and a Transformer text encoder, so one system can sit in three boxes.' },
  }));

  NT.rows(({
    title: 'Four words that are often mixed up',
    cols: ['Term', 'What it describes', 'Example'],
    rows: [['ANN', 'the umbrella term: any artificial neural network', 'all of this deck'], ['DNN', 'any network with multiple learned layers', 'a 10-layer MLP, a deep CNN'], ['CNN, RNN, Transformer', 'a particular computational architecture', 'ResNet, LSTM, GPT'], ['Autoencoder, GAN, diffusion', 'a model structure or a way of learning or generating; can use any architecture inside', 'a CNN-based GAN']],
    reveal: true,
    statement: 'So a deep CNN is both a CNN and a DNN. The labels describe different things.',
    notes: { time: '2 min', say: 'Students often ask “is a CNN a DNN?” Yes, if it is deep.', explain: 'Architecture labels say how computation is wired. Model-type labels such as GAN say how the networks are trained or combined.' },
  }));
  NT.rows(({
    title: 'Each family builds in an assumption',
    intro: 'Experts call this the <b>inductive bias</b>: what the wiring assumes before it sees any data.',
    cols: ['Family', 'Built-in assumption', 'Why it helps'],
    rows: [
      ['MLP', 'none: every input relates to every neuron', 'flexible, but needs lots of data for structure'],
      ['CNN', 'nearby pixels belong together; a pattern means the same anywhere', 'far fewer weights; works on any image size'],
      ['RNN / LSTM', 'order matters; the past shapes the present', 'handles sequences of any length'],
      ['Transformer', 'anything may relate to anything; learn which', 'long-range links, trains in parallel'],
    ],
    reveal: true,
    notes: { time: '3 min', say: 'The right assumption is a head start: the network does not have to learn the structure from scratch.', explain: 'A wrong assumption hurts: a CNN on a shuffled table, or an RNN on an unordered set. Less assumption (Transformer) needs more data to make up for it.' },
  }));
  {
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

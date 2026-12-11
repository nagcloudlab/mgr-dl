(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Wrap-up' });
  {
    const F = ['Trainable weights', 'Weighted transformations', 'Nonlinear activations', 'Forward pass', 'Loss function', 'Backpropagation', 'Gradient-based optimisation', 'Architecture hyperparameters'], A = ['MLP', 'CNN', 'LSTM', 'Transformer', 'GNN'];
    const W = 1500, H = 600, x0 = 520, cw = 190, rh = 62; let g = '';
    A.forEach((a, j) => { g += txt(x0 + j * cw + cw / 2, 40, a, { size: 28, w: 600, fill: C.ai }); });
    F.forEach((f, i) => { const y = 70 + i * rh; g += `<g${st(i + 1)}>${txt(x0 - 30, y + 40, f, { a: 'end', size: 27, w: 500 })}${A.map((_, j) => `<rect x="${x0 + j * cw + 10}" y="${y + 6}" width="${cw - 20}" height="${rh - 12}" rx="10" style="fill:#EAF5EE"/>` + txt(x0 + j * cw + cw / 2, y + 42, '✓', { size: 30, w: 600, fill: C.ok })).join('')}</g>`; });
    Deck.slide(T.diagram({ title: 'Do the fundamentals change? No.', svg: SVG(W, H, g, 'Fundamentals shared by every architecture'),
      notes: { time: '2 min', say: 'One row per click. Every column is all ticks.', explain: 'Everything from Part 1 applies to every architecture. What changes is how the computation is organised. That is why Part 1 was the foundation, not a detour.' } }));
  }
  const MM = [['MLP', 'learn from features', 'data'], ['CNN', 'learn from neighbourhoods', 'ai'], ['RNN', 'learn from sequences', 'ctl'], ['LSTM', 'learn what to remember', 'ok'], ['Transformer', 'learn what to attend to', 'fail'], ['Autoencoder', 'learn compact representations', 'data'], ['GNN', 'learn from relationships', 'ai'], ['Siamese', 'learn similarities', 'ctl'], ['GAN', 'learn through competition', 'ok'], ['Diffusion', 'learn to reverse noise', 'fail']];
  [MM.slice(0, 5), MM.slice(5)].forEach((part, k) => Deck.slide(grid({
    title: `The final mental model · ${k + 1} of 2`, cols: 1,
    items: part.map(([t, sub, kind], i) => ({ t: `${t}: ${sub}`, kind, step: i + 1 })),
    notes: { time: '1 min', say: 'One line per architecture. If students remember one slide, make it this pair.', explain: 'We choose an architecture from the structure of the data, the relationships to learn and the objective of the model.' },
  })));
  Deck.slide(T.process({
    title: 'Coming next: three deep dives',
    steps: [{ h: 'Deep dive 1 · RNN and LSTM', d: 'hidden state, backprop through time, vanishing gradients, gates', icon: 'memory', kind: 'ctl' }, { h: 'Deep dive 2 · Transformer', d: 'attention, Q/K/V, positional encoding, the block, GPT and BERT', icon: 'eye', kind: 'ai' }, { h: 'Deep dive 3 · GAN', d: 'generator vs discriminator, unstable training, mode collapse', icon: 'spark', kind: 'ok' }],
    next: { label: 'Before then', title: 'Spot them in the wild', text: 'Pick one app you use, guess its architecture and why. Bring it to the next session.' },
    notes: { time: '1 min', say: 'Today was the map. The next sessions open three of the boxes.', explain: 'The order matters: RNN and LSTM show why attention was needed; Transformers power generative text; GANs open generative images.' },
  }));
  Deck.slide(T.terminology({ title: 'Words to keep', terms: ['MLP', 'CNN', 'RNN', 'LSTM', 'Transformer', 'GNN', 'Autoencoder', 'Siamese network', 'GAN', 'VAE', 'Diffusion', 'Inductive bias'], cols: 4,
    notes: { time: '1 min', say: 'One per click. Press G any time for the full glossary.', explain: 'Tiles come from the deck glossary.' } }));
  Deck.slide(T.summary({
    items: [
      { h: 'Same neuron and training; the wiring fits the data' },
      { h: 'Features: MLP (or trees) · Images: CNN' },
      { h: 'Sequences: LSTM, GRU, TCN · Text: Transformer' },
      { h: 'Graphs: GNN · Normal only: autoencoder · Pairs: Siamese' },
      { h: 'Generate: diffusion, GAN, VAE, decoder Transformer' },
      { h: 'Start pretrained; beat a simple baseline' },
    ],
    notes: { time: '1 min', say: 'Six takeaways, one per click.', next: 'Questions.' },
  }));
  Deck.slide(T.end({ kicker: 'Complete', title: 'Questions?', lead: 'Look at the data first. Its shape picks the family; the job picks the output.', character: { name: 'hand-up', h: 300 }, notes: { time: '—', say: 'Thank the room. Next session: RNN and LSTM.' } }));
})();

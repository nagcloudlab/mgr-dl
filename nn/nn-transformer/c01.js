(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Why attention?' });
  Deck.slide(T.title({
    title: 'Transformers:<br>the engine of modern AI',
    notes: { time: '1 min', say: 'Deep dive 2 of 3. Last session: RNNs read one step at a time. Today: the architecture that reads everything at once, and powers ChatGPT, Claude and Gemini.', next: 'The roadmap.' },
  }));
  Deck.slide(T.agenda({
    title: 'Today in 60 minutes',
    items: [{ h: 'Why attention?', d: 'the RNN bottleneck', now: true }, { h: 'Text → numbers', d: 'tokens, embeddings, positions' }, { h: 'Attention', d: 'Q, K, V and softmax' }, { h: 'The Transformer block', d: 'stack, train, predict' }, { h: 'Three families', d: 'encoder, decoder, both' }, { h: 'In practice', d: 'cost, fine-tuning, code' }, { h: 'Wrap-up', d: 'and GANs next' }],
    notes: { time: '30 s', say: 'We build it piece by piece. By the end you can draw a Transformer from memory.', next: 'Where you have already met one.' },
  }));
  Deck.slide(T.opener({ question: 'How can a model read a whole document at once?', notes: { time: '15 s', say: 'Remind them: an RNN reads word by word, carrying a memory.' } }));
  Deck.slide(grid({
    title: 'You use Transformers every day', cols: 3,
    items: [
      { t: 'ChatGPT, Claude, Gemini', sub: 'chat and writing', kind: 'ai', step: 1 },
      { t: 'Google Search', sub: 'BERT reads your query', kind: 'data', step: 2 },
      { t: 'Google Translate', sub: 'any language pair', kind: 'ok', step: 3 },
      { t: 'GitHub Copilot', sub: 'writes code', kind: 'ctl', step: 4 },
      { t: 'Whisper', sub: 'speech to text', kind: 'fail', step: 5 },
      { t: 'AlphaFold 2', sub: 'protein shapes', kind: 'ai', step: 6 },
    ],
    notes: { time: '1 min', say: 'Six products, one architecture. Ask for hands: who used one of these today?', explain: 'Text, code, speech and even proteins: the same building block works on any kind of sequence.' },
  }));
  Deck.slide(grid({
    title: 'Two problems with RNNs', cols: 1,
    items: [
      { t: 'Memory fades over long distances', sub: 'even an LSTM struggles across a whole document', kind: 'fail', step: 1 },
      { t: 'Slow: step 5 must wait for step 4', sub: 'GPUs can do thousands of things at once, but sit idle', kind: 'ctl', step: 2 },
      { t: 'The Transformer fixes both', sub: 'every word looks at every word directly, all at the same time', kind: 'ok', step: 3 },
    ],
    notes: { time: '1 min', say: 'Recap of last session, in two lines.', explain: 'The parallelism is why Transformers could be trained on the whole internet. An RNN of the same size would take far longer.' },
  }));
  const S = ['The', 'bank', 'approved', 'loan', 'because', 'customer', 'good', 'credit'];
  {
    const W = 1600, H = 580, xs = S.map((_, i) => 110 + i * 195); let g = '';
    const row = (y) => S.map((w, i) => box(xs[i] - 82, y, 164, 64, { t: w, c: i === 2 || i === 7 ? C.ai : C.navy, size: 26 })).join('');
    g += txt(40, 50, 'RNN: information hops word by word', { a: 'start', size: 28, w: 600, fill: C.fail }) + row(80);
    for (let i = 2; i < 7; i++) g += arr(xs[i] + 84, 112, xs[i + 1] - 86, 112, 'fail', 1);
    g += `<g${st(1)}>${txt(xs[4] + 100, 190, '5 hops: the link fades, and must be computed in order', { size: 26, fill: C.fail })}</g>`;
    g += `<g${st(2)}>${txt(40, 290, 'Attention: every word looks at every word directly', { a: 'start', size: 28, w: 600, fill: C.ok })}${row(320)}${arr(xs[7], 388, xs[2], 390, 'ok', null, [(xs[2] + xs[7]) / 2, 500])}${txt(xs[4] + 100, 560, '1 step, and all words are processed in parallel', { size: 26, fill: C.ok })}</g>`;
    Deck.slide(T.diagram({ title: 'One hop instead of five', svg: SVG(W, H, g, 'Sequential hops versus direct attention'),
      notes: { time: '2 min', say: 'Why did the bank approve? The credit score. In an RNN that link travels through every word in between.', explain: 'Attention connects any two positions in one step, and processes all positions at once.' } }));
  }
  Deck.slide(T.stats({
    title: 'From one paper to everywhere',
    items: [{ v: '2017', l: '“Attention Is All You Need”', d: 'Google: the Transformer paper', kind: 'data' }, { v: '2018', l: 'BERT and GPT-1', d: 'pretrain once, reuse everywhere', kind: 'ai' }, { v: '2022', l: 'ChatGPT', d: 'about 100 million users in two months', kind: 'ok' }],
    notes: { time: '1 min', say: 'Five years from a research paper to the fastest-growing app of its time.', explain: 'The original paper was about translation. Nobody then expected the same block to power chatbots, code assistants and image models.' },
  }));
})();

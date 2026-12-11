(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'The Transformer block' });
  {
    const W = 1400, H = 700; let g = '';
    g += box(60, 620, 420, 70, { t: 'tokens + positions', c: C.data, size: 26 }) + arr(270, 616, 270, 546);
    g += `<rect x="30" y="80" width="480" height="510" rx="20" style="fill:#F8FAFC;stroke:${C.ai};stroke-width:3;stroke-dasharray:10 8"/>` + txt(270, 60, 'Transformer block  × N', { size: 28, w: 600, fill: C.ai });
    g += box(90, 462, 360, 80, { t: 'multi-head attention', c: C.ai, size: 28, step: 1 }) + arr(270, 458, 270, 418, 'ai', 1) + box(90, 350, 360, 64, { t: 'add & normalise', c: C.muted, size: 26, step: 1 });
    g += arr(270, 346, 270, 306, 'ok', 2) + box(90, 226, 360, 76, { t: 'feed-forward (MLP)', c: C.ok, size: 28, step: 2 }) + arr(270, 222, 270, 184, 'ok', 2) + box(90, 116, 360, 64, { t: 'add & normalise', c: C.muted, size: 26, step: 2 });
    g += `<g${st(3)}><path class="ar ok" d="M270 572H490V382H454" style="fill:none" marker-end="url(#dg-h-ok)"/><path class="ar ok" d="M270 326H490V148H454" style="fill:none" marker-end="url(#dg-h-ok)"/></g>`;
    g += `<g${st(1)}>${txt(960, 200, '1. attention: tokens share information', { size: 30, w: 600, fill: C.ai })}</g><g${st(2)}>${txt(960, 280, '2. MLP: each token thinks on its own', { size: 30, w: 600, fill: C.ok })}</g><g${st(3)}>${txt(960, 360, '3. skip links + normalising:', { size: 30, w: 600, fill: C.muted })}${txt(960, 402, 'deep stacks still train', { size: 30, w: 600, fill: C.muted })}</g><g${st(4)}>${txt(960, 500, 'repeat the block N times', { size: 30, w: 600, fill: C.navy })}</g>`;
    Deck.slide(T.diagram({ title: 'One block, stacked many times', svg: SVG(W, H, g, 'Transformer block'),
      notes: { time: '3 min', say: 'Two sub-layers, each wrapped with a skip connection and normalisation. Then repeat.', explain: 'Nothing exotic: the MLP is the Part 1 network, applied to each token. The skip connection is the ResNet trick: add the input back so gradients flow through deep stacks.' } }));
  }
  Deck.slide(grid({
    title: 'Four ingredients, all of which you know', cols: 2,
    items: [
      { t: 'Attention', sub: 'new today: tokens look at each other', kind: 'ai', step: 1 },
      { t: 'MLP (feed-forward)', sub: 'Part 1: weighted sums + activation', kind: 'ok', step: 2 },
      { t: 'Skip connection', sub: 'from ResNet: add the input back', kind: 'data', step: 3 },
      { t: 'Normalisation', sub: 'keeps the numbers in a stable range', kind: 'ctl', step: 4 },
    ],
    notes: { time: '1 min', say: 'Only one ingredient is new. The rest is what you already learned.', explain: 'Layer normalisation rescales each token’s vector to mean 0 and spread 1, which keeps training stable.' },
  }));
  Deck.slide(T.stats({
    title: 'How big? Stack the block',
    items: [{ v: '12', l: 'blocks in BERT-base', d: '110 million parameters', kind: 'data' }, { v: '96', l: 'blocks in GPT-3', d: '175 billion parameters', kind: 'ai' }, { v: '2,048', l: 'tokens of context in GPT-3', d: 'today’s models: up to a million', kind: 'ok' }],
    notes: { time: '1 min', say: 'Same block. The only difference is how many and how wide.', explain: 'Parameter counts for recent frontier models are mostly not published; GPT-3 (2020) is a well-documented reference point.' },
  }));
  Deck.slide(T.nextToken({
    title: 'Training: guess the next token',
    prefix: 'The bank approved the loan because the customer had a good credit',
    options: [{ t: 'score', p: 82 }, { t: 'history', p: 11 }, { t: 'card', p: 5 }, { t: 'banana', p: 0.1 }],
    pick: 0,
    caption: 'Wrong guess → loss → backprop. Repeat over trillions of tokens.',
    notes: { time: '2 min', say: 'Click 1: the model’s probabilities. Click 2: the pick. Click 3: how it learns.', explain: 'Illustrative probabilities. The label is free: the next word in real text. That is why these models can learn from the whole internet without hand labelling.' },
  }));
  {
    const Wd = ['The', 'cat', 'sat', 'down'], s = 110, x0 = 230, y0 = 90; let g = '';
    Wd.forEach((w, i) => { g += txt(x0 + i * s + s / 2, 60, w, { size: 28, w: 600 }) + txt(x0 - 20, y0 + i * s + s / 2 + 10, w, { a: 'end', size: 28, w: 600 }); });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const ok = c <= r;
      g += `<g${st(ok ? r + 1 : 5)}><rect x="${x0 + c * s + 4}" y="${y0 + r * s + 4}" width="${s - 8}" height="${s - 8}" rx="10" style="fill:${ok ? '#EAF5EE' : '#F1F2F4'};stroke:${ok ? C.ok : C.faint};stroke-width:3"/>${txt(x0 + c * s + s / 2, y0 + r * s + s / 2 + 12, ok ? '✓' : '✕', { size: 34, w: 600, fill: ok ? C.ok : C.muted })}</g>`; }
    Deck.slide(side({
      title: 'The causal mask: no peeking at the future',
      hero: SVG(700, 560, g, 'Causal attention mask'),
      points: [{ t: 'Row: the token that is looking', step: 1 }, { t: '“sat” may look at The, cat, sat', kind: 'ok', step: 3 }, { t: 'Never at “down”: that is the answer', kind: 'fail', step: 5 }, { t: 'This is what lets a decoder generate', kind: 'ai', step: 5 }],
      sideW: 560,
      notes: { time: '2 min', say: 'One row per click, then the blocked cells.', explain: 'Without the mask, predicting the next word would be cheating: the model could just read it. With the mask, all positions still train in parallel.' },
    }));
  }
  Deck.slide(T.process({
    title: 'Generating text: one token at a time',
    steps: [{ h: 'Read the prompt', d: '“Write a haiku about rain”', icon: 'chat', kind: 'data' }, { h: 'Predict the next token', d: 'probabilities over the whole vocabulary', icon: 'model', kind: 'ai' }, { h: 'Pick one and append it', d: 'most likely, or sampled for variety', icon: 'check', kind: 'ok' }, { h: 'Repeat until done', d: 'the new token becomes part of the input', icon: 'flow', kind: 'ctl' }],
    notes: { time: '1 min', say: 'That is all ChatGPT does: next token, again and again.', explain: 'Training is parallel, but generation is sequential: each token waits for the previous one. That is why long answers take time to stream.' },
  }));
})();

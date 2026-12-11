(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Text → numbers' });
  Deck.slide(T.tokens({
    title: 'Step 1: cut the text into tokens',
    pieces: ['Transform', 'ers', ' read', ' every', ' token', ' at', ' once', '!'],
    count: '8 tokens',
    caption: 'A token is a word or a piece of a word: about ¾ of an English word on average.',
    notes: { time: '1 min', say: 'Click 1: the cut. Rare or long words split into pieces; common words stay whole.', explain: 'Splits shown are illustrative; each model has its own tokenizer with a vocabulary of roughly 30,000 to 200,000 pieces. Pricing and context limits are counted in tokens.' },
  }));
  {
    const p = plot({ W: 1000, H: 620, xmin: 0, xmax: 10, ymin: 0, ymax: 10, xstep: 2, ystep: 2, xt: 'dimension 1', yt: 'dimension 2' });
    const P = [['man', 2, 7, C.data], ['woman', 2, 3, C.data], ['king', 7, 7, C.ai], ['queen', 7, 3, C.ai], ['banana', 9, 9.4, C.muted]];
    let g = P.map(([w, x, y, c], i) => `<g${st(i < 4 ? Math.floor(i / 2) : 2)}>${p.dot(x, y, { color: c, r: 12 })}${p.label(x, y, w, { a: 'start', dx: 18, dy: -14, color: c })}</g>`).join('');
    g += `<g${st(3)}>${arr(p.X(2), p.Y(7) + 16, p.X(2), p.Y(3) - 18, 'ok')}${arr(p.X(7), p.Y(7) + 16, p.X(7), p.Y(3) - 18, 'ok')}</g>`;
    Deck.slide(side({
      title: 'Step 2: each token becomes a vector',
      hero: p.svg(g, 'Word embeddings in two dimensions'),
      points: [{ t: 'Embedding: a learned list of numbers', sub: 'hundreds to thousands per token', kind: 'data', step: 1 }, { t: 'Similar meaning → nearby points', kind: 'ai', step: 2 }, { t: 'Directions carry meaning', sub: 'man → woman ≈ king → queen', kind: 'ok', step: 3 }],
      sideW: 520,
      notes: { time: '2 min', say: 'Shown in 2 dimensions; real embeddings have 768 or more. Banana sits far away: unrelated meaning.', explain: 'The famous example: king − man + woman ≈ queen. Nobody programs this; it emerges from training on lots of text.' },
    }));
  }
  {
    const W = 1500, H = 470, ws = ['dog', 'bites', 'man'], xs = [300, 650, 1000]; let g = '';
    ws.forEach((w, i) => { g += box(xs[i] - 110, 60, 220, 80, { t: w, c: C.data, size: 30 }) + `<g${st(2)}>${txt(xs[i], 200, '+', { size: 44, w: 600, fill: C.muted })}${box(xs[i] - 110, 230, 220, 80, { t: 'position ' + (i + 1), c: C.ctl, size: 28 })}</g>` + `<g${st(3)}>${arr(xs[i], 316, xs[i], 360, 'ai')}${box(xs[i] - 110, 364, 220, 76, { t: 'word + where', c: C.ai, size: 28 })}</g>`; });
    g += `<g${st(1)}>${txt(1320, 90, 'attention alone sees', { size: 26, fill: C.muted })}${txt(1320, 130, '“dog bites man”', { size: 28, w: 600 })}${txt(1320, 170, '= “man bites dog”', { size: 28, w: 600, fill: C.fail })}</g>`;
    Deck.slide(T.diagram({ title: 'Step 3: add the position', svg: SVG(W, H, g, 'Word embeddings plus position'),
      notes: { time: '2 min', say: 'Click 1: the problem. Attention treats the input as a bag of words. Click 2–3: add a position vector to every word.', explain: 'The original paper used fixed sine waves; modern models learn positions or use rotary encodings (RoPE).' } }));
  }
  Deck.slide(T.process({
    title: 'Text → numbers in three steps',
    steps: [{ h: 'Tokenise', d: '“Transformers read…” → Transform · ers · read …', icon: 'names', kind: 'data' }, { h: 'Embed', d: 'each token → a vector of numbers', icon: 'vector', kind: 'ai' }, { h: 'Add positions', d: 'so word order is not lost', icon: 'layers', kind: 'ctl' }],
    next: { label: 'Then', title: 'Attention', text: 'the vectors start talking to each other' },
    notes: { time: '30 s', say: 'Recap before the main event.', explain: 'From here on, the Transformer only ever sees a grid of numbers: one row per token.' },
  }));
})();

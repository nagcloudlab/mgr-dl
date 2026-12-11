(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Transformer: learn what to attend to' });
  Deck.slide(T.opener({ question: 'How can a model read a whole document at once?', notes: { time: '15 s', say: 'Chapter 6: the Transformer, the architecture behind modern language models.' } }));
  const S = ['The', 'bank', 'approved', 'loan', 'because', 'customer', 'good', 'credit'];
  {
    const W = 1600, H = 580, xs = S.map((_, i) => 110 + i * 195); let g = '';
    const row = (y) => S.map((w, i) => box(xs[i] - 82, y, 164, 64, { t: w, c: i === 2 || i === 7 ? C.ai : C.navy, size: 26 })).join('');
    g += txt(40, 50, 'RNN: information hops word by word', { a: 'start', size: 28, w: 600, fill: C.fail }) + row(80);
    for (let i = 2; i < 7; i++) g += arr(xs[i] + 84, 112, xs[i + 1] - 86, 112, 'fail', 1);
    g += `<g${st(1)}>${txt(xs[4] + 100, 190, '5 hops: the link fades, and must be computed in order', { size: 24, fill: C.fail })}</g>`;
    g += `<g${st(2)}>${txt(40, 290, 'Attention: every word looks at every word directly', { a: 'start', size: 28, w: 600, fill: C.ok })}${row(320)}${arr(xs[7], 388, xs[2], 390, 'ok', null, [(xs[2] + xs[7]) / 2, 500])}${txt(xs[4] + 100, 560, '1 step, and all words are processed in parallel', { size: 24, fill: C.ok })}</g>`;
    Deck.slide(T.diagram({ title: 'The RNN bottleneck, and the fix', svg: SVG(W, H, g, 'Sequential hops versus direct attention'),
      notes: { time: '2 min', say: 'What made the bank approve? The credit score. In an RNN that link travels through every word in between.', explain: 'Two problems: long-range links fade, and step t cannot start before step t − 1, so GPUs sit idle. Attention connects any two positions in one step and processes all positions at once.' } }));
  }
  {
    const A = [0.03, 0.14, 0.08, 0.25, 0.03, 0.12, 0.05, 0.30], T8 = ['The', 'bank', 'approved', 'loan', 'because', 'customer', 'good', 'credit score'], W = 1640, H = 600, xs = T8.map((_, i) => 110 + i * 200); let g = '';
    g += T8.map((w, i) => box(xs[i] - 92, 440, 184, 66, { t: w, c: i === 2 ? C.ai : C.navy, size: 26, fill: i === 2 ? '#F1EAFD' : '#fff' })).join('');
    A.forEach((a, i) => { const h = a * 1000; g += `<g${st(1)}><rect x="${xs[i] - 55}" y="${420 - h}" width="110" height="${h}" rx="6" style="fill:${C.ai};opacity:${0.25 + a * 2}"/>${txt(xs[i], 408 - h, Math.round(a * 100) + '%', { size: 26, w: 600, fill: C.ai })}</g>`; });
    g += `<g${st(2)}>${txt(W / 2, 570, '“approved” builds its new meaning mostly from “credit score” (30%) and “loan” (25%); weights sum to 100%', { size: 26, w: 600, fill: C.navy })}</g>`;
    Deck.slide(T.diagram({
      title: 'Attention: where does “approved” look?',
      svg: SVG(W, H, g, 'Attention weights from the word approved'),
      notes: { time: '2 min', say: '“The bank approved the loan because the customer had a good credit score.” Click 1: the weights for “approved”. Click 2: read them.', explain: 'Hypothetical, normalised values for selected word groups, not measurements from a trained model. Attention computes how relevant every other token is when building the representation of this token. Every token does this at the same time.' },
    }));
  }
  {
    const T5 = ['Ravi', 'lent', 'Asha', 'his', 'notes'], M = [[0.7, 0.1, 0.1, 0.05, 0.05], [0.3, 0.3, 0.2, 0.05, 0.15], [0.15, 0.25, 0.5, 0.05, 0.05], [0.72, 0.05, 0.08, 0.1, 0.05], [0.1, 0.2, 0.05, 0.25, 0.4]], s = 96;
    let g = T5.map((t, i) => txt(250 + i * s + s / 2, 60, t, { size: 26, w: 600 })).join('') + T5.map((t, i) => txt(230, 110 + i * s + s / 2 + 8, t, { a: 'end', size: 26, w: 600 })).join('');
    g += pixels(M, 250, 90, s, { nums: true, color: (v) => NT.heat(v, C.ai), fmt: (v) => v.toFixed(2), ns: 22 });
    g += `<rect x="250" y="${90 + 3 * s}" width="${5 * s}" height="${s}" style="fill:none;stroke:${C.fail};stroke-width:5"${st(1)}/>`;
    Deck.slide(side({
      title: 'An attention map, word by word',
      hero: SVG(760, 600, g, 'Attention matrix'),
      points: [{ t: 'Row = the word that is looking', kind: 'ai' }, { t: 'Column = the word it looks at' }, { t: '“his” looks at “Ravi”: 0.72', sub: 'the model resolves the pronoun', kind: 'fail', step: 1 }, { t: 'Every row sums to 1', step: 2 }],
      notes: { time: '2 min', say: 'Illustrative numbers, but real attention maps show exactly this kind of pattern.', explain: 'Coreference (who “his” refers to) was hard for older models. Attention learns it because it is useful for predicting text.' },
    }));
  }
  Deck.slide(T.translate({
    title: 'Query, key, value: a library search',
    left: 'In a library', right: 'In attention',
    rows: [{ icon: 'search', from: 'What you ask the librarian', to: 'Query (Q)', d: 'what this word is looking for' }, { icon: 'book', from: 'The label on each book’s spine', to: 'Key (K)', d: 'what each word offers to be found by' }, { icon: 'file', from: 'What is inside the book', to: 'Value (V)', d: 'the information it passes on' }, { icon: 'target', from: 'Good match between question and label', to: 'score = Q · K', d: 'then softmax → weights' }],
    notes: { time: '2 min', say: 'Each word makes all three from its embedding, using three learned weight matrices.', explain: 'Output for a word = Σ softmax(Q·K / √d) × V over all words. The √d keeps scores in a sensible range. That single line is the core of a Transformer.' },
  }));
  NT.rows(({
    title: 'The attention formula, piece by piece',
    intro: '<b>Attention(Q, K, V) = softmax(Q Kᵀ ÷ √dₖ) V</b>',
    cols: ['Piece', 'Intuition'],
    rows: [['Dot product Q · K', 'how compatible a query and a key are'], ['÷ √dₖ', 'keeps scores in a sensible range (dₖ = vector size)'], ['Softmax', 'turns scores into weights that sum to 1'], ['Weighted sum of V', 'a context-aware representation']],
    reveal: true, cls: 'compact',
    notes: { time: '3 min', say: 'One row per click. Q, K and V are the library search from the last slide; this one line is the core of every Transformer.', explain: 'Q, K and V are each made from the token’s embedding by multiplying with a learned weight matrix: three dense layers. Everything else is arithmetic.' },
  }));
  {
    const sc = [2, 1, 0], e = sc.map(Math.exp), Z = e.reduce((a, b) => a + b, 0), w = e.map((x) => x / Z), V = [10, 4, 0], out = w.reduce((a, x, i) => a + x * V[i], 0);
    Deck.slide(side({
      title: 'Worked example: attention with three words',
      hero: calc([
        { v: 'scores Q·K', k: '2, 1, 0', step: 0 },
        { v: 'softmax', k: w.map((x) => fmt(x, 3)).join(', '), cls: 'ai', step: 1 },
        { v: 'values V', k: V.join(', '), cls: 'data', step: 2 },
        { v: `${fmt(w[0], 3)}·10 + ${fmt(w[1], 3)}·4 + ${fmt(w[2], 3)}·0`, k: '', step: 3 },
        { op: '=', v: fmt(out, 2), k: 'new value for this word', cls: 'ok', tot: true, step: 3 },
      ], 'sm'),
      points: [{ t: 'softmax: eˢ ÷ Σeˢ', sub: `e² = 7.39, e¹ = 2.72, e⁰ = 1; total ${fmt(Z, 2)}`, step: 1 }, { t: 'Highest score gets most weight', kind: 'ai', step: 1 }, { t: 'Output: a blend, closest to 10', kind: 'ok', step: 3 }],
      notes: { time: '3 min', say: 'One-number values keep it readable; real values are vectors of hundreds of numbers.', explain: 'Softmax turns any scores into positive weights that sum to 1, and exaggerates the biggest. The output is a weighted average of the values.' },
    }));
  }
  Deck.slide(grid({
    title: 'Multi-head: several ways of looking at once',
    items: [{ t: 'Head 1: grammar', sub: '“approved” → its subject “bank”', kind: 'ai', step: 1 }, { t: 'Head 2: references', sub: '“his” → “Ravi”', kind: 'data', step: 2 }, { t: 'Head 3: nearby words', sub: 'each word → its neighbours', kind: 'ctl', step: 3 }, { t: 'Combined', sub: '8–96 heads, outputs joined and mixed', kind: 'ok', step: 4 }],
    notes: { time: '2 min', say: 'Each head has its own Q, K and V matrices, so it learns its own kind of relation.', explain: 'Head roles here are illustrative: real heads learn mixed, partly interpretable patterns, just like hidden neurons in deck 1.' },
  }));
  {
    const W = 1500, H = 460, ws = ['dog', 'bites', 'man'], xs = [300, 650, 1000]; let g = '';
    ws.forEach((w, i) => { g += box(xs[i] - 110, 60, 220, 80, { t: w, c: C.data, size: 30 }) + `<g${st(1)}>${txt(xs[i], 200, '+', { size: 44, w: 600, fill: C.muted })}${box(xs[i] - 110, 230, 220, 80, { t: 'position ' + (i + 1), c: C.ctl, size: 26 })}</g>` + `<g${st(2)}>${arr(xs[i], 316, xs[i], 360, 'ai')}${box(xs[i] - 110, 364, 220, 70, { t: 'word + where', c: C.ai, size: 24 })}</g>`; });
    g += `<g${st(0)}>${txt(1300, 100, 'attention alone:', { size: 24, fill: C.muted })}${txt(1300, 136, '“dog bites man”', { size: 26, w: 600 })}${txt(1300, 172, '= “man bites dog”', { size: 26, w: 600, fill: C.fail })}</g>`;
    Deck.slide(T.diagram({ title: 'Positional encoding: adding the order back', svg: SVG(W, H, g, 'Word embeddings plus position'),
      notes: { time: '2 min', say: 'Attention treats the input as a set. Without position, word order is invisible.', explain: 'So each word’s vector gets a position vector added: fixed sine waves in the original paper, learned or rotary (RoPE) in modern models.' } }));
  }
  {
    const W = 1400, H = 700; let g = '';
    g += box(60, 620, 420, 70, { t: 'words + positions', c: C.data, size: 26 }) + arr(270, 616, 270, 546);
    g += `<rect x="30" y="80" width="480" height="510" rx="20" style="fill:#F8FAFC;stroke:${C.ai};stroke-width:3;stroke-dasharray:10 8"/>` + txt(270, 60, 'Transformer block  × N', { size: 26, w: 600, fill: C.ai });
    g += box(90, 462, 360, 80, { t: 'multi-head attention', c: C.ai, size: 26, step: 1 }) + arr(270, 458, 270, 418, 'ai', 1) + box(90, 350, 360, 64, { t: 'add & normalise', c: C.muted, size: 24, step: 1 });
    g += arr(270, 346, 270, 306, 'ok', 2) + box(90, 226, 360, 76, { t: 'feed-forward (MLP)', c: C.ok, size: 26, step: 2 }) + arr(270, 222, 270, 184, 'ok', 2) + box(90, 116, 360, 64, { t: 'add & normalise', c: C.muted, size: 24, step: 2 });
    g += `<g${st(3)}><path class="ar ok" d="M270 572H490V382H454" style="fill:none" marker-end="url(#dg-h-ok)"/><path class="ar ok" d="M270 326H490V148H454" style="fill:none" marker-end="url(#dg-h-ok)"/></g>`;
    g += `<g${st(4)}>${txt(960, 200, 'attention: words exchange information', { size: 28, w: 600, fill: C.ai })}${txt(960, 270, 'MLP: each word thinks on its own', { size: 28, w: 600, fill: C.ok })}${txt(960, 340, 'green skip links + normalisation:', { size: 28, w: 600, fill: C.muted })}${txt(960, 380, 'deep stacks still train', { size: 28, w: 600, fill: C.muted })}${txt(960, 470, 'GPT-3: 96 blocks, 175 billion parameters', { size: 28, w: 600, fill: C.navy })}</g>`;
    Deck.slide(T.diagram({ title: 'One Transformer block, stacked many times', svg: SVG(W, H, g, 'Transformer block'),
      notes: { time: '3 min', say: 'Two sub-layers, each wrapped with a skip connection and normalisation. Then repeat.', explain: 'Transformers still contain ordinary feedforward networks. They add attention, positional information, residual connections and normalisation. This is the simplified post-normalisation layout; many modern models normalise before each sub-layer instead.' } }));
  }
  NT.rows(({
    title: 'Three Transformer families',
    cols: ['Family', 'Sees', 'Best at', 'Examples'],
    rows: [['Encoder-only', 'whole text, both directions', 'understanding: classify, search, tag', 'BERT, RoBERTa'], ['Decoder-only', 'only earlier words', 'generating text, one token at a time', 'GPT, Claude, Llama, Gemini'], ['Encoder-decoder', 'input fully, output step by step', 'transforming: translate, summarise', 'T5, original Transformer']],
    reveal: true,
    notes: { time: '2 min', say: 'Sentiment of a customer review: encoder. A support chatbot: decoder. Translating a letter into Hindi: encoder-decoder (or a large decoder).', explain: 'Decoder-only models hide future words with a mask, so each word can only attend to the past. That is what lets them generate.' },
  }));
  NT.rows(({
    title: 'When to use which Transformer',
    cols: ['Problem', 'Architecture or model family'],
    rows: [['Sentiment, text classification', 'BERT-style encoder'], ['Chatbot, code generation', 'decoder-only LLM'], ['Translation, summarisation', 'encoder-decoder or decoder-only'], ['Image classification', 'Vision Transformer (ViT)'], ['Image + text understanding', 'multimodal Transformer'], ['Long-sequence forecasting', 'time-series Transformer variants']],
    reveal: true, cls: 'compact',
    notes: { time: '2 min', say: 'One row per click.', explain: 'Training runs all positions in parallel, but generation is still one token at a time: each new token must be fed back in.' },
  }));
  {
    const W = 1500, H = 540, s = 70; let g = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) g += `<rect x="${60 + c * (s + 6)}" y="${80 + r * (s + 6)}" width="${s}" height="${s}" rx="4" style="fill:${NT.heat(0.15 + ((r * 4 + c) % 5) * 0.12, C.data)};stroke:${C.data};stroke-width:2"/>`;
    g += txt(210, 60, 'image cut into 16 patches', { size: 24, fill: C.muted }) + arr(380, 230, 470, 230, 'data', 1);
    g += `<g${st(1)}>${Array.from({ length: 16 }, (_, i) => `<rect x="${490 + i * 58}" y="200" width="50" height="60" rx="4" style="fill:${NT.heat(0.15 + (i % 5) * 0.12, C.data)};stroke:${C.data};stroke-width:2"/>`).join('')}${txt(950, 300, 'a sequence of 16 “patch tokens” → the same Transformer', { size: 24, fill: C.navy, w: 600 })}</g>`;
    g += `<g${st(2)}>${txt(750, 510, 'Vision Transformer (ViT, 2020) · Whisper: audio · multimodal models: text + images', { size: 26, w: 600, fill: C.ai })}</g>`;
    Deck.slide(T.diagram({ title: 'Beyond text: anything can become tokens', svg: SVG(W, H, g, 'Vision Transformer patches'),
      notes: { time: '2 min', say: 'Cut the picture into squares, line them up like words.', explain: 'ViTs beat CNNs when trained on very large datasets; on small datasets CNNs’ built-in assumptions still help. Hybrids and ConvNeXt narrow the gap.' } }));
  }
  Deck.slide(side({
    title: 'The price: every word meets every word',
    hero: calc([
      { v: '100 tokens', k: '10,000 pairs', step: 0 },
      { v: '1,000 tokens', k: '1,000,000 pairs', cls: 'ctl', step: 1 },
      { v: '100,000 tokens', k: '10,000,000,000 pairs', cls: 'fail', step: 2 },
    ]),
    points: [{ t: 'Cost grows with n²', sub: '10× longer text → 100× the attention work', kind: 'fail', step: 1 }, { t: 'Needs lots of data', sub: 'weak built-in assumptions', step: 2 }, { t: 'Fixes: efficient attention, caching, smaller models', kind: 'ok', step: 3 }],
    notes: { time: '2 min', say: 'An essay is a few thousand tokens. A book is hundreds of thousands.', explain: 'Long-context models use tricks such as FlashAttention, sliding windows and key-value caching. Recurrent ideas are returning in state-space models (Mamba) for very long sequences.' },
  }));
  Deck.slide(ua({
    title: 'Transformer: when to use it',
    use: ['Text of any kind: essays, chat, code', 'Long-range relations matter', 'A pretrained model exists to fine-tune', 'Large data and GPUs'],
    avoid: ['Tiny datasets trained from scratch', 'Tight latency or memory on small devices', 'Simple tables or short signals'],
    famous: ['ChatGPT, Claude, Gemini, Llama', 'BERT in search engines', 'Whisper speech-to-text', 'AlphaFold 2 (protein structure)'],
    caption: 'Key intuition: RNNs carry context through a recurrent state. Transformers build context by attending to relevant tokens.',
    notes: { time: '1 min', say: 'In practice: start from a pretrained Transformer, almost never from scratch.', next: 'What if there are no labels at all?' },
  }));
})();

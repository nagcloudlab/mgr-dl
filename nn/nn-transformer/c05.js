(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Three families' });
  Deck.slide(T.define({
    title: 'Family 1 · Encoder-only: understand',
    term: 'Reads the whole text, both directions', icon: 'eye', def: 'Best at understanding: classify, search, tag.',
    points: ['<b>Examples:</b> BERT, RoBERTa', '<b>Use for:</b> sentiment of a review, spam filter, search ranking', '<b>Cannot:</b> write long new text'],
    notes: { time: '1 min', say: 'Like the bidirectional LSTM from last session, but with attention.', explain: 'BERT is trained by hiding 15% of words and guessing them from both sides.' },
  }));
  Deck.slide(T.define({
    title: 'Family 2 · Decoder-only: generate',
    term: 'Sees only earlier tokens (causal mask)', icon: 'chat', def: 'Best at generating text, one token at a time.',
    points: ['<b>Examples:</b> GPT, Claude, Llama, Gemini', '<b>Use for:</b> chat, writing, code, answering questions', '<b>Why it dominates:</b> large enough, it can do the other two jobs too'],
    notes: { time: '1 min', say: 'Today’s chatbots are all in this family.', explain: 'Trained only on next-token prediction, then tuned with human feedback to follow instructions.' },
  }));
  Deck.slide(T.define({
    title: 'Family 3 · Encoder-decoder: transform',
    term: 'Encoder reads the input; decoder writes the output', icon: 'flow', def: 'Best at turning one text into another.',
    points: ['<b>Examples:</b> T5, the original 2017 Transformer', '<b>Use for:</b> translation, summarisation', '<b>Today:</b> large decoders often do these jobs too'],
    notes: { time: '1 min', say: 'English in, Hindi out: the classic encoder-decoder job.', explain: 'The decoder attends to the encoder’s output through cross-attention: its queries look at the encoder’s keys and values.' },
  }));
  {
    const W = 1500, H = 540, s = 70; let g = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) g += `<rect x="${60 + c * (s + 6)}" y="${80 + r * (s + 6)}" width="${s}" height="${s}" rx="4" style="fill:${NT.heat(0.15 + ((r * 4 + c) % 5) * 0.12, C.data)};stroke:${C.data};stroke-width:2"/>`;
    g += txt(210, 60, 'image cut into 16 patches', { size: 26, fill: C.muted }) + arr(380, 230, 470, 230, 'data', 1);
    g += `<g${st(1)}>${Array.from({ length: 16 }, (_, i) => `<rect x="${490 + i * 58}" y="200" width="50" height="60" rx="4" style="fill:${NT.heat(0.15 + (i % 5) * 0.12, C.data)};stroke:${C.data};stroke-width:2"/>`).join('')}${txt(950, 310, '16 “patch tokens” → the same Transformer', { size: 28, fill: C.navy, w: 600 })}</g>`;
    g += `<g${st(2)}>${txt(750, 460, 'ViT (Vision Transformer) · Whisper: audio · multimodal: text + images', { size: 28, w: 600, fill: C.ai })}</g>`;
    Deck.slide(T.diagram({ title: 'Beyond text: anything can become tokens', svg: SVG(W, H, g, 'Vision Transformer patches'),
      notes: { time: '2 min', say: 'Cut the picture into squares, line them up like words.', explain: 'ViTs beat CNNs when trained on very large datasets; on small datasets CNNs’ built-in assumptions still help.' } }));
  }
  const Q = [
    ['Classify customer reviews as positive or negative.', ['Encoder-only (BERT)', 'Decoder-only, from scratch', 'GAN', 'Plain RNN'], 0, 'Understanding a whole text: an encoder.', ''],
    ['Build a chatbot that answers student questions.', ['Encoder-only', 'Decoder-only (GPT-style)', 'CNN', 'Autoencoder'], 1, 'Generating text: a decoder.', 'An encoder cannot write long answers.'],
    ['Translate lecture notes from English to Hindi.', ['Encoder-decoder (or a large decoder)', 'Encoder-only', 'GNN', 'LSTM on a tiny device'], 0, 'One text in, another out: encoder-decoder.', ''],
  ];
  Q.forEach(([q, o, c, a, t], i) => Deck.slide(T.check({ title: `Which family? ${i + 1} of ${Q.length}`, question: q, options: o, correct: c, answer: a, trap: t || undefined,
    notes: { time: '1 min', ask: 'Vote with fingers, 1 to 4.', expect: o[c] } })));
})();

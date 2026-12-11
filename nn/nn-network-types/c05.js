(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Attention: the Transformer' });
  Deck.slide(fam({
    title: 'Transformer: learn what to attend to',
    abbr: [['Transformer', 'built on self-attention']], line: 'Every word looks at every other word at once and decides which ones matter.',
    use: ['Text of any kind: chat, code, documents', 'Long-range relations matter', 'A pretrained model exists to fine-tune', 'Images (ViT), audio, multimodal'],
    avoid: ['Tiny datasets from scratch', 'Tight latency or memory budgets', 'Simple tables or short signals'],
    seen: ['ChatGPT, Claude, Gemini', 'Google Search (BERT)', 'Whisper speech-to-text', 'GitHub Copilot'],
    notes: { time: '2 min', say: 'Since 2017 the Transformer has taken over text, then images, audio and more.', explain: 'Deep dive 2 covers attention, Q/K/V, positional encoding and the Transformer block.' },
  }));
  Deck.slide(T.versus({
    title: 'Sequence job: LSTM or Transformer?',
    left: { title: 'LSTM / GRU', sub: 'carries a memory', icon: 'memory', kind: 'ctl', items: ['Small data, small device', 'Numeric time series', 'Streaming, one step at a time'] },
    right: { title: 'Transformer', sub: 'attends to everything', icon: 'eye', kind: 'ai', items: ['Text and long context', 'Pretrained models available', 'GPUs and plenty of data'] },
    statement: 'RNNs carry context through a state. Transformers build context by attending.',
    statementIcon: 'target',
    notes: { time: '1 min', say: 'The question students ask most. This slide is the answer.', explain: 'Cost: full attention grows with the square of the length, so very long sequences stay expensive.' },
  }));
  NT.rows(({
    title: 'Three Transformer types, three jobs',
    cols: ['Type', 'Best at', 'Examples'],
    rows: [['Encoder-only', 'understanding: classify, search, tag', 'BERT, RoBERTa'], ['Decoder-only', 'generating text, one token at a time', 'GPT, Claude, Llama'], ['Encoder-decoder', 'transforming: translate, summarise', 'T5, original Transformer']],
    reveal: true,
    notes: { time: '1 min', say: 'Sentiment of a review: encoder. A chatbot: decoder. Translation: encoder-decoder, or a large decoder.', explain: 'Decoder-only models dominate today because one model can do all three jobs when large enough.' },
  }));
})();

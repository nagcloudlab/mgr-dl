(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Wrap-up' });
  Deck.slide(grid({
    title: 'Today in one picture', cols: 1,
    items: [
      { t: 'Text → tokens → vectors + positions', kind: 'data', step: 1 },
      { t: 'Attention: each token blends the relevant tokens', kind: 'ai', step: 2 },
      { t: 'Block: attention + MLP + skip + normalise, × N', kind: 'ok', step: 3 },
      { t: 'Train: predict the next token, with a causal mask', kind: 'ctl', step: 4 },
      { t: 'Use: encoder to understand, decoder to generate', kind: 'fail', step: 5 },
    ],
    notes: { time: '1 min', say: 'The whole Transformer in five lines. Ask a student to draw it on the board.', ask: 'Which line would you explain first to a friend?' },
  }));
  Deck.slide(T.terminology({ title: 'Words to keep · 1 of 2', terms: ['Token', 'Embedding', 'Positional encoding', 'Attention', 'Query, key, value', 'Softmax'], cols: 3,
    notes: { time: '1 min', say: 'One per click. Press G any time for the full glossary.', explain: 'Tiles come from the deck glossary.' } }));
  Deck.slide(T.terminology({ title: 'Words to keep · 2 of 2', terms: ['Multi-head attention', 'Transformer block', 'Causal mask', 'Encoder', 'Decoder', 'Fine-tuning'], cols: 3,
    notes: { time: '1 min', say: 'One per click.', explain: 'Tiles come from the deck glossary.' } }));
  Deck.slide(T.summary({
    items: [
      { h: 'Transformers read all tokens at once' },
      { h: 'Attention = softmax(Q · K ÷ √d) · V' },
      { h: 'Positions are added, because attention ignores order' },
      { h: 'A block is attention + MLP, stacked many times' },
      { h: 'ChatGPT = a decoder predicting the next token' },
      { h: 'Start pretrained; fine-tune or prompt' },
    ],
    next: { label: 'Next session', title: 'Deep dive 3: GAN', text: 'Two networks compete: one forges, one detects.' },
    notes: { time: '1 min', say: 'Six takeaways, one per click, then the teaser.', next: 'Questions.' },
  }));
  Deck.slide(T.end({ kicker: 'Complete', title: 'Questions?', lead: 'Pay attention to what matters: it works for Transformers and for exams.', character: { name: 'hand-up', h: 300 }, notes: { time: '—', say: 'Thank the room. Next session: GANs.' } }));
})();

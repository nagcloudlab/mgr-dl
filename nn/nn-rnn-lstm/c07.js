(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Wrap-up' });
  Deck.slide(grid({
    title: 'Today in one picture', cols: 1,
    items: [
      { t: 'Sequences: order matters, length varies', kind: 'data', step: 1 },
      { t: 'RNN: one cell, reused, carrying a memory', kind: 'ai', step: 2 },
      { t: 'Problem: the memory fades (vanishing gradient)', kind: 'fail', step: 3 },
      { t: 'LSTM: a protected memory lane with three gates', kind: 'ok', step: 4 },
      { t: 'GRU: the lighter version; try both', kind: 'ctl', step: 5 },
    ],
    notes: { time: '1 min', say: 'The whole session as a story: problem, first solution, its weakness, the fix.', ask: 'Which step would you explain to a friend first?' },
  }));
  Deck.slide(T.terminology({ title: 'Words to keep · 1 of 2', terms: ['Sequence', 'RNN', 'Hidden state', 'Unrolling', 'BPTT', 'Vanishing gradient'], cols: 3,
    notes: { time: '1 min', say: 'One per click. Press G any time for the full glossary.', explain: 'Tiles come from the deck glossary.' } }));
  Deck.slide(T.terminology({ title: 'Words to keep · 2 of 2', terms: ['Exploding gradient', 'Gradient clipping', 'LSTM', 'Cell state', 'Gate', 'GRU'], cols: 3,
    notes: { time: '1 min', say: 'One per click.', explain: 'Tiles come from the deck glossary.' } }));
  Deck.slide(T.summary({
    items: [
      { h: 'An RNN reads one step at a time and keeps a hidden state' },
      { h: 'Same weights at every step: any length works' },
      { h: 'Plain RNN memory fades after ~10–20 steps' },
      { h: 'LSTM: forget, input, output gates protect the memory' },
      { h: 'GRU: two gates, fewer parameters, often as good' },
      { h: 'Beat a naive baseline before trusting any model' },
    ],
    next: { label: 'Next session', title: 'Deep dive 2: Transformer', text: 'What if every word could look at every other word at once?' },
    notes: { time: '1 min', say: 'Six takeaways, one per click, then the teaser.', next: 'Questions.' },
  }));
  Deck.slide(T.end({ kicker: 'Complete', title: 'Questions?', lead: 'Remember what matters, forget what does not: that is the LSTM, and good study habits too.', character: { name: 'hand-up', h: 300 }, notes: { time: '—', say: 'Thank the room. Next session: the Transformer.' } }));
})();

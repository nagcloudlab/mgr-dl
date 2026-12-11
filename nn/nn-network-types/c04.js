(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Sequences: RNN, LSTM, GRU, TCN' });
  Deck.slide(fam({
    title: 'RNN: learn from sequences',
    abbr: [['RNN', 'Recurrent Neural Network']], line: 'Reads one step at a time and carries a memory forward.',
    use: ['Order matters, length varies', 'Short sequences, streaming data', 'A cheap baseline for time series'],
    avoid: ['Long sequences: memory fades', 'Long documents', 'Order does not matter'],
    seen: ['Early speech recognition', 'Simple sensor alarms', 'The ancestor of LSTM'],
    notes: { time: '1 min', say: 'Two servers with the same average CPU, one rising and one falling: only a sequence model sees the difference.', explain: 'Deep dive 1 covers RNN and LSTM in full: hidden state, backprop through time, vanishing gradients, gates.' },
  }));
  Deck.slide(fam({
    title: 'LSTM and GRU: learn what to remember',
    abbr: [['LSTM', 'Long Short-Term Memory'], ['GRU', 'Gated Recurrent Unit']], line: 'Gates decide what to keep and forget, so memory lasts much longer.',
    use: ['Time-series forecasting', 'Sensor and machine history', 'Streaming, low-memory devices'],
    avoid: ['Very long text: use a Transformer', 'Huge datasets with many GPUs'],
    seen: ['Electricity demand forecasts', 'Predictive maintenance', 'Classic phone keyboards'],
    notes: { time: '1 min', say: 'GRU = a lighter LSTM: two gates instead of three, about 25% fewer parameters.', explain: 'Neither is always more accurate. Benchmark both on your data.' },
  }));
  NT.rows(({
    title: 'Four sequence models: which one?',
    cols: ['Model', 'Pick it when', 'Watch out for'],
    rows: [['RNN', 'short sequences, tiny models', 'forgets after ~10–20 steps'], ['LSTM', 'long, complex sequences', 'slowest to train'], ['GRU', 'same jobs, fewer parameters', 'occasionally less accurate'], ['TCN (temporal CNN)', 'parallel training, fixed history window', 'cannot see beyond its window']],
    reveal: true,
    statement: 'Text longer than a paragraph? Skip all four: use a Transformer.',
    notes: { time: '2 min', say: 'One row per click.', explain: 'TCN = temporal convolutional network: causal 1-D convolutions over time, all steps computed in parallel.' },
  }));
})();

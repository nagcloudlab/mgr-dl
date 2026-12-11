(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'In practice: a forecasting project' });
  Deck.slide(T.process({
    title: 'Forecast next hour’s load in five steps',
    steps: [{ h: 'Collect the series in time order', d: 'one reading per hour, no gaps', icon: 'db', kind: 'data' }, { h: 'Scale the values to 0–1', d: 'neural networks train better on small numbers', icon: 'scale', kind: 'ctl' }, { h: 'Cut sliding windows', d: 'last 24 hours → next hour', icon: 'layers', kind: 'ai' }, { h: 'Train an LSTM or GRU', d: 'loss: mean squared error', icon: 'model', kind: 'ok' }, { h: 'Beat a naive baseline', d: '“next hour = this hour” is surprisingly hard to beat', icon: 'target', kind: 'fail' }],
    notes: { time: '2 min', say: 'One step per click. Step 5 is the one students skip.', explain: 'Split by time, not randomly: train on the past, test on the future. A random split leaks future information into training.' },
  }));
  {
    const V = [52, 55, 51, 60, 64, 62, 69, 73, 70, 76, 78, 81], W = 1640, H = 610, s = 120, x0 = 80;
    let g = '';
    V.forEach((v, i) => { g += box(x0 + i * 128, 40, s, 80, { t: String(v), c: C.muted, size: 30 }) + txt(x0 + i * 128 + s / 2, 150, 'hour ' + (i + 1), { size: 22, fill: C.muted }); });
    [0, 1, 2].forEach((k) => { const y = 200 + k * 120, a = x0 + k * 128;
      g += `<g${st(k + 1)}><rect x="${a}" y="${y}" width="${6 * 128 - 8}" height="80" rx="12" style="fill:#EEF3FE;stroke:${C.data};stroke-width:3"/>${txt(a + (6 * 128 - 8) / 2, y + 50, 'input: hours ' + (k + 1) + '–' + (k + 6), { size: 28, w: 600, fill: C.data })}${arr(a + 6 * 128 - 4, y + 40, a + 6 * 128 + 20, y + 40, 'ok')}<rect x="${a + 6 * 128 + 24}" y="${y}" width="${s}" height="80" rx="12" style="fill:#EAF5EE;stroke:${C.ok};stroke-width:3"/>${txt(a + 6 * 128 + 24 + s / 2, y + 50, String(V[k + 6]), { size: 30, w: 600, fill: C.ok })}</g>`; });
    g += `<g${st(4)}>${txt(W / 2, 590, 'slide one hour, make a new example: one long series → many training pairs', { size: 28, w: 600, fill: C.navy })}</g>`;
    Deck.slide(T.diagram({ title: 'Sliding windows: one series, many examples', svg: SVG(W, H, g, 'Sliding windows over a time series'),
      notes: { time: '2 min', say: 'Window of 6 hours here to fit the slide; 24 in the real project.', explain: 'A year of hourly data gives about 8,700 windows. The window length is a design choice: long enough to see the pattern (a daily cycle needs at least 24 hours).' } }));
  }
  Deck.slide(T.code({
    title: 'The whole model in PyTorch',
    blocks: [{ title: 'forecaster.py', lang: 'python', lines: `import torch.nn as nn

class Forecaster(nn.Module):
    def __init__(self):
        super().__init__()
        self.lstm = nn.LSTM(input_size=1, hidden_size=64,
                            batch_first=True)
        self.head = nn.Linear(64, 1)

    def forward(self, x):          # x: (batch, 24, 1)
        out, (h, c) = self.lstm(x)
        return self.head(h[-1])    # next hour` }],
    side: T.bullets([{ t: 'nn.LSTM does all the gates', sub: 'swap in nn.GRU: one word' }, { t: 'h[-1]: memory after the last hour', sub: 'many to one' }, { t: 'nn.Linear: a small MLP head', sub: '64 numbers → 1 forecast' }]),
    sideW: 520,
    notes: { time: '2 min', say: 'Twelve lines. Everything from today is inside nn.LSTM.', explain: 'Input shape is (batch, time steps, features). Add more features, such as hour of day or temperature, by raising input_size.' },
  }));
  Deck.slide(grid({
    title: 'Where LSTMs and GRUs work today', cols: 3,
    items: [
      { t: 'Energy and demand forecasting', sub: 'electricity, traffic, sales', kind: 'data', step: 1 },
      { t: 'Machine and server monitoring', sub: 'predict failure from sensors', kind: 'ctl', step: 2 },
      { t: 'Health signals', sub: 'ECG, wearables', kind: 'fail', step: 3 },
      { t: 'On-device speech and keyboards', sub: 'small, fast, streaming', kind: 'ai', step: 4 },
      { t: 'Handwriting and gestures', sub: 'pen strokes, motion sensors', kind: 'ok', step: 5 },
      { t: 'Finance', sub: 'transaction-sequence fraud', kind: 'data', step: 6 },
    ],
    notes: { time: '1 min', say: 'Common thread: numeric signals, streaming, small devices.', explain: 'For text, Transformers took over after 2018. For compact streaming time series, LSTMs and GRUs remain strong and cheap.' },
  }));
  Deck.slide(T.versus({
    title: 'Sequence job: LSTM or Transformer?',
    left: { title: 'LSTM / GRU', sub: 'carries a memory', icon: 'memory', kind: 'ctl', items: ['Small data, small device', 'Numeric time series', 'Streaming, one step at a time'] },
    right: { title: 'Transformer', sub: 'looks at everything at once', icon: 'eye', kind: 'ai', items: ['Text and long context', 'Pretrained models available', 'GPUs and plenty of data'] },
    statement: 'RNNs read one step at a time. Transformers read the whole sequence at once.',
    statementIcon: 'target',
    notes: { time: '1 min', say: 'This is the bridge to deep dive 2.', explain: 'RNNs cannot be parallelised over time: step 5 waits for step 4. Transformers process all positions together, which is why they scale to huge data.' },
  }));
  const Q = [
    ['Predict the next hour of electricity demand on a small edge device.', ['GRU', 'Bidirectional LSTM', 'A huge Transformer', 'A plain MLP on one value'], 0, 'Small, streaming, numeric: a GRU (or LSTM).', 'A bidirectional model would need the future.'],
    ['Tag every word in a finished sentence as a name, place or other.', ['One-directional RNN', 'Bidirectional LSTM', 'GAN', 'Autoencoder'], 1, 'The whole sentence is known, so read both ways.', ''],
    ['Your RNN loss suddenly becomes NaN after a few hundred steps.', ['Add more layers', 'Use gradient clipping', 'Remove the forget gate', 'Shorten the dataset'], 1, 'Exploding gradients: cap them with clipping.', ''],
    ['Your plain RNN ignores a clue 50 steps back.', ['Vanishing gradient: switch to LSTM or GRU', 'Exploding gradient', 'Too little data', 'Wrong activation in the output layer'], 0, 'Memory fades over long gaps: use a gated cell.', ''],
  ];
  Q.forEach(([q, o, c, a, t], i) => Deck.slide(T.check({ title: `Quick-fire ${i + 1} of ${Q.length}`, question: q, options: o, correct: c, answer: a, trap: t || undefined,
    notes: { time: '1 min', ask: 'Thirty seconds: vote with fingers, 1 to 4.', expect: o[c] } })));
})();

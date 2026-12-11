(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'GRU and other variants' });
  Deck.slide(T.versus({
    title: 'GRU: a lighter LSTM',
    left: { title: 'LSTM', sub: 'Long Short-Term Memory · 1997', icon: 'memory', kind: 'ai', items: ['3 gates + a separate cell state', 'Most parameters', 'Slightly stronger on very long sequences'] },
    right: { title: 'GRU', sub: 'Gated Recurrent Unit · 2014', icon: 'flow', kind: 'ok', items: ['2 gates: update and reset', 'About 25% fewer parameters', 'Faster; often just as accurate'] },
    statement: 'Not sure? Try both. Neither wins every time.',
    statementIcon: 'target',
    notes: { time: '2 min', say: 'The GRU merges forget and input into one update gate and drops the separate cell state.', explain: 'Accuracy differences are usually small; it is an empirical choice made on your own validation data.' },
  }));
  Deck.slide(T.stats({
    title: 'Same size, different cost: hidden size 64',
    items: [{ v: '4,224', l: 'plain RNN', d: '1 weight block', kind: 'data' }, { v: '12,672', l: 'GRU', d: '3 weight blocks', kind: 'ok' }, { v: '16,896', l: 'LSTM', d: '4 weight blocks', kind: 'ai' }],
    notes: { time: '1 min', say: 'One input feature, 64 hidden units. One number per click.', explain: 'One block = 64 × (64 + 1) weights + 64 biases = 4,224. GRU = 3 blocks, LSTM = 4: that is the 25% saving. (PyTorch adds a second bias vector, so its counts are slightly higher.)' },
  }));
  NT.rows(({
    title: 'RNN, LSTM, GRU side by side',
    cols: ['', 'RNN', 'LSTM', 'GRU'],
    rows: [['Gates', 'none', '3', '2'], ['Memory', 'hidden state', 'cell + hidden state', 'hidden state'], ['Long-range memory', 'weak', 'strong', 'strong'], ['Speed', 'fastest', 'slowest', 'in between'], ['Pick it for', 'short, simple', 'long, complex', 'efficient default']],
    reveal: true,
    statement: 'Start with GRU or LSTM; keep a plain RNN only as a baseline.',
    notes: { time: '2 min', say: 'One row per click.', explain: 'In practice the choice between LSTM and GRU matters far less than good data, scaling and a sensible window length.' },
  }));
  {
    const W = 900, H = 520, xs = [110, 337, 564, 791], words = ['she', 'will', 'book', 'it'];
    let g = '';
    xs.forEach((x, i) => { g += box(x - 80, 420, 160, 74, { t: words[i], c: C.data, size: 30 }) + `<g${st(1)}>${box(x - 90, 260, 180, 80, { t: '→ forward', c: C.ai, size: 26 })}${i ? arr(xs[i - 1] + 92, 300, x - 94, 300, 'ai') : ''}</g>` + `<g${st(2)}>${box(x - 90, 120, 180, 80, { t: '← backward', c: C.ctl, size: 26 })}${i < 3 ? arr(xs[i + 1] - 92, 160, x + 94, 160, 'ctl') : ''}</g>`; });
    g += `<g${st(3)}>${txt(W / 2, 60, 'each word sees both sides', { size: 30, w: 600, fill: C.navy })}</g>`;
    Deck.slide(side({
      title: 'Bidirectional: read both ways',
      hero: SVG(W, H, g, 'Bidirectional RNN'),
      points: [{ t: 'One RNN reads left → right', kind: 'ai', step: 1 }, { t: 'Another reads right → left', kind: 'ctl', step: 2 }, { t: 'Join both at every word', step: 3 }, { t: 'Only when the whole sequence is known', sub: 'tagging a sentence: yes · forecasting: no', kind: 'fail', step: 4 }],
      sideW: 520,
      notes: { time: '2 min', say: '“Book” here is a verb, not a noun: you know it from the words on both sides.', explain: 'A forecaster cannot be bidirectional: it would need to read the future.' },
    }));
  }
  {
    const W = 1360, H = 620, xs = [300, 560, 820, 1080];
    let g = '';
    xs.forEach((x, i) => { g += box(x - 60, 530, 120, 64, { t: 'x' + '₁₂₃₄'[i], c: C.data, size: 34 }); });
    [C.ai, C.ok, C.ctl].forEach((c, L) => { const y = 400 - L * 150, k = ['ai', 'ok', 'ctl'][L];
      let gg = txt(20, y + 42, 'layer ' + (L + 1), { a: 'start', size: 32, w: 600, fill: c });
      xs.forEach((x, i) => { gg += box(x - 80, y, 160, 66, { t: 'LSTM', c, size: 34 }) + arr(x, L ? y + 146 : 526, x, y + 84, k); if (i) gg += arr(xs[i - 1] + 82, y + 33, x - 84, y + 33, k); });
      g += `<g${st(L + 1)}>${gg}</g>`; });
    Deck.slide(side({
      title: 'Stacked: LSTM layers on top of each other',
      hero: SVG(W, H, g, 'Stacked LSTM'),
      points: [{ t: 'Layer 1 reads the raw values', kind: 'ai', step: 1 }, { t: 'Layer 2 reads layer 1’s memory', kind: 'ok', step: 2 }, { t: 'Higher layers spot longer, more abstract patterns', kind: 'ctl', step: 3 }, { t: '2–3 layers is usually enough', step: 4 }],
      sideW: 480,
      notes: { time: '1 min', say: 'Just like stacking layers in an MLP, now along time as well.', explain: 'Deeper stacks train slower and overfit small datasets. Add dropout between layers.' },
    }));
  }
})();

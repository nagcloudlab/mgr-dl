(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'LSTM and GRU: learn what to remember' });
  Deck.slide(T.opener({ question: 'How can a model still remember the first sentence by the fourth?', notes: { time: '15 s', say: 'Chapter 5: gated recurrent networks.' } }));
  Deck.slide(T.statement({
    title: 'Why we need controlled memory',
    big: '“I was born in <span class="c-ai">India</span>. I studied in Chennai. After twenty years abroad, I returned to my hometown. My native language is likely to be ___.”',
    sub: 'The clue is many words back. A plain RNN’s memory fades; an LSTM adds a separate cell state and learned gates that decide what to keep. (Even then, context alone cannot settle the language with certainty.)', subStep: 1,
    notes: { time: '2 min', say: 'The useful clue, India and Chennai, is far from the blank.', explain: 'LSTM (long short-term memory, 1997) is a specialised RNN designed to learn longer-term dependencies.' },
  }));
  Deck.slide(T.analogy({
    title: 'The cell state is a conveyor belt',
    from: { label: 'A conveyor belt', icon: 'flow', t: 'Items ride along untouched unless a worker takes one off or puts one on.' },
    to: { label: 'LSTM cell state', icon: 'memory', t: 'Information rides along unless the forget gate removes it or the input gate adds to it.' },
    points: ['Gates are valves from 0 (closed) to 1 (open)', 'Updated by × and +, not squashed every step', 'So gradients can travel far back'],
    notes: { time: '2 min', say: 'The plain RNN rewrites its whole memory each step. The LSTM edits it.', explain: 'Because the cell state changes by multiplication with a gate near 1 and addition, the gradient along the belt does not shrink at every step. That is the long short-term memory.' },
  }));
  {
    const W = 1600, H = 640; let g = '';
    g += `<line x1="60" y1="110" x2="1500" y2="110" style="stroke:${C.navy};stroke-width:7"/>` + arr(1480, 110, 1560, 110, 'data') + txt(60, 70, 'cell state c: the conveyor belt', { a: 'start', size: 28, w: 600, fill: C.navy }) + txt(60, 150, 'cₜ₋₁', { a: 'start', size: 28, w: 600, fill: C.navy }) + txt(1540, 150, 'cₜ', { a: 'end', size: 28, w: 600, fill: C.navy });
    g += box(60, 520, 460, 90, { t: 'inputs: xₜ and hₜ₋₁', c: C.data, size: 28 });
    const gate = (x, lab, sub, c, k, op, step) => `<g${st(step)}>${box(x - 150, 330, 300, 110, { t: lab, sub, c, size: 30, ssize: 23 })}${arr(x, 326, x, 150, k)}${node(x, 110, 34, op, { c, size: 36 })}</g>`;
    g += gate(420, 'forget gate f', 'σ: keep how much?', C.fail, 'fail', '×', 1) + gate(860, 'input gate i · c̃', 'σ · tanh: add what?', C.ok, 'ok', '+', 2);
    g += `<g${st(3)}>${box(1150, 330, 300, 110, { t: 'output gate o', sub: 'σ: show how much?', c: C.ai, size: 30, ssize: 23 })}${arr(1380, 114, 1380, 326, 'ai')}${txt(1396, 230, 'tanh(cₜ)', { a: 'start', size: 24, w: 600, fill: C.ai })}${arr(1300, 444, 1300, 516, 'ai')}${box(1150, 520, 300, 90, { t: 'hₜ: what is shown', c: C.ai, size: 26 })}</g>`;
    g += `<g${st(4)}>${txt(800, 600, 'cₜ = f · cₜ₋₁ + i · c̃      hₜ = o · tanh(cₜ)', { size: 30, w: 600, fill: C.navy })}</g>`;
    Deck.slide(T.diagram({
      title: 'Inside an LSTM cell: three gates',
      svg: SVG(W, H, g, 'LSTM cell'),
      notes: { time: '3 min', say: 'Click 1: forget gate, what to erase (0 wipes, 1 keeps). Click 2: input gate, what to write. Click 3: output gate, what to reveal now. Click 4: the two equations.', explain: 'Each gate is a small sigmoid layer that reads xₜ and hₜ₋₁ and outputs numbers between 0 and 1. The gates are learned: the network decides, from the data, when to forget, write and reveal.' },
    }));
  }
  NT.rows(({
    title: 'Five parts, five jobs',
    cols: ['Component', 'Responsibility'],
    rows: [['Forget gate f', 'how much previous memory to retain'], ['Input gate i', 'how much candidate information to store'], ['Candidate c̃', 'proposed new information'], ['Cell state c', 'accumulated memory'], ['Output gate o', 'how much memory to expose as the hidden state h']],
    reveal: true,
    statement: 'cₜ = fₜ · cₜ₋₁ + iₜ · c̃ₜ: the forget and input gates set the two contributions.',
    notes: { time: '2 min', say: 'One row per click.', explain: 'Gates use sigmoid (0 to 1, a valve); the candidate uses tanh (−1 to 1, a signed value to add).' },
  }));
  Deck.slide(T.interactive({
    title: 'Try it: set the gates',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const api = UI.controls(body.querySelector('.c-ctl'), [
        { key: 'c', name: 'old memory cₜ₋₁', min: -1, max: 1, step: 0.05, value: 0.8, kind: 'data', decimals: 2 },
        { key: 'f', name: 'forget gate f', min: 0, max: 1, step: 0.05, value: 0.9, kind: 'fail', decimals: 2 },
        { key: 'i', name: 'input gate i', min: 0, max: 1, step: 0.05, value: 0.3, kind: 'ok', decimals: 2 },
        { key: 'k', name: 'candidate c̃', min: -1, max: 1, step: 0.05, value: 0.5, kind: 'ok', decimals: 2 },
        { key: 'o', name: 'output gate o', min: 0, max: 1, step: 0.05, value: 0.7, kind: 'ai', decimals: 2 },
      ], ctx, (v) => {
        const kept = v.f * v.c, add = v.i * v.k, cn = kept + add, h = v.o * Math.tanh(cn);
        const R = [['kept  f · c', kept, C.fail], ['added  i · c̃', add, C.ok], ['new memory cₜ', cn, C.navy], ['shown  hₜ = o · tanh(cₜ)', h, C.ai]];
        const X0 = 500, S = 220; let g = `<line x1="${X0}" y1="40" x2="${X0}" y2="560" style="stroke:${C.faint};stroke-width:2"/>` + txt(X0 - S, 590, '−2', { size: 24, fill: C.muted }) + txt(X0, 590, '0', { size: 24, fill: C.muted }) + txt(X0 + S, 590, '+2', { size: 24, fill: C.muted });
        R.forEach(([l, val, c], i) => { const y = 70 + i * 125; g += txt(20, y + 10, l, { a: 'start', size: 26, w: 600, fill: c }) + `<rect x="${Math.min(X0, X0 + val * S / 2)}" y="${y + 30}" width="${Math.abs(val * S / 2)}" height="44" rx="6" style="fill:${c};opacity:.8"/>` + txt(X0 + (val >= 0 ? val * S / 2 + 14 : val * S / 2 - 14), y + 62, fmt(val, 3), { a: val >= 0 ? 'start' : 'end', size: 26, w: 600, fill: c }); });
        body.querySelector('.c-plot').innerHTML = SVG(1000, 610, g, 'LSTM gate arithmetic');
      });
      return { api };
    },
    notes: { time: '4 min', demo: '1. Forget = 1, input = 0: memory passes through unchanged. 2. Forget = 0: memory wiped, only the new candidate remains. 3. Output = 0: the cell remembers but shows nothing this step.', explain: 'This is the whole LSTM update for one memory slot. A real LSTM has 64 or 256 slots, each with its own gates.' },
  }));
  {
    const cs = [[0.9, 'original', C.ai], [0, 'discard old memory', C.fail], [1, 'keep old memory fully', C.ok]];
    let g = '';
    cs.forEach(([f, lab, c], k) => { const x = 30 + k * 540, kept = f * 0.8, add = 0.3 * 0.5;
      g += `<g${st(k + 1)}><rect x="${x}" y="30" width="500" height="470" rx="18" style="fill:#fff;stroke:${c};stroke-width:3"/>${txt(x + 250, 84, 'forget f = ' + f.toFixed(2), { size: 30, w: 600, fill: c })}${txt(x + 250, 120, lab, { size: 24, fill: C.muted })}
        ${txt(x + 250, 200, 'kept', { size: 24, fill: C.muted })}${txt(x + 250, 240, `${f.toFixed(2)} × 0.80 = ${kept.toFixed(3)}`, { size: 30, w: 600, fill: C.navy })}
        ${txt(x + 250, 300, '+ new', { size: 24, fill: C.muted })}${txt(x + 250, 340, `0.30 × 0.50 = ${add.toFixed(3)}`, { size: 30, w: 600, fill: C.navy })}
        <line x1="${x + 70}" y1="380" x2="${x + 430}" y2="380" style="stroke:${C.rule};stroke-width:2"/>${txt(x + 250, 440, 'memory = ' + (kept + add).toFixed(3), { size: 34, w: 600, fill: c })}</g>`; });
    Deck.slide(T.diagram({ title: 'Memory experiment: one gate, three outcomes', svg: SVG(1650, 530, g, 'Three LSTM memory updates'),
      notes: { time: '3 min', say: 'Old memory 0.80, candidate 0.50, input gate 0.30 throughout. Only the forget gate changes: 0.870, 0.150, 0.950.', explain: 'Real gate values are not set by hand: they are computed from xₜ and hₜ₋₁ by learned weights and a sigmoid. The additive path helps gradients travel across time, though it does not fully eliminate vanishing gradients.' } }));
  }

  Deck.slide(T.versus({
    title: 'GRU: a lighter LSTM',
    left: { title: 'LSTM', sub: '1997', icon: 'memory', kind: 'ai', items: ['3 gates + separate cell state', '4 weight blocks', 'Slightly stronger on very long or complex sequences'] },
    right: { title: 'GRU', sub: '2014', icon: 'flow', kind: 'ok', items: ['2 gates: update and reset', '3 weight blocks: ~25% fewer parameters', 'Faster; often just as accurate'] },
    statement: 'Choose GRU for a gated model with fewer parameters than a comparable LSTM.',
    statementIcon: 'target',
    notes: { time: '2 min', say: 'Hidden size 64, one input: LSTM 16,896 parameters, GRU 12,672.', explain: 'LSTM: 4 × (64 × (64 + 1) + 64) = 16,896. GRU: 3 × the same block = 12,672. Accuracy differences are usually small; it is an empirical choice.' },
  }));
  NT.rows(({
    title: 'RNN, LSTM and GRU side by side',
    cols: ['Feature', 'RNN', 'LSTM', 'GRU'],
    rows: [['Memory', 'hidden state', 'gated cell + hidden state', 'gated hidden state'], ['Gates', 'none', '3', '2'], ['Parameters', 'lowest', 'highest', 'in between'], ['Long-term dependencies', 'often difficult', 'better supported', 'better supported'], ['Compute cost', 'lowest', 'highest', 'in between'], ['Common use', 'short sequences', 'complex sequences', 'efficient sequence models']],
    reveal: true,
    statement: 'Neither LSTM nor GRU is always more accurate: benchmark both on your own data.',
    notes: { time: '2 min', say: 'One row per click.', explain: 'GRU merges the forget and input gates into one update gate and drops the separate cell state.' },
  }));
  {
    const W = 900, H = 520, xs = [110, 337, 564, 791], words = ['she', 'reads', 'the', 'book'];
    let g = '';
    xs.forEach((x, i) => { g += box(x - 80, 420, 160, 74, { t: words[i], c: C.data, size: 30 }) + `<g${st(1)}>${box(x - 90, 260, 180, 80, { t: '→ forward', c: C.ai, size: 26 })}${i ? arr(xs[i - 1] + 92, 300, x - 94, 300, 'ai') : ''}</g>` + `<g${st(2)}>${box(x - 90, 120, 180, 80, { t: '← backward', c: C.ctl, size: 26 })}${i < 3 ? arr(xs[i + 1] - 92, 160, x + 94, 160, 'ctl') : ''}</g>`; });
    g += `<g${st(3)}>${txt(W / 2, 60, 'each word sees left and right context', { size: 28, w: 600, fill: C.navy })}</g>`;
    Deck.slide(side({
      title: 'Bidirectional: read both ways',
      hero: SVG(W, H, g, 'Bidirectional RNN'),
      points: [{ t: 'One RNN reads left → right', kind: 'ai', step: 1 }, { t: 'Another reads right → left', kind: 'ctl', step: 2 }, { t: 'Join both at every word', step: 3 }, { t: 'Only when the whole sequence is known', sub: 'tagging essays: yes · forecasting next week: no', kind: 'fail', step: 4 }],
      sideW: 520,
      notes: { time: '2 min', say: '“Book” the noun or “book” the verb depends on words on both sides.', explain: 'Bidirectional LSTMs ruled language tasks before Transformers. You cannot use one to forecast the future, because it would need to read the future.' },
    }));
  }
  NT.rows(({
    title: 'Where LSTMs are used',
    cols: ['Problem', 'Example'],
    rows: [['Time-series forecasting', 'electricity demand'], ['Infrastructure monitoring', 'CPU and memory trends'], ['Predictive maintenance', 'machine sensor history'], ['Financial sequence analysis', 'transaction behaviour'], ['Speech processing', 'acoustic sequences'], ['Sequence anomaly detection', 'unusual temporal patterns']],
    reveal: true,
    notes: { time: '1 min', say: 'Mostly numeric time series today.', explain: 'For text, Transformers took over after 2018; for compact streaming forecasts, LSTMs and GRUs remain strong.' },
  }));
  Deck.slide(ua({
    title: 'LSTM and GRU: when to use them',
    use: ['Time series and sensor streams', 'Medium-length sequences, modest data', 'Streaming: one step at a time, low memory'],
    avoid: ['Very long text: use a Transformer', 'Huge datasets and many GPUs', 'Order does not matter'],
    famous: ['Electricity demand forecasting', 'Keyboard next-word prediction (pre-2018)', 'Speech and handwriting recognition'],
    caption: 'Transformers took over text after 2018, but LSTMs and GRUs remain strong for compact, streaming time-series work.',
    notes: { time: '1 min', say: 'Next deck goes deep on RNN and LSTM maths; this is the map view.', next: 'What if every word could look at every other word at once?' },
  }));
})();

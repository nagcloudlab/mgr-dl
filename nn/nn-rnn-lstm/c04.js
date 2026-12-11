(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'LSTM: gates that decide' });
  Deck.slide(T.opener({ question: 'How can a model still remember the first sentence by the fourth?', notes: { time: '15 s', say: 'Chapter 4: LSTM, long short-term memory.' } }));
  Deck.slide(T.statement({
    title: 'The clue is far back',
    big: '“I was born in <span class="c-ai">India</span>. I studied in Chennai. After twenty years abroad, I came home. My native language is likely ___.”',
    sub: 'The clue is about 20 words back. A plain RNN has already forgotten it.', subStep: 1,
    notes: { time: '1 min', say: 'Ask the room to fill the blank, then ask how they knew.', explain: 'Humans keep the important fact and drop the filler. LSTM (Long Short-Term Memory, 1997) learns to do the same.' },
  }));
  Deck.slide(T.analogy({
    title: 'The LSTM adds a conveyor belt for memory',
    from: { label: 'A conveyor belt', icon: 'flow', t: 'Items ride along untouched unless a worker takes one off or puts one on.' },
    to: { label: 'LSTM cell state', icon: 'memory', t: 'Memory rides along untouched unless a gate removes or adds something.' },
    points: ['Plain RNN: rewrites its whole memory every step', 'LSTM: edits the memory, only where needed', 'Untouched memory travels far, and so does the gradient'],
    notes: { time: '2 min', say: 'This one picture explains why LSTMs remember longer.', explain: 'The cell state changes only by multiplication with a gate (often near 1) and addition. No squashing at every step, so the gradient does not shrink at every step.' },
  }));
  Deck.slide(grid({
    title: 'Three gates, three questions', cols: 1,
    items: [
      { t: 'Forget gate: what should I erase?', sub: '0 = wipe it · 1 = keep all of it', kind: 'fail', step: 1 },
      { t: 'Input gate: what new information should I write?', sub: 'the new candidate is called c̃', kind: 'ok', step: 2 },
      { t: 'Output gate: what should I show right now?', sub: 'the shown part is the hidden state h', kind: 'ai', step: 3 },
      { t: 'Each gate is a tiny learned layer with a sigmoid', sub: 'it reads xₜ and hₜ₋₁ and outputs 0 to 1: a valve', kind: 'data', step: 4 },
    ],
    notes: { time: '2 min', say: 'Erase, write, show. Three questions the cell answers at every step.', explain: 'Nobody sets the gates by hand. Training learns when to forget and when to write, from the data.' },
  }));
  {
    const W = 1600, H = 640; let g = '';
    g += `<line x1="60" y1="110" x2="1500" y2="110" style="stroke:${C.navy};stroke-width:7"/>` + arr(1480, 110, 1560, 110, 'data') + txt(60, 70, 'cell state c: the conveyor belt', { a: 'start', size: 28, w: 600, fill: C.navy }) + txt(60, 150, 'cₜ₋₁', { a: 'start', size: 28, w: 600, fill: C.navy }) + txt(1540, 150, 'cₜ', { a: 'end', size: 28, w: 600, fill: C.navy });
    g += box(60, 520, 460, 90, { t: 'inputs: xₜ and hₜ₋₁', c: C.data, size: 28 });
    const gate = (x, lab, sub, c, k, op, step) => `<g${st(step)}>${box(x - 150, 330, 300, 110, { t: lab, sub, c, size: 30, ssize: 23 })}${arr(x, 326, x, 150, k)}${node(x, 110, 34, op, { c, size: 36 })}</g>`;
    g += gate(420, 'forget gate f', 'erase how much?', C.fail, 'fail', '×', 1) + gate(860, 'input gate i · c̃', 'write what?', C.ok, 'ok', '+', 2);
    g += `<g${st(3)}>${box(1150, 330, 300, 110, { t: 'output gate o', sub: 'show how much?', c: C.ai, size: 30, ssize: 23 })}${arr(1380, 114, 1380, 326, 'ai')}${txt(1396, 230, 'tanh(cₜ)', { a: 'start', size: 24, w: 600, fill: C.ai })}${arr(1300, 444, 1300, 516, 'ai')}${box(1150, 520, 300, 90, { t: 'hₜ: what is shown', c: C.ai, size: 26 })}</g>`;
    Deck.slide(T.diagram({ title: 'Inside an LSTM cell', svg: SVG(W, H, g, 'LSTM cell'),
      notes: { time: '3 min', say: 'Click 1: the forget gate multiplies the belt (×). Click 2: the input gate adds to it (+). Click 3: the output gate decides what to show as hₜ.', explain: 'The top line is the whole secret: memory flows left to right, touched only by one × and one +.' } }));
  }
  Deck.slide(T.define({
    title: 'Two equations run the whole LSTM',
    term: 'The LSTM update', icon: 'memory', def: 'cₜ = fₜ · cₜ₋₁ + iₜ · c̃ₜ &nbsp;&nbsp;&nbsp; hₜ = oₜ · tanh(cₜ)',
    points: ['<b>fₜ · cₜ₋₁:</b> the old memory you keep', '<b>iₜ · c̃ₜ:</b> the new memory you add', '<b>oₜ · tanh(cₜ):</b> the part you show'],
    notes: { time: '2 min', say: 'Read the first equation aloud: new memory equals kept old memory plus written new memory.', explain: 'Gates use sigmoid (0 to 1, a valve). The candidate c̃ uses tanh (−1 to 1, a signed value to add).' },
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
    const cs = [[0.9, 'mostly keep', C.ai], [0, 'wipe the old memory', C.fail], [1, 'keep it all', C.ok]];
    let g = '';
    cs.forEach(([f, lab, c], k) => { const x = 30 + k * 540, kept = f * 0.8, add = 0.3 * 0.5;
      g += `<g${st(k + 1)}><rect x="${x}" y="30" width="500" height="470" rx="18" style="fill:#fff;stroke:${c};stroke-width:3"/>${txt(x + 250, 84, 'forget f = ' + f.toFixed(2), { size: 30, w: 600, fill: c })}${txt(x + 250, 120, lab, { size: 24, fill: C.muted })}
        ${txt(x + 250, 200, 'kept', { size: 24, fill: C.muted })}${txt(x + 250, 240, `${f.toFixed(2)} × 0.80 = ${kept.toFixed(3)}`, { size: 30, w: 600, fill: C.navy })}
        ${txt(x + 250, 300, '+ new', { size: 24, fill: C.muted })}${txt(x + 250, 340, `0.30 × 0.50 = ${add.toFixed(3)}`, { size: 30, w: 600, fill: C.navy })}
        <line x1="${x + 70}" y1="380" x2="${x + 430}" y2="380" style="stroke:${C.rule};stroke-width:2"/>${txt(x + 250, 440, 'memory = ' + (kept + add).toFixed(3), { size: 34, w: 600, fill: c })}</g>`; });
    Deck.slide(T.diagram({ title: 'One gate, three outcomes', svg: SVG(1650, 530, g, 'Three LSTM memory updates'),
      notes: { time: '2 min', say: 'Old memory 0.80, candidate 0.50, input gate 0.30 throughout. Only the forget gate changes: 0.870, 0.150, 0.950.', explain: 'Real gate values come from learned weights and a sigmoid, so they change at every step and in every memory slot.' } }));
  }
  Deck.slide(grid({
    title: 'Why the LSTM remembers longer', cols: 1,
    items: [
      { t: 'Plain RNN: memory squashed by tanh at every step', sub: 'the gradient shrinks at every step', kind: 'fail', step: 1 },
      { t: 'LSTM: memory changed only by × and +', sub: 'a protected lane', kind: 'ai', step: 2 },
      { t: 'Forget gate ≈ 1: memory and gradient pass almost unchanged', kind: 'ok', step: 3 },
      { t: 'Result: hundreds of steps instead of 10–20', sub: 'not unlimited, but a big jump', kind: 'data', step: 4 },
    ],
    notes: { time: '1 min', say: 'This is the one-line answer to “why LSTM?”', explain: 'The additive path reduces vanishing gradients a lot but does not remove them completely. Very long texts still favour Transformers.' },
  }));
  Deck.slide(T.check({ title: 'Quick check', question: 'The forget gate is 0 and the input gate is 1. What happens to the memory?', options: ['It stays unchanged', 'It is wiped and replaced by the new candidate', 'It doubles', 'The output becomes 0'], correct: 1, answer: 'Forget 0 erases the old memory; input 1 writes the full candidate.', trap: 'Mixing up the forget and output gates.',
    notes: { time: '1 min', ask: 'Vote with fingers, 1 to 4.', expect: 'Wiped and replaced.' } }));
})();

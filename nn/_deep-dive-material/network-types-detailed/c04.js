(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'RNN: learn from sequences' });
  Deck.slide(T.opener({ question: 'Two servers have the same average CPU load. Are they behaving the same?', notes: { time: '15 s', say: 'Chapter 4: recurrent neural networks.' } }));
  const Q = [52, 55, 51, 60, 64, 62, 69, 73, 70, 76];
  {
    const A = [20, 40, 60, 80, 100], B = [100, 80, 60, 40, 20];
    const p = plot({ W: 1000, H: 600, xmin: 0.5, xmax: 5.5, ymin: 0, ymax: 100, xstep: 1, ystep: 25, xt: 'minute', yt: 'CPU utilisation %' });
    const ln = (v, c) => `<path d="${v.map((y, i) => (i ? 'L' : 'M') + p.X(i + 1) + ' ' + p.Y(y)).join('')}" style="fill:none;stroke:${c};stroke-width:5"/>` + v.map((y, i) => p.dot(i + 1, y, { color: c, r: 10 })).join('');
    const g = ln(A, C.fail) + p.label(5, 100, 'Server A: rising', { a: 'end', dx: -20, dy: 8, color: C.fail }) + `<g${st(1)}>${ln(B, C.data)}${p.label(5, 20, 'Server B: falling', { a: 'end', dx: -20, dy: -14, color: C.data })}</g>` + `<g${st(2)}>${p.curve(() => 60, { color: C.muted, dash: true, w: 3 })}${p.label(1.1, 60, 'both average 60%', { a: 'start', dy: -14, color: C.muted })}</g>`;
    Deck.slide(side({
      title: 'Same values, opposite stories: order matters',
      hero: p.svg(g, 'CPU utilisation of two servers'),
      points: [{ t: '“The dog chased the cat”', sub: 'same words as “the cat chased the dog”', kind: 'data' }, { t: 'Same five values, same average', kind: 'ctl', step: 2 }, { t: 'A is heading for overload; B is recovering', kind: 'fail', step: 3 }, { t: 'Need: read the current value, remember the earlier ones', kind: 'ai', step: 4 }],
      sideW: 500,
      notes: { time: '2 min', say: 'An MLP fed these five numbers as unordered features would miss the point.', explain: 'Sequences have two awkward properties: order carries meaning, and length varies. The RNN handles both by reading one step at a time and carrying a memory.' },
    }));
  }
  {
    const W = 1600, H = 640, n = 5, xs = Array.from({ length: n }, (_, i) => 180 + i * 290);
    let g = '';
    xs.forEach((x, i) => { const s = i + 1;
      g += `<g${st(i === 0 ? 0 : 1)}>${box(x - 85, 200, 170, 110, { t: 'RNN cell', c: C.ai, sub: 'same W' })}${box(x - 60, 420, 120, 70, { t: 'x' + '₁₂₃₄₅'[i], c: C.data, size: 30 })}${arr(x, 416, x, 316)}${box(x - 60, 40, 120, 70, { t: 'h' + '₁₂₃₄₅'[i], c: C.ok, size: 30 })}${arr(x, 196, x, 116, 'ok')}${txt(x, 530, 'CPU ' + [20, 40, 60, 80, 100][i] + '% · t = ' + s, { size: 22, fill: C.muted })}</g>`;
      if (i) g += `<g${st(1)}>${arr(xs[i - 1] + 90, 255, x - 92, 255, 'ai')}${txt((xs[i - 1] + x) / 2, 238, 'h' + '₀₁₂₃₄'[i], { size: 22, w: 600, fill: C.ai })}</g>`; });
    g += `<g${st(2)}>${txt(W / 2, 610, 'the hidden state h carries a summary of everything read so far', { size: 26, w: 600, fill: C.ai })}</g>`;
    Deck.slide(T.diagram({ title: 'Unrolled: one cell, reused at every time step', svg: SVG(W, H, g, 'Unrolled recurrent network'),
      notes: { time: '3 min', say: 'Click 1: unroll the loop in time. At each step the same cell reads the new value and the previous hidden state.', explain: 'hₜ = tanh(Wx · xₜ + Wh · hₜ₋₁ + b). The weights are shared across time, just as a CNN shares a filter across space. That is why it handles any length.' } }));
  }
  Deck.slide(T.define({
    title: 'The RNN is the Part 1 neuron plus one input',
    term: 'Recurrent cell', icon: 'clock', def: 'Part 1 neuron: h = f(Wx + b).  RNN: hₜ = tanh(Wₓ xₜ + Wₕ hₜ₋₁ + b).',
    points: ['<b>xₜ:</b> the current observation (this minute’s CPU)', '<b>hₜ₋₁:</b> the memory carried from the previous step', '<b>Same Wₓ, Wₕ, b at every step:</b> weight sharing across time'],
    caption: 'Because the weights are shared, one cell handles sequences of any length.',
    notes: { time: '2 min', say: 'Only one thing is new: the previous hidden state is fed back in.', explain: 'Hidden state and weights are vectors and matrices in practice, but the idea is exactly this.' },
  }));
  {
    const xs = [20, 40, 60, 80, 100], rows = []; let h = 0;
    xs.forEach((x, t) => { const hn = 0.5 * x + 0.5 * h; rows.push([t + 1, x, fmt(h, 3), `0.5 × ${x} + 0.5 × ${fmt(h, 3)}`, `<b>${fmt(hn, 3)}</b>`]); h = hn; });
    NT.rows(({
      title: 'Worked example: memory over five minutes',
      intro: 'A simplified linear cell: hₜ = 0.5 · xₜ + 0.5 · hₜ₋₁, starting from h₀ = 0, reading Server A.',
      cols: ['t', 'CPU xₜ', 'hₜ₋₁', 'calculation', 'new state hₜ'], rows, num: [0, 1, 2, 4], reveal: true,
      statement: 'Each state keeps half of the old one: minute 1 still contributes 20 × 0.5⁵ ≈ 0.6 at t = 5. A decaying memory.',
      notes: { time: '3 min', say: 'One row per click: 10, 25, 42.5, 61.25, 80.625.', explain: 'Real RNNs use vectors, learned weight matrices and a nonlinearity such as tanh. The decay of old information is exactly what causes trouble over long sequences.' },
    }));
  }
  {
    const mini = (ox, ins, outs, lab, d, ex, step) => { let g = ''; const xs = [0, 1, 2, 3].map((i) => ox + 40 + i * 110);
      xs.forEach((x, i) => { g += `<rect x="${x - 34}" y="200" width="68" height="60" rx="10" style="fill:#fff;stroke:${C.ai};stroke-width:3"/>`; if (i) g += arr(xs[i - 1] + 36, 230, x - 38, 230, 'ai');
        if (ins.includes(i)) g += `<rect x="${x - 26}" y="320" width="52" height="40" rx="8" style="fill:#EEF3FE;stroke:${C.data};stroke-width:2.5"/>` + arr(x, 316, x, 266);
        if (outs.includes(i)) g += `<rect x="${x - 26}" y="100" width="52" height="40" rx="8" style="fill:#EAF5EE;stroke:${C.ok};stroke-width:2.5"/>` + arr(x, 196, x, 146, 'ok'); });
      return `<g${st(step)}>${g}${txt(ox + 205, 420, lab, { size: 28, w: 600, fill: C.navy })}${txt(ox + 205, 456, d, { size: 22, fill: C.muted })}${txt(ox + 205, 494, ex, { size: 22, w: 600, fill: C.ai })}</g>`; };
    Deck.slide(T.diagram({ title: 'Three ways to use a sequence model',
      svg: SVG(1500, 520, mini(20, [0, 1, 2, 3], [3], 'Many to one', 'read all, answer once', 'trace → overload?', 1) + mini(520, [0], [0, 1, 2, 3], 'One to many', 'one input, a sequence out', 'image → caption', 2) + mini(1020, [0, 1, 2, 3], [0, 1, 2, 3], 'Many to many', 'an output at every step', 'each minute → alert flag', 3), 'Sequence patterns'),
      notes: { time: '2 min', say: 'Blue: inputs. Green: outputs. Purple: the reused cell.', explain: 'Sentiment of a review is many-to-one; image captioning is one-to-many; tagging every word, or translation with an encoder-decoder, is many-to-many.' } }));
  }
  Deck.slide(T.interactive({
    title: 'Try it: an RNN reads a CPU trace',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div><div class="tag"></div><div class="note"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const X = Q.map((q, i) => (i ? (q - Q[i - 1]) / 10 : 0));
      const api = UI.controls(body.querySelector('.c-ctl'), [{ key: 'wx', name: 'input weight Wx', min: 0, max: 2, step: 0.05, value: 0.5, kind: 'data', decimals: 2 }, { key: 'wh', name: 'memory weight Wh', min: 0, max: 1.2, step: 0.05, value: 0.8, kind: 'ai', decimals: 2 }], ctx, (v) => {
        let h = 0; const H = X.map((x) => (h = Math.tanh(v.wx * x + v.wh * h)));
        const p = plot({ W: 1000, H: 600, xmin: 0, xmax: 11, ymin: -1, ymax: 1, xstep: 1, ystep: 0.5, xt: 'minute', yt: 'value' });
        const bars = X.map((x, i) => `<rect x="${p.X(i + 1) - 18}" y="${Math.min(p.Y(x), p.Y(0))}" width="36" height="${Math.abs(p.Y(x) - p.Y(0))}" style="fill:${C.data};opacity:.35"/>`).join('');
        body.querySelector('.c-plot').innerHTML = p.svg(bars + `<path d="${H.map((y, i) => (i ? 'L' : 'M') + p.X(i + 1) + ' ' + p.Y(y)).join('')}" style="fill:none;stroke:${C.ai};stroke-width:6"/>` + H.map((y, i) => p.dot(i + 1, y, { color: C.ai, r: 9 })).join(''), 'Hidden state over the term');
        const t = body.querySelector('.tag'); t.className = 'tag ' + (v.wh < 0.3 ? 'fail' : v.wh > 1 ? 'ctl' : 'ok');
        t.textContent = v.wh < 0.3 ? 'short memory: reacts only to this minute' : v.wh > 1 ? 'memory saturates: stuck near ±1' : 'balanced: a running summary of the trend';
        body.querySelector('.note').innerHTML = 'blue bars: change in CPU this minute<br>purple: hidden state h';
      });
      return { api };
    },
    notes: { time: '4 min', demo: 'Memory weight 0: the purple line copies the bars. 0.8: it smooths into a trend. 1.2: it saturates near 1 and stops reacting. Input weight 0: nothing gets in.', explain: 'Training picks these weights to make the final hidden state useful for the prediction. The trade-off between remembering and reacting is exactly what LSTM gates manage better.' },
  }));
  Deck.slide(T.statement({
    title: 'The weakness: memory fades',
    big: 'Backprop through 30 time steps multiplies 30 factors. <span class="c-fail">Early steps get almost no gradient.</span>',
    sub: 'Backpropagation through time (BPTT) hits the vanishing-gradient problem from deck 1. Plain RNNs remember roughly 10–20 steps.', subStep: 1,
    notes: { time: '1 min', say: 'Unrolled over time, an RNN is a very deep network with shared weights.', explain: 'With a memory factor below 1, the influence of step 1 shrinks like 0.8ᵗ. Above 1 it explodes. The LSTM was invented in 1997 precisely to fix this.' },
  }));
  NT.rows(({
    title: 'When is a plain RNN suitable?',
    cols: ['Problem', 'Suitability'],
    rows: [['Short sequential patterns', '<span class="c-ok">suitable</span>'], ['Sensor data processing', '<span class="c-ok">suitable</span>'], ['Streaming sequence classification', '<span class="c-ok">suitable</span>'], ['Basic time-series prediction', '<span class="c-ctl">suitable as a baseline</span>'], ['Long document understanding', '<span class="c-fail">often better alternatives</span>'], ['Long-term dependencies', '<span class="c-fail">consider LSTM, GRU or Transformer</span>']],
    reveal: true,
    notes: { time: '1 min', say: 'Short and streaming: fine. Long and complex: move on.', next: 'Give the memory a protected lane.', explain: 'A plain RNN is a sensible, cheap baseline; beat it before reaching for bigger models.' },
  }));
})();

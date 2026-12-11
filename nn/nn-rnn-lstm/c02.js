(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'The RNN: read, remember, repeat' });
  Deck.slide(T.analogy({
    title: 'An RNN reads like you read a novel',
    from: { label: 'You reading a novel', icon: 'book', t: 'One page at a time, carrying the story so far in your head.' },
    to: { label: 'RNN (Recurrent Neural Network)', icon: 'clock', t: 'One step at a time, carrying a hidden state: a summary so far.' },
    points: ['Page you are reading = input xₜ', 'Story so far = hidden state hₜ', 'Same brain on every page = same weights at every step'],
    notes: { time: '1 min', say: 'You do not re-read the whole book on every page. You keep a running summary. That is exactly the hidden state.', explain: '“Recurrent” means the output of one step returns as an input to the next.' },
  }));
  {
    let g = box(300, 230, 260, 140, { t: 'RNN cell', sub: 'weights W', c: C.ai, size: 32 });
    g += `<g${st(1)}>${box(370, 490, 120, 70, { t: 'xₜ', c: C.data, size: 30 })}${arr(430, 486, 430, 376)}${txt(510, 535, 'this step’s input', { a: 'start', size: 24, fill: C.data })}</g>`;
    g += `<g${st(2)}>${arr(564, 300, 716, 300, 'ok')}${box(720, 265, 120, 70, { t: 'hₜ', c: C.ok, size: 30 })}${txt(780, 380, 'memory out', { size: 24, fill: C.ok })}</g>`;
    g += `<g${st(3)}>${arr(520, 226, 340, 226, 'ai', null, [430, 40])}${txt(430, 112, 'hₜ₋₁ loops back', { size: 26, w: 600, fill: C.ai })}</g>`;
    Deck.slide(side({
      title: 'One cell with a loop',
      hero: SVG(900, 600, g, 'Folded recurrent cell'),
      points: [{ t: 'Input xₜ goes in', kind: 'data', step: 1 }, { t: 'Memory hₜ comes out', kind: 'ok', step: 2 }, { t: 'hₜ feeds back in at the next step', kind: 'ai', step: 3 }, { t: 'That loop is the “recurrent” in RNN', step: 4 }],
      sideW: 560,
      notes: { time: '1 min', say: 'Three clicks: input, output, loop.', explain: 'A compact drawing. To see what really happens, we unroll the loop in time on the next slide.' },
    }));
  }
  {
    const W = 1600, H = 640, xs = Array.from({ length: 5 }, (_, i) => 180 + i * 290);
    let g = '';
    xs.forEach((x, i) => {
      g += `<g${st(i === 0 ? 0 : 1)}>${box(x - 85, 200, 170, 110, { t: 'RNN cell', c: C.ai, sub: 'same W' })}${box(x - 60, 420, 120, 70, { t: 'x' + '₁₂₃₄₅'[i], c: C.data, size: 30 })}${arr(x, 416, x, 316)}${box(x - 60, 40, 120, 70, { t: 'h' + '₁₂₃₄₅'[i], c: C.ok, size: 30 })}${arr(x, 196, x, 116, 'ok')}${txt(x, 530, 'minute ' + (i + 1), { size: 24, fill: C.muted })}</g>`;
      if (i) g += `<g${st(1)}>${arr(xs[i - 1] + 90, 255, x - 92, 255, 'ai')}${txt((xs[i - 1] + x) / 2, 238, 'h' + '₀₁₂₃₄'[i], { size: 24, w: 600, fill: C.ai })}</g>`;
    });
    g += `<g${st(2)}>${txt(W / 2, 610, 'the hidden state carries a summary of everything read so far', { size: 28, w: 600, fill: C.ai })}</g>`;
    Deck.slide(T.diagram({ title: 'Unrolled: the same cell at every time step', svg: SVG(W, H, g, 'Unrolled recurrent network'),
      notes: { time: '2 min', say: 'Click 1: unroll the loop in time. Five copies on screen, but it is one cell with one set of weights.', explain: 'Because the weights are shared, the same cell handles 5 steps or 5,000.' } }));
  }
  Deck.slide(T.define({
    title: 'The RNN is the Part 1 neuron plus one input',
    term: 'Recurrent cell', icon: 'clock', def: 'hₜ = tanh(Wₓ · xₜ + Wₕ · hₜ₋₁ + b)',
    points: ['<b>Part 1 neuron:</b> h = f(W · x + b)', '<b>New input hₜ₋₁:</b> the memory from the previous step', '<b>tanh:</b> keeps the memory between −1 and +1', '<b>Same Wₓ, Wₕ, b</b> at every step'],
    notes: { time: '2 min', say: 'Only one thing is new: the previous hidden state is fed back in, with its own weight Wₕ.', explain: 'In practice hₜ is a vector (64 or 128 numbers) and Wₓ, Wₕ are matrices, but the idea is exactly this one line.' },
  }));
  {
    const W = 1700, H = 620, X = [20, 40, 60, 80, 100], xs = X.map((_, i) => 170 + i * 340);
    let g = txt(W / 2, 50, 'simplified rule:  h = 0.5 · x + 0.5 · h(previous),  start h₀ = 0', { size: 30, w: 600, fill: C.navy });
    let h = 0;
    X.forEach((x, i) => { const hn = 0.5 * x + 0.5 * h, cx = xs[i];
      g += `<g${st(i + 1)}>${box(cx - 80, 480, 160, 70, { t: 'x = ' + x, c: C.data, size: 28 })}${arr(cx, 476, cx, 432)}${arr(cx, 378, cx, 330)}${txt(cx, 412, `0.5×${x} + 0.5×${fmt(h, 3)}`, { size: 24, fill: C.muted })}${node(cx, 255, 70, fmt(hn, 3), { c: C.ok, size: 30 })}${txt(cx, 160, 'h' + '₁₂₃₄₅'[i], { size: 30, w: 600, fill: C.ok })}${i ? arr(xs[i - 1] + 74, 255, cx - 76, 255, 'ai') : ''}</g>`;
      h = hn; });
    g += `<g${st(6)}>${txt(W / 2, 605, 'minute 1 still counts at the end, but only about 0.6 of it: the memory decays', { size: 28, w: 600, fill: C.fail })}</g>`;
    Deck.slide(T.diagram({ title: 'Worked example: the memory over five minutes', svg: SVG(W, H, g, 'RNN hidden state step by step'),
      notes: { time: '3 min', say: 'Server A: 20, 40, 60, 80, 100. One step per click: 10, 25, 42.5, 61.25, 80.625.', explain: 'Each step keeps half of the old memory, so minute 1’s 20 is halved at every later step: 20 × 0.5 × 0.5⁴ ≈ 0.6. Keep this decay in mind: it is the core weakness of plain RNNs.' } }));
  }
  const Q = [52, 55, 51, 60, 64, 62, 69, 73, 70, 76];
  Deck.slide(T.interactive({
    title: 'Try it: an RNN reads a CPU trace',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div><div class="tag"></div><div class="note"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const X = Q.map((q, i) => (i ? (q - Q[i - 1]) / 10 : 0));
      const api = UI.controls(body.querySelector('.c-ctl'), [{ key: 'wx', name: 'input weight Wₓ', min: 0, max: 2, step: 0.05, value: 0.5, kind: 'data', decimals: 2 }, { key: 'wh', name: 'memory weight Wₕ', min: 0, max: 1.2, step: 0.05, value: 0.8, kind: 'ai', decimals: 2 }], ctx, (v) => {
        let h = 0; const H = X.map((x) => (h = Math.tanh(v.wx * x + v.wh * h)));
        const p = plot({ W: 1000, H: 600, xmin: 0, xmax: 11, ymin: -1, ymax: 1, xstep: 1, ystep: 0.5, xt: 'minute', yt: 'value' });
        const bars = X.map((x, i) => `<rect x="${p.X(i + 1) - 18}" y="${Math.min(p.Y(x), p.Y(0))}" width="36" height="${Math.abs(p.Y(x) - p.Y(0))}" style="fill:${C.data};opacity:.35"/>`).join('');
        body.querySelector('.c-plot').innerHTML = p.svg(bars + `<path d="${H.map((y, i) => (i ? 'L' : 'M') + p.X(i + 1) + ' ' + p.Y(y)).join('')}" style="fill:none;stroke:${C.ai};stroke-width:6"/>` + H.map((y, i) => p.dot(i + 1, y, { color: C.ai, r: 9 })).join(''), 'Hidden state over time');
        const t = body.querySelector('.tag'); t.className = 'tag ' + (v.wh < 0.3 ? 'fail' : v.wh > 1 ? 'ctl' : 'ok');
        t.textContent = v.wh < 0.3 ? 'short memory: reacts only to this minute' : v.wh > 1 ? 'memory saturates: stuck near ±1' : 'balanced: a running summary of the trend';
        body.querySelector('.note').innerHTML = 'blue bars: change in CPU this minute<br>purple line: hidden state h';
      });
      return { api };
    },
    notes: { time: '4 min', demo: 'Memory weight 0: the purple line copies the bars. 0.8: it smooths into a trend. 1.2: it saturates near 1 and stops reacting. Input weight 0: nothing gets in.', explain: 'Training picks these weights for us. The trade-off between remembering and reacting is what LSTM gates manage much better.' },
  }));
  {
    const mini = (ox, ins, outs, lab, d, ex, step) => { let g = ''; const xs = [0, 1, 2, 3].map((i) => ox + 40 + i * 110);
      xs.forEach((x, i) => { g += `<rect x="${x - 34}" y="200" width="68" height="60" rx="10" style="fill:#fff;stroke:${C.ai};stroke-width:3"/>`; if (i) g += arr(xs[i - 1] + 36, 230, x - 38, 230, 'ai');
        if (ins.includes(i)) g += `<rect x="${x - 26}" y="320" width="52" height="40" rx="8" style="fill:#EEF3FE;stroke:${C.data};stroke-width:2.5"/>` + arr(x, 316, x, 266);
        if (outs.includes(i)) g += `<rect x="${x - 26}" y="100" width="52" height="40" rx="8" style="fill:#EAF5EE;stroke:${C.ok};stroke-width:2.5"/>` + arr(x, 196, x, 146, 'ok'); });
      return `<g${st(step)}>${g}${txt(ox + 205, 420, lab, { size: 30, w: 600, fill: C.navy })}${txt(ox + 205, 458, d, { size: 24, fill: C.muted })}${txt(ox + 205, 498, ex, { size: 24, w: 600, fill: C.ai })}</g>`; };
    Deck.slide(T.diagram({ title: 'Three ways to use an RNN',
      svg: SVG(1500, 520, mini(20, [0, 1, 2, 3], [3], 'Many to one', 'read all, answer once', 'review → positive?', 1) + mini(520, [0], [0, 1, 2, 3], 'One to many', 'one input, a sequence out', 'image → caption', 2) + mini(1020, [0, 1, 2, 3], [0, 1, 2, 3], 'Many to many', 'an answer at every step', 'each minute → alert?', 3), 'Sequence patterns'),
      notes: { time: '2 min', say: 'Blue: inputs. Green: outputs. Purple: the same cell, reused.', explain: 'Sentiment of a review: many to one. Image captioning: one to many. Tagging every word, or an alert flag every minute: many to many.' } }));
  }
  Deck.slide(T.check({ title: 'Quick check', question: 'An RNN reads a sequence of 100 steps. How many different sets of weights does it use?', options: ['100, one per step', 'One set, shared by every step', '50', 'It depends on the input values'], correct: 1, answer: 'One set of weights, reused at every step.', trap: 'The unrolled drawing shows many copies, but they are all the same cell.',
    notes: { time: '1 min', ask: 'Vote with fingers, 1 to 4.', expect: 'One set, shared by every step.' } }));
})();

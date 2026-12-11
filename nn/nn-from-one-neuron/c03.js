(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Bending a line' });
  Deck.slide(T.opener({ question: 'How does a neuron bend a line?', notes: { time: '15 s', say: 'Chapter 3: ReLU, the simplest bend.' } }));
  {
    const zs = [-3, -2, -1, 0, 1, 2, 3];
    Deck.slide(side({
      title: 'ReLU: an on/off switch',
      hero: (() => {
        const W = 980, H = 600, ins = [-3, -1, 0, 2, 3]; let g = '';
        g += `<rect x="390" y="40" width="200" height="${ins.length * 100}" rx="22" style="fill:#fff;stroke:${C.ai};stroke-width:4"/>` + txt(490, 30, 'ReLU = max(0, z)', { size: 28, w: 600, fill: C.ai, mono: true });
        ins.forEach((z, i) => { const y = 90 + i * 100, on = z > 0, c = on ? C.ok : C.faint, step = on ? 2 : 1;
          g += `<rect x="60" y="${y - 32}" width="180" height="64" rx="32" style="fill:#fff;stroke:${C.data};stroke-width:3"/>` + txt(150, y + 11, 'z = ' + num(z), { size: 30, w: 600, fill: C.data, mono: true }) + `<path class="ar data" d="M244 ${y}L384 ${y}" marker-end="url(#dg-h-data)"/>`;
          g += `<g${st(step)}>${txt(490, y + 10, on ? 'pass' : 'block', { size: 28, w: 600, fill: on ? C.ok : C.fail })}<path class="ar ${on ? 'ok' : ''}" d="M596 ${y}L736 ${y}" style="stroke:${c};stroke-width:3" marker-end="url(#dg-h-${on ? 'ok' : 'data'})"/><rect x="742" y="${y - 32}" width="140" height="64" rx="32" style="fill:${on ? '#EAF5EE' : '#F1F2F4'};stroke:${c};stroke-width:3"/>${txt(812, y + 11, String(relu(z)), { size: 32, w: 600, fill: on ? C.ok : C.muted, mono: true })}${txt(900, y + 10, on ? 'ON' : 'OFF', { a: 'start', size: 24, w: 600, fill: on ? C.ok : C.fail })}</g>`; });
        return Dg.svg(W, H, g, { title: 'ReLU passes positive inputs and blocks the rest' });
      })(),
      points: [{ t: 'Rectified Linear Unit' }, { t: 'Negative in → 0 out: the neuron is off', kind: 'fail', step: 1 }, { t: 'Positive in → passed through: on', kind: 'ok', step: 2 }, { t: 'In code: Math.max(0, z)', mono: true, step: 3 }],
      notes: { time: '2 min', say: 'One line of code. Negative values become 0; positive values pass unchanged.', explain: 'Think of a switch: off below 0, on above. That on/off behaviour is what creates the corner.' },
    }));
  }
  {
    const p = plot({ W: 900, H: 600, xmin: -3, xmax: 3, ymin: -3, ymax: 3, xstep: 1, ystep: 1, xt: 'z, the weighted input', yt: 'output' });
    const s = p.curve((z) => z, { color: C.faint, w: 3, dash: true }) + p.label(-2.2, -2.2, 'z', { color: C.muted, dy: -14 }) + p.curve(relu, { color: C.ai, w: 6, step: 1 }) +
      `<g${st(2)}><circle cx="${p.X(0)}" cy="${p.Y(0)}" r="14" style="fill:${C.ctl};stroke:#fff;stroke-width:4"/>${p.label(0, 0, 'the bend', { color: C.ctl, dy: 50 })}</g>`;
    Deck.slide(side({
      title: 'One sharp bend at z = 0',
      hero: p.svg(s, 'ReLU'),
      points: [{ t: 'Dashed: the plain line z', kind: 'data' }, { t: 'Purple: after ReLU', kind: 'ai', step: 1 }, { t: 'Flat, then rising: one corner', kind: 'ctl', step: 2 }],
      notes: { time: '1 min', say: 'Left of zero the output is folded flat. Right of zero it is the identity line.', next: 'Can we move the corner?' },
    }));
  }
  {
    const p = dataPlot({ ymax: 6, yt: 'neuron output' });
    const N = [[0, C.ai, 'ReLU(x)'], [-2, C.data, 'ReLU(x − 2)'], [-4, C.ctl, 'ReLU(x − 4)']];
    const s = N.map(([b, c, l], i) => p.curve((x) => relu(x + b), { color: c, step: i + 1 }) + `<g${st(i + 1)}><circle cx="${p.X(-b)}" cy="${p.Y(0)}" r="11" style="fill:${c}"/></g>` + p.label(5.95, 5.95 + b, l, { color: c, a: 'end', dy: -16, step: i + 1 })).join('');
    Deck.slide(side({
      title: 'The bias moves the bend',
      hero: p.svg(s, 'Three ReLU neurons with different biases'),
      points: [{ t: 'Same input x, all weights = 1' }, { t: 'Bias 0 → bends at x = 0', kind: 'ai', step: 1 }, { t: 'Bias −2 → bends at x = 2', kind: 'data', step: 2 }, { t: 'Bias −4 → bends at x = 4', kind: 'ctl', step: 3 }],
      notes: { time: '2 min', say: 'Three neurons, exactly the same input. One click each.', explain: 'Each neuron is silent until x passes its own threshold. Notice that 2 and 4 are exactly where our data bends.' },
    }));
  }
  {
    const N = [[1, 0, C.data], [2, -2, C.ctl], [3, -4, C.ok]];
    const W = 820, H = 230, x0 = -0.8, x1 = 5.4, X = (x) => 40 + (x - x0) / (x1 - x0) * (W - 70), Y0 = 160, Y = (y) => Y0 - y * 44;
    const row = ([n, b, c], i) => {
      const k = -b;
      const end = Math.min(5.3, k + 3.2);
      let g = `<line x1="${X(0)}" y1="12" x2="${X(0)}" y2="${Y0}" style="stroke:${C.faint};stroke-width:3"/><line x1="${X(x0)}" y1="${Y0}" x2="${X(x1)}" y2="${Y0}" style="stroke:${C.faint};stroke-width:3"/>`;
      g += `<path d="M${X(x0)} ${Y0}L${X(k)} ${Y0}L${X(end)} ${Y(end - k)}" style="fill:none;stroke:${c};stroke-width:9;stroke-linecap:round;stroke-linejoin:round"/>`;
      g += `<circle cx="${X(k)}" cy="${Y0}" r="14" style="fill:${c}"/>` + txt(X(0), Y0 + 52, '0', { size: 34, w: 500, fill: C.navy });
      if (k) g += txt(X(k), Y0 + 52, String(k), { size: 34, w: 500, fill: C.navy });
      return `<div class="nrow"${st(i + 1)}><div><div class="nh">Neuron ${n}</div><div class="nf">h<sub>${n}</sub> = ReLU(x${b ? ' − ' + -b : ''})</div><div class="nm">Weight = 1, Bias = ${num(b)}</div><div class="nm">Bends at <b style="color:${c}">x = ${k}</b></div></div>${Dg.svg(W, H, g, { title: 'Neuron ' + n + ' output' })}</div>`;
    };
    Deck.slide(T.diagram({
      title: 'Where does a ReLU neuron bend?',
      svg: `<div class="nrows">${N.map(row).join('')}<div class="nrule"${st(4)}>Bend where w·x + b = 0 &nbsp;→&nbsp; <b class="c-ai">x = −b ÷ w</b> &nbsp;<span>e.g. ReLU(2x − 6) bends at 3 · if w &lt; 0 it is ON to the left</span></div></div>`,
      notes: { time: '2 min', say: 'One neuron per click. Same weight, different bias: the bend slides right.', explain: 'Set the weighted input to zero and solve for x. With training, w and b change, so the bend moves to wherever it reduces the error.', ask: 'Where does ReLU(3x − 6) bend?', expect: 'x = 2.' },
    }));
  }
  Deck.slide(T.check({
    question: 'Where does ReLU(x − 5) bend?',
    options: ['x = 0', 'x = −5', 'x = 5', 'It does not bend'], correct: 2,
    answer: 'At x = 5, where x − 5 = 0.',
    trap: 'Reading the bias −5 as the bend location.',
    notes: { time: '1 min', say: 'Show of hands, then reveal.', next: 'One neuron gives one bend. Our data needs two.' },
  }));
})();

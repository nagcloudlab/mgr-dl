(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'One neuron' });
  Deck.slide(T.opener({ question: 'What can a single neuron do?', notes: { time: '15 s', say: 'Chapter 2: the building block, and its limit.' } }));
  {
    const W = 920, H = 420, y = 200;
    const s = `<g><circle cx="110" cy="${y}" r="62" style="fill:#EEF3FE;stroke:${C.data};stroke-width:3.5"/>${txt(110, y + 12, 'x', { size: 36, w: 600, fill: C.data })}${txt(110, y + 100, 'study hours', { size: 22, w: 500, fill: C.muted })}</g>` +
      `<path class="ar data" d="M176 ${y}L384 ${y}" marker-end="url(#dg-h-data)"/>` + txt(280, y - 22, '× w', { size: 34, w: 600, fill: C.ai, mono: true, step: 1 }) +
      `<g${st(2)}><circle cx="460" cy="${y}" r="70" style="fill:#F3EEFD;stroke:${C.ai};stroke-width:3.5"/>${txt(460, y + 15, 'Σ', { size: 46, w: 600, fill: C.ai })}${txt(460, y + 110, '+ b', { size: 32, w: 600, fill: C.ctl, mono: true })}</g>` +
      `<path class="ar req" d="M534 ${y}L730 ${y}" marker-end="url(#dg-h-req)"${st(3)}/>` +
      `<g${st(3)}><circle cx="806" cy="${y}" r="62" style="fill:#fff;stroke:${C.navy};stroke-width:3.5"/>${txt(806, y + 13, 'ŷ', { size: 38, w: 600 })}${txt(806, y + 100, 'predicted score', { size: 22, w: 500, fill: C.muted })}</g>`;
    Deck.slide(side({
      title: 'One neuron: multiply, add, answer',
      hero: Dg.svg(W, H, s, { title: 'One neuron with one input' }),
      points: [{ t: 'w, the weight: how strongly x counts', kind: 'ai', step: 1 }, { t: 'b, the bias: a fixed shift', kind: 'ctl', step: 2 }, { t: 'ŷ = w · x + b', mono: true, step: 3 }],
      notes: { time: '2 min', say: 'You already know this equation from school: it is a straight line, y = m·x + c.', explain: 'ŷ (y-hat) means the predicted value; y without the hat is the actual value.', ask: 'With w = 2 and b = 0, what does the neuron say for 3 hours?', expect: '6.' },
    }));
  }
  {
    const rows = XS.map((x, i) => { const yh = 2 * x, ok = yh === YS[i]; return [x, YS[i], `<b class="${ok ? 'c-ok' : 'c-fail'}">${yh}</b>`, ok ? '✓' : `<span class="c-fail">off by ${yh - YS[i]}</span>`]; });
    Deck.slide(side({
      title: 'Try w = 2, b = 0',
      hero: tbl(['x', 'actual y', 'ŷ = 2x', 'result'], rows, { num: [0, 1, 2] }),
      points: [{ t: 'Right for 0, 1 and 2 hours', kind: 'ok', step: 1 }, { t: 'Wrong from 3 hours on, and getting worse', kind: 'fail', step: 2 }, { t: 'The line keeps climbing; the data levels off', step: 3 }],
      notes: { time: '2 min', say: 'Read the table top to bottom. The first three rows are perfect.', ask: 'Can any other w and b fix rows 3 to 6 without breaking rows 0 to 2?', expect: 'No: any straight line through the first three points is exactly this one.' },
    }));
  }
  {
    const p = dataPlot({ ymax: 14 });
    const s = p.curve((x) => 2 * x, { color: C.ai }) + XS.map((x, i) => (2 * x !== YS[i] ? p.vline(x, YS[i], 2 * x, { color: C.fail, w: 4, step: 1 }) : '')).join('') + p.dots(DATA) + p.label(5.6, 11.2, 'ŷ = 2x', { color: C.ai, a: 'end', dx: -18 });
    Deck.slide(side({
      title: 'A single linear neuron draws a straight line',
      hero: p.svg(s, 'Line 2x against the data'),
      points: [{ t: 'Red bars: the misses', kind: 'fail', step: 1 }, { t: 'Weight = slope', kind: 'ai', step: 2 }, { t: 'Bias = position', kind: 'ctl', step: 3 }, { t: 'Neither can make a bend', kind: 'fail', step: 4 }],
      notes: { time: '2 min', say: 'The misses grow with every hour past 2.', explain: 'w tilts the line; b slides it up and down. Tilting and sliding a straight line never makes it bend.' },
    }));
  }
  {
    const L = dataPlot({ W: 640, H: 480, ymax: 12, ystep: 4, yt: 'ŷ' }), R = dataPlot({ W: 640, H: 480, ymin: -4, ymax: 8, ystep: 4, yt: 'ŷ' });
    const ls = [[0.5, C.faint, 1], [1, C.data, 2], [2, C.ai, 3]].map(([w, c, s]) => L.curve((x) => w * x, { color: c, step: s }) + L.label(6, w * 6, 'w = ' + w, { color: c, a: 'end', dx: -6, dy: -14, step: s })).join('');
    const rs = [[-2, C.faint, 4], [0, C.data, 5], [2, C.ctl, 6]].map(([b, c, s]) => R.curve((x) => x + b, { color: c, step: s }) + R.label(6, 6 + b, 'b = ' + num(b), { color: c, a: 'end', dx: -6, dy: -14, step: s })).join('');
    Deck.slide(T.diagram({
      title: 'Weight tilts the line, bias slides it',
      svg: `<div class="duo"><div>${L.svg(ls, 'Changing the weight')}<div class="cap">Change w <small>b = 0: the slope changes</small></div></div><div>${R.svg(rs, 'Changing the bias')}<div class="cap">Change b <small>w = 1: the line moves</small></div></div></div>`,
      notes: { time: '2 min', say: 'Left: three weights, same bias. Right: three biases, same weight. One line per click.', ask: 'Which knob would you turn to make the line bend?', expect: 'Neither can — that is the point.' },
    }));
  }
  Deck.slide(T.interactive({
    title: 'Try it: one neuron, four activations',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div><div class="c-act"></div><div class="out"><span class="big"></span><span class="lbl">prediction at x = 3 (actual 5)</span></div><div class="note"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const host = body.querySelector('.c-plot'); let act = 'linear', vals = { w: 2, b: 0 };
      const F = { linear: (z) => z, relu, sigmoid: sig, tanh: Math.tanh };
      const draw = () => {
        const f = (x) => F[act](vals.w * x + vals.b), p = dataPlot({ W: 860, H: 600, ymin: -6, ymax: 8, ystep: 2, yt: 'ŷ' });
        host.innerHTML = p.svg(p.curve(f, { color: C.ai }) + p.dots(DATA) + p.dot(3, f(3)), 'Neuron output against hours');
        body.querySelector('.big').textContent = fmt(f(3));
        body.querySelector('.note').innerHTML = `ŷ = <b>${act === 'linear' ? '' : act + '('}${fmt(vals.w, 1)}·x ${vals.b < 0 ? '−' : '+'} ${fmt(Math.abs(vals.b), 1)}${act === 'linear' ? '' : ')'}</b>`;
      };
      const api = UI.controls(body.querySelector('.c-ctl'), [
        { key: 'w', name: 'weight w', min: -3, max: 3, step: 0.1, value: 2, kind: 'ai', decimals: 1 },
        { key: 'b', name: 'bias b', min: -5, max: 5, step: 0.5, value: 0, kind: 'data', decimals: 1 },
      ], ctx, (v) => { vals = v; draw(); });
      UI.choice(body.querySelector('.c-act'), [{ key: 'linear', label: 'Linear' }, { key: 'relu', label: 'ReLU' }, { key: 'sigmoid', label: 'Sigmoid' }, { key: 'tanh', label: 'Tanh' }], ctx, (k) => { act = k; draw(); }, 'act');
      return { api };
    },
    notes: { time: '5 min', demo: '1. Change the weight: the slope changes. 2. Change the bias: the line moves. 3. Select ReLU: a bend appears where w·x + b = 0 (set b = −4 with w = 1 to put it at x = 4). 4. Sigmoid or Tanh: a smooth S-curve appears.', ask: 'What created the bend: more weights, or the activation?', expect: 'The activation. Changing w and b only moves and tilts the line.' },
  }));
  Deck.slide(T.misconception({
    title: 'More weights will not bend the line',
    myth: 'If one neuron cannot fit the curve, give it more weights.',
    fact: 'Weights and biases only tilt and move a line. Only an activation function introduces a bend.',
    notes: { time: '1 min', say: 'This is the single most important idea of chapters 2 and 3.', next: 'So what exactly is an activation function, and how does it bend?' },
  }));
})();

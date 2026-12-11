(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Neurons combine' });
  Deck.slide(T.opener({ question: 'How do several neurons make one complex shape?', notes: { time: '15 s', say: 'Chapter 4: the heart of the course. Take your time here.' } }));
  Deck.slide(side({
    title: 'Architecture 1 → 3 → 1',
    hero: net({ weights: true, bias: true }),
    points: [{ t: 'One input: hours', kind: 'data' }, { t: 'Three hidden ReLU neurons', sub: 'bends at 0, 2 and 4', kind: 'ai' }, { t: 'One output neuron', sub: 'weights 2, −1, −1; bias 0' }, { t: 'Names', sub: 'wⱼ, bⱼ feed Hj · vⱼ leaves Hj · output bias bₒ', kind: 'ctl' }],
    sideW: 460,
    notes: { time: '2 min', say: 'Blue numbers: input weights, all 1. Brown: biases 0, −2, −4. Black: output weights 2, −1, −1.', explain: 'The output neuron has no activation: it can produce any number, which is what we want for a score.' },
  }));
  {
    const R = [[1, 0, 2, C.data], [2, 2, -1, C.ctl], [3, 4, -1, C.ok]], W = 1720, H = 760, PX = 350, PW = 470, PH = 160, SX = 1165, SY = 380;
    let s = '';
    R.forEach(([n, k, w, c], i) => {
      const cy = 130 + i * 250, base = cy + 70, X = (x) => PX + x / 6 * PW, Y = (y) => base - y * 24;
      let g = txt(0, cy - 34, `H${n} = ReLU(x${k ? ' − ' + k : ''})`, { a: 'start', size: 32, w: 600, fill: c, mono: true }) + txt(0, cy + 10, `ON from ${k} hours`, { a: 'start', size: 30, w: 600, fill: C.navy }) + txt(0, cy + 48, k ? `OFF (0) before ${k} hours` : 'never off for x ≥ 0', { a: 'start', size: 24, w: 500, fill: C.muted });
      if (k) g += `<rect x="${X(0)}" y="${base - PH}" width="${X(k) - X(0)}" height="${PH}" style="fill:#EEF0F3"/>` + txt((X(0) + X(k)) / 2, base - PH / 2 + 8, 'OFF', { size: 26, w: 600, fill: C.faint });
      g += `<rect x="${X(k)}" y="${base - PH}" width="${X(6) - X(k)}" height="${PH}" style="fill:${c};opacity:.08"/>` + txt((X(k) + X(6)) / 2 - (k ? 0 : 60), base - PH + 34, 'ON', { size: 26, w: 600, fill: c });
      g += `<line x1="${X(0)}" y1="${base}" x2="${X(6)}" y2="${base}" style="stroke:${C.faint};stroke-width:2.5"/>` + [0, 2, 4, 6].map((x) => txt(X(x), base + 30, String(x), { size: 22, w: 500, fill: C.muted })).join('');
      g += `<path d="M${X(0)} ${base}L${X(k)} ${base}L${X(6)} ${Y(6 - k)}" style="fill:none;stroke:${c};stroke-width:7;stroke-linejoin:round;stroke-linecap:round"/><circle cx="${X(k)}" cy="${base}" r="11" style="fill:${c}"/>`;
      const wx = 960, wc = w > 0 ? C.ok : C.fail;
      g += `<path class="ar" d="M${X(6) + 14} ${cy}L${wx - 104} ${cy}" style="stroke:${C.faint};stroke-width:3;fill:none"/>`;
      g += `<rect x="${wx - 100}" y="${cy - 44}" width="200" height="88" rx="14" style="fill:#fff;stroke:${wc};stroke-width:3.5"/>` + txt(wx, cy - 6, `weight ${w > 0 ? '+' : ''}${num(w)}`, { size: 28, w: 600, fill: wc }) + txt(wx, cy + 28, w > 0 ? `adds ${w} × H${n}` : `subtracts H${n}`, { size: 24, w: 500, fill: wc });
      { const dx = SX - (wx + 102), dy = SY - cy, L = Math.hypot(dx, dy), ex = SX - dx / L * 68, ey = SY - dy / L * 68;
        g += `<path class="ar data" d="M${wx + 102} ${cy}L${ex.toFixed(1)} ${ey.toFixed(1)}" marker-end="url(#dg-h-data)"/>`; }
      s += `<g${st(i + 1)}>${g}</g>`;
    });
    const OX = 1310, OW = 400, OB = 560, OXf = (x) => OX + x / 6 * OW, OY = (y) => OB - y * 46, f = (x) => fwd(x).y;
    let o = `<circle cx="${SX}" cy="${SY}" r="58" style="fill:#fff;stroke:${C.ai};stroke-width:4"/>` + txt(SX, SY + 16, 'Σ', { size: 50, w: 600, fill: C.ai });
    o += txt(SX + 55, SY + 100, 'add them up', { size: 24, w: 600, fill: C.ai }) + txt(SX + 55, SY + 130, '(+ bias 0)', { size: 22, w: 500, fill: C.muted }) + `<path class="ar ai" d="M${SX + 62} ${SY}L${OX - 20} ${SY}" marker-end="url(#dg-h-ai)"/>`;
    o += `<line x1="${OX}" y1="${OB}" x2="${OX + OW}" y2="${OB}" style="stroke:${C.faint};stroke-width:2.5"/>` + [0, 2, 4, 6].map((x) => txt(OXf(x), OB + 30, String(x), { size: 22, w: 500, fill: C.muted })).join('');
    o += `<path d="${[0, 2, 4, 6].map((x, i) => (i ? 'L' : 'M') + OXf(x) + ' ' + OY(f(x))).join('')}" style="fill:none;stroke:${C.ai};stroke-width:7;stroke-linejoin:round"/>` + DATA.map(([x, y]) => `<circle cx="${OXf(x)}" cy="${OY(y)}" r="9" style="fill:#fff;stroke:${C.navy};stroke-width:3"/>`).join('');
    o += txt(OX + OW / 2, OY(6) - 40, 'ŷ = 2·H1 − H2 − H3', { size: 30, w: 600, fill: C.ai, mono: true }) + txt(OX + OW / 2, OB + 70, 'study hours x', { size: 22, w: 500, fill: C.muted });
    s += `<g${st(4)}>${o}</g>`;
    Deck.slide(T.diagram({
      title: 'The output is a weighted combination',
      svg: Dg.svg(W, H, s, { title: 'Three ReLU neurons, weighted and summed into the prediction' }),
      notes: { time: '3 min', say: 'One neuron per click. Shaded grey: the neuron is OFF and outputs 0. Tinted: it is ON and its output grows with x.', explain: 'H1 is on from 0 hours, H2 from 2 hours, H3 from 4 hours. Each output is multiplied by its own weight (+2, −1, −1) and summed. A negative weight subtracts a ramp, which is what flattens the curve.', ask: 'At x = 3, which neurons are on?', expect: 'H1 and H2. H3 is still off until 4 hours.' },
    }));
  }
  const build = (k, o) => {
    const p = dataPlot({ ymax: 14, ystep: 2 }), f = (x) => [2 * relu(x), -relu(x - 2), -relu(x - 4)].slice(0, k).reduce((a, b) => a + b, 0);
    const prev = k > 1 ? p.curve((x) => [2 * relu(x), -relu(x - 2), -relu(x - 4)].slice(0, k - 1).reduce((a, b) => a + b, 0), { color: C.faint, w: 3, dash: true }) : '';
    return side({ title: o.title, hero: p.svg(prev + p.curve(f, { color: C.ai, w: 6, step: 1 }) + p.dots(DATA) + (o.mark ? `<g${st(2)}><circle cx="${p.X(o.mark)}" cy="${p.Y(f(o.mark))}" r="20" style="fill:none;stroke:${C.ctl};stroke-width:4"/></g>` : ''), o.title), points: o.points, notes: o.notes });
  };
  Deck.slide(build(1, { title: 'Step 1: H1 alone sets the first slope',
    points: [{ t: 'ŷ = 2·ReLU(x)', mono: true, kind: 'ai', step: 1 }, { t: 'Slope 2: right for 0–2 hours', kind: 'ok', step: 2 }, { t: 'But it keeps climbing', kind: 'fail', step: 3 }],
    notes: { time: '1 min', say: 'Only H1 is connected. It gives the first slope, 2.', next: 'We need the slope to drop after 2 hours.' } }));
  Deck.slide(build(2, { title: 'Step 2: H2 adds a bend at 2 hours', mark: 2,
    points: [{ t: 'ŷ = 2·H1 − H2', mono: true, kind: 'ai', step: 1 }, { t: 'Before 2 hours H2 = 0: no effect', step: 2 }, { t: 'After 2: slope 2 − 1 = 1', kind: 'ok', step: 3 }],
    notes: { time: '2 min', say: 'H2 is silent until 2 hours, so the left part is untouched. After 2 hours, we subtract H2’s growing value.', explain: 'Slopes add: 2 from H1, −1 from H2. So the slope becomes 1 exactly at x = 2. We have built the first bend.' } }));
  Deck.slide(build(3, { title: 'Step 3: H3 flattens it at 4 hours', mark: 4,
    points: [{ t: 'ŷ = 2·H1 − H2 − H3', mono: true, kind: 'ai', step: 1 }, { t: 'After 4: slope 2 − 1 − 1 = 0', kind: 'ok', step: 2 }, { t: 'Every point fits', kind: 'ok', step: 3 }],
    notes: { time: '1 min', say: 'H3 wakes up at 4 hours and cancels the remaining slope.', explain: 'Three neurons, three ramps, one curve with two bends. That is how a network represents a nonlinear relationship.' } }));
  {
    const p = dataPlot({ ymin: -4, ymax: 12, ystep: 4, yt: 'contribution to ŷ' });
    const s = p.curve((x) => 2 * relu(x), { color: C.ai, step: 1 }) + p.label(5.9, 11.8, '2·H1', { color: C.ai, a: 'end', dy: 30, step: 1 }) +
      p.curve((x) => -relu(x - 2), { color: C.data, step: 2 }) + p.label(5.9, -4, '−H2', { color: C.data, a: 'end', dy: -14, step: 2 }) +
      p.curve((x) => -relu(x - 4), { color: C.ctl, step: 3 }) + p.label(5.9, -2, '−H3', { color: C.ctl, a: 'end', dy: -16, step: 3 }) +
      p.curve((x) => fwd(x).y, { color: C.navy, w: 7, step: 4 }) + p.label(5.9, 6, 'sum = ŷ', { color: C.navy, a: 'end', dy: -18, step: 4 });
    Deck.slide(side({
      title: 'Three ramps, one curve',
      hero: p.svg(s, 'Contributions of the three hidden neurons'),
      points: [{ t: 'Rising ramp from H1', kind: 'ai', step: 1 }, { t: 'Falling ramp from H2', kind: 'data', step: 2 }, { t: 'Falling ramp from H3', kind: 'ctl', step: 3 }, { t: 'Add them, point by point', step: 4 }],
      notes: { time: '2 min', say: 'Same network, drawn as its three contributions. Add the three coloured lines vertically at any x and you get the black curve.', explain: 'This picture generalises: any continuous function on a bounded range can be approximated by enough ramps — the idea behind the universal approximation theorem.' },
    }));
  }
  Deck.slide(T.compare({
    title: 'The complete calculation',
    cols: ['x', 'H1 = ReLU(x)', 'H2 = ReLU(x − 2)', 'H3 = ReLU(x − 4)', 'ŷ = 2H1 − H2 − H3', 'actual y'],
    rows: XS.map((x, i) => { const f = fwd(x); return [x, f.h[0], f.h[1], f.h[2], `<b class="c-ai">${f.y}</b>`, YS[i]]; }),
    num: [0, 1, 2, 3, 4, 5], reveal: true,
    notes: { time: '3 min', say: 'One row per click. Ask the room to calculate the next row before you click.', explain: 'Row x = 3: H1 = 3, H2 = 1, H3 = 0. ŷ = 6 − 1 − 0 = 5. Matches.', ask: 'At x = 6, which neurons are on?', expect: 'All three: 6, 4 and 2. ŷ = 12 − 4 − 2 = 6.' },
  }));
  Deck.slide(T.interactive({
    title: 'Try it: build your own bends',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div><div class="out"><span class="big"></span><span class="lbl">average squared error</span></div><div class="note"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const host = body.querySelector('.c-plot');
      const api = UI.controls(body.querySelector('.c-ctl'), [
        { key: 'v1', name: 'H1 output weight v₁', min: -3, max: 3, step: 0.25, value: 2, kind: 'ai', decimals: 2 },
        { key: 'v2', name: 'H2 output weight v₂', min: -3, max: 3, step: 0.25, value: -1, kind: 'ai', decimals: 2 },
        { key: 'k2', name: 'H2 bending point', min: 0, max: 6, step: 0.5, value: 2, kind: 'data', decimals: 1 },
        { key: 'v3', name: 'H3 output weight v₃', min: -3, max: 3, step: 0.25, value: -1, kind: 'ai', decimals: 2 },
        { key: 'k3', name: 'H3 bending point', min: 0, max: 6, step: 0.5, value: 4, kind: 'data', decimals: 1 },
      ], ctx, (v) => {
        const f = (x) => v.v1 * relu(x) + v.v2 * relu(x - v.k2) + v.v3 * relu(x - v.k3);
        const mse = XS.reduce((s, x, i) => s + (f(x) - YS[i]) ** 2, 0) / XS.length;
        const p = dataPlot({ W: 860, H: 600, ymin: -4, ymax: 12, ystep: 2, yt: 'ŷ' });
        host.innerHTML = p.svg(XS.map((x, i) => (Math.abs(f(x) - YS[i]) > 1e-9 ? p.vline(x, YS[i], f(x), { color: C.fail, w: 3 }) : '')).join('') + p.curve(f, { color: C.ai, w: 6 }) + p.dots(DATA), 'Your network against the data');
        body.querySelector('.big').textContent = fmt(mse);
        body.querySelector('.note').innerHTML = `at x = 5: ŷ = <b>${fmt(f(5))}</b> (actual 6)`;
      });
      return { api };
    },
    notes: { time: '6 min', demo: 'Start at the perfect fit (error 0). 1. Set v₂ and v₃ to 0: back to a straight line. 2. Set v₂ = −1: the first bend. 3. Set v₃ = −1: the second bend. 4. Move the bending points and watch the shape change.', explain: 'What you are doing by hand with these sliders is exactly what training does automatically: adjust weights and biases until the error is small.' },
  }));
  Deck.slide(T.interactive({
    title: 'Try it: more neurons, finer fit',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div><div class="out"><span class="big"></span><span class="lbl">largest gap to the target</span></div><div class="tag"></div><div class="note"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const host = body.querySelector('.c-plot'), T0 = (x) => 6 * (1 - Math.exp(-x / 1.6));
      const api = UI.controls(body.querySelector('.c-ctl'), [{ key: 'n', name: 'ReLU neurons (bends)', min: 1, max: 12, step: 1, value: 2, kind: 'ai', decimals: 0 }], ctx, (v) => {
        const ks = Array.from({ length: v.n + 1 }, (_, i) => (6 * i) / v.n), ys = ks.map(T0);
        const f = (x) => { for (let i = 0; i < v.n; i++) if (x <= ks[i + 1]) return ys[i] + (ys[i + 1] - ys[i]) * (x - ks[i]) / (ks[i + 1] - ks[i]); return ys[v.n]; };
        let gap = 0; for (let x = 0; x <= 6; x += 0.01) gap = Math.max(gap, Math.abs(f(x) - T0(x)));
        const p = dataPlot({ ymax: 7, ystep: 1, yt: 'value' });
        host.innerHTML = p.svg(p.curve(T0, { color: C.faint, w: 4, dash: true }) + p.curve(f, { color: C.ai, w: 6, n: 600 }) + p.dots(ks.slice(0, -1).map((k, i) => [k, ys[i]]), { r: 9, fill: C.ai }), 'Piecewise-linear fit with ReLU neurons');
        body.querySelector('.big').textContent = fmt(gap, 3);
        const t = body.querySelector('.tag'); t.className = 'tag ' + (gap < 0.05 ? 'ok' : gap < 0.3 ? 'ctl' : 'fail'); t.textContent = gap < 0.05 ? 'almost indistinguishable' : gap < 0.3 ? 'close' : 'coarse';
        body.querySelector('.note').innerHTML = `dashed: a smooth target curve<br>purple: ${v.n} straight piece${v.n > 1 ? 's' : ''}, one bend per neuron`;
      });
      return { api };
    },
    notes: { time: '3 min', demo: 'Start at 1 neuron (one straight line), then 2, 4, 8, 12. Watch the gap shrink.', explain: 'Each ReLU adds one bend, so n neurons give n straight pieces. With enough pieces you can follow any continuous curve on a bounded range as closely as you like: the universal approximation idea. It says such a network exists, not that training will find it easily.' },
  }));
  Deck.slide(T.statement({
    title: 'Training does this automatically',
    big: 'You just moved sliders until the error was 0. <span class="c-ai">Training does the same — automatically, for millions of sliders.</span>',
    sub: 'Chapters 9 to 13 show exactly how.', subStep: 1,
    notes: { time: '30 s', say: 'Hold on to this: training = automatic slider-moving, guided by the error.', next: 'First: why do three neurons with the same input behave differently?' },
  }));
})();

(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Gradient' });
  Deck.slide(T.opener({ question: 'Which way should a weight move?', notes: { time: '15 s', say: 'Chapter 11: the gradient, for just one weight.' } }));
  Deck.slide(side({
    title: 'A gradient is a sensitivity',
    hero: col(`<div class="eq lg"><span class="ai">∂L</span> / <span class="data">∂v₂</span></div><div class="eq" style="font-family:var(--font);font-weight:500;font-size:34px;max-width:760px"${st(1)}>“If I change <b class="c-data">v₂</b> a little, holding everything else fixed, how much does the <b class="c-ai">loss</b> change?”</div>`, 50),
    points: [{ t: 'Like the slope of a line', sub: 'change in output ÷ change in input' }, { t: 'Here: output = loss, input = one parameter', kind: 'ai', step: 1 }, { t: 'We study only v₂, the wrong weight', kind: 'fail', step: 2 }],
    notes: { time: '2 min', say: 'Read the sentence aloud. That sentence is the definition.', explain: 'The curly ∂ means “partial”: only this one parameter moves; all others are frozen.' },
  }));
  Deck.slide(side({
    title: 'Write the loss in terms of v₂',
    hero: calc([
      { v: 'ŷ = 2·3 + v₂·1 + (−1)·0', k: 'x = 3: H1 = 3, H2 = 1, H3 = 0', step: 0 },
      { op: '=', v: '6 + v₂', cls: 'ai', step: 1 },
      { v: 'L = ½ (6 + v₂ − 5)²', k: 'y = 5', step: 2 },
      { op: '=', v: '½ (v₂ + 1)²', cls: 'ai', tot: true, step: 3 },
    ], 'sm'),
    points: [{ t: 'Freeze every other parameter' }, { t: 'The loss becomes a function of v₂ alone', kind: 'ai', step: 3 }, { t: 'A parabola: lowest at v₂ = −1', kind: 'ok', step: 4 }],
    notes: { time: '2 min', say: 'Substitute the frozen values.', explain: 'Check: at v₂ = −2, L = ½(−1)² = 0.5 — the loss from chapter 10.' },
  }));
  {
    const L = (v) => 0.5 * (v + 1) ** 2, vs = [-3, -2, -1.5, -1, 0, 1];
    const p = plot({ W: 900, H: 600, xmin: -3, xmax: 1, ymin: 0, ymax: 2.2, xstep: 0.5, ystep: 0.5, xt: 'weight v₂ (all else fixed)', yt: 'loss L' });
    const s = p.curve(L, { color: C.ai, w: 6 }) + p.dots(vs.map((v) => [v, L(v)]), { r: 9, step: 1 }) +
      `<g${st(2)}>${p.dot(-2, 0.5, { color: C.fail, r: 14 })}${p.label(-2, 0.5, 'now: −2, loss 0.5', { color: C.fail, dy: -24, dx: 40 })}</g>` +
      `<g${st(3)}>${p.dot(-1, 0, { color: C.ok, r: 14 })}${p.label(-1, 0, 'best: −1, loss 0', { color: C.ok, dy: -26 })}</g>`;
    Deck.slide(side({
      title: 'The loss landscape for one weight',
      hero: p.svg(s, 'Loss against v₂'),
      points: [{ t: 'Each v₂ gives one loss', step: 1 }, { t: 'We are at −2', kind: 'fail', step: 2 }, { t: 'The bottom is at −1', kind: 'ok', step: 3 }, { t: 'A network cannot try every value', sub: 'it uses the slope instead', step: 4 }],
      notes: { time: '2 min', say: 'Dots: the values from the table (−3 → 2, −2 → 0.5, −1.5 → 0.125, −1 → 0, 0 → 0.5, 1 → 2).', explain: 'With millions of weights we cannot draw or search this picture. We only know the slope where we stand.' },
    }));
    const tan = (v0, step) => { const k = v0 + 1, d = 0.7; return `<path d="M${p.X(v0 - d)} ${p.Y(L(v0) - k * d)}L${p.X(v0 + d)} ${p.Y(L(v0) + k * d)}" style="stroke:${C.ctl};stroke-width:5;stroke-linecap:round"${st(step)}/>`; };
    Deck.slide(side({
      title: 'The derivative gives the direction',
      hero: p.svg(p.curve(L, { color: C.faint, w: 4 }) + tan(-2, 1) + p.dot(-2, 0.5, { color: C.fail, r: 14 }) + p.label(-2, 0.5, 'slope −1', { color: C.ctl, dy: 46, step: 1 }) + `<path class="ar ok" d="M${p.X(-2)} ${p.Y(0.5) - 40}L${p.X(-1.5)} ${p.Y(0.5) - 40}" marker-end="url(#dg-h-ok)"${st(3)}/>` + p.label(-1.75, 0.5, 'increase v₂', { color: C.ok, dy: -56, step: 3 }), 'Tangent at v₂ = −2'),
      points: [{ t: 'dL/dv₂ = v₂ + 1', mono: true, kind: 'ai' }, { t: 'At v₂ = −2: gradient = −1', kind: 'ctl', step: 1 }, { t: 'Negative: loss falls if v₂ rises', kind: 'ok', step: 2 }],
      notes: { time: '2 min', say: 'Differentiate ½(v₂ + 1)²: the 2 and the ½ cancel, leaving v₂ + 1.', explain: 'The tangent line slopes downward to the right, so stepping right (increasing v₂) lowers the loss.' },
    }));
  }
  {
    const L = (v) => 0.5 * (v + 1) ** 2, p = plot({ W: 1000, H: 600, xmin: -3, xmax: 1, ymin: 0, ymax: 2.6, xstep: 1, ystep: 0.5, xt: 'parameter value', yt: 'loss' });
    const pt = (v, col, lab, sub, dir, step) => { const k = v + 1, d = 0.45;
      return `<g${st(step)}><path d="M${p.X(v - d)} ${p.Y(L(v) - k * d)}L${p.X(v + d)} ${p.Y(L(v) + k * d)}" style="stroke:${col};stroke-width:4;stroke-linecap:round"/>${p.dot(v, L(v), { color: col, r: 13 })}` +
        (dir ? `<path class="ar ${dir > 0 ? 'ok' : 'fail'}" d="M${p.X(v)} ${p.Y(L(v)) + 46}L${p.X(v + dir * 0.55)} ${p.Y(L(v)) + 46}" marker-end="url(#dg-h-${dir > 0 ? 'ok' : 'fail'})"/>` : '') +
        p.label(v, L(v), lab, { color: col, dy: dir ? -30 : -110, size: 26 }) + p.label(v, L(v), sub, { color: C.muted, dy: dir ? 92 : -76, size: 22 }) + '</g>'; };
    Deck.slide(side({
      title: 'Reading a gradient',
      hero: p.svg(p.curve(L, { color: C.faint, w: 4 }) + pt(-2.4, C.ok, 'gradient negative', '→ increase the parameter', 1, 1) + pt(0.4, C.fail, 'gradient positive', '← decrease the parameter', -1, 2) + pt(-1, C.ai, 'gradient zero', 'at the bottom: no update', 0, 3), 'Gradient sign on a loss curve'),
      points: [{ t: 'Negative → increase', kind: 'ok', step: 1 }, { t: 'Positive → decrease', kind: 'fail', step: 2 }, { t: 'Zero → no update', kind: 'ai', step: 3 }, { t: 'Size = steepness here, not distance to the best value', step: 4 }],
      notes: { time: '1 min', say: 'Always move against the sign of the gradient: downhill.', explain: 'A big gradient means a steep slope here, not necessarily a long way to the bottom. A zero gradient can also happen on a flat plateau, not only at the minimum.' },
    }));
  }
})();

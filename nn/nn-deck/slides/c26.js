/* ===========================================================
   Part 5 shared drawing helpers (window.P5) — used by c26 … c35.
   UI only: every value is computed by NN.* (activation, network, part05) from NN.ex.p05.
   Pattern from the design reference: a function and its derivative on SEPARATE graphs,
   jumps and corners drawn honestly (open / closed circles), "Undefined at z = 0" stated.
   =========================================================== */
(function () {
  const A = NN.activation, S = NN.scalar, C = Plot.C;
  const P5 = window.P5 = {};
  const f2 = (v) => S.fmt(v, 2), f3 = (v) => S.fmt(v, 3), f4 = (v) => S.fmt(v, 4);
  P5.f2 = f2; P5.f3 = f3; P5.f4 = f4;

  /* axis ranges per activation: z-range, f-range (+ticks), f′-range (+ticks) */
  const R = {
    identity: { x: [-4, 4], f: [-4, 4], ft: [-4, -2, 0, 2, 4], d: [-0.5, 1.5], dt: [0, 0.5, 1] },
    step: { x: [-4, 4], f: [-0.5, 1.5], ft: [0, 0.5, 1], d: [-0.5, 1.5], dt: [0, 0.5, 1] },
    sigmoid: { x: [-6, 6], f: [-0.1, 1.1], ft: [0, 0.5, 1], d: [-0.03, 0.3], dt: [0, 0.1, 0.2, 0.3] },
    tanh: { x: [-4, 4], f: [-1.2, 1.2], ft: [-1, 0, 1], d: [-0.1, 1.1], dt: [0, 0.5, 1] },
    relu: { x: [-4, 4], f: [-1, 4], ft: [-1, 0, 1, 2, 3, 4], d: [-0.3, 1.3], dt: [0, 0.5, 1] },
    leakyRelu: { x: [-4, 4], f: [-1, 4], ft: [-1, 0, 1, 2, 3, 4], d: [-0.3, 1.3], dt: [0, 0.5, 1] },
    elu: { x: [-4, 4], f: [-1.5, 4], ft: [-1, 0, 1, 2, 3, 4], d: [-0.3, 1.3], dt: [0, 0.5, 1] },
    gelu: { x: [-4, 4], f: [-1, 4], ft: [-1, 0, 1, 2, 3, 4], d: [-0.3, 1.3], dt: [0, 0.5, 1] },
    silu: { x: [-4, 4], f: [-1, 4], ft: [-1, 0, 1, 2, 3, 4], d: [-0.3, 1.3], dt: [0, 0.5, 1] },
    softplus: { x: [-4, 4], f: [-1, 4], ft: [-1, 0, 1, 2, 3, 4], d: [-0.3, 1.3], dt: [0, 0.5, 1] },
  };
  P5.R = R;
  P5.short = { identity: 'Linear', step: 'Step', sigmoid: 'Sigmoid', tanh: 'Tanh', relu: 'ReLU', leakyRelu: 'Leaky ReLU', elu: 'ELU', gelu: 'GELU', silu: 'SiLU', softplus: 'Softplus' };
  P5.texF = {
    identity: 'f(z) = z', step: 'f(z) = \\begin{cases}1 & z \\ge 0\\\\ 0 & z < 0\\end{cases}', sigmoid: '\\sigma(z) = \\dfrac{1}{1 + e^{-z}}',
    tanh: '\\tanh z = \\dfrac{e^{z} - e^{-z}}{e^{z} + e^{-z}}', relu: '\\operatorname{ReLU}(z) = \\max(0, z)', leakyRelu: 'f(z) = \\max(\\alpha z, z),\\ \\alpha = 0.01',
    elu: 'f(z) = \\begin{cases} z & z > 0\\\\ e^{z} - 1 & z \\le 0\\end{cases}', gelu: 'f(z) = z\\,\\Phi(z)', silu: 'f(z) = z\\,\\sigma(z)', softplus: 'f(z) = \\ln(1 + e^{z})',
  };
  P5.texD = {
    identity: "f'(z) = 1", step: "f'(z) = 0\\ \\ (z \\ne 0)", sigmoid: "\\sigma'(z) = \\sigma(z)\\,(1 - \\sigma(z))", tanh: "\\tanh' z = 1 - \\tanh^2 z",
    relu: "f'(z) = \\begin{cases}1 & z > 0\\\\ 0 & z < 0\\end{cases}", leakyRelu: "f'(z) = \\begin{cases}1 & z > 0\\\\ \\alpha & z < 0\\end{cases}",
    elu: "f'(z) = \\begin{cases}1 & z > 0\\\\ e^{z} & z \\le 0\\end{cases}", gelu: "f'(z) = \\Phi(z) + z\\,\\varphi(z)", silu: "f'(z) = \\sigma(z) + z\\,\\sigma(z)(1 - \\sigma(z))", softplus: "f'(z) = \\sigma(z)",
  };
  /* is z a point where the derivative does not exist? (step: jump; ReLU / leaky: corner) */
  P5.undef = (name, z) => (name === 'step' || (A[name].nondiff || []).length > 0) && Math.abs(z) < 1e-12;

  /** a sampled path of g over [a, b] (all points finite) */
  const segPath = (G, g, a, b, n = 160) => {
    let d = '';
    for (let k = 0; k <= n; k++) { const t = a + (b - a) * k / n; d += (k ? 'L' : 'M') + G.sx(t).toFixed(2) + ',' + G.sy(g(t)).toFixed(2); }
    return d;
  };
  const dot = (G, x, y, color, open, parent) => Plot.el('circle', { cx: G.sx(x), cy: G.sy(y), r: 8, fill: open ? '#fff' : color, stroke: color, 'stroke-width': 3.5 }, parent || G.plot);

  /** draw f (which = 'f') or f′ (which = 'df') of activation `name` on graph G, with honest jumps */
  P5.draw = function (G, name, which, color, parent) {
    const F = A[name], g = which === 'f' ? F.f : F.df;
    const jump = name === 'step' || (which === 'df' && (F.nondiff || []).length);
    const attrs = { fill: 'none', stroke: color, 'stroke-width': 4.5, 'stroke-linejoin': 'round' };
    const [x0, x1] = G.o.x;
    if (!jump) return Plot.el('path', Object.assign({ d: segPath(G, g, x0, x1) }, attrs), parent || G.plot);
    const eps = 1e-9, left = (t) => g(Math.min(t, -eps)), right = (t) => g(Math.max(t, eps));
    const grp = Plot.el('g', {}, parent || G.plot);
    Plot.el('path', Object.assign({ d: segPath(G, left, x0, 0) }, attrs), grp);
    Plot.el('path', Object.assign({ d: segPath(G, right, 0, x1) }, attrs), grp);
    if (which === 'f') { dot(G, 0, left(0), color, true, grp); dot(G, 0, g(0), color, false, grp); }   // step: open at 0, filled at 1
    else { dot(G, 0, left(0), color, true, grp); if (right(0) !== left(0)) dot(G, 0, right(0), color, true, grp); }
    return grp;
  };

  /** one activation graph in an svg: which = 'f' | 'df'. o: { box, title, xlabel, x, ticks } */
  P5.graph = function (svg, name, which, o) {
    o = o || {};
    const r = R[name], isF = which === 'f';
    const box = o.box || [96, 56, 560, 330];
    const G = Plot.graph(svg, {
      x: o.x || r.x, y: o.y || (isF ? r.f : r.d), box, fs: o.fs || 22,
      xticks: o.xticks || (r.x[1] === 6 ? [-6, -4, -2, 0, 2, 4, 6] : [-4, -2, 0, 2, 4]), yticks: o.yticks || (isF ? r.ft : r.dt),
      xlabel: o.xlabel === false ? null : (o.xlabel || 'Input z'),
    });
    const col = isF ? C.act[0] : C.grad[0];
    if (o.title !== false) Plot.el('text', { x: box[0], y: box[1] - 18, 'font-size': 24, 'font-weight': 700, fill: col, text: o.title || (isF ? 'Function f(z)' : 'Derivative f′(z)') }, svg);
    if (!isF && (name === 'step' || (A[name].nondiff || []).length) && o.undefinedLabel !== false) {
      Plot.el('text', { x: box[0] + box[2], y: box[1] - 18, 'text-anchor': 'end', 'font-size': 24, 'font-weight': 700, fill: C.grad[0], text: 'Undefined at z = 0' }, svg);
    }
    if (o.draw !== false) P5.draw(G, name, which, col);
    return G;
  };

  /** the reference pattern: f and f′ side by side. Returns markup; call P5.pairMount(body, name) in mount. */
  P5.pairHtml = (cls = '') => `<div class="row p5pair ${cls}" style="gap:64px;justify-content:center"><svg class="pf" viewBox="0 0 680 470" style="width:680px;max-width:48%"></svg><svg class="pd" viewBox="0 0 680 470" style="width:680px;max-width:48%"></svg></div>`;
  P5.pairMount = function (body, name, o) {
    o = o || {};
    const box = [96, 56, 560, 330];
    const Gf = P5.graph(body.querySelector('.pf'), name, 'f', Object.assign({ box }, o.f || {}));
    const Gd = P5.graph(body.querySelector('.pd'), name, 'df', Object.assign({ box }, o.d || {}));
    return { Gf, Gd };
  };

  /** mark a point (z, value) with a dashed guide on a graph */
  P5.mark = function (G, z, y, color, layer) {
    Plot.el('line', { x1: G.sx(z), x2: G.sx(z), y1: G.T, y2: G.T + G.H, stroke: '#6B7280', 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, layer);
    if (Number.isFinite(y) && G.inside(z, y)) Plot.el('circle', { cx: G.sx(z), cy: G.sy(y), r: 10, fill: color, stroke: '#fff', 'stroke-width': 3 }, layer);
  };

  /* ---------- Activation explorer (Layout D): f and f′ on separate graphs (left), one control card (right) ----------
     o: { acts: [names] (buttons if > 1), act: default, z: default z, zmin, zmax, inputs: optional neuron params
          [{key,name,min,max,step,value,color}] with zOf(values) → z, extra(values, z) → html below the readouts } */
  P5.explorerHtml = (o) => `
    <style>[data-id="${o.id}"] .p5x .rd{font-size:28px;line-height:1.5;color:var(--navy)}
      [data-id="${o.id}"] .p5x .big{font:700 46px var(--font);font-variant-numeric:tabular-nums}
      [data-id="${o.id}"] .p5x .acts .btn{font-size:21px;padding:6px 14px}</style>
    <div class="row p5x" style="gap:44px;align-items:flex-start">
      <div style="flex:1.5;min-width:0">
        ${o.acts && o.acts.length > 1 ? '<div class="btns acts no-print" style="margin-bottom:6px"></div>' : ''}
        <svg class="gf" viewBox="0 0 800 ${o.acts && o.acts.length > 1 ? 262 : 280}" style="width:100%"></svg>
        <svg class="gd" viewBox="0 0 800 ${o.acts && o.acts.length > 1 ? 290 : 300}" style="width:100%"></svg>
      </div>
      <div class="col card" style="flex:1;padding:18px 24px">
        <div class="calc"></div>
        <div class="rd" style="margin-top:6px"></div>
        <div class="xtra small" style="margin-top:6px"></div>
        <div class="btns" style="justify-content:flex-end;margin-top:8px"><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>`;
  P5.explorerMount = function (body, ctx, o) {
    const st = ctx.state; st.act = st.act || o.act || o.acts[0];
    const acts = o.acts || [st.act];
    const svgF = body.querySelector('.gf'), svgD = body.querySelector('.gd');
    const many = acts.length > 1, hF = many ? 262 : 280, hD = many ? 290 : 300;
    let Gf, Gd, lf, ld, vals = null;
    const build = () => {
      svgF.innerHTML = ''; svgD.innerHTML = '';
      Gf = P5.graph(svgF, st.act, 'f', Object.assign({ box: [86, 44, 690, hF - 44 - 40], xlabel: false, title: `${P5.short[st.act]} — function f(z)` }, o.gf || {}));
      Gd = P5.graph(svgD, st.act, 'df', Object.assign({ box: [86, 44, 690, hD - 44 - 78], title: 'Derivative f′(z) — the local slope' }, o.gd || {}));
      lf = Gf.layer(); ld = Gd.layer();
      if (many) body.querySelectorAll('.acts .btn').forEach((b) => b.classList.toggle('primary', b.dataset.fn === st.act));
    };
    if (many) {
      body.querySelector('.acts').innerHTML = acts.map((k) => `<button class="btn" data-fn="${k}">${P5.short[k]}</button>`).join('');
      ctx.on(body.querySelector('.acts'), 'click', (e) => { const b = e.target.closest('[data-fn]'); if (b) { st.act = b.dataset.fn; build(); update(); } });
    }
    const update = () => {
      if (!vals || !Gf) return;
      const F = A[st.act], z = o.zOf ? o.zOf(vals) : vals.z, fz = F.f(z), dz = F.df(z), und = P5.undef(st.act, z);
      lf.innerHTML = ''; ld.innerHTML = '';
      if (!und) {   // tangent line: slope f′(z) through (z, f(z)) — the derivative IS this slope
        const hw = 0.15 * (Gf.o.x[1] - Gf.o.x[0]), t0 = z - hw, t1 = z + hw;
        Plot.el('line', { x1: Gf.sx(t0), y1: Gf.sy(fz + dz * (t0 - z)), x2: Gf.sx(t1), y2: Gf.sy(fz + dz * (t1 - z)), stroke: C.grad[0], 'stroke-width': 3, 'stroke-dasharray': '9 6' }, lf);
      }
      P5.mark(Gf, z, fz, C.act[0], lf);
      P5.mark(Gd, z, und ? NaN : dz, C.grad[0], ld);
      if (!Gf.inside(z, fz) && Gf.inside(z, Gf.o.y[0])) Plot.offscreen(Gf, z, fz, lf);
      body.querySelector('.rd').innerHTML = `<div>z = <span class="mono">${f2(z)}</span></div>
        <div>f(z) = <span class="big c-act">${f4(fz)}</span></div>
        <div>f′(z) = <span class="big c-grad">${und ? 'undefined' : f4(dz)}</span></div>`;
      body.querySelector('.xtra').innerHTML = und ? `<span class="c-grad b">No slope at z = 0</span> (${st.act === 'step' ? 'a jump' : 'a corner'}). Code uses ${f2(F.df(0))} by convention.` : (o.extra ? o.extra(vals, z, st.act) : `<span class="muted">Dashed orange line: the tangent, slope f′(z).</span>`);
    };
    build();
    const params = o.inputs || [{ key: 'z', name: 'Input <i>z</i>', min: o.zmin != null ? o.zmin : -4, max: o.zmax != null ? o.zmax : 4, step: 0.1, value: o.z != null ? o.z : 1, color: 'act' }];
    const api = UI.controls(body.querySelector('.calc'), params, ctx, (v) => { vals = v; update(); }, { resetButton: body.querySelector('.reset') });
    ctx.on(body.querySelector('.reset'), 'click', () => { st.act = o.act || acts[0]; build(); update(); });
    return api;
  };

  /* ---------- neuron chain (reference p06): label ABOVE in the concept colour, value INSIDE, thin arrows ----------
     items: [{ lbl, val, c }], fresh: index to emphasise. viewBox 1400 × 220. */
  P5.chain = function (svg, items, fresh, o) {
    o = o || {};
    const n = items.length, Wd = o.w || 200, H = 96, Y = o.y || 130, gap = (1400 - 40 - n * Wd) / Math.max(1, n - 1);
    const arrow = Plot.arrowMarker(svg, '#4B5563');
    items.forEach((it, i) => {
      const x = 20 + i * (Wd + gap), c = C[it.c || 'op'];
      const g = Plot.el('g', it.step != null ? { 'data-step': it.step } : {}, svg);
      Plot.el('text', { x: x + Wd / 2, y: Y - H / 2 - 16, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: c[2], text: it.lbl }, g);
      Plot.el('rect', { x, y: Y - H / 2, width: Wd, height: H, rx: 10, fill: '#fff', stroke: c[0], 'stroke-width': fresh === i ? 4.5 : 2.5 }, g);
      Plot.el('text', { x: x + Wd / 2, y: Y + 14, 'text-anchor': 'middle', 'font-size': it.fs || 38, 'font-weight': 700, fill: c[2], text: it.val }, g);
      if (it.sub) Plot.el('text', { x: x + Wd / 2, y: Y + H / 2 + 34, 'text-anchor': 'middle', 'font-size': 24, fill: '#4B5563', text: it.sub }, g);
      if (i < n - 1) Plot.el('line', { x1: x + Wd + 6, x2: x + Wd + gap - 8, y1: Y, y2: Y, stroke: '#4B5563', 'stroke-width': 2, 'marker-end': `url(#${arrow})`, 'data-step': items[i + 1].step }, svg);
    });
  };

  /** predictions of a single linear (identity) neuron ŷ = w·x + b via the network engine */
  P5.linePred = (w, b, xs) => NN.network.forward({ layers: [{ W: [[w]], b: [b], act: 'identity' }] }, xs.map((x) => [x])).output.map((r) => r[0]);

  /** polygon (svg path) of the half-plane {w₁x + w₂y + b ≥ 0} inside the graph rectangle */
  P5.halfPlane = function (G, w, b) {
    const [x0, x1] = G.o.x, [y0, y1] = G.o.y;
    const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z = (p) => w[0] * p[0] + w[1] * p[1] + b, out = [];
    for (let i = 0; i < 4; i++) {
      const p = pts[i], q = pts[(i + 1) % 4], zp = z(p), zq = z(q);
      if (zp >= 0) out.push(p);
      if ((zp >= 0) !== (zq >= 0)) { const t = zp / (zp - zq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
    }
    return out.length ? 'M' + out.map((p) => `${G.sx(p[0]).toFixed(1)},${G.sy(p[1]).toFixed(1)}`).join(' L') + ' Z' : '';
  };
  /** the boundary line w₁x + w₂y + b = 0 as an svg line across the graph (clipped by the plot) */
  P5.boundary = function (G, w, b, attrs, parent) {
    const [x0, x1] = G.o.x, [y0, y1] = G.o.y;
    let p, q;
    if (Math.abs(w[1]) > 1e-12) { p = [x0, -(w[0] * x0 + b) / w[1]]; q = [x1, -(w[0] * x1 + b) / w[1]]; }
    else if (Math.abs(w[0]) > 1e-12) { p = [-b / w[0], y0]; q = [-b / w[0], y1]; }
    else return null;
    return Plot.el('line', Object.assign({ x1: G.sx(p[0]), y1: G.sy(p[1]), x2: G.sx(q[0]), y2: G.sy(q[1]), stroke: C.pred[0], 'stroke-width': 4 }, attrs), parent || G.plot);
  };
  /** class markers: 1 = filled navy circle, 0 = hollow navy square (shape, not only colour) */
  P5.classPt = function (G, x, y, cls, parent, r) {
    r = r || 10;
    if (cls) return Plot.el('circle', { cx: G.sx(x), cy: G.sy(y), r, fill: C.target[0], stroke: '#fff', 'stroke-width': 2 }, parent || G.plot);
    return Plot.el('rect', { x: G.sx(x) - r, y: G.sy(y) - r, width: 2 * r, height: 2 * r, fill: '#fff', stroke: C.target[0], 'stroke-width': 3 }, parent || G.plot);
  };
  /** legend with class glyphs: kinds 'one' (filled circle), 'zero' (hollow square), 'line' (+dash), 'residual', 'pred' */
  P5.legend = function (svg, x, y, items, fs) {
    fs = fs || 21;
    const g = Plot.el('g', { class: 'legend', 'data-x': x }, svg);
    items.forEach((it) => {
      const ig = Plot.el('g', { class: 'legend-item' }, g), c = it.color || C.target[0];
      if (it.step != null) ig.setAttribute('data-step', it.step);
      if (it.kind === 'one') Plot.el('circle', { cx: 8, cy: y, r: 8, fill: C.target[0] }, ig);
      else if (it.kind === 'zero') Plot.el('rect', { x: 1, y: y - 7, width: 14, height: 14, fill: '#fff', stroke: C.target[0], 'stroke-width': 3 }, ig);
      else if (it.kind === 'pred') Plot.el('path', { d: `M8,${y - 8} L16,${y} L8,${y + 8} L0,${y} Z`, fill: '#fff', stroke: C.pred[0], 'stroke-width': 2.5 }, ig);
      else if (it.kind === 'residual') Plot.el('line', { x1: 8, x2: 8, y1: y - 11, y2: y + 11, stroke: C.loss[0], 'stroke-width': 3, 'stroke-dasharray': '5 4' }, ig);
      else if (it.kind === 'dot') Plot.el('circle', { cx: 8, cy: y, r: 8, fill: c }, ig);
      else Plot.el('line', { x1: 0, x2: 26, y1: y, y2: y, stroke: c, 'stroke-width': 4, 'stroke-dasharray': it.dash || null }, ig);
      Plot.el('text', { x: it.kind === 'line' || !it.kind ? 34 : 24, y: y + 7, 'font-size': fs, fill: '#2B2F36', text: it.label }, ig);
    });
    Plot.layoutLegend(g);
    return g;
  };
})();

/* ===========================================================
   Chapter 26 — Why activation functions exist        (Part 5 · CORE)
   Story: Ravi's straight-line neuron meets houses across the whole city (case-study stage 4: a curve)
   and premium areas (stage 5: an interaction). Stacking straight-line neurons does not help:
   affine ∘ affine = affine. A bend between layers does.
   Numbers: NN.ex.p05.ch26. Sequence: why → meaning → visual → manual → formula → experiment → connection.
   =========================================================== */
(function () {
  const E = NN.ex.p05.ch26, S = NN.scalar, C = Plot.C, P = NN.part05, f2 = P5.f2;
  const S4 = E.stage4, D4 = S4.rows.map((r) => r.distance), Y4 = S4.rows.map((r) => r.price);
  const LW = E.line.w[0], LB = E.line.b;
  const g4 = (svg, box) => Plot.graph(svg, { x: [0, 25], y: [0, 100], box: box || [100, 50, 650, 400], xticks: [0, 5, 10, 15, 20, 25], yticks: [0, 20, 40, 60, 80, 100], xlabel: 'Distance to centre (km)', ylabel: 'Price (₹ lakh)' });
  const dots4 = (G, layer) => S4.rows.forEach((r) => Plot.target(G, r.distance, r.price, layer, 9));
  const ST = E.stack, [L1, L2] = ST.layers, SV = E.stackVals, ONE = E.stackOne;
  const syn = '<p class="note" style="margin-top:14px">Synthetic teaching data (case-study stage 4, seed 4049): generated from a stated curve plus noise.</p>';

  Deck.chapter({ id: 'c26', part: 5, num: 26, title: 'Why activation functions exist', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 26, part: 5, partTitle: 'Activation functions and nonlinearity', chapterTitle: 'Why activation functions exist', questionStep: 1,
    question: 'Ravi’s straight-line neuron priced five houses perfectly. Can a straight line price every house in the city?',
    spec: {
      id: 'c26-01', objective: 'Pose the chapter question: are straight-line models enough for real prices?',
      notes: {
        objective: 'Open Part 5 with a doubt about everything built so far.',
        prereq: 'The single neuron with identity activation ŷ = w·x + b (Ch 06–12), MSE (Ch 15–17), gradient descent (Ch 21–25).',
        explain: 'Every model so far draws a straight line (or a flat plane with several inputs). Ravi’s five houses were synthetic and exactly linear. Today the city is not.',
        ask: '"Does every extra kilometre from the centre take the same amount off the price?"',
        expect: 'Most say no: the first few kilometres matter much more than the twentieth. Keep that answer — it is this chapter.',
        next: 'What learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'See where a line fails', d: 'curves and interactions in Ravi’s data', c: 'loss' },
      { h: 'Stack lines, get a line', d: 'compose two neurons by hand and simplify', c: 'weight' },
      { h: 'Linear versus affine', d: 'what the bias changes, precisely', c: 'bias' },
      { h: 'Why activations exist', d: 'a bend between layers adds real power', c: 'act' },
    ],
    footnote: 'Outcome: you can prove that stacked affine layers collapse to one.',
    spec: {
      id: 'c26-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary in the same order.', prereq: 'Ch 25: training a neuron with gradient descent.', next: 'Ravi’s new listings.' },
    },
  }));

  /* 3 ─ problem: the stage-4 data */
  Deck.slide({
    id: 'c26-03', type: 'problem-statement', scene: 'Scene 1', title: 'Ravi’s listings now cover the whole city',
    subtitle: 'Price against distance to the city centre, 30 sales.',
    objective: 'Recognise a nonlinear relationship in Ravi’s data: price falls steeply near the centre, then levels off.',
    concepts: ['Real-world nonlinear relationships'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 790 540" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">First 5 km: price drops by about <b class="c-loss">₹40 lakh</b>.</p>
        <p class="lead" data-step="2">Last 5 km: it hardly moves.</p>
        <div class="statement" data-step="3" style="margin-top:30px">The pattern bends. It is not a straight line.</div>
        ${syn}
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg'), G = g4(svg);
      const gT = G.layer(); dots4(G, gT);
      const near = Plot.el('g', { 'data-step': 1 }, G.plot), far = Plot.el('g', { 'data-step': 2 }, G.plot);
      [[near, 0, 5], [far, 20, 25]].forEach(([g, a, b]) => Plot.el('rect', { x: G.sx(a), y: G.T, width: G.sx(b) - G.sx(a), height: G.H, fill: C.loss[1], opacity: 0.8 }, g));
      gT.parentNode.appendChild(gT);
      Plot.legend(svg, 110, 18, [{ kind: 'target', label: 'actual sale' }]);
    },
    notes: {
      objective: 'See the curve in the data before any model is fitted.',
      explain: 'Stage 4 of the case study: 30 synthetic sales generated from price = 15 + 80·e^(−distance/6) plus noise (σ = 3). Step 1 shades the first 5 km: prices fall from about 90 to about 50. Step 2 shades the last 5 km: prices stay near 15–20.',
      why: 'A straight line has ONE slope everywhere. These data have a steep slope near the centre and almost none far away.',
      math: 'Slope = change in price ÷ change in distance (Ch 18). Near the centre ≈ −8 lakh per km; far out ≈ −0.2 lakh per km.',
      ask: 'If you had to draw ONE straight line through these dots, where would it miss?',
      expect: 'Too low near the centre, too high in the middle, too low again far out.',
      whiteboard: 'Sketch the dots and a ruler-straight line; mark the three regions + − +.',
      next: 'Let the best possible line try.',
    },
  });

  /* 4 ─ the best straight line */
  Deck.slide({
    id: 'c26-04', type: 'graph-exploration', title: 'Even the best straight line misses',
    subtitle: 'Of all straight lines, the one with the smallest MSE on these 30 sales.',
    objective: 'See that the best-fitting straight line still has a large error on curved data.',
    concepts: ['Limitations of linear models'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 790 540" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-md">\\(\\cy{\\hat y} = \\cw{${f2(LW)}}\\,\\cx{d} \\cb{${S.fmtTerm(LB, 2)}}\\)</div>
        <p class="small" style="margin-top:10px">\\(\\cx{d}\\) = distance to the city centre (km) · \\(\\cy{\\hat y}\\) = predicted price (₹ lakh)</p>
        <p class="lead" data-step="1" style="margin-top:26px">Best line: MSE ≈ <b class="c-loss">${S.fmt(E.lineMse, 1)}</b></p>
        <p class="lead" data-step="2">The true curve: MSE ≈ <b>${S.fmt(E.truthMse, 1)}</b></p>
        <div class="statement" data-step="3" style="margin-top:26px">No choice of <i>w</i> and <i>b</i> can bend the line.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg'), G = g4(svg);
      const gR = Plot.el('g', { 'data-step': 1 }, G.plot);
      S4.rows.forEach((r, i) => Plot.residual(G, r.distance, r.price, E.line.yhat[i], gR));
      G.line(LW, LB, { stroke: C.pred[0] });
      const gC = Plot.el('g', { 'data-step': 2 }, G.plot);
      Plot.el('path', { d: G.fnPath(S4.truthFn), fill: 'none', stroke: C.op[0], 'stroke-width': 3, 'stroke-dasharray': '10 7' }, gC);
      const gT = G.layer(); dots4(G, gT);
      Plot.legend(svg, 110, 18, [{ kind: 'target', label: 'sale' }, { kind: 'line', color: C.pred[0], label: 'best line' }, { kind: 'residual', label: 'miss' }, { kind: 'line', color: C.op[0], dash: '8 5', label: 'true curve' }], 20);
    },
    notes: {
      objective: 'The best line is still bad — not because of noise, but because of its shape.',
      explain: `Least squares (a formula that solves for the best line directly) finds the w and b with the smallest MSE (the same goal gradient descent pursued in Part 4). Here ŷ = ${f2(LW)}·d ${S.fmtTerm(LB, 2)}. Step 1 shows the misses. Step 2 overlays the rule that generated the data.`,
      math: `MSE of the best line ≈ ${S.fmt(E.lineMse, 2)} (lakh²). MSE of the true curve ≈ ${S.fmt(E.truthMse, 2)}: what is left is only the random noise added to the data. The line's extra error ≈ ${S.fmt(E.lineMse - E.truthMse, 1)} comes from its shape.`,
      why: 'Gradient descent can only find the best member of a family. If the family is "straight lines", the best member is still a straight line.',
      mistakes: 'Blaming the training: more epochs or a better learning rate cannot lower the MSE below the best line’s value.',
      ask: 'Would more data help the straight line?',
      expect: 'No — the best line would be estimated more precisely, but still miss in the same places.',
      next: 'Look at the pattern of the misses.',
    },
  });

  /* 5 ─ residual pattern */
  const runs = E.signRuns;
  Deck.slide({
    id: 'c26-05', type: 'graph-exploration', title: 'The misses follow a pattern',
    subtitle: 'Miss (residual) r = y − ŷ of the best line, for each of the 30 sales.',
    objective: 'Read a systematic residual pattern as evidence that the model has the wrong shape.',
    concepts: ['Limitations of linear models'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 790 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1"><b>${runs[0].n}</b> above, then <b>${runs[1].n}</b> below, then <b>${runs[2].n}</b> above.</p>
        <p class="lead" data-step="2">Noise would scatter the signs at random.</p>
        <div class="statement" data-step="3" style="margin-top:26px">A systematic pattern in the misses means the shape is wrong.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 25], y: [-20, 30], box: [100, 40, 650, 390], xticks: [0, 5, 10, 15, 20, 25], yticks: [-20, -10, 0, 10, 20, 30], xlabel: 'Distance to centre (km)', ylabel: 'Residual r (₹ lakh)' });
      S4.rows.forEach((r, i) => {
        const res = r.price - E.line.yhat[i], up = res > 0;
        Plot.el('line', { x1: G.sx(r.distance), x2: G.sx(r.distance), y1: G.sy(0), y2: G.sy(res), stroke: C.loss[0], 'stroke-width': 4 }, G.plot);
        Plot.el(up ? 'circle' : 'rect', up ? { cx: G.sx(r.distance), cy: G.sy(res), r: 7, fill: C.loss[0] } : { x: G.sx(r.distance) - 7, y: G.sy(res) - 7, width: 14, height: 14, fill: '#fff', stroke: C.loss[0], 'stroke-width': 3 }, G.plot);
      });
      const lg = Plot.el('g', {}, svg);
      Plot.el('circle', { cx: 112, cy: 16, r: 7, fill: C.loss[0] }, lg);
      Plot.el('text', { x: 126, y: 23, 'font-size': 20, fill: '#2B2F36', text: 'sale above the line (r > 0)' }, lg);
      Plot.el('rect', { x: 405, y: 9, width: 14, height: 14, fill: '#fff', stroke: C.loss[0], 'stroke-width': 3 }, lg);
      Plot.el('text', { x: 428, y: 23, 'font-size': 20, fill: '#2B2F36', text: 'sale below the line (r < 0)' }, lg);
      const lab = Plot.el('g', { 'data-step': 1 }, svg);
      [[2, 26, '+'], [14.8, -16, '−'], [21, 22, '+']].forEach(([x, y, t]) => Plot.el('text', { x: G.sx(x), y: G.sy(y), 'text-anchor': 'middle', 'font-size': 44, 'font-weight': 700, fill: C.loss[0], text: t }, lab));
    },
    notes: {
      objective: 'Use the residual plot as a diagnostic.',
      explain: `Each bar is one house’s residual (actual minus predicted). Positive bars end in a filled dot, negative bars in a hollow square. Signs in distance order: ${runs.map((r) => `${r.n} ${r.s > 0 ? 'positive' : 'negative'}`).join(', ')}.`,
      why: 'If a model has the right shape, what is left over is noise: signs mixed at random, no trend. A run of 15 negatives in a row is not noise.',
      math: 'Residual r = y − ŷ (MATHEMATICS-STANDARDS). Here the residual is a smooth curve of d itself: r(d) ≈ (true curve − line)(d) + noise.',
      ask: 'What would the residual plot look like for the true curve?',
      expect: 'A band around 0 with random signs, roughly ±3 (the noise).',
      whiteboard: 'Draw + + + − − − − + + + under a number line and circle the runs.',
      next: 'Try to beat the line yourself.',
    },
  });

  /* 6 ─ experiment: any line */
  Deck.slide({
    id: 'c26-06', type: 'interactive-calculator', tag: 'Try it', title: 'Try every straight line you like',
    objective: 'Experience that no straight line reaches a small MSE on curved data.',
    concepts: ['Limitations of linear models'],
    html: `
    <div class="row" style="gap:44px;align-items:flex-start">
      <div style="flex:1.3"><svg viewBox="0 0 790 610" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 26px">
        <div class="calc"></div>
        <div class="math-sm eqn" style="margin:10px 0 4px"></div>
        <div class="readout" style="margin-top:8px"><div class="label">Your MSE</div><div class="v mse c-loss"></div></div>
        <p class="small muted" style="margin:6px 0 0">Best possible straight line: <b>${S.fmt(E.lineMse, 1)}</b></p>
        <div class="btns" style="justify-content:flex-end;margin-top:6px"><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = g4(svg, [100, 50, 650, 470]);
      const gR = G.layer(), line = G.line(-2, 60, { stroke: C.pred[0] }), gT = G.layer(); dots4(G, gT);
      Plot.legend(svg, 110, 18, [{ kind: 'target', label: 'sale' }, { kind: 'line', color: C.pred[0], label: 'your line' }, { kind: 'residual', label: 'miss' }], 20);
      UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight <i>w</i>', unit: 'lakh per km', min: -6, max: 2, step: 0.1, value: -2, color: 'weight' },
        { key: 'b', name: 'Bias <i>b</i>', unit: '₹ lakh', min: 0, max: 120, step: 1, value: 60, color: 'bias' },
      ], ctx, ({ w, b }) => {
        const yhat = P5.linePred(w, b, D4), mse = NN.loss.mse(Y4, yhat);
        G.setLine(line, w, b);
        gR.innerHTML = ''; S4.rows.forEach((r, i) => Plot.residual(G, r.distance, r.price, yhat[i], gR));
        Deck.tex(body.querySelector('.eqn'), `\\cy{\\hat y} = \\cw{${f2(w)}}\\,\\cx{d} \\cb{${S.fmtTerm(b, 2)}}`);
        body.querySelector('.mse').textContent = S.fmt(mse, 1);
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Let learners feel the floor under the MSE.',
      explain: 'Two knobs, one straight line. The MSE is computed live from all 30 sales by NN.loss.mse.',
      experiments: [`Start (w = −2, b = 60): MSE ≈ ${S.fmt(NN.loss.mse(Y4, P5.linePred(-2, 60, D4)), 1)}.`, `Type w = ${f2(LW)}, b = ${f2(LB)}: MSE ≈ ${S.fmt(E.lineMse, 1)} — the best any line can do.`, 'Try w = −6, b = 90: great near the centre, terrible beyond 10 km.', 'Try w = 0, b = 35: a flat line, MSE ≈ 455 — ignoring distance is worse still.'],
      why: 'Fitting the near-centre houses forces the line through the far ones badly, and vice versa: one slope cannot serve both regions.',
      ask: 'Can anyone get below 75?',
      expect: 'No. The challenge is unwinnable by design.',
      next: 'A second kind of failure: features that interact.',
    },
  });

  /* 7 ─ stage 5: interaction */
  const S5 = E.stage5, PW = E.parallel.w, PB = E.parallel.b, GAP = E.gapAt;
  Deck.slide({
    id: 'c26-07', type: 'graph-exploration', scene: 'Scene 2', title: 'A premium area changes the price per unit of size',
    subtitle: 'Case-study stage 5: size and a premium-area flag (synthetic).',
    objective: 'Recognise an interaction: the effect of size depends on the area, which one weighted sum cannot express.',
    concepts: ['Real-world nonlinear relationships', 'Limitations of linear models'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 790 540" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-sm">\\(\\cy{\\hat y} = \\cw{${f2(PW[0])}}\\,\\cx{x_1} + \\cw{${f2(PW[1])}}\\,\\cx{x_2} \\cb{${S.fmtTerm(PB, 2)}}\\)</div>
        <p class="small muted" style="margin-top:6px">\\(\\cx{x_1}\\) = size, \\(\\cx{x_2}\\) = 1 for premium, 0 for standard</p>
        <p class="lead" data-step="1" style="margin-top:18px">One neuron: premium adds <b>${S.fmt(PW[1], 1)}</b> lakh at <i>every</i> size.</p>
        <p class="lead" data-step="2">True rule: premium adds about <b>${S.fmt(GAP[0].truth, 0)}</b> lakh at size ${GAP[0].size}, but <b>${S.fmt(GAP[1].truth, 0)}</b> at size ${GAP[1].size}.</p>
        <div class="statement" data-step="3" style="margin-top:22px">A weighted sum can only add effects, never multiply them.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 30], y: [0, 90], box: [100, 78, 650, 372], xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [0, 15, 30, 45, 60, 75, 90], xlabel: 'Size x₁ (100 sq. ft.)', ylabel: 'Price (₹ lakh)' });
      const gl = Plot.el('g', { 'data-step': 1 }, G.plot);
      G.line(PW[0], PB, { stroke: C.pred[0] }, gl); G.line(PW[0], PB + PW[1], { stroke: C.pred[0], 'stroke-dasharray': '12 7' }, gl);
      const gt = Plot.el('g', { 'data-step': 2 }, G.plot);
      const tr = (p) => (s) => S5.truthFn({ size: s, premium: p });
      [0, 1].forEach((p) => Plot.el('path', { d: G.fnPath(tr(p)), fill: 'none', stroke: C.op[0], 'stroke-width': 2.5, 'stroke-dasharray': '4 6' }, gt));
      S5.rows.forEach((r) => P5.classPt(G, r.size, r.price, r.premium, G.plot, 8));
      P5.legend(svg, 105, 16, [{ kind: 'one', label: 'premium-area sale' }, { kind: 'zero', label: 'standard-area sale' }], 20);
      P5.legend(svg, 105, 50, [{ kind: 'line', color: C.pred[0], label: 'neuron: standard', step: 1 }, { kind: 'line', color: C.pred[0], dash: '9 5', label: 'neuron: premium', step: 1 }, { kind: 'line', color: C.op[0], dash: '4 5', label: 'true rule', step: 2 }], 20);
    },
    notes: {
      objective: 'Name the second failure: interaction.',
      explain: `Case-study stage 5 (synthetic, seed 5051): price = (1.5 + 1.2·premium)·size + 10 + noise. Filled dots are premium-area houses, hollow squares standard ones. Step 1 fits one linear neuron with inputs x₁ = size and x₂ = premium (0/1) by least squares: two PARALLEL lines (solid = standard, dashed = premium). Step 2 overlays the generating rule (grey dotted): the premium line is steeper.`,
      math: `One neuron: ŷ = ${f2(PW[0])}·x₁ + ${f2(PW[1])}·x₂ ${S.fmtTerm(PB, 2)}; MSE ≈ ${S.fmt(E.parallel.mse, 1)}. Changing x₂ from 0 to 1 always adds w₂ = ${f2(PW[1])}, whatever the size. The data need +1.2 per unit of size: +${S.fmt(GAP[0].truth, 0)} at size ${GAP[0].size} and +${S.fmt(GAP[1].truth, 0)} at size ${GAP[1].size}. A model that includes the product x₁·x₂ reaches MSE ≈ ${S.fmt(E.interact.mse, 1)} — but someone had to invent that product by hand.`,
      why: 'Interaction = the effect of one feature depends on another. A weighted sum w₁x₁ + w₂x₂ + b adds separate effects; it can never make w₁ depend on x₂.',
      ask: 'Name another interaction in housing.',
      expect: 'A garden is worth more in a family area; an extra bedroom is worth more in a big house; parking matters more in the centre.',
      next: 'A natural idea: if one neuron is not enough, stack two.',
    },
  });

  /* 8 ─ stacking two neurons: the chain */
  Deck.slide({
    id: 'c26-08', valign: 'center', type: 'architecture-diagram', title: 'Idea: feed one neuron into another',
    subtitle: 'Two identity neurons in a row, house size x = 5.',
    objective: 'Compute the output of two stacked linear neurons for one input.',
    concepts: ['Stacking linear functions'],
    html: `
    <svg viewBox="0 0 1400 250" style="width:100%"></svg>
    <div class="math-lg" data-step="3" style="text-align:center;margin-top:36px">\\(\\cx{${ST.x}} \\;\\to\\; \\cw{${L1.w}} \\times ${ST.x} ${S.fmtTerm(L1.b)} = ${SV[1]} \\;\\to\\; \\cw{${L2.w}} \\times ${SV[1]} ${S.fmtTerm(L2.b)} = \\cy{${SV[2]}}\\)</div>
    <div class="statement" data-step="4" style="margin-top:40px">Two neurons, two weights, two biases. Is this more powerful?</div>`,
    mount(body) {
      P5.chain(body.querySelector('svg'), [
        { lbl: 'Input x', val: String(ST.x), c: 'input' },
        { lbl: 'Weight 1', val: '× ' + L1.w, c: 'weight', step: 1 },
        { lbl: 'Bias 1', val: S.fmtTerm(L1.b), c: 'bias', step: 1, sub: `h = ${SV[1]}` },
        { lbl: 'Weight 2', val: '× ' + L2.w, c: 'weight', step: 2 },
        { lbl: 'Bias 2', val: S.fmtTerm(L2.b), c: 'bias', step: 2 },
        { lbl: 'Output ŷ', val: String(SV[2]), c: 'pred', step: 2 },
      ], null, { w: 180 });
    },
    notes: {
      objective: 'One concrete forward pass through two stacked neurons.',
      explain: `Neuron 1: h = ${L1.w}x ${S.fmtTerm(L1.b)}. Neuron 2 takes h as its input: ŷ = ${L2.w}h ${S.fmtTerm(L2.b)}. Both use the identity activation, like every neuron so far. With x = ${ST.x}: h = ${L1.w}·${ST.x} + ${L1.b} = ${SV[1]}, then ŷ = ${L2.w}·${SV[1]} + ${L2.b} = ${SV[2]}.`,
      math: 'h is a hidden value: computed inside the model, never shown in the data. Weights purple, biases amber, as always.',
      mistakes: 'Adding the two biases before multiplying: 3·(2·5) + 1 + 4 = 35 is wrong; the first bias is multiplied by the second weight.',
      ask: 'Before the next slide: could ONE neuron give 37 for x = 5? With which w and b?',
      expect: 'Many answers (e.g. 7·5 + 2); the next slide finds the one that works for EVERY x.',
      next: 'Simplify the chain algebraically.',
    },
  });

  /* 9 ─ algebra: the chain collapses */
  Deck.slide(T.derive({
    title: 'Two stacked neurons are one neuron',
    intro: 'Substitute the first neuron into the second:',
    rows: [
      { lhs: '\\cy{\\hat y}', rhs: `\\cw{${L2.w}}\\,h ${S.fmtTerm(L2.b)}`, why: 'neuron 2' },
      { lhs: '', rhs: `\\cw{${L2.w}}\\,(\\cw{${L1.w}}\\cx{x} ${S.fmtTerm(L1.b)}) ${S.fmtTerm(L2.b)}`, why: `replace h by neuron 1` },
      { lhs: '', rhs: `${L2.w * L1.w}\\cx{x} + ${L2.w * L1.b} ${S.fmtTerm(L2.b)}`, why: 'multiply out the bracket' },
      { lhs: '', rhs: `\\cw{${ONE.w}}\\cx{x} \\cb{${S.fmtTerm(ONE.b)}}`, why: `one neuron: w = ${ONE.w}, b = ${ONE.b}` },
    ],
    result: `Check x = ${ST.x}: ${ONE.w} × ${ST.x} + ${ONE.b} = ${ONE.w * ST.x + ONE.b}. Same answer, for every x.`,
    spec: {
      id: 'c26-09', objective: 'Simplify two stacked affine neurons into a single affine neuron.',
      concepts: ['Stacking linear functions'],
      notes: {
        objective: 'The algebra behind the disappointment.',
        prereq: 'Distributive law: a(b + c) = ab + ac.',
        explain: 'Line 1: neuron 2. Line 2: substitute h. Line 3: multiply out. Line 4: collect. The stack is the single neuron 6x + 7.',
        math: `New weight = w₂·w₁ = ${L2.w}·${L1.w} = ${ONE.w}. New bias = w₂·b₁ + b₂ = ${L2.w}·${L1.b} + ${L2.b} = ${ONE.b}.`,
        mistakes: 'Writing b = b₁ + b₂ = 5. The first bias passes through the second weight.',
        expect: `x = ${ST.x}: 37 both ways; x = 0: 7 both ways; x = 10: 67 both ways.`,
        ask: 'What single neuron equals the stack for x = 0? (b = 7 — the output when x = 0.)',
        whiteboard: 'Write the stack and the single neuron side by side; plug in x = 0, 5, 10 for both.',
        next: 'See it on a graph, with your own numbers.',
      },
    },
  }));

  /* 10 ─ experiment: stack any two neurons */
  Deck.slide({
    id: 'c26-10', type: 'interactive-calculator', tag: 'Try it', title: 'Stack any two linear neurons',
    objective: 'Verify experimentally that every stack of two affine neurons draws a straight line.',
    concepts: ['Stacking linear functions'],
    html: `
    <div class="row" style="gap:44px;align-items:flex-start">
      <div style="flex:1.25"><svg viewBox="0 0 760 540" style="width:100%"></svg></div>
      <div class="col card" style="padding:16px 24px">
        <div class="calc"></div>
        <div class="small muted" style="margin-top:10px">The same as one neuron:</div>
        <div class="math-sm eqn" style="margin:2px 0 0;font-size:30px"></div>
        <div class="btns" style="justify-content:flex-end;margin-top:6px"><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>
    <div class="statement" style="margin-top:6px;font-size:32px">Whatever you choose, the graph stays a straight line.</div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 10], y: [-40, 80], box: [100, 50, 620, 390], xticks: [0, 2, 4, 6, 8, 10], yticks: [-40, -20, 0, 20, 40, 60, 80], xlabel: 'Input x', ylabel: 'Output ŷ' });
      Plot.legend(svg, 110, 18, [{ kind: 'line', color: C.pred[0], label: 'output of the two-neuron stack' }, { kind: 'pred', label: 'at x = 0, 5, 10' }], 20);
      const path = Plot.el('path', { fill: 'none', stroke: C.pred[0], 'stroke-width': 5 }, G.plot);
      const mk = G.layer();
      UI.controls(body.querySelector('.calc'), [
        { key: 'w1', name: 'Neuron 1 weight <i>w</i>₁', min: -3, max: 3, step: 0.5, value: L1.w, color: 'weight' },
        { key: 'b1', name: 'Neuron 1 bias <i>b</i>₁', min: -5, max: 5, step: 0.5, value: L1.b, color: 'bias' },
        { key: 'w2', name: 'Neuron 2 weight <i>w</i>₂', min: -3, max: 3, step: 0.5, value: L2.w, color: 'weight' },
        { key: 'b2', name: 'Neuron 2 bias <i>b</i>₂', min: -10, max: 10, step: 0.5, value: L2.b, color: 'bias' },
      ], ctx, (v) => {
        const layers = [{ w: v.w1, b: v.b1 }, { w: v.w2, b: v.b2 }], one = P.composeAffine(layers);
        path.setAttribute('d', G.fnPath((x) => P.runAffine(layers, x)[2], 60));
        mk.innerHTML = ''; [0, 5, 10].forEach((x) => { const y = P.runAffine(layers, x)[2]; if (G.inside(x, y)) Plot.pred(G, x, y, mk, 11); });
        Deck.tex(body.querySelector('.eqn'), `\\cy{\\hat y} = \\cw{${f2(one.w)}}\\,\\cx{x} \\cb{${S.fmtTerm(one.b, 2)}}`);
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Let learners try to break the rule — and fail.',
      explain: 'The green curve is computed by running x through both neurons (NN.part05.runAffine) at 60 points. The equation shows the collapsed single neuron (composeAffine): w = w₂w₁, b = w₂b₁ + b₂. Diamonds mark x = 0, 5, 10.',
      experiments: ['Default 2, 1, 3, 4: ŷ = 6x + 7.', 'w₂ = −1: the line turns downward (ŷ = −2x + 3).', 'w₁ = 0: the line is flat — the input no longer matters (ŷ = 3·1 + 4 = 7).', 'Try to make a bend: impossible.'],
      why: 'Each neuron multiplies and adds. Multiplying and adding a straight line gives another straight line.',
      next: 'Why this is true for ANY number of layers.',
    },
  });

  /* 11 ─ general proof */
  const S3 = E.stack3One;
  Deck.slide(T.derive({
    title: 'Proof: stacked straight-line neurons always collapse',
    intro: 'Neuron 1: \\(f_1(\\cx{x}) = \\cw{w_1}\\cx{x} + \\cb{b_1}\\). Neuron 2: \\(f_2(h) = \\cw{w_2}h + \\cb{b_2}\\). Any numbers at all.',
    rows: [
      { lhs: 'f_2(f_1(\\cx{x}))', rhs: '\\cw{w_2}\\,(\\cw{w_1}\\cx{x} + \\cb{b_1}) + \\cb{b_2}', why: 'substitute f₁ into f₂' },
      { lhs: '', rhs: '(\\cw{w_2 w_1})\\,\\cx{x} + (\\cw{w_2}\\cb{b_1} + \\cb{b_2})', why: 'multiply out, collect' },
      { lhs: '', rhs: '\\cw{w}\\,\\cx{x} + \\cb{b}', why: 'one new weight w, one new bias b' },
      { lhs: 'f_3(f_2(f_1(\\cx{x})))', rhs: '\\cw{w_3}(\\cw{w}\\cx{x} + \\cb{b}) + \\cb{b_3} = \\cw{w\'}\\cx{x} + \\cb{b\'}', why: 'a third neuron: collapse again, and so on' },
    ],
    result: 'Without something nonlinear between layers, depth adds nothing.',
    spec: {
      id: 'c26-11', objective: 'Prove that a composition of affine maps is affine, for any number of layers.',
      concepts: ['Proof that compositions of affine maps stay affine'],
      notes: {
        objective: 'Turn the example into a theorem.',
        explain: 'Rows 1–3: the same algebra with letters, so it holds for every choice of numbers. Row 4: induction — collapse layers 1 and 2 into one, then that one with layer 3, and so on.',
        math: `f₁(x) = w₁x + b₁, f₂(h) = w₂h + b₂. Composition f₂∘f₁ = (w₂w₁)x + (w₂b₁ + b₂). Third layer (w₃ = ${E.stack3.layers[2].w}, b₃ = ${E.stack3.layers[2].b}) on 6x + 7: ${E.stack3.layers[2].w}·(6x + 7) + ${E.stack3.layers[2].b} = ${S3.w}x ${S.fmtTerm(S3.b)}. Vector form (course orientation, row vector x): (xW₁ + b₁)W₂ + b₂ = x(W₁W₂) + (b₁W₂ + b₂) — next slide checks it with numbers.`,
        why: 'This is the reason activation functions exist: without them, a 100-layer network is exactly as expressive as one neuron per output.',
        mistakes: 'Concluding that deep networks are useless. The proof needs EVERY layer to be affine; one nonlinearity breaks it.',
        ask: 'Which step of the proof would fail if we applied a function like "replace negatives with 0" to h?',
        expect: 'Row 1: f₂(f₁(x)) would become w₂·g(w₁x + b₁) + b₂, and g cannot be multiplied out.',
        next: 'The same collapse with several inputs and neurons.',
      },
    },
  }));

  /* 12 ─ several inputs, with numbers (plain equations: matrices come in Ch 37–38) */
  const NW = E.net.layers, ONEV = E.netOne, X2 = E.netX;
  const W1 = NW[0].W, B1 = NW[0].b, W2 = NW[1].W, B2 = NW[1].b[0];
  const HID = NN.network.forward(E.net, [X2]).A[1][0];
  // a sum of terms: first coefficient as is, later ones as "+ 0.3" / "− 0.2"; zero terms dropped
  const lin = (terms, c) => terms.filter(([k]) => k !== 0).map(([k, sym], i) => `${i ? S.fmtTerm(k, 2) : f2(k)}\\,${sym}`).join(' ') + (c ? ` ${S.fmtTerm(c, 2)}` : '');
  const xs = ['\\cx{x_1}', '\\cx{x_2}'];
  const hEq = (j) => lin(xs.map((sx, i) => [W1[i][j], sx]), B1[j]);
  Deck.slide({
    id: 'c26-12', valign: 'center', type: 'numerical-example', title: 'With several inputs, the layers still collapse',
    subtitle: 'Two inputs → two hidden neurons (between input and output, no bend) → one output.',
    objective: 'Check numerically that a two-layer identity network with two inputs equals one neuron.',
    concepts: ['Proof that compositions of affine maps stay affine'],
    html: `
    <div class="math-md" style="text-align:center">\\(h_1 = ${hEq(0)},\\qquad h_2 = ${hEq(1)},\\qquad \\cy{\\hat y} = ${lin([[W2[0][0], 'h_1'], [W2[1][0], 'h_2']], B2)}\\)</div>
    <div class="math-md" data-step="1" style="text-align:center;margin-top:30px">\\(\\cy{\\hat y} = ${f2(W2[0][0])}(${hEq(0)}) ${S.fmtTerm(W2[1][0], 2)}(${hEq(1)}) ${S.fmtTerm(B2, 2)} = ${lin(xs.map((sx, i) => [ONEV.W[i][0], sx]), ONEV.b[0])}\\)</div>
    <div class="math-md" data-step="1" style="text-align:center;margin-top:8px;font-size:28px;color:var(--muted)">One neuron: \\(\\cw{w_1} = ${f2(ONEV.W[0][0])},\\ \\cw{w_2} = ${f2(ONEV.W[1][0])},\\ \\cb{b} = ${f2(ONEV.b[0])}\\)</div>
    <div class="math-md" data-step="2" style="text-align:center;margin-top:30px">\\(\\cx{x_1} = ${X2[0]},\\ \\cx{x_2} = ${X2[1]}\\text{ — network: }\\ h_1 = ${f2(HID[0])},\\ h_2 = ${f2(HID[1])},\\ \\cy{\\hat y} = ${f2(W2[0][0])} \\cdot ${f2(HID[0])} + ${f2(W2[1][0])} \\cdot ${f2(HID[1])} + ${f2(B2)} = \\cy{${f2(E.netOut)}}\\)</div>
    <div class="math-md" data-step="2" style="text-align:center;margin-top:8px">\\(\\text{one neuron: }\\ ${f2(ONEV.W[0][0])} \\cdot ${X2[0]} + ${f2(ONEV.W[1][0])} \\cdot ${X2[1]} + ${f2(ONEV.b[0])} = \\cy{${f2(E.netOut)}}\\)</div>
    <div class="statement" data-step="3" style="margin-top:40px">Same answer: the two-layer network is one neuron in disguise.</div>`,
    notes: {
      objective: 'Show the collapse is not a one-input trick.',
      prereq: 'A neuron with two inputs (Ch 11–12). No matrices yet: Ch 37–38 write the same collapse as W = W₁W₂, b = b₁W₂ + b₂.',
      explain: 'Line 1: two hidden neurons (identity, no bend) and one output neuron. Step 1 substitutes h₁ and h₂ and collects the x₁ terms, the x₂ terms and the numbers. Step 2 runs one house x = (1, 2) both ways.',
      math: `x₁ terms: 0.7·0.5 + 0.6·(−0.2) = ${f2(ONEV.W[0][0])}. x₂ terms: 0.7·0.3 + 0.6·0.4 = ${f2(ONEV.W[1][0])}. Numbers: 0.7·0.1 + 0.6·0 + 0.2 = ${f2(ONEV.b[0])}. Network on x = (1, 2): h₁ = 0.5 + 0.6 + 0.1 = ${f2(HID[0])}, h₂ = −0.2 + 0.8 = ${f2(HID[1])}, ŷ = 0.7·1.2 + 0.6·0.6 + 0.2 = ${f2(E.netOut)} (NN.network.forward). One neuron: 0.23 + 0.90 + 0.27 = ${f2(E.netOut)}.`,
      mistakes: 'Forgetting that the first biases also pass through the output weights (0.7 · 0.1).',
      expect: `${f2(E.netOut)}.`,
      next: 'A word we have been using loosely: linear.',
    },
  });

  /* 13 ─ linear vs affine */
  const AF = E.affine, fA = (x) => AF.w * x + AF.b, gL = (x) => AF.w * x;
  Deck.slide({
    id: 'c26-13', valign: 'center', type: 'comparison-table', title: 'Linear versus affine',
    objective: 'Distinguish a linear function (f(a + c) = f(a) + f(c)) from an affine one (linear plus a constant).',
    concepts: ['Linear versus affine'],
    html: `
    <div class="row" style="gap:56px">
      <div class="col card">
        <div class="label c-weight">Linear</div><div class="math-md" style="margin-bottom:14px">\\(g(x) = \\cw{${AF.w}}x\\)</div>
        <div class="calc-steps">g(${AF.a}) + g(${AF.c}) = ${gL(AF.a)} + ${gL(AF.c)} = <b>${gL(AF.a) + gL(AF.c)}</b><br>g(${AF.a} + ${AF.c}) = g(${AF.a + AF.c}) = <b>${gL(AF.a + AF.c)}</b></div>
        <p class="small" style="margin-top:12px">Equal. Passes through 0: g(0) = 0.</p>
      </div>
      <div class="col card" data-step="1">
        <div class="label c-bias">Affine</div><div class="math-md" style="margin-bottom:14px">\\(f(x) = \\cw{${AF.w}}x + \\cb{${AF.b}}\\)</div>
        <div class="calc-steps">f(${AF.a}) + f(${AF.c}) = ${fA(AF.a)} + ${fA(AF.c)} = <b class="c-loss">${fA(AF.a) + fA(AF.c)}</b><br>f(${AF.a} + ${AF.c}) = f(${AF.a + AF.c}) = <b class="c-loss">${fA(AF.a + AF.c)}</b></div>
        <p class="small" style="margin-top:12px">Not equal: the bias is counted twice. f(0) = ${AF.b}.</p>
      </div>
    </div>
    <div class="statement" data-step="2" style="margin-top:44px">A neuron \\(\\cw{w}\\cx{x} + \\cb{b}\\) is affine. “Linear layer” is the usual shorthand.</div>`,
    notes: {
      objective: 'Use the words precisely from now on.',
      explain: 'Linear (mathematics): f(a + c) = f(a) + f(c) and f(k·a) = k·f(a); the graph passes through the origin. Affine: a linear function plus a constant. Ravi’s rule 2x + 10 is affine.',
      math: `g(x) = 2x: 10 + 20 = 30 = g(15). f(x) = 2x + 10: f(5) + f(10) = 20 + 30 = 50, but f(15) = 40. The difference, 10, is the bias counted twice.`,
      why: 'The collapse theorem is about affine maps (with biases). Libraries and papers call a layer "linear" even with a bias; from now on we do too, knowing it means affine.',
      mistakes: 'Thinking "linear activation" means the neuron is linear in the strict sense: with a bias it is affine.',
      ask: 'Is every straight line linear? (No — only those through the origin.)',
      next: 'So what DOES add power? A bend.',
    },
  });

  /* 14 ─ the fix: a bend between layers */
  const HN = E.hingeNet;
  Deck.slide({
    id: 'c26-14', type: 'graph-exploration', title: 'Put a bend between the layers',
    subtitle: 'Two hidden neurons that replace negative values with 0, then one output neuron.',
    objective: 'See that a simple nonlinear function between layers lets a two-layer model follow the curve.',
    concepts: ['Why hidden layers need nonlinearity'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 790 540" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-sm">\\(\\cy{\\hat y} = \\cb{${HN.layers[1].b[0]}} + \\cw{${HN.layers[1].W[0][0]}}\\,\\ca{h_1} + \\cw{${HN.layers[1].W[1][0]}}\\,\\ca{h_2}\\)</div>
        <div class="math-sm" style="margin-top:6px">\\(\\ca{h_1} = \\ca{\\max}(0,\\ ${HN.layers[0].b[0]} - \\cx{d}),\\quad \\ca{h_2} = \\ca{\\max}(0,\\ ${HN.layers[0].b[1]} - \\cx{d})\\)</div>
        <p class="lead" data-step="1" style="margin-top:24px"><span class="c-act b">max(0, …)</span> keeps a positive value and turns a negative one into 0. Each one adds a bend.</p>
        <p class="lead" data-step="2">MSE: <b class="c-loss">${S.fmt(E.lineMse, 1)}</b> → <b class="c-pred">${S.fmt(E.hingeMse, 1)}</b></p>
        <div class="statement" data-step="3" style="margin-top:22px">The nonlinear function is what makes depth useful.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg'), G = g4(svg);
      G.line(LW, LB, { stroke: C.pred[0], 'stroke-width': 3, 'stroke-dasharray': '10 7', opacity: 0.6 });
      const gH = Plot.el('g', { 'data-step': 1 }, G.plot);
      Plot.el('path', { d: G.fnPath((d) => NN.network.forward(HN, [[d]]).output[0][0], 250), fill: 'none', stroke: C.pred[0], 'stroke-width': 5 }, gH);
      [HN.layers[0].b[0], HN.layers[0].b[1]].forEach((k) => {
        const yk = NN.network.forward(HN, [[k]]).output[0][0];
        Plot.el('circle', { cx: G.sx(k), cy: G.sy(yk), r: 9, fill: C.act[0], stroke: '#fff', 'stroke-width': 3 }, gH);
        Plot.el('text', { x: G.sx(k) - 14, y: G.sy(yk) + 34, 'text-anchor': 'end', 'font-size': 21, 'font-weight': 700, fill: C.act[2] || C.act[0], text: `bend at ${k} km` }, gH);
      });
      const gT = G.layer(); dots4(G, gT);
      Plot.legend(svg, 110, 18, [{ kind: 'target', label: 'sale' }, { kind: 'line', color: C.pred[0], dash: '8 5', label: 'best line' }, { kind: 'line', color: C.pred[0], label: 'with two bends' }], 20);
    },
    notes: {
      objective: 'Show the cure before naming it.',
      explain: `Hidden neuron 1: h₁ = max(0, 6 − d). Hidden neuron 2: h₂ = max(0, 14 − d). Output: ŷ = 18 + 5h₁ + 3h₂ (identity). The function max(0, z) keeps positive values and turns negatives into 0 — Chapter 31 names it ReLU. Teal dots mark the bends at d = 6 and d = 14. Every value is computed with NN.network.forward.`,
      math: `By hand: d = 2 → h₁ = 4, h₂ = 12, ŷ = 18 + 20 + 36 = 74. d = 10 → h₁ = 0, h₂ = 4, ŷ = 30. d = 20 → both 0, ŷ = 18. MSE ≈ ${S.fmt(E.hingeMse, 2)} versus ${S.fmt(E.lineMse, 2)} for the best line (noise floor ≈ ${S.fmt(E.truthMse, 1)}). The weights were rounded by hand from a least-squares fit, not trained.`,
      why: 'Try to collapse it: 5·max(0, 6 − d) cannot be multiplied out into w·d + b, because max is not affine. The proof of slide 11 fails at its first line.',
      ask: 'How would you get a smoother curve? (More hidden neurons → more, smaller bends.)',
      next: 'Nonlinearity matters for yes/no decisions too.',
    },
  });

  /* 15 ─ decision boundaries */
  const RG = E.ring, SOLD = NN.ex.p05.ch28;
  Deck.slide({
    id: 'c26-15', type: 'graph-exploration', title: 'Straight and curved decision boundaries',
    subtitle: 'A yes/no question splits the graph into a “yes” region and a “no” region. The edge between them is the decision boundary.',
    objective: 'Contrast a problem a straight boundary separates with one that needs a curved boundary.',
    concepts: ['Linear versus nonlinear decision boundaries'],
    html: `
    <div class="row" style="gap:50px;justify-content:center">
      <div class="col"><div class="label">Sold within 30 days? (synthetic)</div><svg class="l" viewBox="0 0 680 440" style="width:100%"></svg></div>
      <div class="col" data-step="1"><div class="label">Within 4 km of the client’s office? (synthetic)</div><svg class="r" viewBox="0 0 680 440" style="width:100%"></svg></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:6px">One neuron draws one straight boundary. A circle needs more.</div>`,
    mount(body) {
      const sl = body.querySelector('.l');
      const G1 = Plot.graph(sl, { x: [0, 30], y: [0, 90], box: [96, 56, 560, 300], xticks: [0, 10, 20, 30], yticks: [0, 30, 60, 90], xlabel: 'Size (100 sq. ft.)', ylabel: 'Price (₹ lakh)' });
      Plot.el('path', { d: P5.halfPlane(G1, SOLD.hand.w, SOLD.hand.b), fill: C.pred[1] }, G1.plot);
      P5.boundary(G1, SOLD.hand.w, SOLD.hand.b);
      SOLD.rows.forEach((r) => P5.classPt(G1, r.size, r.price, r.sold, G1.plot, 9));
      P5.legend(sl, 100, 20, [{ kind: 'one', label: 'yes' }, { kind: 'zero', label: 'no' }, { kind: 'line', color: C.pred[0], label: 'boundary' }], 20);
      const sr = body.querySelector('.r');
      const G2 = Plot.graph(sr, { x: [-8, 8], y: [-8, 8], box: [96, 56, 560, 300], xticks: [-8, -4, 0, 4, 8], yticks: [-8, -4, 0, 4, 8], xlabel: 'East of office (km)', ylabel: 'North (km)' });
      Plot.el('ellipse', { cx: G2.sx(0), cy: G2.sy(0), rx: G2.sx(4) - G2.sx(0), ry: G2.sy(0) - G2.sy(4), fill: C.pred[1], stroke: C.pred[0], 'stroke-width': 4 }, G2.plot);
      RG.forEach((p) => P5.classPt(G2, p.east, p.north, p.liked, G2.plot, 9));
      P5.legend(sr, 100, 20, [{ kind: 'one', label: 'yes' }, { kind: 'zero', label: 'no' }, { kind: 'line', color: C.pred[0], label: 'boundary' }], 20);
    },
    notes: {
      objective: 'Preview classification boundaries (Chapters 28 and 35).',
      explain: 'Left: synthetic houses labelled "sold within 30 days" (filled dots) or not (hollow squares). One straight line — price = 2·size + 10 — separates them; the shaded side is "sold". Right (step 1): synthetic houses around a client’s office; the client likes those within 4 km (filled). The boundary is a circle.',
      math: 'A single neuron followed by a threshold decides "yes" when w₁x₁ + w₂x₂ + b ≥ 0. The boundary w₁x₁ + w₂x₂ + b = 0 is always a straight line. The circle is x₁² + x₂² = 16 — not of that form.',
      why: 'For classification the same limit appears: one neuron = one straight cut. Curved or enclosed regions need hidden neurons with nonlinear activations (Chapter 35 builds one by hand).',
      ask: 'How many straight cuts would roughly fence in the circle? (At least three — a triangle; more cuts → closer to a circle.)',
      next: 'A tempting belief about depth.',
    },
  });

  /* 16 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does adding layers always add power?',
    myth: 'A deeper network is always more powerful than a shallow one.',
    fact: `Only if there is a <b>nonlinear activation</b> between layers. Without one, ${E.stack3.layers.length} layers — or 100 — equal one layer.`,
    why: `Example: three stacked neurons, \\(2x + 1\\), then \\(3h + 4\\), then \\(${S.fmt(E.stack3.layers[2].w)}h ${S.fmtTerm(E.stack3.layers[2].b)}\\), collapse to one: \\(\\hat y = ${S.fmt(S3.w)}x ${S.fmtTerm(S3.b)}\\). Extra layers without a bend add numbers to store, but no new shapes.`,
    spec: {
      id: 'c26-16', objective: 'Correct the belief that depth alone adds expressive power.',
      notes: {
        explain: 'Belief, fact (step 1), evidence (step 2).',
        math: 'Composition of affine maps is affine (slide 11). Parameter count grows with depth; the set of functions the model can draw does not.',
        mistakes: 'Hearing this as "depth is useless". With nonlinear activations, depth is extremely useful (Part 6 onwards).',
        ask: 'A network has 10 layers, all with identity activation, 1 input and 1 output. What shapes can it draw? (Only straight lines.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 17 ─ knowledge check */
  const K = E.check, KO = E.checkOne;
  Deck.slide(T.check({
    question: `Neuron 1: \\(h = ${K[0].w}x ${S.fmtTerm(K[0].b)}\\). Neuron 2: \\(\\hat y = ${S.fmt(K[1].w)}h ${S.fmtTerm(K[1].b)}\\).<br>Write the stack as one neuron \\(\\hat y = wx + b\\).`,
    prompt: 'Replace h in neuron 2 by neuron 1, multiply out the bracket, then collect.',
    answer: `<div class="math-md" style="line-height:1.7">\\(\\hat y = ${S.fmt(K[1].w)}(${K[0].w}x ${S.fmtTerm(K[0].b)}) ${S.fmtTerm(K[1].b)}\\)<br>\\(\\phantom{\\hat y} = ${S.fmt(K[1].w * K[0].w)}x ${S.fmtTerm(K[1].w * K[0].b)} ${S.fmtTerm(K[1].b)}\\)<br>\\(\\phantom{\\hat y} = \\cy{${S.fmt(KO.w)}x ${S.fmtTerm(KO.b)}}\\)</div><p class="small" style="margin-top:10px">So \\(w = ${S.fmt(KO.w)}\\), \\(b = ${S.fmt(KO.b)}\\).</p>`,
    spec: {
      id: 'c26-17', objective: 'Collapse two stacked affine neurons into one, including negative numbers.',
      notes: {
        explain: 'Transfer with signs: the negative second weight flips both the slope and the first bias.',
        expect: `w = ${KO.w}, b = ${KO.b}. Check x = 1: h = 1, ŷ = −2 + 5 = 3; and −6 + 9 = 3 ✓.`,
        mistakes: '(−2)(−2) = −4 (sign error) → b = 1. Or b = −2 + 5 = 3 (forgot to multiply by w₂).',
        ask: 'Give 60 seconds; ask one learner to check with x = 1.',
        next: 'The new words of this chapter.',
      },
    },
  }));

  /* 18 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['the pattern bends', 'nonlinear relationship', '', 'c-loss', 'this chapter'],
      ['premium changes the price per size', 'interaction', 'x₁·x₂', 'c-input', 'this chapter'],
      ['feed one neuron into another', 'composition', 'f₂(f₁(x))', '', 'this chapter'],
      ['a straight-line rule with a start value', 'affine function', 'wx + b', 'c-weight', 'this chapter'],
      ['the bend between layers', 'activation function', 'a = f(z)', 'c-act', 'Ch 27–34'],
    ],
    spec: {
      id: 'c26-18', objective: 'Map the chapter’s story phrases to the formal terms and symbols.',
      notes: { explain: 'One row per click. "Activation function" is the formal name for the bend: a = f(z), applied to each neuron’s weighted sum z.', math: 'From Chapter 27 every neuron is z = w·x + b followed by a = f(z). Until now f was the identity.', next: 'Summary.' },
    },
  }));

  /* 19 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 26 in four takeaways',
    lines: [
      { h: 'Lines have limits', d: `best line MSE ≈ ${S.fmt(E.lineMse, 0)}; curves and interactions defeat it`, c: 'loss' },
      { h: 'Stacked lines are a line', d: `3(2x + 1) + 4 = 6x + 7`, c: 'weight' },
      { h: 'Affine = linear + constant', d: 'a neuron wx + b is affine', c: 'bias' },
      { h: 'Bends add power', d: `two bends: MSE ≈ ${S.fmt(E.hingeMse, 0)}`, c: 'act' },
    ],
    next: { num: 27, title: 'Linear activation', text: 'Before replacing it, we name the activation Ravi has used all along: the identity.' },
    spec: {
      id: 'c26-19', objective: 'Consolidate the chapter and preview Chapter 27.',
      notes: {
        explain: 'Reveal the four takeaways — the same four outcomes as the objectives.',
        ask: '"In one sentence: why do neural networks need activation functions?" (Without a nonlinear function between layers, any stack collapses to one affine layer.)',
        next: 'Chapter 27: the identity activation f(z) = z, its graph, its derivative (1) and where it still belongs — the output of a price predictor.',
      },
    },
  }));
})();

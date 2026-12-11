/* Neural networks · From one neuron to deep learning — shared library.
   One worked example runs through the whole deck (adapted from the reference lesson PDF):
   study hours x → learning score y, data (0,0) (1,2) (2,4) (3,5) (4,6) (5,6) (6,6).
   Target network 1 → 3 → 1: H1 = ReLU(x), H2 = ReLU(x − 2), H3 = ReLU(x − 4), ŷ = 2·H1 − H2 − H3.
   Training example: x = 3, y = 5, with v2 wrongly set to −2 → ŷ = 4, loss ½(4 − 5)² = 0.5.
   Every number on the slides is computed by the functions below. */
(function () {
  'use strict';
  Deck.config({
    course: 'Neural networks', session: 'Network architectures: which one, when', title: 'Neural networks · Network architectures: which one, when',
    sessions: [{ id: 'nn2', label: 'Network architectures: which one, when', href: 'index.html' }], sessionId: 'nn2', unit: 'Chapter',
  });

  /* ---------------------------------------------------------------- the example */
  const XS = [0, 1, 2, 3, 4, 5, 6], YS = [0, 2, 4, 5, 6, 6, 6];
  const DATA = XS.map((x, i) => [x, YS[i]]);
  const relu = (z) => Math.max(0, z);
  const sig = (z) => 1 / (1 + Math.exp(-z));
  const GOOD = { w: [1, 1, 1], b: [0, -2, -4], v: [2, -1, -1], bo: 0 };
  const WRONG = { w: [1, 1, 1], b: [0, -2, -4], v: [2, -2, -1], bo: 0 };
  /** forward pass for one x. p: parameters → { z, h, y } */
  const fwd = (x, p = GOOD) => { const z = p.w.map((w, j) => w * x + p.b[j]); const h = z.map(relu); return { z, h, y: h.reduce((s, a, j) => s + p.v[j] * a, p.bo) }; };
  /** all gradients of L = ½(ŷ − y)² for one sample */
  const grads = (x, y, p) => { const f = fwd(x, p), d = f.y - y, dh = p.v.map((v, j) => d * v * (f.z[j] > 0 ? 1 : 0));
    return { f, d, L: 0.5 * d * d, w: dh.map((g) => g * x), b: dh, v: f.h.map((a) => d * a), bo: d, dh }; };
  const fmt = (v, d = 2) => { const r = +(+v).toFixed(d); return (r < 0 ? '−' : '') + Math.abs(r).toString(); };

  /* ---------------------------------------------------------------- drawing helpers */
  const C = { navy: '#14213D', data: '#2563EB', ai: '#7C3AED', ctl: '#965B0B', fail: '#C81E1E', ok: '#15803D', muted: '#4B5563', faint: '#9CA3AF', rule: '#C9CED6', tint: '#F6F7F9' };
  const st = (n) => (n != null && n !== false ? ` data-step="${n}"` : '');
  const mx = (...a) => { const v = a.filter((x) => x != null); return v.length ? Math.max(...v) : null; };
  const num = (v) => (v < 0 ? '−' + Math.abs(v) : String(v));
  const HALO = 'paint-order:stroke;stroke:#fff;stroke-width:9px;stroke-linejoin:round;';
  const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}"${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ''} style="font-size:${o.size || 22}px;font-weight:${o.w || 500};fill:${o.fill || C.navy};${o.mono ? 'font-family:var(--font);font-variant-numeric:tabular-nums;' : ''}${o.halo ? HALO : ''}"${st(o.step)}>${s}</text>`;

  /** Line plot. o: { W, H, xmin, xmax, ymin, ymax, xstep, ystep, xt, yt } */
  function plot(o) {
    const W = o.W || 900, H = o.H || 600, L = o.L || 90, R = o.R || 36, T = o.T || 24, B = o.B || 78;
    const x0 = o.xmin || 0, x1 = o.xmax, y0 = o.ymin || 0, y1 = o.ymax;
    const X = (v) => +(L + (W - L - R) * (v - x0) / (x1 - x0)).toFixed(1), Y = (v) => +(T + (H - T - B) * (1 - (v - y0) / (y1 - y0))).toFixed(1);
    const p = { X, Y, W, H };
    p.axes = () => {
      let s = '';
      for (let v = y0; v <= y1 + 1e-9; v += o.ystep || 1) s += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" style="stroke:${Math.abs(v) < 1e-9 && y0 < 0 ? C.faint : '#E5E7EB'};stroke-width:${Math.abs(v) < 1e-9 && y0 < 0 ? 2.5 : 1.5}"/>` + txt(L - 14, Y(v) + 7, num(+v.toFixed(2)), { a: 'end', size: 21, w: 500, fill: C.muted });
      for (let v = x0; v <= x1 + 1e-9; v += o.xstep || 1) s += txt(X(v), Y(y0) + 32, num(+v.toFixed(2)), { size: 21, w: 500, fill: C.muted });
      s += `<line x1="${L}" x2="${W - R}" y1="${Y(y0)}" y2="${Y(y0)}" style="stroke:${C.navy};stroke-width:2"/>`;
      if (o.xt) s += txt((L + W - R) / 2, H - 6, o.xt, { size: 22, fill: C.muted });
      if (o.yt) s += txt(22, (T + H - B) / 2, o.yt, { size: 22, fill: C.muted, rot: -90 });
      return s;
    };
    const cl = (v) => Math.max(y0, Math.min(y1, v));
    p.curve = (fn, c = {}) => {
      const n = c.n || 300, from = c.from != null ? c.from : x0, to = c.to != null ? c.to : x1;
      const d = Array.from({ length: n + 1 }, (_, i) => { const x = from + (to - from) * i / n; return (i ? 'L' : 'M') + X(x) + ' ' + Y(cl(fn(x))); }).join('');
      return `<path d="${d}" style="fill:none;stroke:${c.color || C.navy};stroke-width:${c.w || 5};${c.dash ? 'stroke-dasharray:12 9;' : ''}stroke-linecap:round;stroke-linejoin:round"${st(c.step)}/>`;
    };
    p.dots = (pts, c = {}) => `<g${st(c.step)}>${pts.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${c.r || 11}" style="fill:${c.fill || '#fff'};stroke:${c.color || C.navy};stroke-width:3.5"/>`).join('')}</g>`;
    p.dot = (x, y, c = {}) => `<circle cx="${X(x)}" cy="${Y(cl(y))}" r="${c.r || 12}" style="fill:${c.color || C.ai};stroke:#fff;stroke-width:4"${st(c.step)}/>`;
    p.vline = (x, ya, yb, c = {}) => `<line x1="${X(x)}" x2="${X(x)}" y1="${Y(cl(ya))}" y2="${Y(cl(yb))}" style="stroke:${c.color || C.fail};stroke-width:${c.w || 3};${c.dash ? 'stroke-dasharray:7 7;' : ''}"${st(c.step)}/>`;
    p.band = (xa, xb, c = {}) => `<rect x="${X(xa)}" y="${Y(y1)}" width="${X(xb) - X(xa)}" height="${Y(y0) - Y(y1)}" style="fill:${c.fill || C.tint}"${st(c.step)}/>`;
    p.label = (x, y, s, c = {}) => txt(X(x) + (c.dx || 0), Y(cl(y)) + (c.dy || 0), s, { a: c.a || 'middle', size: c.size || 24, w: 600, fill: c.color || C.navy, halo: true, step: c.step, mono: c.mono });
    p.svg = (inner, title) => Dg.svg(W, H, p.axes() + inner, { title });
    return p;
  }
  /** the data plot: hours 0–6 against score 0–8 */
  const dataPlot = (o = {}) => plot(Object.assign({ W: 900, H: 600, xmin: 0, xmax: 6, ymin: 0, ymax: 8, xstep: 1, ystep: 2, xt: 'study hours x', yt: 'learning score' }, o));

  /** The 1 → 3 → 1 network. o: { p (params), s: { h: [steps], out, w, v }, weights, bias, vals: { x, steps: { x, z, h, y } }, off: [j], grads: { v: [..], w: [..], step }, title, W } */
  function net(o = {}) {
    const p = o.p || GOOD, s = o.s || {}, hs = s.h || [], r = 60, W = 1120, H = 660;
    const IN = { x: 140, y: 330 }, HID = [110, 330, 550].map((y) => ({ x: 560, y })), OUT = { x: 980, y: 330 };
    const off = o.off || [], vals = o.vals, vs = (vals && vals.steps) || {};
    const edge = (a, b, kind, step, label, lab, t, dim, gl) => {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
      const x1 = a.x + ux * r, y1 = a.y + uy * r, x2 = b.x - ux * (r + 4), y2 = b.y - uy * (r + 4), lx = a.x + dx * t, ly = a.y + dy * t;
      let e = dim ? `<path d="M${x1} ${y1}L${x2} ${y2}" style="fill:none;stroke:${C.rule};stroke-width:2.5;stroke-dasharray:7 7"${st(step)}/>`
        : `<path class="ar ${kind}" d="M${x1} ${y1}L${x2} ${y2}" marker-end="url(#dg-h-${kind})"${st(step)}/>`;
      if (label != null) e += txt(lx, ly - 14, label, { size: 26, w: 600, fill: C[kind] || C.navy, halo: true, mono: true, step: lab });
      if (gl) e += txt(lx, ly + 34, gl.t, { size: 24, w: 600, fill: C.fail, halo: true, mono: true, step: gl.step });
      return e;
    };
    let e = '', n = '';
    HID.forEach((N, j) => { e += edge(IN, N, 'data', hs[j], o.weights ? num(p.w[j]) : null, mx(hs[j], s.w), 0.52, false, o.grads && o.grads.w ? { t: '∂ ' + o.grads.w[j], step: o.grads.step } : null); });
    HID.forEach((N, j) => { e += edge(N, OUT, 'req', mx(hs[j], s.out), o.weights ? num(p.v[j]) : null, mx(hs[j], s.out, s.v), 0.5, off.includes(j), o.grads && o.grads.v ? { t: '∂ ' + o.grads.v[j], step: o.grads.step } : null); });
    const circ = (N, col, step, body, fill, dash) => `<g${st(step)}><circle cx="${N.x}" cy="${N.y}" r="${r}" style="fill:${fill};stroke:${col};stroke-width:3.5;${dash ? 'stroke-dasharray:8 7;' : ''}"/>${body}</g>`;
    n += circ(IN, C.data, null, txt(IN.x, IN.y + 11, 'x', { size: 34, w: 600, fill: C.data }) + txt(IN.x, IN.y + r + 34, 'study hours', { size: 22, w: 500, fill: C.muted }), '#EEF3FE');
    if (vals) n += txt(IN.x - r - 16, IN.y + 12, num(vals.x), { a: 'end', size: 38, w: 600, fill: C.data, mono: true, step: vs.x });
    HID.forEach((N, j) => {
      const dim = off.includes(j), col = dim ? C.faint : C.ai;
      const body = o.bias ? txt(N.x, N.y - 2, 'H' + (j + 1), { size: 28, w: 600, fill: col }) + txt(N.x, N.y + 28, 'b ' + num(p.b[j]), { size: 22, w: 600, fill: C.ctl, mono: true, step: mx(hs[j], s.w) })
        : txt(N.x, N.y + 10, 'H' + (j + 1), { size: 30, w: 600, fill: col });
      let cap = '';
      if (vals) { const f = fwd(vals.x, p); cap = txt(N.x + r + 14, N.y - 8, 'z = ' + num(f.z[j]), { a: 'start', size: 24, w: 600, mono: true, step: vs.z }) + txt(N.x + r + 14, N.y + 24, 'h = ' + num(f.h[j]), { a: 'start', size: 24, w: 600, fill: f.h[j] === 0 ? C.fail : C.ai, mono: true, step: vs.h }); }
      n += circ(N, col, hs[j], body + cap, dim ? C.tint : '#F3EEFD', dim);
    });
    n += circ(OUT, C.navy, s.out, (o.bias ? txt(OUT.x, OUT.y - 2, 'ŷ', { size: 32, w: 600 }) + txt(OUT.x, OUT.y + 28, 'b ' + num(p.bo), { size: 22, w: 600, fill: C.ctl, mono: true }) : txt(OUT.x, OUT.y + 12, 'ŷ', { size: 34, w: 600 })) + txt(OUT.x, OUT.y + r + 34, 'score', { size: 22, w: 500, fill: C.muted }), '#fff');
    if (vals && vs.y !== false) n += txt(OUT.x, OUT.y - r - 18, 'ŷ = ' + num(fwd(vals.x, p).y), { size: 36, w: 600, mono: true, step: vs.y });
    return Dg.svg(W, H, e + n, { title: o.title || 'Network: 1 input, 3 hidden ReLU neurons, 1 output' });
  }

  /** Generic layered network drawing. sizes: [1, 3, 1]; caps: [[name, sub], …]; o: { W, H, kinds, steps, max } */
  function layered(sizes, caps, o = {}) {
    const W = o.W || 1000, H = o.H || 560, r = o.r || 30, maxN = o.max || 7, k = sizes.length;
    const xs = sizes.map((_, i) => (k === 1 ? W / 2 : 110 + i * (W - 220) / (k - 1)));
    const shown = sizes.map((n) => Math.min(n, maxN));
    const ys = shown.map((n) => Array.from({ length: n }, (_, j) => 40 + r + (H - 150 - 2 * r) * (n === 1 ? 0.5 : j / (n - 1))));
    const kinds = o.kinds || sizes.map((_, i) => (i === 0 ? 'data' : i === k - 1 ? 'navy' : 'ai'));
    const steps = o.steps || [];
    let e = '', nn = '';
    for (let i = 1; i < k; i++) ys[i - 1].forEach((y0) => ys[i].forEach((y1) => { e += `<path d="M${xs[i - 1] + r} ${y0}L${xs[i] - r} ${y1}" style="stroke:${C.rule};stroke-width:1.8;fill:none"${st(steps[i])}/>`; }));
    sizes.forEach((n, i) => {
      const col = C[kinds[i]] || C.navy;
      nn += `<g${st(steps[i])}>${ys[i].map((y, j) => (n > maxN && j === maxN - 2 ? txt(xs[i], y + 10, '⋮', { size: 34, w: 600, fill: col }) : `<circle cx="${xs[i]}" cy="${y}" r="${r}" style="fill:#fff;stroke:${col};stroke-width:3.5"/>`)).join('')}` +
        (caps && caps[i] ? txt(xs[i], H - 64, caps[i][0], { size: 24, w: 600, fill: col }) + (caps[i][1] ? txt(xs[i], H - 32, caps[i][1], { size: 21, w: 500, fill: C.muted }) : '') : '') + '</g>';
    });
    return Dg.svg(W, H, e + nn, { title: o.title || 'Layered network' });
  }

  /* ---------------------------------------------------------------- layout helpers */
  const calc = (rows, cls) => `<div class="calc ${cls || ''}">${rows.map((r) => `<span class="op"${st(r.step)}>${r.op || ''}</span><span class="r ${r.cls || ''} ${r.tot ? 'tot' : ''}"${st(r.step)}>${r.v}</span><span class="k"${st(r.step)}>${r.k || ''}</span>`).join('')}</div>`;
  /** Big-font points. items: strings or { t, sub, step, kind (ai|data|ctl|fail|ok), mono } */
  const sidePts = (items) => `<div class="sp">${items.map((it) => { const x = typeof it === 'string' ? { t: it } : it;
    return `<div class="sp-i${x.kind ? ' k-' + x.kind : ''}${x.mono ? ' mono' : ''}"${st(x.step)}>${x.t}${x.sub ? `<small>${x.sub}</small>` : ''}</div>`; }).join('')}</div>`;
  /** Visual on the left, big-font points on the right. o: { title, hero, points, sideW, notes } */
  const side = (o) => T.diagram({ title: o.title, svg: `<div class="sp-hero">${o.hero}</div>`, side: sidePts(o.points), sideW: o.sideW || 500, notes: o.notes });
  /** Big-font points in a grid. o: { title, items, cols, notes } */
  const grid = (o) => T.diagram({ title: o.title, svg: `<div class="sp-hero"><div class="sp sp-grid" style="--cols:${o.cols || 2}">${o.items.map((x) => `<div class="sp-i${x.kind ? ' k-' + x.kind : ''}"${st(x.step)}>${x.t}${x.sub ? `<small>${x.sub}</small>` : ''}</div>`).join('')}</div></div>`, notes: o.notes });
  /** a story-style statement with a small kicker. o: { kicker, big, sub, who, title, notes } */
  const beat = (o) => T.statement({ title: o.title || String(o.big).replace(/<[^>]+>/g, ''), big: `<span class="kick">${o.kicker}</span>${o.big}`, sub: o.sub, subStep: o.sub ? 1 : null, character: o.who ? { name: o.who, h: o.h || 280 } : undefined, notes: o.notes });
  const col = (html, gap = 40) => `<div style="display:flex;flex-direction:column;gap:${gap}px;align-items:center;width:100%">${html}</div>`;
  const tbl = (head, rows, o = {}) => T.table(head, rows, o);

  window.NN = { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl };
})();

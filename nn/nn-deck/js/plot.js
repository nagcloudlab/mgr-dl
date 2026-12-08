/* ===========================================================
   Plot — SVG helpers: elements, mathematically exact graphs (clip paths,
   no clamping), markers, legends and flow diagrams. UI only — numbers come
   from the math engine (NN.*).
   =========================================================== */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const P = window.Plot = {};
  let uid = 0;
  P.uid = (p) => (p || 'u') + (++uid);

  /* semantic palette: [accent stroke, light fill, TEXT colour (≥4.5:1 on white)] — mirrors css variables.
     Use P.T(name) for any text; accents (index 0) are for strokes, markers and very large type. */
  P.C = {
    input: ['#2563EB', '#EEF3FE', '#2563EB'], weight: ['#7C3AED', '#F3EEFD', '#7C3AED'], bias: ['#965B0B', '#FBF4E6', '#965B0B'],
    act: ['#087477', '#E8F5F5', '#087477'], pred: ['#15803D', '#EAF5EE', '#15803D'], loss: ['#C81E1E', '#FCEDED', '#C81E1E'],
    grad: ['#C2410C', '#FDF0E7', '#C2410C'], op: ['#475569', '#F1F3F6', '#475569'], target: ['#14213D', '#F6F7F9', '#14213D'],
    navy: ['#14213D', '#FFFFFF', '#14213D'], neutral: ['#4B5563', '#F6F7F9', '#4B5563'],
  };
  P.T = (name) => (P.C[name] || P.C.op)[2];
  P.INK = '#2B2F36'; P.MUTED = '#4B5563';
  P.fmt = (v, d) => (window.NN ? NN.scalar.fmt(v, d == null ? 1 : d) : String(v));

  /* accents below 4.5:1 on white are swapped for their text variant whenever they colour TEXT */
  /* earlier palette → design-reference palette (any element, fill or stroke) */
  const TEXT_SAFE = { '#B7791F': '#965B0B', '#8A5A12': '#965B0B', '#0F8B8D': '#087477', '#0B6E70': '#087477', '#EA580C': '#C2410C', '#B8440B': '#C2410C' };
  P.el = function (tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) ['fill', 'stroke'].forEach((k) => { const v = TEXT_SAFE[String(attrs[k]).toUpperCase()]; if (v) attrs = Object.assign({}, attrs, { [k]: v }); });
    for (const k in attrs || {}) {
      if (k === 'text') e.textContent = attrs[k];
      else if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  };
  const defs = (svg) => svg.querySelector('defs') || P.el('defs', {}, svg);

  P.arrowMarker = function (svg, color) {
    const id = P.uid('arr');
    const m = P.el('marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs(svg));
    P.el('path', { d: 'M0,0 L10,5 L0,10 z', fill: color || '#6B7280' }, m);
    return id;
  };

  /* ---------- Graph: axes + clipped plotting area ----------
     o = {x:[min,max], y:[min,max], box:[left,top,width,height], xticks, yticks, xlabel, ylabel, fs} */
  P.graph = function (svg, o) {
    const [L, T, Wd, Ht] = o.box, fs = o.fs || 22;
    const sx = (v) => L + (v - o.x[0]) / (o.x[1] - o.x[0]) * Wd;
    const sy = (v) => T + Ht - (v - o.y[0]) / (o.y[1] - o.y[0]) * Ht;
    const g = P.el('g', { class: 'graph' }, svg);
    (o.yticks || []).forEach((v) => {
      P.el('line', { x1: L, x2: L + Wd, y1: sy(v), y2: sy(v), stroke: '#EEF0F3', 'stroke-width': 1.5 }, g);
      P.el('text', { class: 'tick', x: L - 12, y: sy(v) + 7, 'text-anchor': 'end', 'font-size': fs, fill: '#4B5563', text: P.fmt(v, 2) }, g);
    });
    (o.xticks || []).forEach((v) => {
      P.el('line', { x1: sx(v), x2: sx(v), y1: T, y2: T + Ht, stroke: '#F3F4F6', 'stroke-width': 1.5 }, g);
      P.el('text', { class: 'tick', x: sx(v), y: T + Ht + 30, 'text-anchor': 'middle', 'font-size': fs, fill: '#4B5563', text: P.fmt(v, 2) }, g);
    });
    // zero lines when the range crosses zero
    if (!o.noZero && o.y[0] < 0 && o.y[1] > 0) P.el('line', { x1: L, x2: L + Wd, y1: sy(0), y2: sy(0), stroke: '#6B7280', 'stroke-width': 1.5 }, g);
    if (!o.noZero && o.x[0] < 0 && o.x[1] > 0) P.el('line', { x1: sx(0), x2: sx(0), y1: T, y2: T + Ht, stroke: '#6B7280', 'stroke-width': 1.5 }, g);
    P.el('line', { x1: L, x2: L + Wd, y1: T + Ht, y2: T + Ht, stroke: '#14213D', 'stroke-width': 2 }, g);
    P.el('line', { x1: L, x2: L, y1: T, y2: T + Ht, stroke: '#14213D', 'stroke-width': 2 }, g);
    if (o.xlabel) P.el('text', { x: L + Wd / 2, y: T + Ht + 62, 'text-anchor': 'middle', 'font-size': fs + 2, 'font-weight': 600, fill: '#2B2F36', text: o.xlabel }, g);
    // y-axis title: clear of the widest tick label (estimated 0.58 em per character), never closer than before
    const tickW = Math.max(0, ...(o.yticks || []).map((v) => String(P.fmt(v, 2)).length)) * fs * 0.58;
    const yx = Math.max(15, L - Math.max(64, 12 + tickW + 10 + (fs + 2) / 2));
    if (o.ylabel) P.el('text', { x: yx, y: T + Ht / 2, 'text-anchor': 'middle', 'font-size': fs + 2, 'font-weight': 600, fill: '#2B2F36', transform: `rotate(-90 ${yx} ${T + Ht / 2})`, text: o.ylabel }, g);

    const clip = P.uid('clip');
    const cp = P.el('clipPath', { id: clip }, defs(svg));
    P.el('rect', { x: L, y: T, width: Wd, height: Ht }, cp);
    const plot = P.el('g', { 'clip-path': `url(#${clip})` }, svg);   // everything mathematical goes here
    const over = P.el('g', {}, svg);                                    // indicators drawn outside the clip

    const G = {
      sx, sy, L, T, W: Wd, H: Ht, o, svg, plot, over,
      inside: (x, y) => x >= o.x[0] && x <= o.x[1] && y >= o.y[0] && y <= o.y[1],
      layer: (parent) => P.el('g', {}, parent || plot),
      /** exact straight line y = m·x + c across the whole x-range; clip path trims it */
      line(m, c, attrs, parent) {
        return P.el('line', Object.assign({ x1: sx(o.x[0]), y1: sy(m * o.x[0] + c), x2: sx(o.x[1]), y2: sy(m * o.x[1] + c), 'stroke-width': 4 }, attrs), parent || plot);
      },
      setLine(ln, m, c) { ln.setAttribute('y1', sy(m * o.x[0] + c)); ln.setAttribute('y2', sy(m * o.x[1] + c)); },
      /** sampled curve of f over the x-range */
      fnPath(f, n = 240) {
        let d = '', pen = false;
        for (let k = 0; k <= n; k++) {
          const x = o.x[0] + (o.x[1] - o.x[0]) * k / n, y = f(x);
          if (!Number.isFinite(y)) { pen = false; continue; }
          d += (pen ? 'L' : 'M') + sx(x).toFixed(2) + ',' + sy(y).toFixed(2); pen = true;
        }
        return d;
      },
      curve(f, attrs, parent) { return P.el('path', Object.assign({ d: G.fnPath(f), fill: 'none', 'stroke-width': 4 }, attrs), parent || plot); },
    };
    return G;
  };
  P.axes = P.graph; // backward-compatible name

  /* ---------- markers: targets vs predictions are shape-distinct, not only colour ---------- */
  P.target = (G, x, y, parent, r) => P.el('circle', { cx: G.sx(x), cy: G.sy(y), r: r || 10, fill: P.C.target[0], stroke: '#fff', 'stroke-width': 2.5 }, parent || G.plot);
  P.pred = (G, x, y, parent, r) => { // hollow green diamond
    const s = r || 10, cx = G.sx(x), cy = G.sy(y);
    return P.el('path', { d: `M${cx},${cy - s} L${cx + s},${cy} L${cx},${cy + s} L${cx - s},${cy} Z`, fill: '#fff', stroke: P.C.pred[0], 'stroke-width': 3 }, parent || G.plot);
  };
  P.movePred = (node, G, x, y, r) => { const s = r || 10, cx = G.sx(x), cy = G.sy(y); node.setAttribute('d', `M${cx},${cy - s} L${cx + s},${cy} L${cx},${cy + s} L${cx - s},${cy} Z`); };
  P.residual = (G, x, y, yhat, parent) => P.el('line', { x1: G.sx(x), x2: G.sx(x), y1: G.sy(y), y2: G.sy(yhat), stroke: P.C.loss[0], 'stroke-width': 3, 'stroke-dasharray': '6 5' }, parent || G.plot);
  /** for values outside the y-range: a small arrow at the edge with the true value */
  P.offscreen = function (G, x, y, parent) {
    const top = y > G.o.y[1], X = G.sx(x), Y = top ? G.T - 6 : G.T + G.H + 6, s = top ? -1 : 1;
    const g = P.el('g', {}, parent || G.over);
    P.el('path', { d: `M${X - 8},${Y} L${X + 8},${Y} L${X},${Y + s * 12} Z`, transform: `translate(0 ${-s * 12})`, fill: P.C.pred[0] }, g);
    P.el('text', { x: X, y: top ? Y - 22 : Y + 30, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: P.T('pred'), text: P.fmt(y, 1) }, g);
    return g;
  };

  /** legend: items [{kind:'target'|'pred'|'line'|'residual'|'swatch', color, label}] */
  P.legend = function (svg, x, y, items, fs) {
    const g = P.el('g', { class: 'legend', 'data-x': x }, svg); fs = fs || 22;
    items.forEach((it) => {
      const ig = P.el('g', { class: 'legend-item' }, g);
      const c = it.color || P.C.navy[0];
      if (it.kind === 'target') P.el('circle', { cx: 8, cy: y, r: 8, fill: P.C.target[0] }, ig);
      else if (it.kind === 'pred') P.el('path', { d: `M8,${y - 8} L16,${y} L8,${y + 8} L0,${y} Z`, fill: '#fff', stroke: P.C.pred[0], 'stroke-width': 2.5 }, ig);
      else if (it.kind === 'residual') P.el('line', { x1: 8, x2: 8, y1: y - 11, y2: y + 11, stroke: P.C.loss[0], 'stroke-width': 3, 'stroke-dasharray': '5 4' }, ig);
      else if (it.kind === 'swatch') P.el('rect', { x: 0, y: y - 9, width: 18, height: 18, rx: 3, fill: c }, ig);
      else P.el('line', { x1: 0, x2: 26, y1: y, y2: y, stroke: c, 'stroke-width': 4, 'stroke-dasharray': it.dash || null }, ig);
      P.el('text', { x: it.kind === 'line' || !it.kind ? 34 : 24, y: y + 6, 'font-size': fs, fill: '#2B2F36', text: it.label }, ig);
    });
    P.layoutLegend(g);
    return g;
  };
  /** place legend items left to right using their measured widths (re-run after text is enlarged) */
  P.layoutLegend = function (g) {
    let cx = +g.getAttribute('data-x');
    g.querySelectorAll(':scope > .legend-item').forEach((ig) => {
      ig.setAttribute('transform', `translate(${cx},0)`);
      const t = ig.querySelector('text'), fs = parseFloat(t.getAttribute('font-size'));
      let w = 0; try { w = t.getComputedTextLength(); } catch (e) { /* not rendered */ }
      if (!w) w = t.textContent.length * fs * 0.52;
      cx += +t.getAttribute('x') + w + fs * 1.3;
    });
  };
  /** Never let SVG text render below `min` canvas px (the design minimum): diagrams drawn in a
      large viewBox and shown smaller are corrected when the slide is shown. Returns the number changed. */
  P.enforceMinText = function (root, min, scale) {
    let n = 0;
    root.querySelectorAll('svg').forEach((svg) => {
      const vb = svg.viewBox && svg.viewBox.baseVal, w = svg.getBoundingClientRect().width / (scale || 1);
      if (!vb || !vb.width || !w) return;
      const k = w / vb.width;                         // canvas px per viewBox unit
      let legends = false;
      svg.querySelectorAll('text').forEach((t) => {
        const fs = parseFloat(t.getAttribute('font-size') || getComputedStyle(t).fontSize);
        if (fs * k < min - 0.01) { t.setAttribute('font-size', (min / k).toFixed(2)); n++; if (t.closest('.legend')) legends = true; }
      });
      if (legends) svg.querySelectorAll('.legend').forEach(P.layoutLegend);
    });
    return n;
  };

  /* ---------- moving dots (conceptual flows only — never for exact calculations) ---------- */
  P.dots = function (g, pathId, color, n, dur, r) {
    n = n == null ? 3 : n; dur = dur || 2.4;
    for (let k = 0; k < n; k++) {
      const c = P.el('circle', { r: r || 6, fill: color }, g);
      const am = P.el('animateMotion', { dur: dur + 's', repeatCount: 'indefinite', begin: (-k * dur / n).toFixed(2) + 's' }, c);
      const mp = P.el('mpath', {}, am);
      mp.setAttribute('href', '#' + pathId);
      mp.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#' + pathId);
    }
  };

  /* ---------- flow diagram: nodes {id,x,y,w,h,label,sub,color,step,fs}, edges {from,to,step,label,color,dir,d,animate} ---------- */
  P.flow = function (svg, spec) {
    const N = {};
    const gE = P.el('g', {}, svg), gN = P.el('g', {}, svg);
    const arrow = P.arrowMarker(svg, '#6B7380');
    spec.nodes.forEach((n) => {
      const w = n.w || 230, h = n.h || 100, c = P.C[n.color || 'op'];
      const g = P.el('g', {}, gN);
      if (n.step != null) g.setAttribute('data-step', n.step);
      const rect = P.el('rect', { x: n.x - w / 2, y: n.y - h / 2, width: w, height: h, rx: 8, fill: n.fill || '#FAFBFC', stroke: c[0], 'stroke-width': 2 }, g);
      const t1 = P.el('text', { x: n.x, y: n.sub != null ? n.y - 6 : n.y + 9, 'text-anchor': 'middle', 'font-size': n.fs || 28, 'font-weight': 700, fill: c[2] || c[0], text: n.label }, g);
      const t2 = n.sub != null ? P.el('text', { x: n.x, y: n.y + 26, 'text-anchor': 'middle', 'font-size': n.sfs || 22, fill: '#2B2F36', text: n.sub }, g) : null;
      N[n.id] = Object.assign({}, n, { w, h, g, rect, t1, t2 });
    });
    (spec.edges || []).forEach((e) => {
      const a = N[e.from], b = N[e.to];
      let d = e.d, mx, my;
      if (!d) {
        const dir = e.dir || (Math.abs(b.x - a.x) >= Math.abs(b.y - a.y) ? 'h' : 'v');
        if (dir === 'h') {
          const s = Math.sign(b.x - a.x) || 1;
          const x1 = a.x + s * a.w / 2, y1 = a.y, x2 = b.x - s * (b.w / 2 + 3), y2 = b.y;
          mx = (x1 + x2) / 2; my = (y1 + y2) / 2;
          d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
        } else {
          const s = Math.sign(b.y - a.y) || 1;
          const x1 = a.x, y1 = a.y + s * a.h / 2, x2 = b.x, y2 = b.y - s * (b.h / 2 + 3);
          mx = (x1 + x2) / 2; my = (y1 + y2) / 2;
          d = `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`;
        }
      }
      const g = P.el('g', {}, gE);
      if (e.step != null) g.setAttribute('data-step', e.step);
      const pid = P.uid('p');
      P.el('path', { id: pid, d, fill: 'none', stroke: '#6B7280', 'stroke-width': 2, 'marker-end': `url(#${arrow})` }, g);
      if (e.label) P.el('text', { x: e.lx != null ? e.lx : mx, y: (e.ly != null ? e.ly : my) - 14, 'text-anchor': 'middle', 'font-size': e.fs || 20, fill: '#4B5563', 'font-weight': 600, text: e.label }, g);
      // Arrows are static by default. Motion is opt-in (animate: true) and reserved for ideas that ARE motion (a repeating loop).
      if (e.animate || (spec.animate && e.animate !== false)) P.dots(g, pid, P.C[e.color || b.color || 'op'][0], e.dots || 1, e.dur);
    });
    return N;
  };
})();

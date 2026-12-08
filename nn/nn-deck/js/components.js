/* ===========================================================
   UI components shared by all chapters. Each takes the slide ctx so
   listeners/timers are cleaned up automatically (see deck.js).
   Maths always comes from NN.* — components never re-implement equations.
   =========================================================== */
(function () {
  'use strict';
  const UI = window.UI = {};
  const S = () => NN.scalar;

  /* ---------------- calculator controls ----------------
     params: [{key, name, hint, min, max, step, value, color:'weight'|'bias'|'input'|..., decimals}]
     Each control = slider + exact number field, kept in sync, validated. Values persist in ctx.state. */
  UI.controls = function (host, params, ctx, onChange, opts) {
    opts = opts || {};
    const st = ctx.state.values = ctx.state.values || {};
    const fields = {};
    params.forEach((p) => {
      if (st[p.key] == null) st[p.key] = p.value;
      const row = document.createElement('div');
      row.className = 'ctl';
      row.innerHTML = `<div class="name">${p.name}${p.unit ? `<span class="unit">(${p.unit})</span>` : ''}${p.hint ? `<small>${p.hint}</small>` : ''}</div>
        <input type="number" step="${p.step}" min="${p.min}" max="${p.max}" aria-label="${p.name.replace(/<[^>]+>/g, '')}">
        <input type="range" min="${p.min}" max="${p.max}" step="${p.step}" style="--c:var(--${p.color || 'navy'})" aria-label="${p.name.replace(/<[^>]+>/g, '')} slider">
        <div class="err"></div>`;
      host.appendChild(row);
      const num = row.querySelector('input[type=number]'), rng = row.querySelector('input[type=range]'), err = row.querySelector('.err');
      fields[p.key] = { p, num, rng, err };
      const commit = (v, from) => {
        st[p.key] = v;
        if (from !== 'num') num.value = S().round(v, p.decimals == null ? 2 : p.decimals);
        if (from !== 'rng') rng.value = v;
        num.classList.remove('invalid'); err.textContent = '';
        onChange(values(), p.key);
      };
      ctx.on(rng, 'input', () => commit(+rng.value, 'rng'));
      ctx.on(num, 'input', () => {
        const v = S().parse(num.value);
        if (!Number.isFinite(v)) { num.classList.add('invalid'); err.textContent = 'Enter a number.'; return; }
        if (v < p.min || v > p.max) { num.classList.add('invalid'); err.textContent = `Use a value from ${S().fmt(p.min)} to ${S().fmt(p.max)}.`; return; }
        commit(v, 'num');
      });
      ctx.on(num, 'blur', () => { if (num.classList.contains('invalid')) { num.value = st[p.key]; num.classList.remove('invalid'); err.textContent = ''; } });
      num.value = st[p.key]; rng.value = st[p.key];
    });
    const values = () => Object.assign({}, st);
    const api = {
      values,
      set(key, v) { const f = fields[key]; st[key] = v; f.num.value = v; f.rng.value = v; f.num.classList.remove('invalid'); f.err.textContent = ''; onChange(values(), key); },
      reset() { params.forEach((p) => { st[p.key] = p.value; fields[p.key].num.value = p.value; fields[p.key].rng.value = p.value; fields[p.key].num.classList.remove('invalid'); fields[p.key].err.textContent = ''; }); onChange(values(), null); },
      fields,
    };
    if (opts.resetButton) ctx.on(opts.resetButton, 'click', () => api.reset());
    onChange(values(), null);
    return api;
  };

  /* ---------------- step player for exact calculation sequences ----------------
     n operations, render(k) shows the state AFTER operation k (k = 0 … n).
     Controls: reset, previous, play/pause, next, speed. Pauses when the slide is left. */
  UI.player = function (host, n, render, ctx, opts) {
    opts = opts || {};
    const st = ctx.state;
    if (st.k == null) st.k = opts.start || 0;
    if (document.documentElement.classList.contains('print')) st.k = n; // print: final-state snapshot
    host.classList.add('player', 'no-print');
    host.innerHTML = `<button class="btn" data-p="reset" title="Reset">⟲ Reset</button>
      <button class="btn" data-p="prev" title="Previous operation">‹ Prev</button>
      <button class="btn primary" data-p="play" title="Play / pause">▶ Play</button>
      <button class="btn" data-p="next" title="Next operation">Next ›</button>
      <span class="pos"></span>
      <label>Speed <select data-p="speed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></label>`;
    const playBtn = host.querySelector('[data-p=play]'), pos = host.querySelector('.pos'), speed = host.querySelector('[data-p=speed]');
    let timer = null;
    const draw = () => { pos.textContent = `${st.k} / ${n}`; render(st.k); host.querySelector('[data-p=prev]').disabled = st.k === 0; host.querySelector('[data-p=next]').disabled = st.k === n; };
    const go = (k) => { st.k = Math.max(0, Math.min(n, k)); draw(); if (st.k === n) pause(); };
    const pause = () => { if (timer) ctx.clear(timer); timer = null; playBtn.textContent = '▶ Play'; };
    const play = () => { if (st.k === n) go(0); playBtn.textContent = '❚❚ Pause'; timer = ctx.every(1400 / +speed.value, () => go(st.k + 1)); };
    ctx.on(host, 'click', (e) => {
      const b = e.target.closest('[data-p]'); if (!b) return;
      ({ reset: () => { pause(); go(0); }, prev: () => { pause(); go(st.k - 1); }, next: () => { pause(); go(st.k + 1); }, play: () => (timer ? pause() : play()) })[b.dataset.p]?.();
    });
    ctx.on(speed, 'change', () => { if (timer) { pause(); play(); } });
    ctx.onLeave(pause);
    draw();
    return { go, get k() { return st.k; }, n, pause };
  };

  /* ---------------- neuron chain (positions fixed across build-up slides) ----------------
     stage: 1 input only, 2 +weight, 3 +bias, 4 +activation. `fresh` = element to highlight. */
  UI.neuronChain = function (svg, v, stage, fresh) {
    const P = window.Plot, C = P.C;
    const Y = 120, H = 92, Wd = 170;
    const X = { x: 120, w: 410, b: 700, f: 990, out: 1300 };
    const box = (key, x, label, sub, col, show) => {
      if (!show) return null;
      const g = P.el('g', {}, svg);
      P.el('rect', { x: x - Wd / 2, y: Y - H / 2, width: Wd, height: H, rx: 8, fill: '#FAFBFC', stroke: C[col][0], 'stroke-width': fresh === key ? 4 : 2 }, g);
      P.el('text', { x, y: Y + (sub ? -4 : 11), 'text-anchor': 'middle', 'font-size': 32, 'font-weight': 700, fill: C[col][0], text: label }, g);
      if (sub) P.el('text', { x, y: Y + 28, 'text-anchor': 'middle', 'font-size': 21, fill: '#4B5563', text: sub }, g);
      if (fresh === key) P.el('text', { x, y: Y - H / 2 - 14, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 700, fill: C.bias[2], 'letter-spacing': '.1em', text: 'NEW' }, g);
      return g;
    };
    const fmt = (n) => NN.scalar.fmt(n, 2);
    const wx = v.w * v.x, z = wx + v.b, a = NN.activation[v.act || 'relu'].f(z);
    const outVal = stage === 1 ? v.x : stage === 2 ? wx : stage === 3 ? z : a;
    const arrow = P.arrowMarker(svg, '#6B7280');
    const order = ['x', stage >= 2 && 'w', stage >= 3 && 'b', stage >= 4 && 'f', 'out'].filter(Boolean);
    const valueAfter = { x: v.x, w: wx, b: z, f: a };
    for (let k = 0; k < order.length - 1; k++) {
      const a1 = X[order[k]] + Wd / 2, a2 = X[order[k + 1]] - Wd / 2 - 4;
      P.el('line', { x1: a1, x2: a2, y1: Y, y2: Y, stroke: '#6B7280', 'stroke-width': 2, 'marker-end': `url(#${arrow})` }, svg);
      P.el('text', { x: (a1 + a2) / 2, y: Y - 14, 'text-anchor': 'middle', 'font-size': 20, 'font-family': 'var(--mono)', fill: '#2B2F36', text: fmt(valueAfter[order[k]]) }, svg);
    }
    box('x', X.x, 'x = ' + fmt(v.x), 'input', 'input', true);
    box('w', X.w, '× ' + fmt(v.w), 'weight', 'weight', stage >= 2);
    box('b', X.b, NN.scalar.fmtTerm(v.b), 'bias', 'bias', stage >= 3);
    box('f', X.f, 'ReLU', 'activation', 'act', stage >= 4);
    box('out', X.out, fmt(outVal), 'output', 'pred', true);
    return { wx, z, a, out: outVal };
  };

  /* ---------------- layered network diagram ----------------
     sizes [2,2,1]; returns {nodes[l][i] -> {g, circle, x, y, val}, edges[l][i][j] -> {line, label}} */
  UI.network = function (svg, sizes, o) {
    o = o || {};
    const P = window.Plot, C = P.C;
    const Wd = o.width || 1000, Ht = o.height || 420, x0 = o.x0 || 90, y0 = o.y0 || 40, r = o.r || 38;
    const colX = sizes.map((_, l) => x0 + (sizes.length === 1 ? 0 : l * (Wd - 2 * x0) / (sizes.length - 1)));
    const pos = sizes.map((n, l) => Array.from({ length: n }, (_, i) => ({ x: colX[l], y: y0 + Ht / 2 + (i - (n - 1) / 2) * Math.min(o.gap || 150, (Ht - 20) / Math.max(1, n - 1 || 1)) })));
    const gE = P.el('g', {}, svg), gN = P.el('g', {}, svg);
    const edges = [], nodes = [];
    for (let l = 0; l < sizes.length - 1; l++) {
      edges[l] = pos[l].map((a) => pos[l + 1].map((b) => {
        const line = P.el('line', { x1: a.x + r, y1: a.y, x2: b.x - r, y2: b.y, stroke: '#C9CED6', 'stroke-width': 2 }, gE);
        return { line, a, b };
      }));
    }
    const colorOf = (l) => (l === 0 ? 'input' : l === sizes.length - 1 ? 'pred' : 'act');
    pos.forEach((col, l) => {
      nodes[l] = col.map((p, i) => {
        const c = C[colorOf(l)];
        const g = P.el('g', {}, gN);
        const circle = P.el('circle', { cx: p.x, cy: p.y, r, fill: '#fff', stroke: c[0], 'stroke-width': 2.5 }, g);
        const name = (o.names && o.names[l] && o.names[l][i]) || '';
        const label = P.el('text', { x: p.x, y: p.y + 8, 'text-anchor': 'middle', 'font-size': o.fs || 22, 'font-weight': 700, fill: c[0], text: name }, g);
        return { g, circle, label, x: p.x, y: p.y, color: c };
      });
    });
    return { nodes, edges, pos, r };
  };
})();

/* ===========================================================
   Deck engine — charts (Ch). Returns SVG/HTML strings; no dependencies.
   Colours come from the semantic kinds (data, ai, ctl, tel, fail, ok, navy).
   Ch.line   time series with event markers (incidents, deploys, fixes)
   Ch.spark  sparkline for metric tiles
   Ch.bars   horizontal bars (comparisons, percentiles, cost split)
   =========================================================== */
(function () {
  'use strict';
  const C = { navy: '#14213D', data: '#2563EB', ai: '#7C3AED', ctl: '#965B0B', tel: '#475569', fail: '#C81E1E', ok: '#15803D', accent: '#0C4A6E', faint: '#9CA3AF' };
  const col = (k) => C[k] || k || C.navy;
  const fmtN = (v, f) => (typeof f === 'function' ? f(v) : f ? f.replace('{}', v) : (Math.abs(v) >= 100 ? Math.round(v).toLocaleString('en-IN') : (+v.toFixed(2)).toString()));
  const Ch = window.Ch = { C };

  /** Line chart.
      o: { title, w=700, h=300, series: [{ values:[…], kind|color, label }], ymin, ymax, yticks=4,
           xlabels: [[fraction 0..1, 'text'], …], marks: [{ at: fraction, label, kind }], fmt: fn|'{} ms', step } */
  Ch.line = (o) => {
    const W = o.w || 700, H = o.h || 300, L = 70, R = 18, T = o.title ? 40 : 14, B = 40;
    const all = o.series.flatMap((s) => s.values);
    const ymin = o.ymin != null ? o.ymin : Math.min(...all), ymax = o.ymax != null ? o.ymax : Math.max(...all);
    const X = (i, n) => L + (W - L - R) * (n <= 1 ? 0 : i / (n - 1)), Y = (v) => T + (H - T - B) * (1 - (v - ymin) / ((ymax - ymin) || 1));
    let s = o.title ? `<text class="ttl" x="${L - 60}" y="22">${o.title}</text>` : '';
    const nt = o.yticks || 4;
    for (let k = 0; k <= nt; k++) { const v = ymin + (ymax - ymin) * k / nt, y = Y(v); s += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text class="tk" x="${L - 10}" y="${y + 6}" text-anchor="end">${fmtN(v, o.fmt)}</text>`; }
    s += `<line class="ax" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>`;
    (o.xlabels || []).forEach(([f, t]) => { s += `<text class="tk" x="${L + (W - L - R) * f}" y="${H - B + 26}" text-anchor="middle">${t}</text>`; });
    o.series.forEach((se) => {
      const n = se.values.length;
      s += `<path class="ln" style="stroke:${col(se.kind || se.color)}${se.dash ? ';stroke-dasharray:8 6' : ''}" d="${se.values.map((v, i) => (i ? 'L' : 'M') + X(i, n).toFixed(1) + ' ' + Y(Math.max(ymin, Math.min(ymax, v))).toFixed(1)).join('')}"/>`;
    });
    (o.marks || []).forEach((m, i) => { const x = L + (W - L - R) * m.at, c = col(m.kind || 'fail'); s += `<g${m.step != null ? ` data-step="${m.step}"` : ''}><line class="mk" x1="${x}" x2="${x}" y1="${T}" y2="${H - B}" style="stroke:${c}"/><text class="mkl" x="${x + 6}" y="${T + 18 + (i % 2) * 22}" style="fill:${c}">${m.label}</text></g>`; });
    const leg = o.series.filter((x) => x.label).map((x) => `<span><svg viewBox="0 0 46 12"><path d="M2 6H42" style="stroke:${col(x.kind || x.color)};stroke-width:3;${x.dash ? 'stroke-dasharray:8 6' : ''}"/></svg>${x.label}</span>`).join('');
    return `<div class="ch"${o.step != null ? ` data-step="${o.step}"` : ''}><svg viewBox="0 0 ${W} ${H}" style="width:100%" role="img" aria-label="${o.title || 'Chart'}">${s}</svg>${leg ? `<div class="legend">${leg}</div>` : ''}</div>`;
  };

  /** Sparkline for a metric tile. */
  Ch.spark = (values, o = {}) => {
    const W = 200, H = 52, mn = Math.min(...values), mx = Math.max(...values), n = values.length;
    const d = values.map((v, i) => (i ? 'L' : 'M') + (W * i / Math.max(1, n - 1)).toFixed(1) + ' ' + (H - 4 - (H - 8) * ((v - mn) / ((mx - mn) || 1))).toFixed(1)).join('');
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}" style="fill:none;stroke:${col(o.kind || 'tel')};stroke-width:2.5;vector-effect:non-scaling-stroke"/></svg>`;
  };

  /** Horizontal bars. o: { items: [{ label, value, kind, note }], max, fmt, reveal } */
  Ch.bars = (o) => {
    const max = o.max || Math.max(...o.items.map((i) => i.value));
    return `<div class="bars" style="display:grid;grid-template-columns:auto 1fr auto;gap:14px 22px;align-items:center;font-size:24px">${o.items.map((it, i) =>
      `<div${o.reveal ? ` data-step="${i + 1}"` : ''} style="font-weight:600;color:#14213D">${it.label}</div><div class="bar"${o.reveal ? ` data-step="${i + 1}"` : ''}><i style="width:${(100 * it.value / max).toFixed(1)}%;--bc:${col(it.kind || 'navy')};background:${col(it.kind || 'navy')}"></i></div><div${o.reveal ? ` data-step="${i + 1}"` : ''} style="font-family:var(--mono);color:#14213D;text-align:right">${fmtN(it.value, o.fmt)}${it.note ? ` <span class="muted" style="font-family:var(--font);font-size:19px">${it.note}</span>` : ''}</div>`).join('')}</div>`;
  };
})();

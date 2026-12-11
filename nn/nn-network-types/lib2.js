/* Drawing helpers for the network-families deck (SVG strings). */
(function () {
  'use strict';
  const { C, st, txt } = NN;
  const box = (x, y, w, h, o = {}) => {
    const c = o.c || C.navy, fill = o.fill || '#fff';
    return `<g${st(o.step)}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r != null ? o.r : 16}" style="fill:${fill};stroke:${c};stroke-width:${o.sw || 3}${o.dash ? ';stroke-dasharray:8 7' : ''}"/>` +
      (o.t ? txt(x + w / 2, y + h / 2 + (o.sub ? -4 : 10), o.t, { size: o.size || 28, w: 600, fill: o.tc || c }) : '') +
      (o.sub ? txt(x + w / 2, y + h / 2 + 28, o.sub, { size: o.ssize || 21, w: 500, fill: C.muted }) : '') + '</g>';
  };
  const arr = (x1, y1, x2, y2, k = 'data', step, curve) => `<path class="ar ${k}" d="M${x1} ${y1}${curve ? `Q${curve[0]} ${curve[1]} ` : 'L'}${x2} ${y2}" style="fill:none" marker-end="url(#dg-h-${k})"${st(step)}/>`;
  const line = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${o.c || C.faint};stroke-width:${o.w || 3}${o.dash ? ';stroke-dasharray:8 7' : ''}"${st(o.step)}/>`;
  const grey = (v) => { const k = Math.round(255 - Math.max(0, Math.min(1, v)) * 215); return `rgb(${k - 8},${k - 4},${k})`; };
  /* M: 2-D array of 0..1; draws cells s×s; o.nums prints values; o.hl = [r, c, h, w] highlight box */
  const pixels = (M, x, y, s, o = {}) => {
    let g = '';
    M.forEach((row, r) => row.forEach((v, c) => {
      const fill = o.color ? o.color(v) : grey(v);
      g += `<rect x="${x + c * s}" y="${y + r * s}" width="${s}" height="${s}" style="fill:${fill};stroke:#fff;stroke-width:${o.gap != null ? o.gap : 2}"/>`;
      if (o.nums) g += txt(x + c * s + s / 2, y + r * s + s / 2 + 8, o.fmt ? o.fmt(v) : String(v), { size: o.ns || 22, w: 600, fill: (o.color ? 0 : v > 0.55) ? '#fff' : C.navy });
    }));
    if (o.hl) { const [r, c, h, w] = o.hl; g += `<rect x="${x + c * s}" y="${y + r * s}" width="${w * s}" height="${h * s}" style="fill:none;stroke:${o.hlc || C.fail};stroke-width:5"/>`; }
    return `<g${st(o.step)}>${g}</g>`;
  };
  const heat = (v, base = C.ai) => `color-mix(in srgb, ${base} ${Math.round(Math.max(0, Math.min(1, v)) * 100)}%, #fff)`;
  const node = (cx, cy, r, t, o = {}) => `<g${st(o.step)}><circle cx="${cx}" cy="${cy}" r="${r}" style="fill:${o.fill || '#fff'};stroke:${o.c || C.ai};stroke-width:${o.sw || 3.5}"/>${t ? txt(cx, cy + (o.size || 24) * 0.36, t, { size: o.size || 24, w: 600, fill: o.tc || o.c || C.ai }) : ''}</g>`;
  /* closing slide of each family: use / avoid / famous */
  const ua = (o) => T.groups({ title: o.title, groups: [{ h: 'Use it when', icon: 'check', items: o.use }, { h: 'Avoid it when', icon: 'cross', items: o.avoid }, { h: 'Famous examples', icon: 'spark', items: o.famous }], caption: o.caption, notes: o.notes });
  /* Long tables → several short slides (≤ 3 rows each). Two-column tables become big cards.
     o: the T.compare spec ({ title, cols, rows, intro, statement, notes, num }) */
  const rows = (o) => {
    const n = o.rows.length;
    if (n <= 4) return Deck.slide(T.compare(o));
    const k = Math.ceil(n / 3), parts = []; let at = 0;
    for (let i = 0; i < k; i++) { const m = Math.floor(n / k) + (i < n % k ? 1 : 0); parts.push(o.rows.slice(at, at + m)); at += m; }
    const kinds = ['data', 'ai', 'ctl', 'ok', 'fail'];
    parts.forEach((part, i) => {
      const title = `${o.title} · ${i + 1} of ${k}`, last = i === k - 1, stmt = last ? o.statement : null;
      if (o.cols.length === 2) {
        const intro = o.intro && i === 0 ? `<p class="lead" style="margin-bottom:28px">${o.intro}</p>` : '';
        const cards = part.map((r, j) => `<div class="sp-i k-${kinds[(at + j + i) % kinds.length]}"${st(j + 1)}>${r[0]}<small>${r[1]}</small></div>`).join('');
        const html = `<div class="sp-hero" style="flex-direction:column;align-items:stretch">${intro}<div class="sp sp-grid nt-cards" style="--cols:1">${cards}</div>${stmt ? `<div class="statement" style="margin-top:36px"${st(part.length + 1)}>${stmt}</div>` : ''}</div>`;
        Deck.slide(T.diagram({ title, svg: html, notes: o.notes }));
      } else {
        Deck.slide(T.compare(Object.assign({}, o, { title, rows: part, statement: stmt, intro: i === 0 ? o.intro : null, cls: (o.cls || '').replace('compact', ''), reveal: true })));
      }
    });
  };
  /* One family on one slide: who it is, use / avoid / where you have met it. */
  const fam = (o) => { const sp = T.groups({ title: o.title, groups: [{ h: 'Use it when', icon: 'check', items: o.use }, { h: 'Avoid it when', icon: 'cross', items: o.avoid }, { h: 'You have met it in', icon: 'spark', items: o.seen }], notes: o.notes });
    sp.html = `<div class="fam-id">${o.abbr.map(([a, f]) => `<div class="fam-n"><b>${a}</b><span>${f}</span></div>`).join('')}<p>${o.line}</p></div>` + sp.html; return sp; };
  window.NT = { box, arr, line, pixels, grey, heat, node, ua, rows, fam };
})();

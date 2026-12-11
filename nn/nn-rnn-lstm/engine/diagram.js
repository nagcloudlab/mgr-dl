/* ===========================================================
   Deck engine — diagram kit (Dg). Returns SVG strings.
   One grammar for every architecture and flow (docs/DESIGN-SYSTEM.md):
     node kinds   plain · ai · data · ctl · ext (external, dashed) · new · fail · ok · ghost
     arrow kinds  req (request) · res (response, dashed) · data · ai · ctl (policy, dashed amber)
                  async (dotted) · tel (telemetry, dashed grey) · fail (red) · ok
   Every element accepts reveal options: { step, until, hl, hlUntil, dim }.
   Coordinates are in the SVG's own units; draw at ~1400 wide for a full-width diagram
   so 22 px labels read at 22 px.
   =========================================================== */
(function () {
  'use strict';
  const KINDS = { req: '#14213D', res: '#14213D', data: '#2563EB', ai: '#7C3AED', ctl: '#965B0B', async: '#475569', tel: '#6B7280', fail: '#C81E1E', ok: '#15803D' };
  const LEGEND = { req: 'request', res: 'response', data: 'data / retrieval', ai: 'model call', ctl: 'control / policy', async: 'async job', tel: 'telemetry', fail: 'failure', ok: 'healthy path' };
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // arrowheads: defined once for the document, referenced by every diagram
  function injectMarkers() {
    const m = Object.entries(KINDS).map(([k, c]) => `<marker id="dg-h-${k}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('');
    document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${m}</defs></svg>`);
  }
  if (document.body) injectMarkers(); else document.addEventListener('DOMContentLoaded', injectMarkers);

  /** reveal attributes shared by every element */
  const rv = (o = {}) => ['step', 'until', 'hl', 'dim'].filter((k) => o[k] != null).map((k) => ` data-${k}="${o[k]}"`).join('') + (o.hlUntil != null ? ` data-hl-until="${o.hlUntil}"` : '');

  const Dg = window.Dg = { KINDS, rv };

  /** Wrap parts in a scalable <svg>. o: { title (accessible), legend: [kinds], maxh (px), cls } */
  Dg.svg = (w, h, inner, o = {}) =>
    `<figure class="dgf" style="margin:0;display:flex;flex-direction:column;min-height:0;height:100%;justify-content:center">` +
    `<svg class="dg ${o.cls || ''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.title || 'Diagram')}" style="width:100%;${o.maxh ? `max-height:${o.maxh}px;` : ''}">${inner}</svg>` +
    (o.legend ? Dg.legend(o.legend) : '') + `</figure>`;

  /** A box with label, optional sub-label and icon. o: { x, y, w=220, h=96, label, sub, icon, kind, id, fs } */
  Dg.node = (o) => {
    const w = o.w || 220, h = o.h || 96, x = o.x, y = o.y, cx = x + w / 2;
    const p = [`<rect class="box" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>`];
    let ty;
    if (o.icon && h >= 110) {               // icon above the text
      const iy = y + h / 2 - (o.sub ? 46 : 36);
      p.push(`<use href="#i-${o.icon}" x="${cx - 15}" y="${iy}" width="30" height="30"/>`);
      ty = iy + 58;
    } else if (o.icon) {                    // icon at the left
      p.push(`<use href="#i-${o.icon}" x="${x + 16}" y="${y + h / 2 - 14}" width="28" height="28"/>`);
      ty = y + h / 2 + (o.sub ? -4 : 8);
      return g(o, p, x + 52 + (w - 52) / 2, ty);
    } else ty = y + h / 2 + (o.sub ? -4 : 8);
    return g(o, p, cx, ty);
  };
  function g(o, p, cx, ty) {
    p.push(`<text x="${cx}" y="${ty}" text-anchor="middle"${o.fs ? ` style="font-size:${o.fs}px"` : ''}>${o.label}</text>`);
    if (o.sub) p.push(`<text class="sub" x="${cx}" y="${ty + 25}" text-anchor="middle">${o.sub}</text>`);
    return `<g class="nd ${o.kind || ''}"${o.id ? ` id="${o.id}"` : ''}${rv(o)}>${p.join('')}</g>`;
  }

  /** Straight arrow. o: { kind='req', label, ldx, ldy=-12, step, both (two heads), flow (animated dashes), head=true } */
  Dg.arrow = (x1, y1, x2, y2, o = {}) => {
    const k = o.kind || 'req';
    const heads = (o.head === false ? '' : ` marker-end="url(#dg-h-${k})"`) + (o.both ? ` marker-start="url(#dg-h-${k})"` : '');
    let s = `<path class="ar ${k}${o.flow ? ' flow' : ''}" d="M${x1} ${y1}L${x2} ${y2}"${heads}/>`;
    if (o.label) s += `<text class="lbl ${k}" x="${(x1 + x2) / 2 + (o.ldx || 0)}" y="${(y1 + y2) / 2 + (o.ldy != null ? o.ldy : -12)}" text-anchor="middle">${o.label}</text>`;
    return `<g${rv(o)}>${s}</g>`;
  };
  /** Free path (curves, elbows). o: { kind, label, lx, ly, head, flow, step } */
  Dg.path = (d, o = {}) => {
    const k = o.kind || 'req';
    let s = `<path class="ar ${k}${o.flow ? ' flow' : ''}" d="${d}"${o.head === false ? '' : ` marker-end="url(#dg-h-${k})"`}/>`;
    if (o.label) s += `<text class="lbl ${k}" x="${o.lx}" y="${o.ly}" text-anchor="${o.anchor || 'middle'}">${o.label}</text>`;
    return `<g${rv(o)}>${s}</g>`;
  };
  /** Elbow connector: horizontal, then vertical, then horizontal (or 'v' first). */
  Dg.elbow = (x1, y1, x2, y2, o = {}) => {
    const mx = o.mid != null ? o.mid : (x1 + x2) / 2, my = o.mid != null ? o.mid : (y1 + y2) / 2;
    const d = o.vfirst ? `M${x1} ${y1}V${my}H${x2}V${y2}` : `M${x1} ${y1}H${mx}V${y2}H${x2}`;
    return Dg.path(d, Object.assign({ lx: o.vfirst ? (x1 + x2) / 2 : mx + 10, ly: o.vfirst ? my - 10 : (y1 + y2) / 2, anchor: o.vfirst ? 'middle' : 'start' }, o));
  };
  /** Dashed boundary (VPC, trust zone, cluster). o: { label, trust (amber), step } */
  Dg.boundary = (x, y, w, h, o = {}) =>
    `<g${rv(o)}><rect class="bound${o.trust ? ' trust' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="18"/>` +
    (o.label ? `<text class="bound-l${o.trust ? ' trust' : ''}" x="${x + 18}" y="${y + 26}">${o.label}</text>` : '') + `</g>`;
  /** Text label. o: { cls ('lbl', 'lbl fail', …), anchor, size, weight, fill, step } */
  Dg.text = (x, y, s, o = {}) => `<text class="${o.cls || 'lbl'}" x="${x}" y="${y}" text-anchor="${o.anchor || 'start'}" style="${o.size ? `font-size:${o.size}px;` : ''}${o.weight ? `font-weight:${o.weight};` : ''}${o.fill ? `fill:${o.fill};` : ''}"${rv(o)}>${s}</text>`;
  /** Numbered badge (sequence step). */
  Dg.badge = (x, y, n, o = {}) => `<g class="badge"${rv(o)}><circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y + 6}" text-anchor="middle">${n}</text></g>`;
  /** Red cross over a broken component. */
  Dg.cross = (x, y, o = {}) => { const r = o.r || 16; return `<g class="xm"${rv(o)}><path d="M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}"/></g>`; };
  /** Small tag on a line or node (e.g. "200 OK", "429"). o: { kind } */
  Dg.tag = (x, y, s, o = {}) => { const w = Math.max(48, String(s).length * 10.5 + 22); return `<g class="tag"${rv(o)}><rect x="${x - w / 2}" y="${y - 16}" width="${w}" height="28" rx="14" style="stroke:${KINDS[o.kind] || '#C9CED6'};stroke-width:2"/><text x="${x}" y="${y + 4}" text-anchor="middle" style="fill:${KINDS[o.kind] || '#4B5563'}">${s}</text></g>`; };

  /** Layered reference architecture. o: { x=0, y=0, w=1400, rowH=110, gap=18, labelW=230,
        rows: [{ label, kind, step, items: [{ label, sub, icon, kind }] }] } — one row per layer */
  Dg.layers = (o) => {
    const x0 = o.x || 0, y0 = o.y || 0, W = o.w || 1400, rh = o.rowH || 110, gap = o.gap || 18, lw = o.labelW || 230;
    return o.rows.map((r, i) => {
      const y = y0 + i * (rh + gap), n = r.items.length, iw = (W - lw - 20 - (n - 1) * 16) / n;
      const items = r.items.map((it, j) => Dg.node(Object.assign({ x: x0 + lw + 20 + j * (iw + 16), y: y + 8, w: iw, h: rh - 16, kind: r.kind }, it))).join('');
      return `<g${rv(r)}><rect x="${x0}" y="${y}" width="${W}" height="${rh}" rx="14" style="fill:#F6F7F9"/>` +
        `<text x="${x0 + 22}" y="${y + rh / 2 + 7}" style="font-size:21px;font-weight:700;fill:#14213D">${r.label}</text>${items}</g>`;
    }).join('');
  };

  /** HTML legend for arrow kinds. */
  Dg.legend = (kinds) => `<div class="legend">${kinds.map((k) => `<span><svg viewBox="0 0 46 12"><path class="ar ${k}" d="M2 6H38" style="fill:none;stroke:${KINDS[k]};stroke-width:2.6;${k === 'res' ? 'stroke-dasharray:8 6;' : k === 'ctl' ? 'stroke-dasharray:10 6;' : k === 'async' ? 'stroke-dasharray:3 6;' : k === 'tel' ? 'stroke-dasharray:6 6;' : ''}" marker-end="url(#dg-h-${k})"/></svg>${LEGEND[k] || k}</span>`).join('')}</div>`;
})();

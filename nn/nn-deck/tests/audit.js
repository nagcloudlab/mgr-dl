/* Page-side audit, injected by tests/browser.cjs and run on EVERY reveal state and EVERY
   step-player frame of the active slide. Returns a list of problems (empty = pass).
   Measurements are in canvas pixels (the 1600-wide design area), independent of window size.

   Checks
   - overflow       visible content outside the safe area (20 px sides, 10 px top, above the footer)
   - svg-text       every visible SVG <text> inside the safe area
   - clip           every clip-path reference resolves to a <clipPath>
   - overlap        visible SVG labels (numbers and words) must not overlap each other
   - text-size      visible teaching text ≥ 18 canvas px (footer/chrome excluded)
   - contrast       text contrast ≥ 4.5:1 (≥ 3:1 for large text: ≥ 24 px bold or ≥ 30 px)
   - katex          no KaTeX parse errors
   - inert          every unrevealed [data-step] element is inert (no hidden focusable controls)   */
window.__audit = function () {
  const sl = document.querySelector('.slide.active');
  if (!sl) return ['no active slide'];
  const sg = document.getElementById('stage'), st = sg.getBoundingClientRect(), k = Deck.scale;
  const SW = sg.offsetWidth, SH = sg.offsetHeight, X = (SW - 1600) / 2;
  const out = [];
  const box = (r) => [(r.left - st.left) / k, (r.top - st.top) / k, (r.right - st.left) / k, (r.bottom - st.top) / k];
  const name = (e) => (e.tagName + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ').join('.') : '') + (e.tagName === 'text' ? ` "${e.textContent.slice(0, 18)}"` : '')).slice(0, 70);
  const shown = (e) => {
    for (let a = e; a && a !== sl; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false;
    }
    const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0;
  };
  const dimmed = (e) => !!e.closest('.dim');
  const outside = (b) => b[0] < X + 20 - 0.5 || b[2] > X + 1600 - 20 + 0.5 || b[1] < 10 - 0.5 || b[3] > SH - 54 + 0.5;

  // overflow (HTML boxes) + svg-text bounds
  sl.querySelectorAll('.body *').forEach((e) => {
    if (e.closest('svg') && e.tagName !== 'svg' && e.tagName !== 'text') return;
    if (e.closest('.katex')) return;
    if (e.closest('[clip-path]')) return;          // clipped: only the clip region can show, and the svg itself is checked
    if (!shown(e)) return;
    const b = box(e.getBoundingClientRect());
    if (outside(b)) out.push(`${e.tagName === 'text' ? 'svg-text' : 'overflow'}: ${name(e)} [${b.map(Math.round).join(',')}]`);
  });
  // clip-path references
  sl.querySelectorAll('[clip-path]').forEach((e) => {
    const m = /url\(#([^)]+)\)/.exec(e.getAttribute('clip-path'));
    if (!m || !document.getElementById(m[1]) || document.getElementById(m[1]).tagName !== 'clipPath') out.push(`clip: unresolved clip-path on ${name(e)}`);
  });
  // overlapping SVG labels (any visible text, compared within the same svg)
  const nums = [...sl.querySelectorAll('svg text')].filter((t) => /\S/.test(t.textContent) && shown(t) && !dimmed(t)).map((t) => ({ t, b: box(t.getBoundingClientRect()) }));
  for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) {
    if (nums[i].t.ownerSVGElement !== nums[j].t.ownerSVGElement) continue;
    const a = nums[i].b, c = nums[j].b;
    const w = Math.min(a[2], c[2]) - Math.max(a[0], c[0]), h = Math.min(a[3], c[3]) - Math.max(a[1], c[1]);
    if (w > 2 && h > 2) {
      const area = w * h, small = Math.min((a[2] - a[0]) * (a[3] - a[1]), (c[2] - c[0]) * (c[3] - c[1]));
      if (area > 0.15 * small) out.push(`overlap: ${name(nums[i].t)} × ${name(nums[j].t)}`);
    }
  }
  // text size + contrast for visible text
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const rgba = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] == null ? 1 : p[3]]; };
  const bgOf = (e) => {
    for (let a = e; a; a = a.parentElement) { const c = rgba(getComputedStyle(a).backgroundColor); if (c && c[3] > 0.5) return c; }
    return [255, 255, 255, 1];
  };
  const ratio = (fg, bg) => { const blend = fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3])); const L1 = lum(blend), L2 = lum(bg); return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05); };
  const seen = new Set();
  const textEls = [...sl.querySelectorAll('.body *')].filter((e) => {
    if (e.closest('.katex-mathml')) return false;
    if (e.tagName === 'text' || e.tagName === 'tspan') return true;
    if (e.closest('svg')) return false;
    return [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.replace(/[\s\u200b\u200c\u200d\ufeff]/g, ''));
  });
  textEls.forEach((e) => {
    if (!shown(e) || dimmed(e) || e.closest('[disabled]') || e.closest('.no-audit')) return;
    const cs = getComputedStyle(e);
    let px = parseFloat(cs.fontSize);
    if (e.tagName === 'text' || e.tagName === 'tspan') { const m = e.getScreenCTM(); px = parseFloat(e.getAttribute('font-size') || cs.fontSize) * (m ? Math.hypot(m.a, m.b) : 1) / k; }
    if (e.closest('.katex')) { px = parseFloat(cs.fontSize); }
    const label = name(e);
    if (px < 18 - 0.25 && !e.closest('.katex .msupsub, .katex .vlist')) { const key = 'size' + label; if (!seen.has(key)) { seen.add(key); out.push(`text-size: ${label} = ${px.toFixed(1)}px`); } }
    const fill = (e.tagName === 'text' || e.tagName === 'tspan') ? rgba(cs.fill) : rgba(cs.color);
    if (!fill || fill[3] === 0) return;          // gradient-clipped text (chapter number) or no fill
    const large = px >= 30 || (px >= 24 && +cs.fontWeight >= 600);
    const r = ratio(fill, bgOf(e)), need = large ? 3 : 4.5;
    if (r < need - 0.01) { const key = 'c' + label; if (!seen.has(key)) { seen.add(key); out.push(`contrast: ${label} ${r.toFixed(2)}:1 < ${need}:1 (${px.toFixed(0)}px)`); } }
  });
  // KaTeX errors
  sl.querySelectorAll('.katex-error').forEach((e) => out.push(`katex: ${(e.getAttribute('title') || e.textContent).slice(0, 80)}`));
  // hidden controls must be inert
  sl.querySelectorAll('[data-step]').forEach((e) => { if (!e.classList.contains('on') && !e.inert) out.push(`inert: unrevealed ${name(e)} is not inert`); });
  return out;
};

(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Autoencoder: learn compact representations' });
  Deck.slide(T.opener({ question: 'How do you spot a sick server when nobody has labelled any data?', notes: { time: '15 s', say: 'Chapter 7: autoencoders, our first network without labels.' } }));
  Deck.slide(side({
    title: 'Lots of data, no labels',
    hero: tbl(['Server metric', 'Value'], [['CPU utilisation', '65%'], ['Memory utilisation', '72%'], ['Disk utilisation', '40%'], ['Network traffic', '120 MB/s'], ['Response time', '150 ms'], ['Active connections', 250]], { num: [1] }),
    points: [{ t: 'Collected every minute, forever', kind: 'data' }, { t: 'Nobody marks each row “healthy” or “faulty”', kind: 'fail', step: 1 }, { t: 'Can a network learn the normal relationships anyway?', kind: 'ai', step: 2 }, { t: 'Idea: make it rebuild its own input', kind: 'ok', step: 3 }],
    sideW: 560,
    notes: { time: '2 min', say: 'So far every network had a target to predict. Here there is none.', explain: 'Normal metrics are related: high traffic usually means more connections and higher CPU. An autoencoder learns those relationships by reconstructing the input.' },
  }));
  {
    const W = 1600, H = 560; let g = '';
    const col = (x, n, c, step, lab) => { let s = ''; const h = n * 52; for (let i = 0; i < n; i++) s += `<circle cx="${x}" cy="${280 - h / 2 + 26 + i * 52}" r="20" style="fill:#fff;stroke:${c};stroke-width:3.5"/>`; return `<g${st(step)}>${s}${txt(x, 280 + h / 2 + 50, lab, { size: 24, w: 600, fill: c })}</g>`; };
    g += col(120, 6, C.data, 0, 'input x: 6 metrics') + col(360, 3, C.ai, 1, '') + col(600, 2, C.ctl, 1, 'latent z: 2 numbers') + col(840, 3, C.ai, 2, '') + col(1080, 6, C.ok, 2, 'output x̂: 6 rebuilt');
    g += `<g${st(1)}><path d="M150 60L570 200V360L150 500Z" style="fill:${C.ai};opacity:.07"/>${txt(360, 40, 'encoder: squeeze', { size: 26, w: 600, fill: C.ai })}</g><g${st(2)}><path d="M630 200L1050 60V500L630 360Z" style="fill:${C.ok};opacity:.07"/>${txt(840, 40, 'decoder: rebuild', { size: 26, w: 600, fill: C.ok })}</g>`;
    g += `<g${st(3)}>${txt(1360, 200, 'z = Encoder(x)', { size: 26, w: 600, fill: C.ai })}${txt(1360, 240, 'x̂ = Decoder(z)', { size: 26, w: 600, fill: C.ok })}${txt(1360, 290, 'L = MSE(x, x̂)', { size: 26, w: 600, fill: C.fail })}${txt(1360, 340, 'the input is its own label', { size: 24, fill: C.muted })}</g>`;
    Deck.slide(T.diagram({ title: 'An autoencoder rebuilds its input through a bottleneck: 6 → 3 → 2 → 3 → 6', svg: SVG(W, H, g, 'Autoencoder'),
      notes: { time: '3 min', say: 'Click 1: the encoder squeezes 6 metrics into 2 numbers. Click 2: the decoder tries to rebuild all 6. Click 3: training minimises the reconstruction error.', explain: 'Encoder: input → representation. Latent space: the essential information. Decoder: rebuild. Reconstruction loss: how good the rebuild is. The bottleneck stops it simply copying, so it must keep the main patterns, such as “overall load”. No labels needed.' } }));
  }
  {
    const p = plot({ W: 1000, H: 600, xmin: 0, xmax: 13, ymin: 0, ymax: 1, xstep: 1, ystep: 0.25, xt: 'time (sample)', yt: 'reconstruction error' });
    const E = [0.12, 0.15, 0.1, 0.18, 0.14, 0.62, 0.71, 0.16, 0.13, 0.11, 0.48, 0.17];
    const g = E.map((e, i) => `<rect x="${p.X(i + 1) - 20}" y="${p.Y(e)}" width="40" height="${p.Y(0) - p.Y(e)}" style="fill:${e > 0.3 ? C.fail : C.data};opacity:.85"${st(e > 0.3 ? 2 : 0)}/>`).join('') + `<g${st(1)}><line x1="${p.X(0)}" y1="${p.Y(0.3)}" x2="${p.X(13)}" y2="${p.Y(0.3)}" style="stroke:${C.ctl};stroke-width:3;stroke-dasharray:10 8"/>${p.label(12.8, 0.3, 'threshold 0.3', { a: 'end', dy: -14, color: C.ctl })}</g>` + `<g${st(2)}>${[6, 7, 11].map((k) => p.label(k, E[k - 1], String(k), { dy: -16, color: C.fail })).join('')}</g>`;
    Deck.slide(side({
      title: 'Anomaly detection: what it cannot rebuild is unusual',
      hero: p.svg(g, 'Reconstruction error over time'),
      points: [{ t: 'Train mainly on healthy metrics', kind: 'data' }, { t: 'Healthy samples rebuild well', sub: 'low error', step: 1 }, { t: 'Samples 6, 7 and 11 exceed 0.3', sub: 'patterns it never learned', kind: 'fail', step: 2 }, { t: 'Flag them; validate the threshold', sub: 'high error suggests, not proves, a fault', kind: 'ok', step: 3 }],
      sideW: 480,
      notes: { time: '2 min', say: 'Illustrative errors over 12 samples.', explain: 'A high reconstruction error can indicate an anomaly, but it is not guaranteed. The model and threshold must be validated with realistic normal and abnormal data. The same idea catches card fraud, machine faults and network intrusions.' },
    }));
  }
  NT.rows(({
    title: 'Where autoencoders are used',
    cols: ['Application', 'Purpose'],
    rows: [['AIOps', 'infrastructure anomaly detection'], ['Manufacturing', 'defect detection'], ['Banking', 'unusual transaction detection'], ['Image processing', 'noise removal'], ['Data compression', 'compact representations'], ['Feature engineering', 'learned latent features for other models']],
    reveal: true,
    notes: { time: '1 min', say: 'One row per click.', explain: 'The generative cousin, the variational autoencoder, comes in chapter 10.' },
  }));
  Deck.slide(ua({
    title: 'Autoencoder: when to use it',
    use: ['Lots of unlabelled data', 'Find unusual records', 'Clean noisy signals', 'Compress before another model'],
    avoid: ['You have good labels: train a classifier', 'You need sharp, high-quality generated images', 'Anomalies are not rare'],
    famous: ['Server and machine fault detection', 'Card-fraud screening', 'Image denoising', 'VAE inside Stable Diffusion'],
    notes: { time: '1 min', say: 'Autoencoders are a quiet workhorse: detection and compression.', next: 'Data made of connections.' },
  }));
})();

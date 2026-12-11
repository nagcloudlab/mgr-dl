(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'GAN and VAE: learn to generate' });
  Deck.slide(T.opener({ question: 'So far networks predicted a label or a number. Can one create a new, realistic example?', notes: { time: '15 s', say: 'Chapter 10: two generative approaches, GAN and VAE.' } }));
  Deck.slide(T.analogy({
    title: 'A forger and an examiner',
    from: { label: 'Banknote forgery', icon: 'file', t: 'A forger fakes banknotes; an examiner learns to spot fakes. Each gets better because of the other.' },
    to: { label: 'GAN', icon: 'spark', t: 'A generator makes fake images; a discriminator judges real or fake. Both train together.' },
    points: ['Generator: random noise in, image out', 'Discriminator: image in, “real?” probability out', 'Game ends when the examiner can only guess: 50/50'],
    notes: { time: '2 min', say: 'Ian Goodfellow, 2014. One of the most cited ideas in deep learning.', explain: 'The generator never sees real images. It learns only from the discriminator’s gradient: “change these pixels to look more real”.' },
  }));
  {
    const W = 1600, H = 560; let g = '';
    g += box(40, 60, 200, 90, { t: 'noise z', c: C.muted, size: 26 }) + arr(244, 105, 320, 105) + box(324, 50, 280, 110, { t: 'Generator', sub: 'makes a fake', c: C.ai }) + arr(608, 105, 690, 200, 'ai');
    g += box(40, 360, 200, 90, { t: 'real data', c: C.data, size: 26 }) + arr(244, 405, 690, 300, 'data');
    g += box(694, 190, 300, 120, { t: 'Discriminator', sub: 'real or fake?', c: C.ctl }) + arr(998, 250, 1080, 250, 'ctl') + box(1084, 210, 180, 80, { t: 'p(real)', c: C.ctl, size: 26 });
    g += `<g${st(1)}>${txt(1340, 160, 'D learns:', { a: 'start', size: 26, w: 600, fill: C.ctl })}${txt(1340, 196, 'real → 1, fake → 0', { a: 'start', size: 24, fill: C.muted })}</g>`;
    g += `<g${st(2)}>${txt(1340, 340, 'G learns:', { a: 'start', size: 26, w: 600, fill: C.ai })}${txt(1340, 376, 'make D say 1', { a: 'start', size: 24, fill: C.muted })}<path class="ar ai" d="M1174 296C1174 520 464 520 464 166" style="fill:none;stroke-dasharray:10 8" marker-end="url(#dg-h-ai)"/>${txt(820, 500, 'gradient flows back through D into G', { size: 24, w: 600, fill: C.ai })}</g>`;
    Deck.slide(T.diagram({ title: 'How a GAN trains', svg: SVG(W, H, g, 'GAN training loop'),
      notes: { time: '3 min', say: 'Alternate: one step improving the discriminator, one step improving the generator.', explain: 'D is a normal classifier (often a CNN) with binary cross-entropy loss. G is trained to maximise D’s mistake. Both use ordinary backprop.' } }));
  }
  NT.rows(({
    title: 'Two networks, two competing objectives',
    cols: ['Network', 'Objective'],
    rows: [['Generator', 'generate realistic synthetic examples'], ['Discriminator', 'tell generated examples from real data']],
    reveal: true,
    statement: 'Adversarial training: as the discriminator gets sharper, the generator must get better to fool it.',
    notes: { time: '1 min', say: 'Two players, opposite goals, one training loop.', explain: 'Formally a minimax game: the discriminator minimises its classification loss, the generator maximises it.' },
  }));
  {
    const p = plot({ W: 1000, H: 560, xmin: 0, xmax: 100, ymin: 0, ymax: 1, xstep: 25, ystep: 0.25, xt: 'training step (thousands)', yt: 'D accuracy on fakes' });
    const g = p.curve((x) => 0.5 + 0.45 * Math.exp(-x / 25), { color: C.ctl, w: 5 }) + `<g${st(1)}>${p.curve(() => 0.5, { color: C.ok, dash: true, w: 3 })}${p.label(95, 0.5, 'balance: 0.5 = pure guessing', { a: 'end', dy: 34, color: C.ok })}</g>`;
    Deck.slide(side({
      title: 'The goal: the examiner can only guess',
      hero: p.svg(g, 'Discriminator accuracy over training'),
      points: [{ t: 'Early: fakes are easy to spot', kind: 'ctl' }, { t: 'Later: fakes look real', kind: 'ok', step: 1 }, { t: 'In practice the curve wobbles', sub: 'the game is hard to balance', kind: 'fail', step: 2 }],
      sideW: 460,
      notes: { time: '2 min', say: 'An idealised curve.', explain: 'Real GAN training oscillates. If D wins too easily, G gets no useful gradient; if G finds one image that fools D, it may produce only that (mode collapse).' },
    }));
  }
  NT.rows(({
    title: 'GAN strengths and weaknesses',
    cols: ['Strength', 'Weakness'],
    rows: [['Very sharp, realistic images', 'Unstable training: two networks to balance'], ['Fast: one forward pass per image', 'Mode collapse: low variety'], ['Great for style transfer and upscaling', 'No easy measure of progress'], ['Small, fast models possible', 'Largely replaced by diffusion for text-to-image']],
    reveal: true,
    notes: { time: '2 min', say: 'Speed is the GAN’s lasting advantage.', explain: 'Diffusion models (next chapter) are slower but steadier and more varied, so they took over text-to-image after 2021. GANs remain in super-resolution, real-time filters and as parts of other systems.' },
  }));
  Deck.slide(ua({
    title: 'GAN: when to use it',
    use: ['Real-time image generation or filters', 'Upscaling low-resolution scans', 'Image-to-image: sketch → photo, day → night', 'Data augmentation for rare classes'],
    avoid: ['Text-to-image with variety: use diffusion', 'Small team, little time to tune', 'You need likelihoods or probabilities'],
    famous: ['StyleGAN faces', 'CycleGAN style transfer', 'Pix2Pix', 'ESRGAN super-resolution'],
    caption: 'Also: synthetic training data, image restoration. Diffusion models are now the other major approach.',
    notes: { time: '1 min', say: 'GANs showed neural networks could create.', next: 'A calmer way to generate: the VAE.' },
  }));
  {
    const W = 1000, H = 600; let g = '';
    const pts = [[180, 400, 'A'], [230, 350, 'A'], [270, 420, 'A'], [480, 170, 'B'], [540, 210, 'B'], [500, 250, 'B'], [780, 430, 'C'], [840, 390, 'C']];
    g += `<rect x="20" y="70" width="960" height="500" rx="16" style="fill:#F8FAFC;stroke:${C.rule};stroke-width:2"/>` + txt(500, 50, 'each server snapshot’s 2-number code, plotted', { size: 26, fill: C.muted });
    g += pts.map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="20" style="fill:${k === 'A' ? C.data : k === 'B' ? C.ai : C.ok};opacity:.85"/>`).join('');
    g += `<g${st(1)}>${txt(230, 500, 'low load', { size: 26, w: 600, fill: C.data })}${txt(510, 130, 'high traffic', { size: 26, w: 600, fill: C.ai })}${txt(810, 500, 'batch jobs', { size: 26, w: 600, fill: C.ok })}</g>`;
    g += `<g${st(2)}><circle cx="400" cy="330" r="22" style="fill:none;stroke:${C.fail};stroke-width:5"/>${txt(560, 338, 'new point → decode', { size: 26, w: 600, fill: C.fail })}</g>`;
    Deck.slide(side({
      title: 'An autoencoder’s code space has gaps',
      hero: SVG(W, H, g, 'Latent space'),
      points: [{ t: 'The code is called the latent space', kind: 'ai' }, { t: 'Groups appear without labels', step: 1 }, { t: 'Decode any point → a new example', sub: 'gaps can decode to nonsense', kind: 'fail', step: 2 }, { t: 'VAE: makes the space smooth', sub: 'so new points decode sensibly', kind: 'ok', step: 3 }],
      sideW: 500,
      notes: { time: '3 min', say: 'Illustrative clusters. Real codes have 16 to 512 numbers, not 2.', explain: 'A variational autoencoder (VAE, 2013) encodes each input as a small cloud, not a point, and pushes the clouds towards a standard shape. Then sampling a random point and decoding gives a plausible new example: the first modern generative network.' },
    }));
  }
  {
    const W = 1600, H = 520; let g = '';
    g += box(30, 200, 200, 100, { t: 'input x', c: C.data, size: 28 }) + arr(234, 250, 300, 250) + box(304, 190, 240, 120, { t: 'encoder', c: C.ai, size: 30 }) + arr(548, 250, 620, 250, 'ai');
    g += `<g${st(1)}>${box(624, 170, 280, 160, { t: 'μ, σ', sub: 'a distribution, not a point', c: C.ctl, size: 34 })}</g>`;
    g += `<g${st(2)}>${arr(908, 250, 980, 250, 'ctl')}${box(984, 190, 260, 120, { t: 'sample z', sub: 'z = μ + σ·ε', c: C.ctl, size: 30 })}${arr(1248, 250, 1310, 250, 'ok')}${box(1314, 190, 250, 120, { t: 'decoder', sub: 'rebuild or generate', c: C.ok, size: 30 })}</g>`;
    g += `<g${st(3)}>${txt(800, 430, 'ε ∼ N(0, I): random noise. Loss = reconstruction error + a penalty keeping the codes near a standard bell curve', { size: 26, w: 600, fill: C.navy })}${txt(800, 480, 'Generate: skip the encoder, sample z from N(0, I), decode', { size: 26, w: 600, fill: C.ok })}</g>`;
    Deck.slide(T.diagram({ title: 'VAE: encode a cloud, sample from it', svg: SVG(W, H, g, 'Variational autoencoder'),
      notes: { time: '3 min', say: 'Click 1: the encoder outputs a mean μ and a standard deviation σ. Click 2: sample a code from that cloud and decode it. Click 3: the loss and how to generate.', explain: 'Variational autoencoder, 2013. Writing z = μ + σ·ε (the reparameterisation trick) keeps the sampling step differentiable, so backprop still works. The regularisation fills the gaps in the latent space, so random points decode sensibly.' } }));
  }
  NT.rows(({
    title: 'Autoencoder versus VAE',
    cols: ['', 'Autoencoder', 'Variational autoencoder'],
    rows: [['Encoding', 'usually a fixed point', 'a probability distribution'], ['Learns', 'useful representations', 'a generative latent space'], ['Can do', 'reconstruct', 'reconstruct and generate'], ['Prior', 'none required', 'regularised towards N(0, I)']],
    reveal: true,
    notes: { time: '2 min', say: 'One row per click.', explain: 'Use VAEs for probabilistic representation learning, exploring a structured latent space, and synthetic data. Their images tend to be blurrier than GAN or diffusion output.' },
  }));
})();

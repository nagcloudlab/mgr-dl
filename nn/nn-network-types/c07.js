(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Generative: GAN, VAE, diffusion' });
  Deck.slide(fam({
    title: 'GAN: learn through competition',
    abbr: [['GAN', 'Generative Adversarial Network']], line: 'A generator forges, a discriminator detects; both improve until fakes look real.',
    use: ['Real-time image generation', 'Upscaling and restoration', 'Image-to-image: sketch → photo', 'Synthetic training data'],
    avoid: ['Varied text-to-image: use diffusion', 'Little time to tune: training is unstable'],
    seen: ['StyleGAN faces', 'Photo upscalers', 'Face filters', 'Deepfakes'],
    notes: { time: '1 min', say: 'The forger and the examiner. Deepfakes made GANs famous, and notorious.', explain: 'Deep dive 3 covers GANs: the adversarial game, training instability, mode collapse.' },
  }));
  Deck.slide(fam({
    title: 'VAE: learn a space you can sample',
    abbr: [['VAE', 'Variational Autoencoder']], line: 'An autoencoder with a smooth code space: random points decode into new examples.',
    use: ['Smooth, explorable latent space', 'Synthetic data, controlled variation', 'Compression inside bigger generators'],
    avoid: ['You need very sharp images'],
    seen: ['Stable Diffusion’s image encoder', 'Molecule design', 'Anomaly scoring'],
    notes: { time: '1 min', say: 'Rarely used alone for images today, but a key part inside diffusion systems.', explain: 'It encodes a distribution (mean and spread) rather than a single point.' },
  }));
  Deck.slide(fam({
    title: 'Diffusion: learn to reverse noise',
    abbr: [['Diffusion', 'denoising diffusion model']], line: 'Start from pure noise and remove it step by step, guided by a prompt.',
    use: ['High-quality, varied images', 'Text-to-image and editing', 'Video, audio, molecules'],
    avoid: ['Real-time on small devices', 'Prediction tasks: it generates'],
    seen: ['Midjourney, DALL·E', 'Stable Diffusion', 'Sora-style video'],
    notes: { time: '1 min', say: 'The technology behind today’s image generators.', explain: 'Inside: a U-Net or Transformer denoiser, a text encoder and a VAE: three families in one system.' },
  }));
  NT.rows(({
    title: 'Three generators: which one?',
    cols: ['', 'VAE', 'GAN', 'Diffusion'],
    rows: [['Image quality', 'blurry', 'sharp', 'sharp'], ['Variety', 'good', 'can collapse', 'excellent'], ['Training', 'stable', 'unstable', 'stable'], ['Speed to generate', 'fast', 'fast', 'slow']],
    reveal: true,
    statement: 'Quality and variety → diffusion. Speed → GAN. A smooth latent space → VAE.',
    notes: { time: '1 min', say: 'One row per click.', explain: 'For generating text, the answer is none of these: a decoder-only Transformer.' },
  }));
})();

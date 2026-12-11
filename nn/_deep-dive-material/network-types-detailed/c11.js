(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Diffusion: learn to reverse noise' });
  Deck.slide(T.opener({ question: 'How do image generators turn a text prompt into a picture?', notes: { time: '15 s', say: 'Chapter 11: diffusion models.' } }));
  const SEVEN = [[0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1, 1, 0], [0, 0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 1, 1, 0, 0], [0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]];
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const N = SEVEN.map((r) => r.map(() => rnd()));
  const mix = (a) => SEVEN.map((r, i) => r.map((v, j) => (1 - a) * v + a * N[i][j]));
  {
    const W = 1640, H = 560, levels = [0, 0.35, 0.75, 0.9, 1], s = 30; let g = '';
    levels.forEach((a, i) => { const x = 40 + i * 330; g += pixels(mix(a), x, 120, s, { gap: 1 }) + txt(x + 120, 100, i === 0 ? 'clean' : i === 4 ? 'noise' : Math.round(levels[i] * 100) + '% noise', { size: 24, w: 600, fill: C.muted }); if (i) g += arr(x - 84, 230, x - 16, 230, 'fail'); });
    g += txt(820, 40, 'forward: add a little noise, many times (easy, no learning)', { size: 26, w: 600, fill: C.fail });
    g += `<g${st(1)}>${levels.map((_, i) => (i ? arr(40 + i * 330 - 16, 420, 40 + i * 330 - 84, 420, 'ok') : '')).join('')}${txt(820, 480, 'reverse: a network learns to remove a little noise at a time', { size: 26, w: 600, fill: C.ok })}${txt(820, 520, 'start from pure noise, denoise 20–50 times → a brand-new image', { size: 24, fill: C.muted })}</g>`;
    Deck.slide(T.diagram({ title: 'Diffusion: learn to undo noise', svg: SVG(W, H, g, 'Forward noising and reverse denoising'),
      notes: { time: '3 min', say: 'Training: take a real image, add a known amount of noise, ask the network to predict that noise. Generation: run the cleaning from random noise.', explain: 'Illustrative noise on a hand-drawn shape, not a trained model. The forward process corrupts training examples step by step; a network learns to predict the added noise; generation starts from noise and applies the learned reverse process. Each training step is a simple regression (noise-prediction MSE), so training is stable, unlike GANs.' } }));
  }
  NT.rows(({
    title: 'Which networks live inside a diffusion model?',
    cols: ['Architecture', 'Responsibility'],
    rows: [['U-Net', 'predict the noise using convolutional and attention features'], ['Diffusion Transformer (DiT)', 'predict the noise using Transformer blocks'], ['Text encoder', 'represent the user’s prompt'], ['VAE', 'encode and decode images in latent diffusion']],
    reveal: true,
    statement: 'One image generator can contain CNNs, Transformers and a VAE: the categories overlap.',
    notes: { time: '2 min', say: 'Diffusion is a modelling framework; the networks inside are the families you already know.', explain: 'Newer image and video models (such as those built on DiT) replace the U-Net with a Transformer.' },
  }));
  {
    const W = 1600, H = 480; let g = '';
    g += box(40, 60, 320, 90, { t: '“a cheque on a desk”', c: C.data, size: 24 }) + arr(364, 105, 440, 105) + box(444, 60, 300, 90, { t: 'text encoder', sub: 'Transformer (CLIP)', c: C.ai });
    g += box(40, 280, 320, 90, { t: 'random latent noise', c: C.muted, size: 26 }) + arr(364, 325, 540, 325) + box(544, 260, 360, 130, { t: 'U-Net or DiT', sub: 'repeated denoising', c: C.ok });
    g += arr(594, 154, 680, 256, 'ai') + txt(700, 210, 'guides every step', { a: 'start', size: 22, w: 600, fill: C.ai });
    g += `<g${st(1)}>${arr(908, 325, 1000, 325, 'ok')}${box(1004, 280, 260, 90, { t: 'VAE decoder', c: C.ctl, size: 26 })}${arr(1268, 325, 1340, 325, 'ctl')}${box(1344, 270, 220, 110, { t: 'image', c: C.navy, size: 28 })}</g>`;
    g += `<g${st(2)}>${txt(800, 460, 'Stable Diffusion = Transformer + U-Net + VAE: three families in one system', { size: 26, w: 600, fill: C.navy })}</g>`;
    Deck.slide(T.diagram({ title: 'Text to image: families working together', svg: SVG(W, H, g, 'Stable Diffusion pipeline'),
      notes: { time: '3 min', say: 'A real system is a team of families.', explain: 'Stable Diffusion denoises in the small latent space of a VAE (chapter 7), which is much cheaper than full-size pixels. The text encoder turns the prompt into vectors the U-Net attends to.' } }));
  }
  NT.rows(({
    title: 'Three generators compared',
    cols: ['', 'VAE', 'GAN', 'Diffusion'],
    rows: [['Image quality', 'blurry', 'sharp', 'sharp'], ['Variety', 'good', 'can collapse', 'excellent'], ['Training', 'stable', 'unstable', 'stable'], ['Speed to generate', 'fast (1 pass)', 'fast (1 pass)', 'slow (many steps)'], ['Text control', 'weak', 'limited', 'strong']],
    reveal: true,
    notes: { time: '2 min', say: 'Diffusion wins on quality, variety and control; pays in speed.', explain: 'Speed-ups such as fewer-step samplers and distillation narrow the gap. Video and audio generators use the same diffusion idea.' },
  }));
  NT.rows(({
    title: 'Where diffusion models are used',
    cols: ['Application', 'Purpose'],
    rows: [['Text-to-image', 'generate images from prompts'], ['Image editing', 'modify existing images'], ['Image restoration', 'recover missing or corrupted parts'], ['Video generation', 'generate visual sequences'], ['Audio generation', 'generate sound'], ['Scientific simulation', 'sample complex distributions']],
    reveal: true,
    notes: { time: '1 min', say: 'Anywhere you need varied, high-quality samples.', explain: 'Molecule and protein design use the same denoising idea.' },
  }));
  Deck.slide(ua({
    title: 'Diffusion: when to use it',
    use: ['High-quality, varied images', 'Text-guided generation and editing', 'Inpainting: fill or fix part of an image', 'Audio, video, molecules'],
    avoid: ['Real-time on small devices', 'Classifying or predicting: it generates', 'No GPU budget'],
    famous: ['Stable Diffusion', 'DALL·E 2 and 3, Midjourney, Imagen', 'Sora-style video models'],
    caption: 'In a bank: generate synthetic cheque images to train a reader; check every output before use.',
    notes: { time: '1 min', say: 'You will almost always use a pretrained diffusion model, not train one.', next: 'Other architectures worth knowing.' },
  }));
})();

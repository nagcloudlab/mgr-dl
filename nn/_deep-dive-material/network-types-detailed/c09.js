(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Siamese network: learn similarities' });
  Deck.slide(T.opener({ question: 'Are these two signatures from the same person?', notes: { time: '15 s', say: 'Chapter 9: Siamese networks.' } }));
  Deck.slide(T.versus({
    title: 'Classify one, or compare two?',
    left: { title: 'Classification', sub: 'one input → one of N classes', icon: 'layers', kind: 'ai', items: ['“Which of 10 digits is this?”', 'Classes fixed at training time', 'A new customer = a new class = retrain'] },
    right: { title: 'Similarity', sub: 'two inputs → how alike', icon: 'diff', kind: 'ok', items: ['“Are these two the same person?”', 'Works for people never seen in training', 'One reference sample is enough'] },
    statement: 'Signature checks, face verification and duplicate detection are similarity problems.',
    statementIcon: 'target',
    notes: { time: '2 min', say: 'A bank has millions of customers. It cannot train a class per signature.', explain: 'Learning a distance between representations is called metric learning.' },
  }));
  {
    const W = 1600, H = 620; let g = '';
    g += box(40, 60, 260, 100, { t: 'signature A', c: C.data, size: 28 }) + box(40, 340, 260, 100, { t: 'signature B', c: C.data, size: 28 });
    g += arr(304, 110, 390, 110) + arr(304, 390, 390, 390) + box(394, 50, 320, 120, { t: 'encoder', sub: 'shared weights', c: C.ai, size: 30 }) + box(394, 330, 320, 120, { t: 'encoder', sub: 'the same network', c: C.ai, size: 30 });
    g += `<line x1="554" y1="174" x2="554" y2="326" style="stroke:${C.ai};stroke-width:3;stroke-dasharray:8 7"/>` + arr(718, 110, 840, 210, 'ai') + arr(718, 390, 840, 290, 'ai');
    g += box(844, 190, 320, 120, { t: 'distance', sub: 'between the two codes', c: C.ctl, size: 30 }) + `<g${st(1)}>${arr(1168, 230, 1250, 160, 'ok')}${arr(1168, 270, 1250, 340, 'fail')}${box(1254, 110, 320, 90, { t: 'small: same writer', c: C.ok, size: 26 })}${box(1254, 300, 320, 90, { t: 'large: different', c: C.fail, size: 26 })}</g>`;
    g += `<g${st(2)}>${txt(800, 530, 'a new student needs one sample, not retraining', { size: 28, w: 600, fill: C.ok })}${txt(800, 580, 'face unlock · signature checks · duplicate detection · CLIP (image ↔ text)', { size: 26, fill: C.muted })}</g>`;
    Deck.slide(T.diagram({
      title: 'Two branches, one shared encoder',
      svg: SVG(W, H, g, 'Siamese network'),
      notes: { time: '2 min', say: 'Is this the same student’s handwriting as last term? One encoder, used twice; compare codes, not classes.', explain: 'e₁ = f_θ(x₁) and e₂ = f_θ(x₂): the same parameters θ for both. Compare the embeddings with cosine similarity or Euclidean distance. Trained with a contrastive or triplet loss: pull matching pairs together, push others apart. CLIP uses the same idea to match images with text.' },
    }));
  }
  NT.rows(({
    title: 'Where Siamese networks are used',
    cols: ['Application', 'Task'],
    rows: [['Face verification', 'same person or not?'], ['Signature verification', 'compare signatures'], ['Document matching', 'find similar documents'], ['Duplicate detection', 'find equivalent records'], ['Product search', 'retrieve similar products'], ['Few-shot learning', 'compare with a few examples of new classes']],
    reveal: true,
    notes: { time: '1 min', say: 'Anywhere “how similar?” beats “which class?”.', explain: 'The encoder inside is chosen by data shape: a CNN for images, a Transformer for text.' },
  }));
  Deck.slide(NT.ua({
    title: 'Siamese network: when to use it',
    use: ['Verify: same or different?', 'New identities appear all the time', 'Few examples per class'],
    avoid: ['A fixed, small set of classes', 'You need a label, not a similarity'],
    famous: ['Face unlock', 'Signature verification', 'CLIP image–text matching', 'Semantic search embeddings'],
    notes: { time: '1 min', say: 'Similar items should have nearby embeddings.', next: 'Networks that create.' },
  }));
})();

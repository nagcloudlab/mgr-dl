(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Relationships and representations' });
  Deck.slide(fam({
    title: 'GNN: learn from relationships',
    abbr: [['GNN', 'Graph Neural Network']], line: 'Each node learns from its connected neighbours.',
    use: ['The links carry the signal', 'Fraud rings, social networks, molecules', 'Recommendations: users ↔ items'],
    avoid: ['No meaningful links between examples', 'Tiny graphs: simple features do'],
    seen: ['Google Maps arrival times', 'Pinterest recommendations', 'Drug discovery', 'Bank fraud-ring detection'],
    notes: { time: '1 min', say: 'Every transaction can look normal; three accounts sharing one device do not.', explain: 'Popular variants: GCN, GraphSAGE, GAT. Key intuition: a CNN learns from neighbouring pixels, a GNN from connected neighbours, even when connections are irregular.' },
  }));
  Deck.slide(fam({
    title: 'Autoencoder: learn what normal looks like',
    abbr: [['Autoencoder', 'learns without labels']], line: 'Squeezes the input through a bottleneck and rebuilds it. No labels needed.',
    use: ['Lots of unlabelled data', 'Find anomalies: what it cannot rebuild', 'Denoise or compress'],
    avoid: ['You have good labels: train a classifier', 'Anomalies are not rare'],
    seen: ['Server and machine fault alerts', 'Card-fraud screening', 'Image denoising', 'Inside Stable Diffusion'],
    notes: { time: '1 min', say: 'Train it only on healthy servers; a sick server gives a high reconstruction error.', explain: 'A high error suggests, not proves, an anomaly: validate the threshold on realistic data.' },
  }));
  Deck.slide(fam({
    title: 'Siamese network: learn similarity',
    abbr: [['Siamese', 'twin networks, shared weights']], line: 'Two inputs, one shared encoder: compare instead of classify.',
    use: ['Same or different? (verify)', 'New identities appear all the time', 'Few examples per class'],
    avoid: ['A small, fixed set of classes', 'You need a label, not a similarity'],
    seen: ['Face unlock', 'Signature verification', 'Duplicate detection', 'CLIP image–text search'],
    notes: { time: '1 min', say: 'A bank cannot train one class per customer signature; it compares instead.', explain: 'Trained with contrastive or triplet loss: similar pairs close, different pairs far apart.' },
  }));
})();

(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'In practice' });
  Deck.slide(side({
    title: 'The price: every token meets every token',
    hero: calc([
      { v: '100 tokens', k: '10,000 pairs', step: 0 },
      { v: '1,000 tokens', k: '1,000,000 pairs', cls: 'ctl', step: 1 },
      { v: '100,000 tokens', k: '10,000,000,000 pairs', cls: 'fail', step: 2 },
    ]),
    points: [{ t: 'Cost grows with length²', sub: '10× longer text → 100× the attention work', kind: 'fail', step: 1 }, { t: 'Needs lots of data', sub: 'few built-in assumptions', step: 2 }, { t: 'Fixes: efficient attention, caching', kind: 'ok', step: 3 }],
    notes: { time: '2 min', say: 'An essay is a few thousand tokens. A book is hundreds of thousands.', explain: 'Long-context models use tricks such as FlashAttention, sliding windows and key-value caching.' },
  }));
  Deck.slide(T.process({
    title: 'Never start from scratch: pretrain, then fine-tune',
    steps: [{ h: 'Pretraining (done for you)', d: 'huge text, next-token prediction, months of GPUs', icon: 'cloud', kind: 'data' }, { h: 'Download a pretrained model', d: 'Hugging Face hosts hundreds of thousands', icon: 'folder', kind: 'ai' }, { h: 'Fine-tune on your small dataset', d: 'e.g. 2,000 labelled reviews, an hour on one GPU', icon: 'tool', kind: 'ok' }, { h: 'Or just prompt it', d: 'large models often need no training at all', icon: 'chat', kind: 'ctl' }],
    notes: { time: '2 min', say: 'This is transfer learning: the CNN idea from deck 2, now for language.', explain: 'Pretraining GPT-3 cost millions of dollars. Fine-tuning a small BERT costs cents. Always start from the biggest pretrained model you can afford to run.' },
  }));
  Deck.slide(T.code({
    title: 'A working Transformer in three lines',
    blocks: [{ title: 'sentiment.py', lang: 'python', lines: `from transformers import pipeline

clf = pipeline("sentiment-analysis")
clf("The loan process was quick and clear!")

# [{'label': 'POSITIVE', 'score': 0.999}]` }],
    side: T.bullets([{ t: 'Downloads a pretrained encoder', sub: 'a small BERT-style model' }, { t: 'Tokenise, embed, attend, classify', sub: 'everything from today, inside one call' }, { t: 'Swap the task name', sub: '"translation", "summarization", …' }]),
    sideW: 560,
    notes: { time: '2 min', say: 'Run it live if you have a laptop: pip install transformers.', explain: 'The score is the softmax probability of the predicted label. The exact number depends on the model version.' },
  }));
  Deck.slide(T.groups({
    title: 'Transformer: when to use it',
    groups: [
      { h: 'Use it when', icon: 'check', items: ['Text of any kind', 'Long-range relations matter', 'A pretrained model exists'] },
      { h: 'Avoid it when', icon: 'cross', items: ['Tiny data, from scratch', 'Tight memory or latency', 'Simple tables or short signals'] },
      { h: 'Instead try', icon: 'spark', items: ['Trees or MLP: tables', 'GRU / LSTM: small streams', 'CNN: small image datasets'] },
    ],
    notes: { time: '1 min', say: 'One column per click.', explain: 'Newest is not always best: a GRU on a smartwatch beats a Transformer that does not fit.' },
  }));
  Deck.slide(T.versus({
    title: 'LSTM vs Transformer: the final word',
    left: { title: 'LSTM / GRU', sub: 'reads one step at a time', icon: 'memory', kind: 'ctl', items: ['Memory carried in a state', 'Cheap per step, any length', 'Slow to train: no parallelism'] },
    right: { title: 'Transformer', sub: 'reads everything at once', icon: 'eye', kind: 'ai', items: ['Every token sees every token', 'Fast to train on GPUs', 'Cost grows with length²'] },
    statement: 'RNNs carry context. Transformers look it up.',
    statementIcon: 'target',
    notes: { time: '1 min', say: 'The one-line summary of two sessions.', explain: 'Research on very long sequences is mixing the two again: state-space models such as Mamba bring back recurrence for efficiency.' },
  }));
  const Q = [
    ['Your model must read 200-page contracts. What grows fastest as the text gets longer?', ['The vocabulary', 'The attention work: length²', 'The number of heads', 'The embedding size'], 1, 'Every token meets every token: n².', ''],
    ['You have 1,500 labelled support tickets. Best start?', ['Train a Transformer from scratch', 'Fine-tune a pretrained encoder', 'Train a GAN', 'Use an untrained LSTM'], 1, 'Small labelled data: fine-tune a pretrained model.', 'From scratch needs millions of examples.'],
    ['Without positional encoding, a Transformer sees “dog bites man” as…', ['the same as “man bites dog”', 'a grammar error', 'three separate sentences', 'an image'], 0, 'Attention alone ignores order.', ''],
    ['Why can a decoder not see the next word during training?', ['It has no attention', 'The causal mask blocks it', 'Words are shuffled', 'It reads right to left'], 1, 'The mask hides the future: the answer.', ''],
  ];
  Q.forEach(([q, o, c, a, t], i) => Deck.slide(T.check({ title: `Quick-fire ${i + 1} of ${Q.length}`, question: q, options: o, correct: c, answer: a, trap: t || undefined,
    notes: { time: '1 min', ask: 'Thirty seconds: vote with fingers, 1 to 4.', expect: o[c] } })));
})();

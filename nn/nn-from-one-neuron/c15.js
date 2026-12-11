(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Put it together' });
  Deck.slide(T.opener({ question: 'What does the whole training process look like?', notes: { time: '15 s', say: 'Chapter 15: everything in one picture.' } }));
  Deck.slide(T.process({
    title: 'The training lifecycle',
    steps: [
      { h: 'Initialise', d: 'small random weights (Xavier/He); biases usually 0', icon: 'gear' },
      { h: 'Forward pass', d: 'predict for a batch of samples', icon: 'flow', kind: 'data' },
      { h: 'Loss', d: 'measure the mistake', icon: 'target', kind: 'fail' },
      { h: 'Backpropagation', d: 'compute every gradient', icon: 'diff', kind: 'ai' },
      { h: 'Gradient descent', d: 'update every parameter', icon: 'scale', kind: 'ctl' },
      { h: 'Repeat, then validate', d: 'many epochs; check on unseen data', icon: 'check', kind: 'ok' },
    ],
    side: `<div class="statement" style="font-size:40px"${st(7)}>Then use it: <b>inference</b> = forward pass only.</div>`, sideW: 460,
    notes: { time: '2 min', say: 'Steps 2 to 5 repeat thousands of times.', explain: 'An epoch is one pass over all training samples. After training, the network is used for inference: just the forward pass, no loss, no backprop.' },
  }));
  Deck.slide(T.versus({
    title: 'Parameters vs hyperparameters',
    left: { title: 'Parameters', sub: 'learned by training', icon: 'spark', kind: 'ai', items: ['Weights', 'Biases'] },
    right: { title: 'Hyperparameters', sub: 'chosen by you', icon: 'user', kind: 'ctl', items: ['Hidden layers and neurons', 'Activation functions', 'Learning rate', 'Batch size, epochs', 'Optimiser, regularisation'] },
    statement: 'Training learns the parameters. Experiments choose the hyperparameters.',
    statementIcon: 'user',
    notes: { time: '1 min', say: 'Our 10 parameters are what training adjusts (we set them by hand to teach). 1 → 3 → 1, ReLU and η (0.1, then 0.01) were our choices.', explain: 'Hyperparameters are compared on validation data, never on the test set.' },
  }));
  const MM = [['Weight', 'strength and direction of a contribution'], ['Bias', 'shifts where a neuron responds'], ['Activation function', 'introduces nonlinearity'], ['One ReLU neuron', 'one adjustable hinge (one input)'], ['Many ReLU neurons', 'many adjustable pieces'], ['Output neuron', 'combines the pieces'], ['Width', 'more units in a layer'], ['Depth', 'transformations of transformations'],
    ['Forward pass', 'make a prediction'], ['Loss', 'measure the mistake'], ['Gradient', 'local sensitivity of loss to a parameter'], ['Backpropagation', 'calculate all gradients efficiently'], ['Gradient descent', 'adjust the parameters'], ['Learning rate', 'size of each update'], ['Vanishing gradient', 'feedback becomes too weak'], ['Training vs inference', 'improve the model vs use it']];
  Deck.slide(T.compare({ title: 'The mental model (1 of 2): building', cols: ['Concept', 'Think of it as'], rows: MM.slice(0, 8), reveal: true, cls: 'compact',
    notes: { time: '2 min', say: 'Chapters 2 to 8 in eight lines.', explain: 'If any row feels shaky, go back to that chapter’s worked example.' } }));
  Deck.slide(T.compare({ title: 'The mental model (2 of 2): learning', cols: ['Concept', 'Think of it as'], rows: MM.slice(8), reveal: true, cls: 'compact',
    notes: { time: '2 min', say: 'Chapters 9 to 14 in eight lines.', explain: 'Forward, loss, backward, update: the same four moves in every network, from this one to the largest language models.' } }));
  const Q = [
    ['We stack 100 dense layers with no nonlinear activations. What do we get?', ['They learn complex curves automatically', 'The whole thing is still affine: a straight line', 'Each layer adds a new bend'], 1, 'A composition of affine maps is still affine.', 'Thinking depth alone adds power.'],
    ['Where does ReLU(2x − 8) bend?', ['x = −8', 'x = 2', 'x = 4', 'x = 8'], 2, 'Where 2x − 8 = 0: x = 4.', 'Reading the bias as the bend.'],
    ['Two hidden neurons receive the same input. Can their outputs differ?', ['Yes: they have independent parameters', 'No: same input, same output'], 0, 'Different weights and biases give different responses.', null],
    ['What does backpropagation calculate?', ['The number of hidden layers', 'The gradient of the loss for every parameter', 'The learning rate'], 1, 'Gradients, using the chain rule. It does not update anything.', 'Saying “backprop updates the weights”.'],
    ['A weight is 2, its gradient is −3, the learning rate is 0.1. New weight?', ['1.7', '2.0', '2.3'], 2, '2 − 0.1 × (−3) = 2.3.', 'Adding instead of subtracting the step.'],
    ['Why can sigmoid hidden layers cause vanishing gradients?', ['Their slopes (≤ 0.25) are multiplied layer after layer', 'Sigmoid has no derivative', 'Sigmoid outputs are negative'], 0, 'Repeated multiplication by small derivatives.', null],
    ['12 numerical features, predict one house price. Input and output units?', ['12 in, 1 out', '1 in, 12 out', '12 in, 12 out'], 0, 'Inputs follow the features; one number to predict means one output.', null],
  ];
  Q.forEach(([q, o, c, a, t], i) => Deck.slide(T.check({ title: `Check ${i + 1} of ${Q.length}`, question: q, options: o, correct: c, answer: a, trap: t || undefined,
    notes: { time: '1 min', say: 'Give the room 30 seconds, take votes, then reveal.', explain: a } })));
  Deck.slide(T.terminology({ title: 'Words to keep', terms: ['Weight', 'Bias', 'ReLU', 'Hidden layer', 'Forward pass', 'Loss', 'Gradient', 'Backpropagation', 'Gradient descent'], cols: 3,
    notes: { time: '2 min', say: 'One per click. Press G any time for the full glossary.', explain: 'Tiles come from the deck glossary.' } }));
  Deck.slide(T.summary({
    items: [
      { h: 'One neuron draws a straight line' },
      { h: 'An activation adds a bend; bias sets where' },
      { h: 'Neurons combine bends into any shape' },
      { h: 'Forward pass predicts; loss measures' },
      { h: 'Backprop finds every gradient' },
      { h: 'Gradient descent takes the step' },
    ],
    next: { label: 'Next', title: 'CNNs, RNNs, Transformers', text: 'Same four moves, new layer types. Master chapters 4 and 12 first.' },
    notes: { time: '2 min', say: 'Six takeaways, one per click.', explain: 'With one input we can draw the learned function as a curve; with two, a surface; with hundreds, the same maths runs in a space we cannot picture.' },
  }));
  Deck.slide(T.end({ kicker: 'Complete', title: 'Questions?', lead: 'A neural network is a trainable function approximator: many simple, adjustable pieces, combined and tuned from data.', character: { name: 'hand-up', h: 300 }, notes: { time: '—', say: 'Thank the room. Point them to the two key chapters: 4 and 12.' } }));
})();

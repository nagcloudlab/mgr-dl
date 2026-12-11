/* Neural networks · RNN and LSTM — glossary (one source for the G panel and the terms slide). */
Deck.glossary([
  { term: 'Sequence', short: 'data where order matters', def: 'An ordered list of values or tokens, such as words in a sentence or CPU readings over time.', example: '52, 55, 51, 60, 64 …' },
  { term: 'Time step', short: 'one position in a sequence', def: 'One element of a sequence, read by the RNN in one step. Written t = 1, 2, 3 …', example: 'one minute of CPU readings' },
  { term: 'RNN', short: 'one cell reused over time', def: 'Recurrent neural network: reads a sequence step by step, carrying a hidden state from one step to the next.', example: 'hₜ = tanh(Wₓ·xₜ + Wₕ·hₜ₋₁ + b)', aka: 'recurrent neural network' },
  { term: 'Hidden state', short: 'the running memory', def: 'The vector an RNN passes from one step to the next: a summary of everything read so far.', example: '10 → 25 → 42.5 → 61.25 → 80.625' },
  { term: 'Unrolling', short: 'draw the loop as a chain', def: 'Drawing the RNN as one copy of the same cell per time step, so the loop becomes a chain.', example: '5 steps → 5 copies, same weights' },
  { term: 'BPTT', short: 'backprop through the chain', def: 'Backpropagation through time: ordinary backpropagation applied to the unrolled RNN, from the last step back to the first.', aka: 'backpropagation through time', example: '30 steps = a 30-layer network' },
  { term: 'Vanishing gradient', short: 'early steps get no signal', def: 'Multiplying many factors below 1 makes the gradient for early steps almost zero, so they stop learning.', example: '0.8²⁰ ≈ 0.012' },
  { term: 'Exploding gradient', short: 'the signal blows up', def: 'Multiplying many factors above 1 makes gradients huge, so training becomes unstable.', example: '1.2²⁰ ≈ 38' },
  { term: 'Gradient clipping', short: 'cap the gradient size', def: 'Scaling a gradient down whenever its size passes a limit. The standard fix for exploding gradients.', example: 'max norm = 1.0' },
  { term: 'LSTM', short: 'RNN with gated memory', def: 'Long short-term memory: an RNN cell with a separate cell state and forget, input and output gates.', example: 'cₜ = f·cₜ₋₁ + i·c̃', aka: 'long short-term memory' },
  { term: 'Cell state', short: 'the conveyor belt', def: 'The LSTM’s long-term memory lane, changed only by × (forget) and + (input), so information and gradients travel far.', example: 'cₜ = fₜ·cₜ₋₁ + iₜ·c̃ₜ' },
  { term: 'Gate', short: 'a learned 0–1 valve', def: 'A small sigmoid layer whose output (0 to 1) scales how much information passes.', example: 'forget gate 1 = keep everything' },
  { term: 'GRU', short: 'a lighter LSTM', def: 'Gated recurrent unit: two gates (update, reset), no separate cell state, about 25% fewer parameters than an LSTM.', example: '12,672 vs 16,896 parameters', aka: 'gated recurrent unit' },
  { term: 'Bidirectional RNN', short: 'read both ways', def: 'Two RNNs, one reading left to right and one right to left, joined at every step. Needs the whole sequence in advance.', example: 'tagging words in a sentence' },
  { term: 'Sliding window', short: 'last n steps → next value', def: 'Cutting a long series into training examples: each takes a fixed number of past steps as input and the next step as target.', example: 'last 24 hours → next hour' },
  { term: 'Transformer', short: 'attention, not recurrence', def: 'A network where every token looks at every other token at once. Replaced RNNs for most text tasks after 2018.', example: 'GPT, BERT' },
]);

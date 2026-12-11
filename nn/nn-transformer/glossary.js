/* Neural networks · Transformers — glossary (one source for the G panel and the terms slide). */
Deck.glossary([
  { term: 'Transformer', short: 'attention, not recurrence', def: 'A network built from attention and MLP blocks that reads every token of a sequence at once. Introduced in 2017.', example: 'GPT, BERT, Claude' },
  { term: 'Token', short: 'a piece of text', def: 'The unit a Transformer reads: a word, part of a word or a punctuation mark. About ¾ of an English word on average.', example: '“Transformers” → “Transform” + “ers”' },
  { term: 'Embedding', short: 'a token as a vector', def: 'A learned list of numbers for each token. Tokens with similar meaning get similar vectors.', example: 'king − man + woman ≈ queen' },
  { term: 'Positional encoding', short: 'adding the word order', def: 'A vector added to each token’s embedding so the model knows where the token sits in the sequence.', example: 'word + position 3' },
  { term: 'Attention', short: 'look at the relevant tokens', def: 'Each token scores every other token for relevance, turns the scores into weights with softmax and takes a weighted blend of their values.', aka: 'self-attention', example: '“approved” looks mostly at “credit score”' },
  { term: 'Query, key, value', short: 'ask, label, content', def: 'Three vectors made from each token: the query asks, the key is matched against queries, the value is the content passed on.', aka: 'Q, K, V', example: 'score = Q · K' },
  { term: 'Softmax', short: 'scores → weights summing to 1', def: 'Turns any list of scores into positive weights that add up to 1, exaggerating the largest.', example: '2, 1, 0 → 0.665, 0.245, 0.090' },
  { term: 'Multi-head attention', short: 'several attentions in parallel', def: 'Several attention heads, each with its own Q, K and V weights, so each can learn a different kind of relation.', example: '96 heads in GPT-3' },
  { term: 'Transformer block', short: 'attention + MLP, repeated', def: 'Multi-head attention followed by a feed-forward MLP, each wrapped in a skip connection and normalisation. Stacked many times.', example: 'GPT-3: 96 blocks' },
  { term: 'Causal mask', short: 'no peeking at the future', def: 'Blocks each token from attending to later tokens, so a decoder can learn to predict the next token.', example: 'a triangle of allowed links' },
  { term: 'Encoder', short: 'reads both directions', def: 'A Transformer that sees the whole input at once. Best for understanding tasks.', example: 'BERT' },
  { term: 'Decoder', short: 'writes one token at a time', def: 'A Transformer with a causal mask that generates text token by token.', example: 'GPT, Claude, Llama' },
  { term: 'Pretraining', short: 'learn language from huge text', def: 'Training on massive unlabelled text, usually by predicting the next or a masked token.', example: 'trillions of tokens' },
  { term: 'Fine-tuning', short: 'adapt to your task', def: 'Continuing training of a pretrained model on a small labelled dataset for one task.', example: '2,000 labelled reviews' },
  { term: 'Context window', short: 'how many tokens it can see', def: 'The maximum number of tokens a model can attend to at once.', example: '8k to 1M tokens' },
  { term: 'ViT', short: 'Transformer for images', def: 'Vision Transformer: cuts an image into patches and treats them as tokens.', aka: 'Vision Transformer', example: '224 × 224 image → 196 patches' },
]);

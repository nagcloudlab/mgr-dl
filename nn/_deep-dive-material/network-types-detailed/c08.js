(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'GNN: learn from relationships' });
  Deck.slide(T.opener({ question: 'Every transaction looks normal. Can the connections between accounts still reveal fraud?', notes: { time: '15 s', say: 'Chapter 8: graph neural networks.' } }));
  const NODES = { 'Acct A': [200, 140, C.data], 'Acct B': [560, 120, C.data], 'Acct C': [180, 470, C.data], 'Acct D': [840, 470, C.data], Device: [400, 320, C.fail], 'IP addr': [800, 230, C.ctl], Merchant: [600, 470, C.ok] };
  const EDGES = [['Acct A', 'Device'], ['Acct B', 'Device'], ['Acct C', 'Device'], ['Acct A', 'IP addr'], ['Acct B', 'IP addr'], ['Acct B', 'Merchant'], ['Acct D', 'Merchant']];
  const graph = (hl) => EDGES.map(([a, b]) => { const [x1, y1] = NODES[a], [x2, y2] = NODES[b], on = hl && (a === hl || b === hl);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${on ? C.ai : C.faint};stroke-width:${on ? 6 : 3}"/>`; }).join('') + Object.entries(NODES).map(([n, [x, y, c]]) => node(x, y, 58, n, { c: n === hl ? C.ai : c, size: 21, fill: n === hl ? '#F1EAFD' : '#fff' })).join('');
  Deck.slide(side({
    title: 'Fraud is often in the links, not the rows',
    hero: SVG(920, 560, graph(null), 'Accounts linked by a shared device'),
    points: [{ t: 'Nodes: accounts, devices, IPs, merchants', sub: 'each with attributes', kind: 'data' }, { t: 'Edges: used, logged in from, paid', kind: 'ai', step: 1 }, { t: 'One device, three accounts', sub: 'a useful signal, not proof of fraud', kind: 'fail', step: 2 }, { t: 'Not an image, not a sequence: a graph', kind: 'ok', step: 3 }],
    sideW: 500,
    notes: { time: '2 min', say: 'Each transaction alone may look fine. The pattern of shared devices and IPs is what stands out.', explain: 'A graph has nodes, edges, and attributes on both. There is no grid and no order, and each node can have any number of neighbours, so CNNs and RNNs do not fit.' },
  }));
  {
    let g = graph('Acct B');
    ['Device', 'IP addr', 'Merchant'].forEach((n) => { const [x, y] = NODES[n], [mx, my] = NODES['Acct B']; g += `<path class="ar ai" d="M${x + (mx - x) * 0.3} ${y + (my - y) * 0.3}L${x + (mx - x) * 0.62} ${y + (my - y) * 0.62}" style="fill:none;stroke-width:5" marker-end="url(#dg-h-ai)"${st(1)}/>`; });
    Deck.slide(side({
      title: 'Message passing: listen to your neighbours',
      hero: SVG(920, 560, g, 'Messages flowing to Account B'),
      points: [{ t: 'Neighbours send messages', sub: 'transformed copies of their features', kind: 'ai', step: 1 }, { t: 'Aggregate: mᵥ = Aggregate(hᵤ, u ∈ N(v))', sub: 'average, sum or attention', step: 2 }, { t: 'Update: h′ᵥ = Update(hᵥ, mᵥ)', sub: 'a small MLP', kind: 'ok', step: 3 }, { t: 'Every node at once; repeat', sub: '2 layers = neighbours of neighbours', step: 4 }],
      sideW: 560,
      notes: { time: '3 min', say: 'One round: every node updates its representation from its own features and its neighbours’.', explain: 'The same message and update weights are shared by every node, like a CNN filter shared across pixels. That is why one GNN works on graphs of any size and shape.' },
    }));
  }
  {
    const nb = [['Device', 0.9], ['IP addr', 0.6], ['Merchant', 0.2]], avg = nb.reduce((a, [, v]) => a + v, 0) / nb.length, self = 0.3, upd = 0.5 * self + 0.5 * avg;
    Deck.slide(side({
      title: 'Worked example: one round for Account B',
      hero: calc([
        { v: 'neighbour risk', k: nb.map(([n, v]) => `${n} ${v}`).join(' · '), step: 0 },
        { v: '(0.9 + 0.6 + 0.2) ÷ 3', k: '', step: 1 }, { op: '=', v: fmt(avg, 3), k: 'aggregate mᵥ', cls: 'ai', step: 1 },
        { v: `0.5 × ${self} + 0.5 × ${fmt(avg, 3)}`, k: 'update with its own 0.3', step: 2 }, { op: '=', v: fmt(upd, 3), k: 'new risk for Account B', cls: 'ok', tot: true, step: 2 },
      ], 'sm'),
      points: [{ t: 'Alone, B looked low-risk: 0.3', kind: 'data' }, { t: 'Its links raise it to 0.433', kind: 'fail', step: 2 }, { t: 'Real GNNs: vectors and learned weights', step: 3 }],
      notes: { time: '2 min', say: 'The 0.5 weights are fixed here for clarity; a GNN learns them.', explain: 'This average-then-mix is close to GraphSAGE’s mean aggregator. GAT replaces the plain average with learned attention weights, so a shared device can count more than a shared merchant.' },
    }));
  }
  NT.rows(({
    title: 'Where GNNs are used',
    cols: ['Application', 'Nodes and relationships'],
    rows: [['Banking fraud', 'accounts, devices, transactions'], ['Recommendation systems', 'users, products, interactions'], ['Infrastructure monitoring', 'services, dependencies, servers'], ['Cybersecurity', 'users, systems, connections'], ['Social networks', 'people and relationships'], ['Drug discovery', 'atoms and molecular bonds']],
    reveal: true, cls: 'compact',
    notes: { time: '2 min', say: 'If your data is naturally drawn as dots and lines, consider a GNN.', explain: 'Popular variants: GCN (graph convolutional network, fixed neighbour weights), GraphSAGE (samples neighbours, scales to huge graphs), GAT (graph attention: learns how much each neighbour matters).' },
  }));
  Deck.slide(ua({
    title: 'GNN: when to use it',
    use: ['Relations between items carry the signal', 'Fraud rings, recommendations, molecules', 'Node, edge or whole-graph prediction'],
    avoid: ['No meaningful links between examples', 'Tiny graphs: hand-made features do', 'Very deep stacks: over-smoothing'],
    famous: ['Pinterest PinSage recommendations', 'Google Maps arrival times', 'Drug discovery', 'Bank fraud-ring detection'],
    caption: 'Key intuition: a CNN learns from neighbouring pixels; a GNN learns from connected neighbours, even when the connections are irregular.',
    notes: { time: '1 min', say: 'Over-smoothing: after many rounds every node looks like the average, so GNNs are usually 2–4 layers deep.', next: 'Comparing two things.' },
  }));
})();

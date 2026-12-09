/* Node entry: load every math module into globalThis.NN (order matters for cross-references). */
['validate', 'scalar', 'vector', 'matrix', 'activation', 'loss', 'derivative', 'gradient', 'network', 'optimizer', 'statistics']
  .forEach((m) => require('./' + m + '.js'));
require('../data/houses.js');
require('../data/casestudy.js');
['01', '02', '02b', '03', '04', '05', '06', '07', '08', '09', '10', '10b', '11'].forEach((k) => { require('./part' + k + '.js'); require('../data/part' + k + '.js'); });
module.exports = globalThis.NN;

global.window = global;
require('../data/hanzi-graph.js');
require('../data/hanzi-decomposition.js');
require('../data/character-meanings.js');
require('../data/etymology.js');
require('../js/component-input.js');
const assert = require('assert');

const CI = global.ComponentInput;
assert.ok(CI.pinyinCount > 100);
const top = (query) => {
  const results = CI.search(query);
  return results.length ? results[0] : null;
};

assert.strictEqual(top('女 子').char, '好');
assert.deepStrictEqual(top('女 子').components, ['女', '子']);
assert.strictEqual(top('女子').char, '好');
assert.strictEqual(top('nv zi').char, '好');
assert.strictEqual(top('nǚ zǐ').char, '好');
assert.strictEqual(top('nv3 zi3').char, '好');
assert.strictEqual(top('nu:3 zi3').char, '好');
assert.strictEqual(top('nvzi').char, '好');
assert.strictEqual(top('女zi').char, '好');
assert.strictEqual(top('nv 子').char, '好');
assert.strictEqual(top('nv+zi').char, '好');

assert.strictEqual(top('nv ma').char, '妈');
assert.strictEqual(top('mu mu mu').char, '森');
assert.strictEqual(top('ri yue').char, '明');
assert.strictEqual(top('ren mu').char, '休');
assert.strictEqual(top('bu hao').char, '孬');
assert.strictEqual(top('shui ke').char, '河');
assert.deepStrictEqual(top('shui ke').components, ['氵', '可']);
assert.strictEqual(top('shui shui shui').char, '淼');
assert.ok(CI.search('mu mu').some((row) => row.char === '林'));
assert.strictEqual(top('huo huo huo').char, '焱');

// Single pinyin syllables must not hijack the ordinary pinyin search.
assert.deepStrictEqual(CI.search('hao'), []);
assert.deepStrictEqual(CI.search('xian'), []);
assert.deepStrictEqual(CI.search('thunder'), []);


console.log('component input checks passed.');

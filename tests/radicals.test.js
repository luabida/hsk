const assert = require('assert');
global.window = global;
require('../data/word-lexicon.js');
require('../data/character-meanings.js');
require('../data/hanzi-graph.js');
require('../js/hanzi-graph.js');
require('../data/hanzi-decomposition.js');
require('../js/radicals.js');

const R = global.Radicals;
assert.ok(R.radicalCount > 100, 'expected a substantial radical list');
assert.ok(R.characterCount > 500, 'expected many quiz characters');

assert.strictEqual(R.getRadicalForCharacter('河').glyph, '氵');
assert.strictEqual(R.getRadicalForCharacter('河').meaning, 'water');
assert.strictEqual(R.getRadicalForCharacter('好').glyph, '女');
assert.strictEqual(R.getRadicalForCharacter('好').meaning, 'woman');
assert.strictEqual(R.getRadicalForCharacter('时').glyph, '日');
assert.strictEqual(R.getRadicalForCharacter('想').glyph, '心');

const q = R.buildQuestion(null, () => 0.25);
assert.ok(q && q.char && q.radical);
assert.strictEqual(q.options.length, 4);
assert.strictEqual(new Set(q.options.map((o) => o.glyph)).size, 4);
assert.ok(q.options.some((o) => o.glyph === q.radical.glyph));
assert.strictEqual(R.checkAnswer(q, q.radical.glyph).correct, true);
const wrong = q.options.find((o) => o.glyph !== q.radical.glyph);
assert.strictEqual(R.checkAnswer(q, wrong.glyph).correct, false);

console.log('radical checks passed.');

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

const water = R.getRadical('氵');
assert.ok(water);
const cq = R.buildCharacterQuestion(water, null, () => 0.2);
assert.strictEqual(cq.mode, 'character');
assert.strictEqual(cq.radical.glyph, '氵');
assert.ok(water.examples.includes(cq.char));
assert.strictEqual(new Set(cq.options.map((o) => o.glyph)).size, 4);
assert.ok(cq.options.some((o) => o.glyph === '氵'));
assert.ok(
  cq.options
    .filter((o) => o.glyph !== '氵')
    .every((o) => o.meaning.toLowerCase() !== water.meaning.toLowerCase())
);
const cqExcluded = R.buildCharacterQuestion(water, cq.char, () => 0.2);
assert.notStrictEqual(cqExcluded.char, cq.char);

const rq = R.buildRadicalQuestion(water, null, () => 0.3);
assert.strictEqual(rq.mode, 'radical');
assert.ok(water.examples.includes(rq.char));
assert.strictEqual(rq.options.length, 4);
assert.strictEqual(new Set(rq.options).size, 4);
assert.ok(rq.options.includes(rq.char));
assert.strictEqual(R.checkAnswer(rq, rq.char).correct, true);
const wrongChar = rq.options.find((char) => char !== rq.char);
assert.strictEqual(R.checkAnswer(rq, wrongChar).correct, false);
assert.notStrictEqual(R.getRadicalForCharacter(wrongChar).glyph, '氵');

console.log('radical checks passed.');

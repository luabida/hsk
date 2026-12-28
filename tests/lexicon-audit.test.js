const assert = require('assert');
global.window = global;
require('../data/word-lexicon.js');
require('../data/dictionary-words.js');
require('../data/measure-words.js');
require('../js/sentence-analyzer.js');

const L = global.WORD_LEXICON;
const A = global.SentenceAnalyzer;
const words = Object.keys(L);
assert.ok(words.length > 10000, 'lexicon should contain the full HSK word list');

const VALID_ROLES = new Set([
  'noun', 'proper noun', 'place word', 'verb', 'auxiliary', 'pronoun',
  'adjective', 'adverb', 'classifier', 'numeral', 'preposition',
  'conjunction', 'particle', 'time word', 'locative', 'expression',
  'interjection', 'onomatopoeia', 'morpheme', 'prefix', 'suffix', 'unknown',
]);

const emptyPos = [];
const emptyTags = [];
const splitWords = [];
const unknownRoles = [];
const emptyMeanings = [];
const erhuaGlosses = [];
const invalidRoles = [];
const placeholderDefs = [];

for (const [word, row] of Object.entries(L)) {
  assert.ok(Array.isArray(row) && row.length >= 3, `bad row for ${word}`);
  const [, pos, definition] = row;
  if (!pos || !String(pos).trim()) emptyPos.push(word);
  if (!definition || !String(definition).trim()) emptyMeanings.push(word);
  else if (/^(?:erhua (?:variant|form)|see |variant of)/i.test(String(definition))) placeholderDefs.push([word, definition]);
  const tags = A.posTags(word);
  if (!tags.length) emptyTags.push(word);
  else if (tags.some((role) => !VALID_ROLES.has(role))) invalidRoles.push([word, tags]);

  const result = A.analyze(word);
  if (result.tokens.length !== 1 || result.tokens[0].text !== word) {
    splitWords.push([word, result.tokens.map((t) => t.text)]);
    continue;
  }
  const token = result.tokens[0];
  if (!token.role || token.role === 'unknown' || !VALID_ROLES.has(token.role)) {
    unknownRoles.push([word, token]);
  }
  if (!token.meaning || !String(token.meaning).trim()) {
    emptyMeanings.push(word);
  }
  if (/erhua (?:variant|form) of/i.test(token.meaning || '')) {
    erhuaGlosses.push([word, token.meaning]);
  }
}

assert.deepStrictEqual(emptyPos, [], 'every dictionary word needs a POS code');
assert.deepStrictEqual(emptyTags, [], 'every dictionary word needs mapped POS tags');
assert.deepStrictEqual(invalidRoles, [], 'all POS tags should map to valid roles');
assert.deepStrictEqual(splitWords, [], 'every dictionary word should stay intact');
assert.deepStrictEqual(unknownRoles, [], 'no dictionary word should get role unknown');
assert.deepStrictEqual(emptyMeanings, [], 'every word needs a non-empty gloss');
assert.deepStrictEqual(placeholderDefs, [], 'definitions should contain real meanings, not cross-reference placeholders');
assert.deepStrictEqual(erhuaGlosses, [], 'erhua words should show the real meaning, not the reference');

// Contextual glosses for multi-role dictionary entries.
const gloss = (w) => A.analyze(w).tokens[0];
assert.deepStrictEqual([gloss('日').role, gloss('日').meaning], ['time word', 'day']);
assert.deepStrictEqual([gloss('月').role, gloss('月').meaning], ['time word', 'month']);
assert.deepStrictEqual([gloss('年').role, gloss('年').meaning], ['time word', 'year']);
assert.deepStrictEqual([gloss('分').role, gloss('分').meaning], ['time word', 'minute (of the hour)']);
assert.deepStrictEqual([gloss('周').role, gloss('周').meaning], ['time word', 'week']);
assert.deepStrictEqual([gloss('车').role, gloss('车').meaning], ['noun', 'vehicle']);
assert.strictEqual(gloss('出').role, 'verb');
assert.ok(/^to go out/.test(gloss('出').meaning));
assert.deepStrictEqual([gloss('本').role, gloss('本').meaning], ['pronoun', 'this / current']);
assert.strictEqual(gloss('漂').role, 'verb');
assert.ok(/^to float/.test(gloss('漂').meaning));
assert.strictEqual(gloss('利害').role, 'noun');
assert.ok(/gains and losses|pros and cons/.test(gloss('利害').meaning));
assert.deepStrictEqual([gloss('女孩儿').role, gloss('女孩儿').meaning], ['noun', 'girl']);
assert.deepStrictEqual([gloss('日出').role, gloss('日出').meaning], ['noun', 'sunrise']);

// Compound segmentation should keep fixed words together.
assert.deepStrictEqual(
  A.analyze('我们去海边看日出。').tokens.map((t) => [t.text, t.role]),
  [
    ['我们', 'pronoun'],
    ['去', 'verb'],
    ['海边', 'place word'],
    ['看', 'verb'],
    ['日出', 'noun'],
  ]
);
assert.strictEqual(A.analyze('他看了一出戏。').tokens.find((t) => t.text === '出').role, 'classifier');

const extraWords = global.DICTIONARY_WORDS || {};
assert.ok(Object.keys(extraWords).length > 90000, 'extended CC-CEDICT word index should be present');
for (const sample of ['把守', '把戏', '拖把', '扫把', '火把', '把脉', '门把手']) {
  assert.ok(Array.isArray(extraWords[sample]) && extraWords[sample][1], 'missing extended word ' + sample);
}

console.log(`lexicon audit passed for ${words.length} dictionary words.`);

const assert = require('assert');
global.window = global;
require('../data/word-lexicon.js');
require('../data/measure-words.js');
require('../js/sentence-analyzer.js');

const A = global.SentenceAnalyzer;

function roles(sentence) {
  return A.analyze(sentence).tokens.map((t) => [t.text, t.role]);
}

assert.deepStrictEqual(roles('我喜欢吃苹果。'), [
  ['我', 'pronoun'],
  ['喜欢', 'verb'],
  ['吃', 'verb'],
  ['苹果', 'noun'],
]);
const like = A.analyze('我喜欢吃苹果。');
assert.strictEqual(like.tokens[1].meaning, 'to like');
assert.strictEqual(like.tokens[3].meaning, 'apple');

assert.deepStrictEqual(roles('桌子上有一本书。'), [
  ['桌子', 'noun'],
  ['上', 'locative'],
  ['有', 'verb'],
  ['一', 'numeral'],
  ['本', 'classifier'],
  ['书', 'noun'],
]);
const book = A.analyze('桌子上有一本书。');
assert.strictEqual(book.tokens[4].meaning, 'classifier for books / volumes');

assert.deepStrictEqual(roles('他是我的好朋友。'), [
  ['他', 'pronoun'],
  ['是', 'verb'],
  ['我', 'pronoun'],
  ['的', 'particle'],
  ['好', 'adjective'],
  ['朋友', 'noun'],
]);

const library = A.analyze('我昨天在图书馆看了一本书。').tokens;
assert.deepStrictEqual(library.map((t) => t.role), [
  'pronoun',
  'time word',
  'preposition',
  'noun',
  'verb',
  'particle',
  'numeral',
  'classifier',
  'noun',
]);
assert.strictEqual(library[2].meaning, 'at / in / on');

const homework = A.analyze('她正在家里做作业呢。').tokens;
assert.strictEqual(homework.find((t) => t.text === '正在').role, 'adverb');
assert.strictEqual(homework.find((t) => t.text === '作业').role, 'noun');
assert.strictEqual(homework.find((t) => t.text === '作业').meaning, 'homework / school assignment');
assert.strictEqual(homework.find((t) => t.text === '呢').role, 'particle');

const animals = A.analyze('我有一只猫和两条狗。').tokens;
assert.strictEqual(animals.find((t) => t.text === '只').role, 'classifier');
assert.strictEqual(animals.find((t) => t.text === '猫').role, 'noun');
assert.strictEqual(animals.find((t) => t.text === '条').role, 'classifier');
assert.strictEqual(animals.find((t) => t.text === '和').role, 'conjunction');

const sunrise = A.analyze('我们去海边看日出。').tokens;
assert.deepStrictEqual(sunrise.map((t) => [t.text, t.role]), [
  ['我们', 'pronoun'],
  ['去', 'verb'],
  ['海边', 'place word'],
  ['看', 'verb'],
  ['日出', 'noun'],
]);
assert.strictEqual(sunrise[4].meaning, 'sunrise');

const play = A.analyze('他看了一出戏。').tokens;
assert.strictEqual(play.find((t) => t.text === '出').role, 'classifier');

const daily = A.analyze('他每天骑自行车去上班。').tokens;
assert.strictEqual(daily.find((t) => t.text === '每天').role, 'time word');
assert.strictEqual(daily.find((t) => t.text === '上班').role, 'verb');

assert.deepStrictEqual(
  A.analyze('我用 iPhone 15 看 3 本书。').tokens.map((t) => t.text),
  ['我', '用', '看', '本', '书']
);
const clock = A.analyze('现在几点钟？').tokens;
assert.deepStrictEqual(clock.map((t) => [t.text, t.role]), [
  ['现在', 'time word'],
  ['几', 'pronoun'],
  ['点', 'time word'],
  ['钟', 'suffix'],
]);
assert.strictEqual(clock[0].meaning, 'now');
assert.strictEqual(clock[3].meaning, 'suffix after 点 in clock time (几点钟 = what time)');
assert.deepStrictEqual(A.analyze('钟').tokens[0], {
  text: '钟',
  pinyin: 'zhōng',
  role: 'noun',
  meaning: 'clock; bell; time',
  known: true,
});

assert.strictEqual(A.analyze('我很好的。').tokens.length, 4);
assert.ok(A.analyze('我𠀀很好。').tokens.some((t) => t.role === 'unknown'));

console.log('sentence analyzer checks passed.');

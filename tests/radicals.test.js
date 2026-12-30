const assert = require('assert');
global.window = global;
require('../data/word-lexicon.js');
require('../data/measure-words.js');
require('../js/measure-words.js');
require('../data/character-meanings.js');
require('../data/etymology.js');
require('../data/etymology-logic.js');
require('../data/etymology-mnemonics.js');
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

const river = R.getStructure('河');
assert.ok(river);
assert.strictEqual(river.decodable, true);
assert.strictEqual(river.semanticComponents[0].glyph, '氵');
assert.strictEqual(river.soundComponents[0].glyph, '可');
assert.strictEqual(river.radicalRole, 'meaning');
const arrive = R.getStructure('到');
assert.ok(arrive);
assert.strictEqual(arrive.radicalRole, 'sound');
assert.strictEqual(arrive.semanticComponents[0].glyph, '至');
const good = R.getStructure('好');
assert.ok(good);
assert.strictEqual(good.decodable, false);

const dq = R.buildDecodeQuestion(water, null, () => 0.4);
assert.ok(dq);
assert.strictEqual(dq.mode, 'decode');
assert.ok(dq.options.includes('氵'));
assert.ok(dq.options.length === 4);
assert.ok(water.examples.includes(dq.char));
assert.strictEqual(R.checkAnswer(dq, dq.correct).correct, true);
const wrongComponent = dq.options.find((glyph) => glyph !== dq.correct);
assert.strictEqual(R.checkAnswer(dq, wrongComponent).correct, false);

const board = R.buildDecodeBoard(water, null, () => 0.3);
assert.ok(board);
assert.ok(water.examples.includes(board.char));
assert.strictEqual(board.meaningComponent.glyph, '氵');
assert.ok(board.soundComponent.glyph && board.soundComponent.glyph !== '氵');
assert.ok(board.tiles.length >= 4);
assert.strictEqual(new Set(board.tiles.map((tile) => tile.glyph)).size, board.tiles.length);
const meaningTile = board.tiles.find((tile) => tile.glyph === '氵');
const soundTile = board.tiles.find(
  (tile) => tile.glyph === board.soundComponent.glyph
);
assert.ok(meaningTile && meaningTile.isActual && meaningTile.role === 'meaning');
assert.ok(soundTile && soundTile.isActual && soundTile.role === 'sound');
assert.ok(board.tiles.some((tile) => !tile.isActual));

assert.strictEqual(R.getContext('书').text, '一本书');
assert.strictEqual(R.getContext('张').text, '开张');
assert.strictEqual(R.getContext('张').pinyin, 'kāizhāng');
assert.ok(R.getContext('俗').definition.length > 0);
assert.strictEqual(R.getContext('渡').text, '渡过');
const sellContext = R.getContext('卖');
assert.ok(sellContext && sellContext.text.includes('卖'));
assert.strictEqual(R.getStructure('卖').decodable, false);
const enough = R.getStructure('够');
assert.ok(enough && enough.logic.includes('多') && enough.logic.includes('句'));
assert.ok(enough.mnemonic && enough.mnemonic.includes('enough'));
const ring = R.getStructure('环');
assert.ok(ring);
assert.strictEqual(ring.decodable, false);
assert.strictEqual(ring.soundShortcut, true);
assert.strictEqual(ring.semanticComponents[0].meaning, 'jade');
assert.strictEqual(ring.soundComponents[0].glyph, '睘');
assert.strictEqual(R.getStructure('珠').semanticComponents[0].meaning, 'jade');
const waterExamples = R.getMeaningExamples('氵', '河', 3);
assert.ok(waterExamples.length >= 2);
assert.ok(waterExamples.every((item) => item.char !== '河' && item.char !== '氵'));
for (const type of ['blind', 'unseen', 'sound', 'swap']) {
  const check = R.buildFamilyCheck('河', () => 0.2, type);
  if (!check) continue;
  assert.strictEqual(check.type, type);
  assert.ok(check.options.length >= 2);
  if (type === 'unseen') {
    assert.ok(check.options.some((item) => item.label === check.correct));
  } else {
    assert.ok(check.options.some((item) => item.char === check.correct));
    assert.strictEqual(
      new Set(check.options.map((item) => item.char)).size,
      check.options.length
    );
  }
}
const blindCheck = R.buildFamilyCheck('河', () => 0.2, 'blind');
assert.ok(blindCheck && blindCheck.type === 'blind');
assert.strictEqual(blindCheck.component.glyph, '氵');
const unseenCheck = R.buildFamilyCheck('河', () => 0.2, 'unseen');
assert.ok(unseenCheck && unseenCheck.type === 'unseen');
assert.strictEqual(unseenCheck.word.char.length, 1);

const families = R.listSoundFamilies();
assert.ok(families.length > 20);
const qing = families.find((family) => family.glyph === '青');
assert.ok(qing);
assert.ok(qing.chars.includes('清'));
assert.ok(qing.chars.includes('请'));
assert.ok(qing.chars.includes('情'));

console.log('radical checks passed.');

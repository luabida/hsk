const assert = require('assert');
global.window = global;
require('../data/wubi-layout.js');
require('../js/wubi.js');
require('../js/i18n.js');

const W = global.Wubi;
assert.strictEqual(W.version, 86);
assert.strictEqual(W.keyCount, 25);
assert.ok(W.rootCount > 120, 'expected a substantial root list');
assert.strictEqual(W.listZones().length, 5);
assert.ok(W.listZones().every((zone) => zone.stroke && zone.zh));
assert.deepStrictEqual(W.rows()[0], 'QWERTYUIOP'.split(''));
assert.ok(W.rows()[2].includes('Z'));

const s = W.getKey('s');
assert.ok(s);
assert.strictEqual(s.letter, 'S');
assert.strictEqual(s.code, '14');
assert.strictEqual(s.zone, 1);
assert.ok(s.roots.includes('木'));
assert.strictEqual(W.getKeyForRoot('木').letter, 'S');
assert.strictEqual(W.getKeyForRoot('女').letter, 'V');
assert.strictEqual(W.getKeyForRoot('水').letter, 'I');
assert.strictEqual(W.getKeyForRoot('氵').letter, 'I');
assert.strictEqual(W.getKeyForRoot('金').letter, 'Q');
assert.strictEqual(W.getKeyForRoot('讠').letter, 'Y');
assert.strictEqual(W.getKeyForRoot('忄').letter, 'N');
assert.strictEqual(W.getKeyForRoot('亻').letter, 'W');
assert.strictEqual(W.getKeyForRoot('Z'), null);
assert.strictEqual(W.getKey('Z'), null);

for (const key of W.listKeys()) {
  assert.ok(key.zone >= 1 && key.zone <= 5, key.letter + ' zone');
  assert.strictEqual(key.code.charAt(0), String(key.zone));
  assert.ok(key.roots.length > 0, key.letter + ' roots');
  assert.ok(key.mnemonic.length > 0, key.letter + ' mnemonic');
}

const rq = W.buildQuestion('rootToKey', null, () => 0.25);
assert.strictEqual(rq.mode, 'rootToKey');
assert.ok(rq.root && rq.key);
assert.strictEqual(W.getKeyForRoot(rq.root).letter, rq.key.letter);
assert.strictEqual(W.checkAnswer(rq, rq.key.letter).correct, true);
assert.strictEqual(
  W.checkAnswer(rq, rq.key.letter.toLowerCase()).correct,
  true
);
const wrongLetter = W.listKeys().find(
  (key) => key.letter !== rq.key.letter
).letter;
assert.strictEqual(W.checkAnswer(rq, wrongLetter).correct, false);

const excluded = W.buildQuestion(
  'rootToKey',
  { excludeGlyph: rq.root },
  () => 0
);
assert.notStrictEqual(excluded.root, rq.root);

const kq = W.buildQuestion('keyToRoot', null, () => 0.4);
assert.strictEqual(kq.mode, 'keyToRoot');
assert.strictEqual(kq.options.length, 4);
assert.strictEqual(new Set(kq.options).size, 4);
assert.ok(kq.options.includes(kq.root));
assert.ok(kq.key.roots.includes(kq.root));
assert.strictEqual(W.checkAnswer(kq, kq.root).correct, true);
const wrongRoot = kq.options.find((glyph) => glyph !== kq.root);
assert.ok(W.getKeyForRoot(wrongRoot).letter !== kq.key.letter);
assert.strictEqual(W.checkAnswer(kq, wrongRoot).correct, false);

const excludedKey = W.buildQuestion(
  'keyToRoot',
  { excludeKey: kq.key.letter },
  () => 0
);
assert.notStrictEqual(excludedKey.key.letter, kq.key.letter);
assert.strictEqual(W.describeKey('S'), 'S 14 · 木 丁 西 覀');

global.I18N.setLanguage('pt-BR');
assert.strictEqual(global.I18N.t('Root → key'), 'Raiz → tecla');
assert.strictEqual(global.I18N.t('Wubi 86 keyboard layout'), 'Layout do teclado Wubi 86');
global.I18N.setLanguage('en');

console.log('wubi checks passed.');

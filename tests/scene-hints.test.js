const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const context = { console };
context.window = context;
context.globalThis = context;
vm.createContext(context);
vm.runInContext(
  fs.readFileSync('data/scene-hints.js', 'utf8'),
  context
);

const hints = context.SCENE_HINTS;
assert.ok(hints && hints.version === 1);
assert.ok(Object.keys(hints.actors).length >= 55);
assert.ok(Object.keys(hints.sets).length >= 13);
assert.ok(Object.keys(hints.props).length >= 200);

const standardInitials = [
  'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h',
  'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w', '∅',
];
for (const initial of standardInitials) {
  const alias = hints.actorAliases && hints.actorAliases[initial];
  assert.ok(
    typeof hints.actors[initial] === 'string' ||
      (alias && typeof hints.actors[alias] === 'string'),
    'missing actor hint for ' + initial
  );
}

const standardFinals = [
  '∅', 'a', 'o', 'e', 'i', 'u', 'ü', 'ai', 'ei', 'ui', 'ao', 'ou',
  'iu', 'ie', 'ue', 'üe', 'er', 'an', 'en', 'in', 'un', 'ün', 'ang',
  'eng', 'ing', 'ong', 'ia', 'iao', 'ian', 'iang', 'iong', 'ua', 'uo',
  'uai', 'uan', 'uang', 'ueng', 'g',
];
for (const final of standardFinals) {
  const base = hints.setFinalAliases[final];
  assert.ok(base && hints.sets[base], 'missing set hint for ' + final);
  assert.ok(hints.sets[base].en && hints.sets[base].pt, 'incomplete set hint for ' + final);
}

for (const [component, prop] of Object.entries(hints.props)) {
  assert.ok(prop.en, 'missing English prop for ' + component);
  assert.ok(prop.pt, 'missing Portuguese prop for ' + component);
}

assert.strictEqual(hints.actors['b'], 'Brad Pitt');
assert.strictEqual(hints.actors.zh, 'Joe Biden');
assert.strictEqual(hints.actors['∅'], 'Jackie Chan');
assert.strictEqual(hints.sets['∅'].pt, 'Casa da infância, Bonn');
assert.strictEqual(hints.props['女'].en, 'Red dress');
assert.strictEqual(hints.props['女'].pt, 'Vestido vermelho');
assert.strictEqual(hints.props['口'].pt, 'Megafone');

console.log('scene hint checks passed.');

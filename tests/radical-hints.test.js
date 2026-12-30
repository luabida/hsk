const assert = require('assert');
const fs = require('fs');
const path = require('path');
global.window = global;
require('../data/radical-hints.js');
const hints = global.RADICAL_HINTS;
assert.ok(hints && Object.keys(hints).length > 50, 'expected radical hints');
for (const glyph of ['亻', '氵', '扌', '忄', '讠', '艹', '宀', '辶', '疒', '王', '木', '火']) {
  assert.ok(hints[glyph], 'missing hint for ' + glyph);
  assert.ok(hints[glyph].position, 'missing position for ' + glyph);
  assert.ok(
    fs.existsSync(path.join(__dirname, '..', hints[glyph].icon)),
    'missing icon for ' + glyph
  );
}
assert.strictEqual(hints['亻'].position, 'left');
assert.strictEqual(hints['艹'].position, 'top');
assert.strictEqual(hints['辶'].position, 'bottom-left');
assert.strictEqual(hints['疒'].position, 'top-left');
console.log('radical hint checks passed.');

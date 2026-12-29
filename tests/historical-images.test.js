const assert = require('assert');
const fs = require('fs');
const path = require('path');
global.window = global;
require('../data/historical-images.js');
const data = global.HANZI_HISTORICAL_IMAGES;

assert.ok(data && Object.keys(data).length > 300, 'expected historical image data');
for (const char of ['河', '张', '路', '钟']) {
  assert.ok(Array.isArray(data[char]) && data[char].length, char + ' should have forms');
  for (const item of data[char]) {
    assert.ok(item.type && item.src, 'entry must include type and src');
    assert.ok(
      fs.existsSync(path.join(__dirname, '..', item.src)),
      'missing image file: ' + item.src
    );
  }
}
const types = new Set();
for (const items of Object.values(data)) {
  for (const item of items) types.add(item.type);
}
for (const expected of ['Oracle', 'Bronze', 'Seal', 'Clerical']) {
  assert.ok(types.has(expected), 'missing historical type ' + expected);
}
console.log('historical image checks passed.');

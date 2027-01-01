const assert = require('assert');
const fs = require('fs');
const path = require('path');

global.window = global;
require('../js/data-loader.js');

const DL = global.DataLoader;
assert.ok(DL);
assert.ok(DL.groups.includes('dictionary'));
assert.ok(DL.groups.includes('radicals'));
assert.ok(DL.groups.includes('adverbs'));
assert.ok(DL.groups.includes('mood'));

for (const sources of Object.values(DL.sources)) {
  for (const src of sources) {
    assert.ok(
      fs.existsSync(path.join(__dirname, '..', src)),
      'missing lazy data script: ' + src
    );
  }
}

assert.strictEqual(DL.isReady('adverbs'), false);
global.ADVERB_REGISTRY = {};
assert.strictEqual(DL.isReady('adverbs'), true);

assert.strictEqual(DL.isReady('mood'), false);
global.MOOD_FRAMES_DATA = {};
assert.strictEqual(DL.isReady('mood'), true);

assert.strictEqual(DL.isReady('dictionary'), false);
global.DICTIONARY_WORDS = {};
global.HANZI_ETYMOLOGY = {};
global.HANZI_DECOMPOSITION_DATA = {};
global.HANZI_HISTORICAL_IMAGES = {};
assert.strictEqual(DL.isReady('dictionary'), true);
assert.strictEqual(DL.isReady('radicals'), true);

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
assert.ok(html.includes('src="js/data-loader.js"'));
assert.ok(!html.includes('src="data/dictionary-words.js"'));
assert.ok(!html.includes('src="data/adverb-registry.js"'));
assert.ok(!html.includes('src="data/mood-frames.js"'));
assert.ok(!html.includes('src="data/etymology.js"'));
assert.ok(!html.includes('src="data/hanzi-decomposition.js"'));
assert.ok(!html.includes('src="data/historical-images.js"'));

console.log('data loader checks passed.');

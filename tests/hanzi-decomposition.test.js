const assert = require('node:assert/strict');

require('../data/hanzi-decomposition.js');
require('../js/hanzi-decomposition.js');

const decomposition = globalThis.HanziDecomposition;

function test(name, fn) {
  try {
    fn();
    console.log('ok - ' + name);
  } catch (error) {
    console.error('not ok - ' + name);
    throw error;
  }
}

test('indexes decomposition data for every graph character', () => {
  assert.equal(decomposition.size, 10934);
  assert.equal(decomposition.version, 1);
  assert.match(decomposition.source, /HanziJS/);
  assert.match(decomposition.source, /Unihan/);
  assert.equal(decomposition.has('霹'), true);
  assert.equal(decomposition.has('爱'), true);
  assert.equal(decomposition.has('missing'), false);
  assert.equal(decomposition.get('missing'), null);
});

test('returns the primitive breakdown tree', () => {
  assert.deepEqual(decomposition.treeOf('霹'), [
    '霹',
    ['雨'],
    [
      '辟',
      ['𡰪', ['尸'], ['口']],
      ['辛', ['立', ['亠'], ['䒑']], ['十']],
    ],
  ]);
  assert.deepEqual(decomposition.treeOf('想'), [
    '想',
    ['相', ['木'], ['目']],
    ['心'],
  ]);
  assert.deepEqual(decomposition.treeOf('爱'), [
    '爱',
    ['爫'],
    ['冖'],
    ['友', ['𠂇'], ['又']],
  ]);
  assert.deepEqual(decomposition.treeOf('雨'), ['雨']);
  assert.deepEqual(decomposition.treeOf('师'), ['师', [''], ['帀']]);
  assert.equal(decomposition.treeOf('missing'), null);
});

test('returns graphical stroke decomposition', () => {
  assert.deepEqual(decomposition.graphicalOf('霹'), [
    '一',
    '冂',
    '丨',
    '丶',
    '㇀',
    '冫',
    '丨',
    'コ',
    '口',
    '一',
    '丶',
    '丷',
    '一',
    '一',
    '丨',
  ]);
  assert.deepEqual(decomposition.graphicalOf('雨'), ['一', '冂', '丨', '丶', '㇀', '冫']);
  assert.equal(decomposition.graphicalOf('missing'), null);
});

test('returns radical and phonetic badges', () => {
  assert.deepEqual(decomposition.radicalOf('霹'), {
    number: 173,
    glyph: '雨',
    meaning: 'rain',
  });
  assert.deepEqual(decomposition.radicalOf('愛'), {
    number: 61,
    glyph: '心',
    meaning: 'heart',
  });
  assert.deepEqual(decomposition.radicalOf('院'), {
    number: 170,
    glyph: '阝',
    meaning: 'mound/dam',
  });
  assert.deepEqual(decomposition.phoneticsOf('霹'), {
    辟: ['pì', 2],
    立: ['lì', 4],
  });
  assert.deepEqual(decomposition.phoneticsOf('雨'), null);
  assert.equal(decomposition.radicalOf('missing'), null);
  assert.equal(decomposition.phoneticsOf('missing'), null);
});

console.log('Hanzi decomposition checks passed.');

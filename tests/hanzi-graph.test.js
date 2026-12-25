const assert = require('node:assert/strict');

require('../data/hanzi-graph.js');
require('../js/hanzi-graph.js');

const graph = globalThis.HanziGraph;

function test(name, fn) {
  try {
    fn();
    console.log('ok - ' + name);
  } catch (error) {
    console.error('not ok - ' + name);
    throw error;
  }
}

test('indexes at least the top 5000 characters', () => {
  assert.ok(graph.size >= 5000);
  assert.equal(graph.size, 10934);
  assert.equal(graph.frequencyCount, 7143);
  assert.equal(graph.traditionalCount, 3280);
  assert.equal(graph.supplementCount, 511);
  assert.equal(graph.characters.length, graph.size);
  assert.equal(graph.version, 1);
  assert.match(graph.source, /HanziJS/);
  assert.match(graph.source, /CC-CEDICT/);
});

test('tracks frequency ranks', () => {
  assert.equal(graph.rankOf('的'), 1);
  assert.equal(graph.rankOf('女'), 224);
  assert.equal(graph.rankOf('好'), 82);
  assert.equal(graph.rankOf('愛'), 394);
  assert.equal(graph.rankOf('媽'), 750);
  assert.equal(graph.rankOf('missing'), null);
  assert.equal(graph.has('好'), true);
  assert.equal(graph.has('愛'), true);
  assert.equal(graph.has('旡'), true);
  assert.equal(graph.rankOf('旡'), null);
  assert.equal(graph.has('missing'), false);
});

test('exposes character decompositions', () => {
  assert.deepEqual(graph.componentsOf('好'), ['女', '子']);
  assert.deepEqual(graph.componentsOf('好', 'direct'), ['女', '子']);
  assert.deepEqual(graph.componentsOf('院', 'direct'), ['阝', '完']);
  assert.deepEqual(graph.componentsOf('院', 'primitive'), ['阝', '宀', '二', '儿']);
  assert.deepEqual(new Set(graph.componentsOf('院', 'all')), new Set(['阝', '完', '宀', '元', '二', '儿']));
  assert.deepEqual(graph.componentsOf('爱', 'direct'), ['爫', '冖', '友']);
  assert.deepEqual(graph.componentsOf('爱', 'primitive'), ['爫', '冖', '𠂇', '又']);
  assert.deepEqual(graph.componentsOf('愛', 'direct'), ['爫', '冖', '心', '夂']);
  assert.deepEqual(graph.componentsOf('媽', 'direct'), ['女', '馬']);
  assert.deepEqual(graph.componentsOf('女', 'primitive'), ['女']);
  assert.deepEqual(graph.componentsOf('女', 'direct'), []);
  assert.equal(graph.componentsOf('missing'), null);
  assert.throws(() => graph.componentsOf('好', 'bad'), TypeError);
  assert.deepEqual(graph.get('好'), {
    character: '好',
    rank: 82,
    direct: ['女', '子'],
    primitive: ['女', '子'],
    all: ['女', '子'],
  });
  assert.equal(graph.get('missing'), null);
});

test('combines components into known ideograms', () => {
  assert.deepEqual(graph.combine(['女', '子']), ['好']);
  assert.deepEqual(graph.combine('女', '马'), ['妈']);
  assert.deepEqual(graph.combine('女', '馬'), ['媽']);
  assert.deepEqual(graph.combine('女子'), ['好']);
  assert.deepEqual(graph.combine(['木', '木', '木']), ['森']);
  assert.ok(graph.combine(['口', '口', '口']).includes('品'));
  assert.deepEqual(graph.combine(['白', '勺']), ['的']);
  assert.deepEqual(graph.combine(['日', '月']), ['明']);
  assert.deepEqual(graph.combine(['月', '日']), ['明']);
  assert.deepEqual(graph.combine(['父', '巴'], { mode: 'direct' }), ['爸']);
  assert.deepEqual(graph.combine(['父', '巴'], { mode: 'primitive' }), []);
  assert.deepEqual(graph.combine(['阝', '完'], { mode: 'direct' }), ['院']);
  assert.deepEqual(graph.combine(['阝', '宀', '二', '儿'], { mode: 'primitive' }), ['院']);
  assert.deepEqual(graph.combine(['阝', '宀', '二', '儿']), ['院']);
});

test('returns all characters when a component hash collides', () => {
  const matches = graph.combine(['口', '十']);
  assert.ok(matches.includes('古'));
  assert.ok(matches.includes('叶'));
  assert.ok(matches.length >= 2);
});

test('handles empty and unknown component inputs', () => {
  assert.deepEqual(graph.combine([]), []);
  assert.deepEqual(graph.combine(['女']), []);
  assert.deepEqual(graph.combine(['unknown', 'parts']), []);
  assert.equal(graph.combineKey(['女', '子']), graph.combineKey(['子', '女']));
  assert.throws(() => graph.combine(['女', '子'], { mode: 'bad' }), TypeError);
});

test('counts the ideograms containing a compositor', () => {
  const women = graph.charactersWithComponent('女');
  const womenStats = graph.componentStats('女');
  assert.equal(women.length, 317);
  assert.equal(graph.componentCount('女'), 317);
  assert.equal(womenStats.count, 317);
  assert.deepEqual(womenStats.characters, women);
  assert.ok(women.includes('好'));
  assert.ok(women.includes('妈'));
  assert.ok(women.includes('媽'));
  assert.ok(women.includes('楼'));
  assert.ok(!women.includes('女'));
  assert.equal(graph.componentCount('女', { includeSelf: true }), 318);
  assert.equal(graph.componentCount('口'), 2081);
  assert.equal(graph.componentCount('木'), 637);
  assert.equal(graph.componentCount('木', { includeSelf: true }), 638);
  assert.equal(graph.componentCount('missing'), 0);
  assert.deepEqual(graph.charactersWithComponent('missing'), []);
});

test('counts only direct components when recursive is false', () => {
  const direct = graph.charactersWithComponent('女', { recursive: false });
  assert.equal(direct.length, 193);
  assert.equal(graph.componentCount('女', { recursive: false }), direct.length);
  assert.ok(direct.includes('好'));
  assert.ok(direct.includes('妈'));
  assert.ok(direct.includes('媽'));
  assert.ok(!direct.includes('楼'));
  assert.ok(graph.charactersWithComponent('女').includes('楼'));
});

test('lists the most-used compositors', () => {
  const top = graph.topComponents(5);
  assert.equal(top.length, 5);
  assert.deepEqual(top[0], { component: '口', count: 2081 });
  assert.deepEqual(
    top.map((row) => row.component),
    ['口', '一', '八', '艹', '亠']
  );
  assert.equal(graph.topComponents(1, { recursive: false }).length, 1);
});

console.log('Hanzi graph checks passed.');

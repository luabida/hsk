const assert = require('node:assert/strict');

require('../data/adverb-registry.js');
require('../data/adverbs.js');
require('../js/adverb-builder.js');

const builderApi = globalThis.AdverbBuilder;

function test(name, fn) {
  try {
    fn();
    console.log('ok - ' + name);
  } catch (error) {
    console.error('not ok - ' + name);
    throw error;
  }
}

test('loads the comprehensive registry and builder set', () => {
  assert.equal(builderApi.version, 1);
  assert.equal(builderApi.registryVersion, 1);
  assert.equal(builderApi.adverbCount, 3485);
  assert.equal(builderApi.builderCount, 34);
  assert.equal(builderApi.variantCount, 502);
  assert.equal(builderApi.listGroups().length, 9);
  assert.equal(builderApi.listAdverbs().length, 3485);
  assert.equal(builderApi.listBuilders().length, 34);
});

test('adverbs and builders have unique ids and valid facets', () => {
  const adverbIds = new Set();
  const adverbForms = new Set();
  const groupIds = new Set(builderApi.listGroups().map((g) => g.id));
  for (const adverb of builderApi.listAdverbs()) {
    assert.ok(adverb.id);
    assert.ok(adverb.zh);
    assert.ok(!adverbIds.has(adverb.id), 'duplicate adverb id ' + adverb.id);
    assert.ok(!adverbForms.has(adverb.zh), 'duplicate adverb form ' + adverb.zh);
    assert.ok(groupIds.has(adverb.group));
    assert.ok(adverb.meaning);
    assert.ok(Array.isArray(adverb.categories) && adverb.categories.length);
    assert.ok(Array.isArray(adverb.positions) && adverb.positions.length);
    assert.ok(Array.isArray(adverb.sources));
    assert.ok(['core', 'hsk', 'extended'].includes(adverb.register));
    adverbIds.add(adverb.id);
    adverbForms.add(adverb.zh);
  }

  const builderIds = new Set();
  for (const builder of builderApi.listBuilders()) {
    assert.ok(builder.id);
    assert.ok(builder.verb);
    assert.ok(builder.referenceZh);
    assert.ok(groupIds.has(builder.category), 'unknown builder category ' + builder.category);
    assert.ok(builder.categoryLabel);
    assert.ok(!builderIds.has(builder.id), 'duplicate builder ' + builder.id);
    builderIds.add(builder.id);
    const variantAdverbs = new Set();
    for (const variant of builder.variants) {
      assert.ok(variant.advId);
      assert.ok(variant.adverb.zh);
      assert.ok(variant.en);
      assert.ok(!variantAdverbs.has(variant.advId));
      variantAdverbs.add(variant.advId);
    }
  }
});

test('every variant changes only the adverb token', () => {
  for (const builder of builderApi.listBuilders()) {
    const tokens = builder.tokens;
    for (const variant of builder.variants) {
      const before = tokens.slice(0, variant.insertAt).join('');
      const after = tokens.slice(variant.insertAt).join('');
      assert.equal(
        variant.zh,
        before + variant.adverb.zh + after,
        'unexpected change in ' + variant.id
      );
      assert.equal(
        variant.zh.slice(0, before.length) +
          variant.zh.slice(before.length + variant.adverb.zh.length),
        builder.referenceZh,
        'non-adverb text changed in ' + variant.id
      );
      assert.equal(
        variant.referenceZh,
        builder.tokens.join(''),
        'reference mismatch in ' + variant.id
      );
    }
  }
});

test('adverb movement preserves the fixed tokens', () => {
  const arrive = builderApi.getBuilder('attitude-arrive');
  const suddenly = arrive.variants.find((v) => v.advId === 'turan');
  const yuanlai = arrive.variants.find((v) => v.advId === 'yuanlai');
  const xinghao = arrive.variants.find((v) => v.advId === 'xinghao');
  assert.equal(suddenly.zh, '他昨天突然来了。');
  assert.equal(yuanlai.zh, '原来他昨天来了。');
  assert.equal(xinghao.zh, '幸好他昨天来了。');
  assert.equal(suddenly.insertAt, 2);
  assert.equal(yuanlai.insertAt, 0);
  assert.equal(xinghao.insertAt, 0);
  assert.equal(arrive.referenceZh, '他昨天来了。');
});

test('covers every curated adverb except the paired construction', () => {
  const used = new Set();
  for (const builder of builderApi.listBuilders()) {
    for (const variant of builder.variants) used.add(variant.advId);
  }
  const covered = builderApi.listAdverbs().filter((a) => a.builderCovered);
  assert.equal(covered.length, 117);
  const usedCurated = builderApi
    .listAdverbs()
    .filter((a) => a.register === 'core' && used.has(a.id))
    .map((a) => a.zh);
  assert.equal(usedCurated.length, 117);
  const allCurated = builderApi.listAdverbs().filter((a) => a.register === 'core');
  assert.equal(allCurated.length, 118);
  assert.ok(!used.has('yueyue'));
  assert.ok(allCurated.some((a) => a.zh === '越…越…'));
});

test('registry includes curated, HSK and extended adverbs with facets', () => {
  const adverbs = builderApi.listAdverbs();
  const byForm = new Map(adverbs.map((a) => [a.zh, a]));
  assert.equal(adverbs.filter((a) => a.register === 'core').length, 118);
  assert.equal(adverbs.filter((a) => a.register === 'hsk').length, 355);
  assert.equal(adverbs.filter((a) => a.register === 'extended').length, 3012);
  for (const form of ['已经', '一定', '始终', '逐渐', '往往', '似乎']) {
    assert.ok(byForm.has(form), 'missing adverb ' + form);
  }
  const curated = byForm.get('已经');
  assert.ok(curated.sources.includes('curated'));
  assert.equal(curated.builderCovered, true);
  const extended = byForm.get('始终');
  assert.ok(extended.sources.length > 0);
  assert.ok(extended.categories.length > 0);
  assert.ok(extended.positions.length > 0);
  assert.equal(builderApi.getBuilder('buy-book').category, 'time');
  assert.equal(builderApi.getBuilder('speak-slowly').category, 'manner');
  assert.equal(builderApi.getBuilder('speak-chinese').category, 'possibility');
  assert.equal(
    builderApi.getVariant('buy-book:yijing').zh,
    '我昨天已经买了那本书。'
  );
  assert.equal(
    builderApi.getVariant('rain-here:jingchang').zh,
    '这里经常下雨。'
  );
  assert.equal(builderApi.getBuilder('missing'), null);
  assert.equal(builderApi.getVariant('missing'), null);
});

console.log('Adverb builder checks passed.');

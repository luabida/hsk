const assert = require('assert');
global.window = global;
require('../data/wubi-layout.js');
require('../js/wubi.js');
require('../data/wubi-roadmap.js');
require('../js/wubi-roadmap.js');
require('../js/i18n.js');

const W = global.Wubi;
const R = global.WubiRoadmap;
const data = global.WUBI_ROADMAP_DATA;

assert.strictEqual(W.getKeyForRoot('纟').letter, 'X');
assert.strictEqual(R.listLevels().length, 9);
assert.deepStrictEqual(R.listLevels().map((level) => level.id), [0, 1, 2, 3, 4, 5, 6, 7, 8]);

const subIds = new Set();
const itemIds = new Set();
const structureMap = {
  lr: { 1: 'G', 2: 'H', 3: 'T', 4: 'Y', 5: 'N' },
  tb: { 1: 'F', 2: 'J', 3: 'R', 4: 'U', 5: 'B' },
  mixed: { 1: 'D', 2: 'K', 3: 'E', 4: 'I', 5: 'V' },
};

for (const level of R.listLevels()) {
  assert.ok(level.slug && level.title && level.titlePt);
  assert.ok(Array.isArray(level.subLevels) && level.subLevels.length > 0);
  assert.ok(level.subLevels.every((sub) => sub.mastery && sub.mastery.minAccuracy != null));
  for (const sub of level.subLevels) {
    assert.ok(sub.id && !subIds.has(sub.id), 'unique sublevel id ' + sub.id);
    subIds.add(sub.id);
    assert.ok(sub.items.length > 0, 'items for ' + sub.id);
    assert.ok(sub.mastery.requiredItems > 0, 'requiredItems for ' + sub.id);
    for (const item of sub.items) {
      assert.ok(item.id && !itemIds.has(item.id), 'unique item id ' + item.id);
      itemIds.add(item.id);
      if (sub.mode === 'zone') {
        assert.ok(item.zone >= 1 && item.zone <= 5);
        assert.ok(item.glyph);
      }
      if (sub.mode === 'key' || sub.mode === 'radical') {
        assert.ok(/^[A-Z]$/.test(item.key), 'key letter ' + item.id);
        assert.ok(W.getKey(item.key), 'known key ' + item.key);
        const glyph = item.char || item.glyph;
        assert.ok(glyph, 'glyph ' + item.id);
        assert.strictEqual(W.getKeyForRoot(glyph).letter, item.key, 'root key ' + glyph);
      }
      if (sub.mode === 'short_code') {
        assert.ok(item.chars.length >= 1);
        assert.strictEqual(item.chars.length, item.codes.length);
        assert.ok(item.codes.every((code) => /^[a-z]+$/.test(code)));
        if (item.fullCodes) {
          item.fullCodes.forEach((fullCode, index) => {
            assert.ok(fullCode.startsWith(item.codes[index]), 'short prefix ' + item.id);
          });
        }
      }
      if (sub.mode === 'decompose') {
        assert.ok(/^[a-z]{3,4}$/.test(item.code), 'decompose code ' + item.id);
        assert.strictEqual(item.parts.length, item.code.length, 'parts length ' + item.id);
        item.parts.forEach((part, index) => {
          assert.strictEqual(String(part.key).toLowerCase(), item.code[index], 'part key ' + item.id);
          if (part.recognition) assert.strictEqual(part.glyph, '');
          else assert.ok(part.glyph);
        });
      }
      if (sub.mode === 'shibiema') {
        assert.ok(['lr', 'tb', 'mixed'].includes(item.structure));
        assert.ok(item.lastStroke >= 1 && item.lastStroke <= 5);
        assert.ok(/^[a-z]{3,4}$/.test(item.code));
        assert.strictEqual(item.recognition, item.code[item.code.length - 1].toUpperCase());
        assert.strictEqual(item.recognition, structureMap[item.structure][item.lastStroke], 'recognition ' + item.id);
        assert.strictEqual(String(item.code[item.code.length - 1]).toUpperCase(), item.recognition);
      }
      if (sub.mode === 'word') {
        assert.ok(/^[a-z]{4}$/.test(item.code), 'word code ' + item.id);
        assert.strictEqual(item.rule.length, 4, 'word rule ' + item.id);
        for (const char of item.rule) assert.ok(item.text.includes(char), 'rule char in word ' + item.id);
      }
      if (sub.mode === 'text') {
        const hanziCount = Array.from(item.text).filter((char) => R.isHanzi(char)).length;
        if (sub.id === '8.1') assert.ok(hanziCount >= 10 && hanziCount <= 20, 'sentence length');
        if (sub.id === '8.2') assert.ok(hanziCount >= 40 && hanziCount <= 80, 'paragraph length');
      }
    }
  }
}

assert.strictEqual(R.listLevels()[0].unlockCondition, null);
assert.strictEqual(R.getLevel(7).unlockCondition, 6);
assert.ok(R.getItem('0.1:一'));
assert.strictEqual(R.getItem('missing'), null);

const fresh = R.createProgress();
assert.deepStrictEqual(fresh.unlockedLevelIds, [0]);
assert.strictEqual(fresh.activeLevelId, 0);
assert.strictEqual(fresh.activeSubLevelId, '0.1');
assert.strictEqual(R.isLevelUnlocked(fresh, 1), false);
assert.strictEqual(R.setActive(fresh, 1, '1.1'), null);
assert.strictEqual(R.setActive(fresh, 0, '0.1').subLevel.id, '0.1');

const zoneSub = R.getSubLevel('0.1').subLevel;
for (let i = 0; i < 30; i++) {
  const item = zoneSub.items[i % zoneSub.items.length];
  R.recordAttempt(fresh, zoneSub, {
    itemId: item.id,
    correct: true,
    responseMs: 1000,
    chars: 1,
    now: 1000 + i,
  });
}
assert.strictEqual(R.isSubLevelComplete(fresh, '0.1'), true);
assert.strictEqual(R.isLevelUnlocked(fresh, 1), true);
assert.strictEqual(R.isLevelComplete(fresh, 0), true);
assert.strictEqual(R.evaluateMastery(zoneSub, fresh.subLevelStats['0.1']).passed, true);

const keySub = R.getSubLevel('1.1').subLevel;
keySub.items.forEach((item, index) => {
  R.recordAttempt(fresh, keySub, {
    itemId: item.id,
    correct: true,
    responseMs: 1200 + index,
    chars: 1,
    now: 2000 + index,
  });
});
assert.strictEqual(R.isSubLevelComplete(fresh, '1.1'), true);
assert.strictEqual(R.isLevelUnlocked(fresh, 2), false);

const slowKey = R.getSubLevel('1.2').subLevel;
slowKey.items.forEach((item) => {
  R.recordAttempt(fresh, slowKey, {
    itemId: item.id,
    correct: true,
    responseMs: 5000,
    chars: 1,
    now: 3000,
  });
});
assert.strictEqual(R.isSubLevelComplete(fresh, '1.2'), false);
assert.ok(
  R.evaluateMastery(slowKey, fresh.subLevelStats['1.2']).checks.some(
    (check) => check.key === 'avgResponseMs' && !check.passed
  )
);

const blindSub = R.getSubLevel('4.2').subLevel;
const blindProgress = R.createProgress();
blindSub.items.forEach((item, index) => {
  R.recordAttempt(blindProgress, blindSub, {
    itemId: item.id,
    correct: true,
    responseMs: 1800,
    chars: 1,
    now: 4000 + index,
  });
});
assert.strictEqual(R.isSubLevelComplete(blindProgress, '4.2'), true);

const shiSub = R.getSubLevel('5.4').subLevel;
const shiProgress = R.createProgress();
for (let i = 0; i < 20; i++) {
  const item = shiSub.items[i % shiSub.items.length];
  R.recordAttempt(shiProgress, shiSub, {
    itemId: item.id,
    correct: true,
    responseMs: 2500,
    chars: 1,
    classifierAttempted: true,
    classifierCorrect: false,
    now: 5000 + i,
  });
}
assert.ok(
  R.evaluateMastery(shiSub, shiProgress.subLevelStats['5.4']).checks.some(
    (check) => check.key === 'classifierAccuracy' && !check.passed
  )
);

const phraseSub = R.getSubLevel('3.2').subLevel;
const phraseItem = phraseSub.items[0];
assert.deepStrictEqual(
  R.shortCodeTokens(phraseItem),
  'qjklw'.split('').map((code, index) => ({
    char: '我是中国人'[index],
    code,
  }))
);
const phraseSession = {
  attempts: 1,
  correct: 1,
  totalResponseMs: 6000,
  chars: 5,
  bestStreak: 1,
  distinctItems: { [phraseItem.id]: { attempts: 1, correct: 1 } },
};
const phraseEval = R.evaluateMastery(phraseSub, phraseSession);
assert.strictEqual(phraseEval.metrics.cpm, 50);
assert.strictEqual(phraseEval.checks.find((check) => check.key === 'cpm').passed, true);

const kvProgress = R.createProgress();
const kvSub = R.getSubLevel('1.1').subLevel;
R.recordAttempt(kvProgress, kvSub, {
  itemId: kvSub.items[0].id,
  correct: false,
  responseMs: 500,
  chars: 1,
  wrongKeys: ['z', 'x'],
  now: 7000,
});
R.recordAttempt(kvProgress, kvSub, {
  itemId: kvSub.items[0].id,
  correct: true,
  responseMs: 500,
  chars: 1,
  wrongKeys: ['z'],
  now: 8000,
});
assert.strictEqual(kvProgress.subLevelStats['1.1'].currentStreak, 1);
assert.strictEqual(kvProgress.subLevelStats['1.1'].bestStreak, 1);
assert.deepStrictEqual(R.topErrorKeys(kvProgress, '1.1', 5), [
  { key: 'Z', count: 2 },
  { key: 'X', count: 1 },
]);
assert.strictEqual(kvProgress.itemStats[kvSub.items[0].id].attempts, 2);
assert.ok(kvProgress.itemStats[kvSub.items[0].id].easeFactor < 2.5);

const phaseQueue = R.buildQueue(R.getSubLevel('1.1').subLevel, fresh, () => 0.2);
assert.ok(phaseQueue.slice(0, 5).every((entry) => entry.item.phase === 'locate'));
assert.ok(phaseQueue.slice(5).every((entry) => entry.item.phase === 'name'));

const reviewProgress = R.normalizeProgress({
  itemStats: {
    '2.1:王': { attempts: 3, correct: 1, avgResponseMs: 3000, lastReviewedAt: '2026-01-01T00:00:00.000Z', easeFactor: 2.1 },
    '2.1:木': { attempts: 2, correct: 1, avgResponseMs: 2600, lastReviewedAt: '2026-01-02T00:00:00.000Z', easeFactor: 2.4 },
  },
});
const reviewQueue = R.buildQueue(R.getSubLevel('2.2').subLevel, reviewProgress, () => 0);
assert.strictEqual(reviewQueue.length, 12);
assert.strictEqual(reviewQueue.filter((entry) => entry.review).length, 2);
assert.ok(
  reviewQueue
    .filter((entry) => entry.review)
    .every((entry) => entry.subLevelId === '2.1')
);

const textItem = R.getItem('8.2:p1');
const tokens = R.textTokens(textItem.text);
assert.strictEqual(tokens.length, 79);
assert.ok(tokens.every((token) => token.codes.length > 0));
assert.strictEqual(R.codesForChar('中').includes('khk'), true);
assert.strictEqual(R.codesForChar('?').length, 0);

const textSub = R.getSubLevel('8.2').subLevel;
const textProgress = R.createProgress();
const textItemOne = textSub.items[0];
R.recordAttempt(textProgress, textSub, {
  itemId: textItemOne.id,
  correct: false,
  mastered: true,
  gradedAttempts: 10,
  gradedCorrect: 9,
  responseMs: 12000,
  chars: 10,
  wrongKeys: ['x'],
  now: 9500,
});
assert.strictEqual(textProgress.subLevelStats['8.2'].attempts, 10);
assert.strictEqual(textProgress.subLevelStats['8.2'].correct, 9);
assert.strictEqual(textProgress.subLevelStats['8.2'].distinctItems[textItemOne.id].correct, 1);
assert.strictEqual(textProgress.itemStats[textItemOne.id].correct, 0);
assert.strictEqual(
  R.evaluateMastery(textSub, textProgress.subLevelStats['8.2']).metrics.accuracy,
  0.9
);

const resetProgress = R.createProgress();
R.recordAttempt(resetProgress, zoneSub, {
  itemId: zoneSub.items[0].id,
  correct: false,
  responseMs: 1000,
  now: 9000,
});
assert.strictEqual(resetProgress.subLevelStats['0.1'].attempts, 1);
R.resetSubLevelSession(resetProgress, '0.1');
assert.strictEqual(resetProgress.subLevelStats['0.1'].attempts, 0);

const beforeUnlock = R.createProgress();
for (const sub of R.getLevel(0).subLevels) {
  for (let i = 0; i < 30; i++) {
    const item = sub.items[i % sub.items.length];
    R.recordAttempt(beforeUnlock, sub, {
      itemId: item.id,
      correct: true,
      responseMs: 1000,
      now: 10000,
    });
  }
}
assert.strictEqual(R.isLevelUnlocked(beforeUnlock, 1), true);
assert.strictEqual(R.isLevelUnlocked(beforeUnlock, 2), false);

global.I18N.setLanguage('pt-BR');
assert.strictEqual(global.I18N.t('Locked'), 'Bloqueado');
assert.strictEqual(global.I18N.t('Wubi progression roadmap'), 'Roteiro de progressão Wubi');
global.I18N.setLanguage('en');

console.log('wubi roadmap checks passed.');

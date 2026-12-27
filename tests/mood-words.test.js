require('../data/mood-frames.js');
require('../js/mood-words.js');
const assert = require('assert');

const M = globalThis.MoodWords;
const D = globalThis.MOOD_FRAMES_DATA;

assert.strictEqual(M.validate(), true);
assert.strictEqual(M.patternCount, 15);
assert.strictEqual(M.frameCount, 65);
assert.deepStrictEqual(M.dimensions.slice().sort(), [
  'affect',
  'aspect_state',
  'discourse_redirect',
  'epistemic',
  'force',
]);

const expectedPatterns = [
  'P01_question_flip',
  'P02_soft_suggestion_guess',
  'P03_open_thread',
  'P04_status_switch',
  'P05_emotion_pump',
  'P06_obvious_reminder',
  'P07_status_emotion_fusion',
  'P08_casual_shrug',
  'P09_downplay',
  'P10_certainty_stamp',
  'P11_completive_check',
  'P12_friendly_ha',
  'P13_lively_announcement',
  'P14_coaxing_ma',
  'P15_playful_yo',
];
assert.deepStrictEqual(M.listPatterns().map((p) => p.id), expectedPatterns);

// 3–5 target frames per pattern, and every frame has a valid target.
for (const pattern of M.listPatterns()) {
  const targetFrames = M.listFrames().filter(
    (f) => f.targetPatternId === pattern.id
  );
  assert.ok(
    targetFrames.length >= 3 && targetFrames.length <= 5,
    pattern.id + ' frames: ' + targetFrames.length
  );
  if ([
    'P06_obvious_reminder',
    'P07_status_emotion_fusion',
    'P08_casual_shrug',
    'P12_friendly_ha',
    'P13_lively_announcement',
    'P14_coaxing_ma',
    'P15_playful_yo',
  ].includes(pattern.id)) {
    assert.ok(pattern.registerWarning, pattern.id + ' needs register warning');
  }
}
for (const frame of M.listFrames()) {
  assert.ok(frame.slots.length >= 3 && frame.slots.length <= 4);
  const target = M.getSlot(frame, frame.targetSlotId);
  assert.ok(target);
  assert.strictEqual(target.patternId, frame.targetPatternId);
  assert.ok(M.sentenceFor(frame, target).includes(target.particle));
}

// Casual-conversation variants from online usage references.
const variantChecks = [
  ['mp-p03-sleep', 'P03_open_thread', '呢'],
  ['mp-p05-seeyou', 'P05_emotion_pump', '哦'],
  ['mp-p08-bei', 'P08_casual_shrug', '呗'],
  ['mp-p09-justjoking', 'P09_downplay', '罢了'],
  ['mp-p11-eat-casual', 'P11_completive_check', '了没'],
];
for (const [frameId, patternId, particle] of variantChecks) {
  const frame = M.getFrame(frameId);
  assert.ok(frame, 'missing variant frame ' + frameId);
  assert.strictEqual(frame.targetPatternId, patternId);
  const target = M.getSlot(frame, frame.targetSlotId);
  assert.strictEqual(target.particle, particle);
  assert.ok(target.pinyin, frameId + ' needs pinyin');
  assert.strictEqual(
    M.sentenceFor(frame, target),
    frame.baseProposition + particle + M.patternPunctuation(patternId)
  );
}
const extraVariants = [
  ['mp-p12-wait', 'P12_friendly_ha', '哈'],
  ['mp-p12-umbrella', 'P12_friendly_ha', '哈'],
  ['mp-p13-leaving', 'P13_lively_announcement', '喽'],
  ['mp-p13-fine', 'P13_lively_announcement', '咯'],
  ['mp-p13-alright', 'P13_lively_announcement', '嘞'],
  ['mp-p14-angry', 'P14_coaxing_ma', '嘛'],
  ['mp-p14-fivemin', 'P14_coaxing_ma', '嘛'],
  ['mp-p15-lively', 'P15_playful_yo', '哟'],
  ['mp-p15-keys', 'P15_playful_yo', '哟'],
];
for (const [frameId, patternId, particle] of extraVariants) {
  const frame = M.getFrame(frameId);
  assert.ok(frame, 'missing extra variant frame ' + frameId);
  assert.strictEqual(frame.targetPatternId, patternId);
  const target = M.getSlot(frame, frame.targetSlotId);
  assert.strictEqual(target.particle, particle);
  assert.ok(target.pinyin);
}
const bei = M.getSlot(M.getFrame('mp-p08-bei'), M.getFrame('mp-p08-bei').targetSlotId);
assert.ok(bei.registerWarning, '呗 needs a register warning');
const bale = M.getSlot(M.getFrame('mp-p09-justjoking'), M.getFrame('mp-p09-justjoking').targetSlotId);
assert.ok(bale.registerWarning, '罢了 needs a register warning');
const lemei = M.getSlot(M.getFrame('mp-p11-eat-casual'), M.getFrame('mp-p11-eat-casual').targetSlotId);
assert.ok(lemei.registerWarning, '了没 needs a register warning');

// Minimal pair example from the spec.
const go = M.getFrame('mp-p02-go');
assert.strictEqual(go.baseProposition, '走');
assert.strictEqual(M.utteranceFor(go, M.getSlot(go, go.targetSlotId)), '走吧');
assert.strictEqual(M.sentenceFor(go, M.getSlot(go, go.targetSlotId)), '走吧。');

// Contrast shift labels.
const byPattern = (frame, patternId) =>
  frame.slots.find((slot) => slot.patternId === patternId);
const eat = M.getFrame('mp-p02-eat');
const good = M.getFrame('mp-p05-good');
assert.strictEqual(
  M.contrastShift(byPattern(eat, 'P07_status_emotion_fusion'), byPattern(eat, 'P04_status_switch')),
  'speaker_affect'
);
assert.strictEqual(
  M.contrastShift(byPattern(good, 'P05_emotion_pump'), byPattern(good, 'P02_soft_suggestion_guess')),
  'speaker_affect'
);
assert.strictEqual(
  M.contrastShift(byPattern(eat, 'P04_status_switch'), byPattern(eat, 'P02_soft_suggestion_guess')),
  'change_of_state'
);
assert.strictEqual(
  M.contrastShift(byPattern(eat, 'P01_question_flip'), byPattern(eat, 'P02_soft_suggestion_guess')),
  'truth_value'
);
const coffee = M.getFrame('mp-p03-coffee');
assert.strictEqual(
  M.contrastShift(byPattern(coffee, 'P03_open_thread'), byPattern(coffee, 'P01_question_flip')),
  'discourse_redirect'
);

// Ladder frames include neutral inquiry, soft nudge, and urgent cue.
const ladderFrames = M.listLadderFrames();
assert.ok(ladderFrames.length >= 3);
for (const frame of ladderFrames) {
  const ids = new Set(frame.slots.map((s) => s.patternId));
  assert.ok(ids.has('P02_soft_suggestion_guess'));
  assert.ok(ids.has('P07_status_emotion_fusion'));
  assert.ok(ids.has('P01_question_flip') || ids.has('P11_completive_check'));
}

// Daily session: deterministic, varied, no back-to-back repeats.
function assertVariedSession(session) {
  assert.ok(session.frameIds.length <= 6);
  assert.strictEqual(new Set(session.frameIds).size, session.frameIds.length);
  const targets = session.frameIds.map((id) => {
    const frame = M.getFrame(id);
    assert.ok(frame);
    return frame.targetPatternId;
  });
  const counts = new Map();
  for (let i = 0; i < targets.length; i++) {
    if (i > 0) {
      assert.notStrictEqual(
        targets[i],
        targets[i - 1],
        'session should interleave target patterns: ' + targets.join(', ')
      );
    }
    counts.set(targets[i], (counts.get(targets[i]) || 0) + 1);
  }
  for (const [patternId, count] of counts) {
    assert.ok(
      count <= 2,
      patternId + ' repeated too often in session: ' + count
    );
  }
}

const state = M.createState();
const day1 = '2026-12-26';
const now1 = '2026-12-26T12:00:00.000Z';
const sessionA = M.getDailySession(state, day1, now1);
const sessionB = M.getDailySession(state, day1, now1);
assert.deepStrictEqual(sessionA, sessionB);
assertVariedSession(sessionA);
assert.deepStrictEqual(sessionA.newPatternIds, [
  'P01_question_flip',
  'P02_soft_suggestion_guess',
  'P03_open_thread',
]);
assert.strictEqual(sessionA.newPatternId, 'P01_question_flip');
assert.strictEqual(M.markSessionIntroduced(state, sessionA, now1), true);
assert.strictEqual(M.markSessionIntroduced(state, sessionA, now1), false);
assert.strictEqual(state.patterns.P01_question_flip.introduced, true);
assert.strictEqual(state.patterns.P02_soft_suggestion_guess.introduced, true);
assert.strictEqual(state.patterns.P03_open_thread.introduced, true);
const sameDay = M.getDailySession(state, day1, now1);
assert.deepStrictEqual(sameDay.newPatternIds, []);
assert.strictEqual(sameDay.newPatternId, null, 'no second new pattern same day');
assertVariedSession(sameDay);
const day1Targets = new Set(
  sameDay.frameIds.map((id) => M.getFrame(id).targetPatternId)
);
assert.ok(day1Targets.size >= 2);
const day2 = M.getDailySession(state, '2026-12-27', '2026-12-27T12:00:00.000Z');
assert.deepStrictEqual(day2.newPatternIds, ['P04_status_switch']);
assert.strictEqual(day2.newPatternId, 'P04_status_switch');
assertVariedSession(day2);

// Sessions remain varied while new patterns unlock and after all are active.
let cursor = new Date('2026-12-27T12:00:00.000Z');
for (let step = 0; step < 20; step++) {
  const dateKey = cursor.toISOString().slice(0, 10);
  const now = dateKey + 'T12:00:00.000Z';
  const session = M.getDailySession(state, dateKey, now);
  assertVariedSession(session);
  M.markSessionIntroduced(state, session, now);
  cursor.setUTCDate(cursor.getUTCDate() + 1);
}
const finalPatterns = M.computeStats(state, cursor.toISOString()).patterns;
assert.strictEqual(
  finalPatterns.filter((p) => p.introduced).length,
  M.patternCount
);

// Record a correct attempt: reps/interval update, no confusion.
const tea = M.getFrame('mp-p01-tea');
const teaTarget = M.getSlot(tea, tea.targetSlotId);
const correctResult = M.recordAttempt(
  state,
  tea.id,
  teaTarget.id,
  1200,
  '2026-12-26T12:05:00.000Z',
  day1
);
assert.strictEqual(correctResult.correct, true);
assert.strictEqual(correctResult.patternState.reps, 1);
assert.strictEqual(correctResult.patternState.intervalDays, 1);
assert.strictEqual(correctResult.patternState.lapses, 0);

// Record a wrong attempt: lapse, interval reset to 1, confusion count stored.
const wrongSlot = tea.slots.find((s) => s.patternId === 'P06_obvious_reminder');
const wrongResult = M.recordAttempt(
  state,
  tea.id,
  wrongSlot.id,
  2400,
  '2026-12-26T12:06:00.000Z',
  day1
);
assert.strictEqual(wrongResult.correct, false);
assert.strictEqual(wrongResult.patternState.lapses, 1);
assert.strictEqual(wrongResult.patternState.reps, 0);
assert.strictEqual(wrongResult.patternState.intervalDays, 1);
assert.strictEqual(
  wrongResult.patternState.confusedWith.P06_obvious_reminder,
  1
);
const dueMs = new Date(wrongResult.patternState.nextDueIso).getTime();
assert.ok(dueMs > new Date('2026-12-26T12:06:00.000Z').getTime());

// Stats and dimension accuracy.
const stats = M.computeStats(state, '2026-12-26T12:10:00.000Z');
assert.strictEqual(stats.total, 2);
assert.strictEqual(stats.correct, 1);
assert.strictEqual(stats.dimensions.force.total, 2);
assert.strictEqual(stats.dimensions.force.correct, 1);
assert.strictEqual(stats.confusions.length, 1);
assert.strictEqual(stats.confusions[0].fromPatternId, 'P01_question_flip');
assert.strictEqual(stats.confusions[0].toPatternId, 'P06_obvious_reminder');

// Persistence normalization keeps progress.
const roundTrip = M.normalizeState(JSON.parse(JSON.stringify(state)));
const normalized = M.computeStats(roundTrip, '2026-12-26T12:10:00.000Z');
assert.strictEqual(normalized.total, 2);
assert.strictEqual(normalized.confusions[0].count, 1);

// Data sanity: unique frame ids and slot ids.
assert.strictEqual(new Set(D.frames.map((f) => f.id)).size, D.frames.length);
for (const raw of D.frames) {
  assert.strictEqual(new Set(raw.slots.map((s) => s.id)).size, raw.slots.length);
}

console.log('mood word checks passed.');

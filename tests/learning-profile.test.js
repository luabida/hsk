global.window = global;
require('../js/learning-profile.js');
const assert = require('assert');
const LP = global.LearningProfile;

assert.strictEqual(LP.difficultyWeight(1), 0.6);
assert.strictEqual(LP.difficultyWeight(5), 1.6);
assert.strictEqual(LP.statusForMastery(10), 'needs_work');
assert.strictEqual(LP.statusForMastery(65), 'developing');
assert.strictEqual(LP.statusForMastery(82), 'proficient');
assert.strictEqual(LP.statusForMastery(92), 'mastered');

const state = LP.createState();
const now = Date.parse('2026-12-26T12:00:00.000Z');
const day = 86400000;
const wrong = LP.recordEvent(
  state,
  {
    feature: 'measure',
    skillId: 'measure:书',
    label: '书 · book',
    group: 'classifier',
    correct: false,
    difficulty: 4,
    responseMs: 4000,
    detail: '个 → 本',
  },
  now - 3 * day
);
assert.strictEqual(wrong.weight, 1.69);
assert.strictEqual(wrong.points, Math.round(2 * 1.3));
assert.ok(wrong.id);

const right = LP.recordEvent(
  state,
  {
    feature: 'measure',
    skillId: 'measure:书',
    label: '书 · book',
    group: 'classifier',
    correct: true,
    difficulty: 4,
    responseMs: 2000,
    detail: '本 → 本',
  },
  now - day
);
assert.strictEqual(right.points, Math.round(10 * 1.3 + 2));
assert.strictEqual(state.points, wrong.points + right.points);

for (let i = 0; i < 4; i++) {
  LP.recordEvent(state, {
    feature: 'measure',
    skillId: 'measure:书',
    label: '书 · book',
    group: 'classifier',
    correct: true,
    difficulty: 4,
    responseMs: 5000,
    detail: '本 → 本',
  }, now - (4 - i) * day);
}

const summary = LP.summarize(state, { now });
const book = summary.skillMap.get('measure:书');
assert.strictEqual(book.attempts, 6);
assert.strictEqual(book.correct, 5);
assert.strictEqual(book.wrongCount, 1);
assert.ok(book.mastery > 50 && book.mastery < 100);
assert.ok(['developing', 'proficient'].includes(book.status));
assert.strictEqual(summary.totalAttempts, 6);
assert.strictEqual(summary.mistakes.length, 1);
assert.strictEqual(summary.mistakes[0].detail, '个 → 本');
assert.ok(summary.currentCorrectStreak >= 1);
assert.ok(summary.currentDayStreak >= 1);

// A perfect skill with enough evidence reaches mastered.
for (let i = 0; i < 5; i++) {
  LP.recordEvent(state, {
    feature: 'mood',
    skillId: 'mood:P01_question_flip',
    label: 'Question flip',
    group: 'force',
    correct: true,
    difficulty: 3,
    responseMs: 3000,
    detail: '吗 → 吗',
  }, now - i * 1000);
}
const masteredSummary = LP.summarize(state, { now });
const mood = masteredSummary.skillMap.get('mood:P01_question_flip');
assert.ok(mood.mastery >= 90);
assert.strictEqual(mood.status, 'mastered');
assert.ok(masteredSummary.strengths.length >= 1);
assert.ok(LP.weightForSkill(book, now) > LP.weightForSkill(mood, now));

// Recency decay: old attempts weigh less than recent ones.
const oldState = LP.createState();
LP.recordEvent(oldState, {
  feature: 'measure', skillId: 'measure:马', label: '马', group: 'classifier',
  correct: true, difficulty: 3, responseMs: 4000,
}, now - 90 * day);
LP.recordEvent(oldState, {
  feature: 'measure', skillId: 'measure:马', label: '马', group: 'classifier',
  correct: false, difficulty: 3, responseMs: 4000, detail: '个 → 匹',
}, now - day);
const oldSummary = LP.summarize(oldState, { now });
const horse = oldSummary.skillMap.get('measure:马');
assert.ok(horse.mastery < 50);

// Mastery decays when a skill has not been practised for a long time.
const freshState = LP.createState();
for (let i = 0; i < 5; i++) {
  LP.recordEvent(freshState, {
    feature: 'measure', skillId: 'measure:书', label: '书', group: 'classifier',
    correct: true, difficulty: 3, responseMs: 4000,
  }, now);
}
const freshSummary = LP.summarize(freshState, { now });
const staleSummary = LP.summarize(freshState, { now: now + 30 * day });
assert.ok(
  staleSummary.skillMap.get('measure:书').mastery <
    freshSummary.skillMap.get('measure:书').mastery
);

const plan = LP.buildDailyPlan(state, {
  now,
  dailyPointsGoal: 50,
  deckTask: { target: 4, progress: 1, label: 'HSK 3' },
});
assert.strictEqual(plan.date, '2026-12-26');
assert.strictEqual(plan.tasks.length, 6);
assert.ok(plan.tasks.some((task) => task.feature === 'radical'));
assert.ok(plan.pointsToday > 0);
assert.ok(plan.goalProgress > 0 && plan.goalProgress <= 1);
const practiceTask = plan.tasks.find((task) => task.feature === 'practice');
assert.strictEqual(practiceTask.target, 4);
assert.strictEqual(practiceTask.progress, 1);
assert.strictEqual(practiceTask.done, false);
const measureTask = plan.tasks.find((task) => task.feature === 'measure');
assert.ok(measureTask.target >= 1);
assert.ok(measureTask.progress >= 0);
const noDeckPlan = LP.buildDailyPlan(state, { now, dailyPointsGoal: 10 });
assert.strictEqual(noDeckPlan.tasks.some((task) => task.feature === 'practice'), false);
assert.strictEqual(noDeckPlan.goalReached, true);

// Normalization dedupes and recomputes points.
const restored = LP.normalizeState(JSON.parse(JSON.stringify(state)));
assert.strictEqual(restored.events.length, state.events.length);
assert.strictEqual(restored.points, state.points);

console.log('learning profile checks passed.');

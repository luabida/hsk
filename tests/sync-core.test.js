const assert = require('assert');

(async () => {
  const core = await import('../lib/sync-core.mjs');
  const fpA = 'a'.repeat(64);
  const fpB = 'b'.repeat(64);

  const incoming = (decks) => core.normalizeIncomingWorkspace({ version: 1, decks });
  const stored = (decks) => core.normalizeStoredWorkspace({ version: 1, decks });
  const deck = (state) => core.toPublicWorkspace(state).decks;

  assert.strictEqual(core.isValidSyncKey(fpA), true);
  assert.strictEqual(core.isValidSyncKey('not-a-key'), false);
  assert.strictEqual(core.isValidResetToken('reset-token-123'), true);
  assert.strictEqual(core.isValidResetToken('bad'), false);

  assert.deepStrictEqual(deck(incoming({})), {});

  const first = core.mergeWorkspaces(
    stored({}),
    incoming({
      [fpA]: {
        generation: 0,
        completed: ['2'],
        history: { '2026-12-25': ['2', '2'] },
      },
      'not-valid': { generation: 0, completed: ['x'] },
    })
  );
  assert.strictEqual(first.decks[fpA].generation, 0);
  assert.deepStrictEqual(first.decks[fpA].completed, ['2']);
  assert.deepStrictEqual(first.decks[fpA].history, { '2026-12-25': ['2'] });
  assert.strictEqual(first.decks['not-valid'], undefined);

  const second = core.mergeWorkspaces(
    first,
    incoming({
      [fpA]: {
        generation: 0,
        completed: ['1'],
        history: {
          '2026-12-25': ['1'],
          '2026-12-24': ['9'],
          'bad-date': ['x'],
        },
      },
      [fpB]: {
        generation: 0,
        completed: ['b1'],
        history: {},
      },
    })
  );
  assert.deepStrictEqual(second.decks[fpA].completed, ['1', '2']);
  assert.deepStrictEqual(second.decks[fpA].history, {
    '2026-12-24': ['9'],
    '2026-12-25': ['1', '2'],
  });
  assert.deepStrictEqual(second.decks[fpB].completed, ['b1']);

  const resetToken = 'reset-token-A';
  const reset = core.mergeWorkspaces(
    second,
    incoming({
      [fpA]: {
        generation: 0,
        resetToken,
        completed: ['after-reset'],
        history: { '2026-12-26': ['after-reset'] },
      },
    })
  );
  assert.strictEqual(reset.decks[fpA].generation, 1);
  assert.strictEqual(reset.decks[fpA].lastResetToken, resetToken);
  assert.deepStrictEqual(reset.decks[fpA].completed, ['after-reset']);
  assert.deepStrictEqual(reset.decks[fpA].history, {
    '2026-12-26': ['after-reset'],
  });
  assert.deepStrictEqual(reset.decks[fpB].completed, ['b1']);

  const stale = core.mergeWorkspaces(
    reset,
    incoming({
      [fpA]: {
        generation: 0,
        completed: ['stale-device'],
        history: { '2026-12-25': ['stale-device'] },
      },
    })
  );
  assert.strictEqual(stale.decks[fpA].generation, 1);
  assert.deepStrictEqual(stale.decks[fpA].completed, ['after-reset']);

  const retryReset = core.mergeWorkspaces(
    reset,
    incoming({
      [fpA]: {
        generation: 0,
        resetToken,
        completed: ['offline-after-reset'],
        history: {},
      },
    })
  );
  assert.strictEqual(retryReset.decks[fpA].generation, 1);
  assert.strictEqual(retryReset.decks[fpA].lastResetToken, resetToken);
  assert.deepStrictEqual(retryReset.decks[fpA].completed, [
    'after-reset',
    'offline-after-reset',
  ]);

  const resetTokenB = 'reset-token-B';
  const resetAgain = core.mergeWorkspaces(
    retryReset,
    incoming({
      [fpA]: {
        generation: 1,
        resetToken: resetTokenB,
        completed: ['new-life'],
        history: {},
      },
    })
  );
  assert.strictEqual(resetAgain.decks[fpA].generation, 2);
  assert.deepStrictEqual(resetAgain.decks[fpA].completed, ['new-life']);

  const staleToken = core.mergeWorkspaces(
    resetAgain,
    incoming({
      [fpA]: {
        generation: 0,
        resetToken,
        completed: ['old-life'],
        history: {},
      },
    })
  );
  assert.strictEqual(staleToken.decks[fpA].generation, 2);
  assert.deepStrictEqual(staleToken.decks[fpA].completed, ['new-life']);

  const retrySecondReset = core.mergeWorkspaces(
    resetAgain,
    incoming({
      [fpA]: {
        generation: 1,
        resetToken: resetTokenB,
        completed: ['post-reset-b'],
        history: {},
      },
    })
  );
  assert.strictEqual(retrySecondReset.decks[fpA].generation, 2);
  assert.deepStrictEqual(retrySecondReset.decks[fpA].completed, [
    'new-life',
    'post-reset-b',
  ]);

  const publicA = core.toPublicWorkspace(resetAgain).decks[fpA];
  assert.strictEqual(publicA.appliedResets, undefined);
  assert.strictEqual(publicA.generation, 2);

  const newerGeneration = core.mergeWorkspaces(
    resetAgain,
    incoming({
      [fpA]: {
        generation: 5,
        completed: ['imported-generation'],
        history: {},
      },
    })
  );
  assert.strictEqual(newerGeneration.decks[fpA].generation, 5);
  assert.deepStrictEqual(newerGeneration.decks[fpA].completed, [
    'imported-generation',
  ]);

  const normalized = core.normalizeIncomingWorkspace({
    decks: {
      [fpA]: {
        generation: -3,
        completed: [null, 123, ' 42 ', 'x'.repeat(200)],
        history: { '2026-01-01': ['a'], nope: ['b'] },
        resetToken: 'bad token with spaces!',
      },
    },
  });
  assert.strictEqual(normalized.decks[fpA].generation, 0);
  assert.strictEqual(normalized.decks[fpA].resetToken, null);
  assert.deepStrictEqual(normalized.decks[fpA].completed, ['123', '42']);
  assert.deepStrictEqual(normalized.decks[fpA].history, {
    '2026-01-01': ['a'],
  });

  // Exercise progress (measure words and mood words) uses the same shared workspace.
  const exerciseFirst = core.mergeWorkspaces(
    core.normalizeStoredWorkspace({}),
    core.normalizeIncomingWorkspace({
      exercises: {
        measure: { correct: 3, total: 5, streak: 1, bestStreak: 2, updatedAt: 100 },
        mood: {
          patterns: {
            P01_question_flip: {
              ease: 2.5,
              intervalDays: 1,
              reps: 1,
              lapses: 0,
              nextDueIso: '2026-01-01T00:00:00.000Z',
              introduced: true,
              introducedOn: '2025-12-31',
              confusedWith: {},
              updatedAt: 100,
            },
          },
          attempts: [
            {
              frameId: 'mp-p01-tea',
              targetPatternId: 'P01_question_flip',
              dimension: 'force',
              selectedSlotId: 'slot-mp-p01-tea-p01',
              selectedPatternId: null,
              correct: true,
              responseMs: 1200,
              at: '2025-12-31T10:00:00.000Z',
            },
          ],
          updatedAt: 100,
        },
      },
    })
  );
  assert.strictEqual(exerciseFirst.exercises.measure.total, 5);
  assert.strictEqual(exerciseFirst.exercises.mood.patterns.P01_question_flip.reps, 1);
  assert.strictEqual(exerciseFirst.exercises.mood.attempts.length, 1);

  const exerciseSecond = core.mergeWorkspaces(
    exerciseFirst,
    core.normalizeIncomingWorkspace({
      exercises: {
        measure: { correct: 4, total: 6, streak: 2, bestStreak: 3, updatedAt: 200 },
        mood: {
          patterns: {
            P01_question_flip: {
              ease: 2.7,
              intervalDays: 3,
              reps: 2,
              lapses: 0,
              nextDueIso: '2026-01-03T00:00:00.000Z',
              introduced: true,
              introducedOn: '2025-12-31',
              confusedWith: { P06_obvious_reminder: 2 },
              updatedAt: 200,
            },
            P02_soft_suggestion_guess: {
              ease: 2.5,
              intervalDays: 0,
              reps: 0,
              lapses: 1,
              nextDueIso: '2026-01-02T00:00:00.000Z',
              introduced: true,
              introducedOn: '2026-01-01',
              confusedWith: {},
              updatedAt: 150,
            },
          },
          attempts: [
            {
              frameId: 'mp-p01-tea',
              targetPatternId: 'P01_question_flip',
              dimension: 'force',
              selectedSlotId: 'slot-mp-p01-tea-p01',
              selectedPatternId: null,
              correct: true,
              responseMs: 1200,
              at: '2025-12-31T10:00:00.000Z',
            },
            {
              frameId: 'mp-p01-come',
              targetPatternId: 'P01_question_flip',
              dimension: 'force',
              selectedSlotId: 'slot-mp-p01-come-p06',
              selectedPatternId: 'P06_obvious_reminder',
              correct: false,
              responseMs: 900,
              at: '2026-01-01T10:00:00.000Z',
            },
          ],
          updatedAt: 200,
        },
      },
    })
  );
  assert.strictEqual(exerciseSecond.exercises.measure.total, 6);
  assert.strictEqual(exerciseSecond.exercises.measure.bestStreak, 3);
  assert.strictEqual(exerciseSecond.exercises.mood.patterns.P01_question_flip.reps, 2);
  assert.strictEqual(
    exerciseSecond.exercises.mood.patterns.P01_question_flip.confusedWith
      .P06_obvious_reminder,
    2
  );
  assert.strictEqual(
    exerciseSecond.exercises.mood.patterns.P02_soft_suggestion_guess.lapses,
    1
  );
  assert.strictEqual(exerciseSecond.exercises.mood.attempts.length, 2);

  const exerciseOlder = core.mergeWorkspaces(
    exerciseSecond,
    core.normalizeIncomingWorkspace({
      exercises: {
        measure: { correct: 1, total: 2, streak: 0, bestStreak: 1, updatedAt: 50 },
        mood: {
          patterns: {
            P01_question_flip: {
              ease: 2,
              intervalDays: 1,
              reps: 1,
              lapses: 4,
              nextDueIso: '2025-12-01T00:00:00.000Z',
              introduced: true,
              introducedOn: '2025-12-31',
              confusedWith: { P02_soft_suggestion_guess: 5 },
              updatedAt: 50,
            },
          },
          attempts: [],
          updatedAt: 50,
        },
      },
    })
  );
  assert.strictEqual(exerciseOlder.exercises.measure.total, 6);
  assert.strictEqual(exerciseOlder.exercises.mood.patterns.P01_question_flip.reps, 2);
  assert.ok(
    exerciseOlder.exercises.mood.patterns.P01_question_flip.confusedWith
      .P02_soft_suggestion_guess === 5
  );
  assert.strictEqual(exerciseOlder.exercises.mood.attempts.length, 2);

  const forwards = core.toPublicWorkspace(
    core.mergeWorkspaces(exerciseSecond, core.normalizeIncomingWorkspace({ exercises: exerciseOlder.exercises }))
  ).exercises;
  const backwards = core.toPublicWorkspace(
    core.mergeWorkspaces(core.normalizeStoredWorkspace({ exercises: exerciseOlder.exercises }), exerciseSecond)
  ).exercises;
  assert.strictEqual(core.stableStringify(forwards), core.stableStringify(backwards));

  const moodReset = core.mergeWorkspaces(
    exerciseSecond,
    core.normalizeIncomingWorkspace({
      exercises: {
        mood: { generation: 1, patterns: {}, attempts: [], updatedAt: 300 },
      },
    })
  );
  assert.strictEqual(moodReset.exercises.mood.generation, 1);
  assert.strictEqual(Object.keys(moodReset.exercises.mood.patterns).length, 0);
  assert.strictEqual(moodReset.exercises.mood.attempts.length, 0);
  const staleAfterMoodReset = core.mergeWorkspaces(
    moodReset,
    core.normalizeIncomingWorkspace({
      exercises: {
        mood: {
          generation: 0,
          patterns: {
            P01_question_flip: { reps: 9, updatedAt: 9999 },
          },
          attempts: exerciseSecond.exercises.mood.attempts,
          updatedAt: 9999,
        },
      },
    })
  );
  assert.strictEqual(staleAfterMoodReset.exercises.mood.generation, 1);
  assert.strictEqual(
    Object.keys(staleAfterMoodReset.exercises.mood.patterns).length,
    0
  );

  const learningEventA = {
    id: 'evt-a',
    at: 1766740800000,
    feature: 'measure',
    skillId: 'measure:书',
    label: '书 · book',
    group: 'classifier',
    correct: false,
    difficulty: 4,
    weight: 1.69,
    points: 3,
    responseMs: 3000,
    detail: '个 → 本',
  };
  const learningFirst = core.mergeWorkspaces(
    core.normalizeStoredWorkspace({}),
    core.normalizeIncomingWorkspace({
      exercises: { learning: { events: [learningEventA], updatedAt: 100 } },
    })
  );
  assert.strictEqual(learningFirst.exercises.learning.events.length, 1);
  assert.strictEqual(learningFirst.exercises.learning.points, 3);
  const learningSecond = core.mergeWorkspaces(
    learningFirst,
    core.normalizeIncomingWorkspace({
      exercises: {
        learning: {
          events: [
            learningEventA,
            {
              id: 'evt-b',
              at: 1766740900000,
              feature: 'mood',
              skillId: 'mood:P01_question_flip',
              label: 'Question flip',
              group: 'force',
              correct: true,
              difficulty: 3,
              weight: 1,
              points: 12,
              responseMs: 2000,
              detail: '吗 → 吗',
            },
          ],
          updatedAt: 200,
        },
      },
    })
  );
  assert.strictEqual(learningSecond.exercises.learning.events.length, 2);
  assert.strictEqual(learningSecond.exercises.learning.points, 15);
  assert.deepStrictEqual(
    learningSecond.exercises.learning.events.map((e) => e.id),
    ['evt-a', 'evt-b']
  );
  const learningReset = core.mergeWorkspaces(
    learningSecond,
    core.normalizeIncomingWorkspace({
      exercises: { learning: { generation: 1, events: [], updatedAt: 300 } },
    })
  );
  assert.strictEqual(learningReset.exercises.learning.generation, 1);
  assert.strictEqual(learningReset.exercises.learning.events.length, 0);
  assert.strictEqual(learningReset.exercises.learning.points, 0);
  const learningStale = core.mergeWorkspaces(
    learningReset,
    core.normalizeIncomingWorkspace({
      exercises: { learning: { generation: 0, events: [learningEventA] } },
    })
  );
  assert.strictEqual(learningStale.exercises.learning.events.length, 0);

  const cleanedExercises = core.normalizeExercises({
    measure: { correct: 999, total: 2, streak: -1, bestStreak: 5, updatedAt: 'bad' },
    mood: {
      patterns: {
        'not-a-pattern': { reps: 4 },
        P03_open_thread: { reps: -2, ease: 99, nextDueIso: 'x' },
      },
      attempts: [{ frameId: '', targetPatternId: 'P03_open_thread' }],
    },
  });
  assert.strictEqual(cleanedExercises.measure.correct, 2);
  assert.strictEqual(cleanedExercises.measure.streak, 0);
  assert.strictEqual(cleanedExercises.measure.updatedAt, 0);
  assert.strictEqual(Object.keys(cleanedExercises.mood.patterns).length, 1);
  assert.strictEqual(cleanedExercises.mood.patterns.P03_open_thread.reps, 0);
  assert.strictEqual(cleanedExercises.mood.patterns.P03_open_thread.ease, 3);
  assert.strictEqual(cleanedExercises.mood.attempts.length, 0);

  console.log('sync core checks passed.');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});

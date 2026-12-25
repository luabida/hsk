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

  const sceneFirst = core.mergeWorkspaces(
    core.normalizeStoredWorkspace({}),
    core.normalizeIncomingWorkspace({
      scenes: {
        fields: {
          'p:雨': { c: 1, d: 'device-a', at: 100, v: 'Umbrella' },
          'a:b': { c: 1, d: 'device-a', at: 100, v: 'Brad Pitt' },
          's:好': { c: 1, d: 'device-a', at: 100, v: 'A woman and child.' },
          'bad-key': { c: 1, d: 'device-a', at: 100, v: 'ignored' },
        },
      },
    })
  );
  assert.deepStrictEqual(Object.keys(sceneFirst.scenes.fields).sort(), [
    'a:b',
    'p:雨',
    's:好',
  ]);
  assert.strictEqual(sceneFirst.scenes.fields['p:雨'].v, 'Umbrella');

  const sceneSecond = core.mergeWorkspaces(
    sceneFirst,
    core.normalizeIncomingWorkspace({
      scenes: {
        fields: {
          'p:雨': { c: 2, d: 'device-b', at: 200, v: 'Guarda-chuva' },
          'r:3': { c: 2, d: 'device-b', at: 200, v: 'Quarto' },
        },
      },
    })
  );
  assert.strictEqual(sceneSecond.scenes.fields['p:雨'].v, 'Guarda-chuva');
  assert.strictEqual(sceneSecond.scenes.fields['a:b'].v, 'Brad Pitt');
  assert.strictEqual(sceneSecond.scenes.fields['r:3'].v, 'Quarto');

  const sceneStale = core.mergeWorkspaces(
    sceneSecond,
    core.normalizeIncomingWorkspace({
      scenes: {
        fields: {
          'p:雨': { c: 1, d: 'device-z', at: 999, v: 'Old umbrella' },
          's:好': { c: 3, d: 'device-a', at: 300 },
        },
      },
    })
  );
  assert.strictEqual(sceneStale.scenes.fields['p:雨'].v, 'Guarda-chuva');
  assert.strictEqual(sceneStale.scenes.fields['s:好'].v, undefined);
  assert.strictEqual(sceneStale.scenes.fields['a:b'].v, 'Brad Pitt');

  const tieA = core.mergeWorkspaces(
    core.normalizeStoredWorkspace({}),
    core.normalizeIncomingWorkspace({
      scenes: {
        fields: { 'p:口': { c: 5, d: 'device-a', at: 1, v: 'Megaphone' } },
      },
    })
  );
  const tieB = core.mergeWorkspaces(
    core.normalizeStoredWorkspace({}),
    core.normalizeIncomingWorkspace({
      scenes: {
        fields: { 'p:口': { c: 5, d: 'device-b', at: 1, v: 'Microfone' } },
      },
    })
  );
  assert.deepStrictEqual(
    core.toPublicWorkspace(core.mergeWorkspaces(tieA, tieB)).scenes,
    core.toPublicWorkspace(core.mergeWorkspaces(tieB, tieA)).scenes
  );
  assert.strictEqual(
    core.toPublicWorkspace(core.mergeWorkspaces(tieA, tieB)).scenes.fields[
      'p:口'
    ].v,
    'Microfone'
  );

  assert.strictEqual(
    core.normalizeScenes({
      fields: {
        'p:雨': { c: 1, d: 'device-a', at: 1, v: 'x'.repeat(5001) },
      },
    }).fields['p:雨'].v.length,
    5000
  );

  console.log('sync core checks passed.');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});

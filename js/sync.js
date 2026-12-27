(function (root) {
  'use strict';

  const CONFIG_KEY = 'hskwriter:sync';
  const META_KEY = 'hskwriter:sync-meta';
  const FINGERPRINT_KEY = 'hskwriter:sync-fingerprints';
  const API_URL = '/api/sync';
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const CODE_LENGTH = 26;
  const DEBOUNCE_MS = 700;
  const POLL_MS = 25000;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const HEX_64_RE = /^[a-f0-9]{64}$/;
  const RESET_TOKEN_RE = /^[A-Za-z0-9_-]{8,128}$/;
  const MEASURE_STORAGE_KEY = 'hskwriter:measure-words';
  const MOOD_STORAGE_KEY = 'hskwriter:mood-words';
  const LEARNING_STORAGE_KEY = 'hskwriter:learning';
  const MAX_MOOD_PATTERNS = 100;
  const MAX_MOOD_ATTEMPTS = 500;
  const MAX_MOOD_COUNT = 1000000;
  const MAX_LEARNING_EVENTS = 1000;
  const LEARNING_DIFFICULTY_WEIGHTS = { 1: 0.6, 2: 0.8, 3: 1.0, 4: 1.3, 5: 1.6 };
  const LEARNING_BASE_POINTS = {
    practice: { correct: 8, wrong: 2 },
    measure: { correct: 10, wrong: 2 },
    mood: { correct: 10, wrong: 2 },
    adverb: { correct: 4, wrong: 1 },
    component: { correct: 4, wrong: 1 },
  };
  const PATTERN_ID_RE = /^P\d{2}_[a-z_]+$/;
  const MOOD_DIMENSIONS = new Set([
    'force',
    'epistemic',
    'aspect_state',
    'discourse_redirect',
    'affect',
  ]);

  let els = {};
  let initialized = false;
  let syncTimer = null;
  let inFlight = null;
  let rerun = false;
  let errorKey = '';
  let flashTimer = null;
  let status = {
    state: 'off',
    key: 'Sync is off',
    params: null,
    lastSyncAt: 0,
  };

  function t(key, vars) {
    return root.I18N ? root.I18N.t(key, vars) : key;
  }

  function readJson(key, fallback) {
    try {
      const raw = root.localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      root.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function defaultConfig() {
    return { code: '', syncId: '', revision: 0, lastSyncAt: 0 };
  }

  function readConfig() {
    const raw = readJson(CONFIG_KEY, {});
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return defaultConfig();
    }
    const syncId = HEX_64_RE.test(String(raw.syncId || ''))
      ? String(raw.syncId)
      : '';
    return {
      code: syncId ? String(raw.code || '') : '',
      syncId,
      revision: syncId ? Math.max(0, Number(raw.revision) || 0) : 0,
      lastSyncAt: syncId ? Math.max(0, Number(raw.lastSyncAt) || 0) : 0,
    };
  }

  function writeConfig(config) {
    writeJson(CONFIG_KEY, {
      code: config.code || '',
      syncId: config.syncId || '',
      revision: Math.max(0, Number(config.revision) || 0),
      lastSyncAt: Math.max(0, Number(config.lastSyncAt) || 0),
    });
  }

  function readMeta() {
    const raw = readJson(META_KEY, {});
    const meta = {
      generations: {},
      pendingResets: {},
    };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return meta;
    if (raw.generations && typeof raw.generations === 'object' && !Array.isArray(raw.generations)) {
      for (const [syncId, decks] of Object.entries(raw.generations)) {
        if (!HEX_64_RE.test(syncId) || !decks || typeof decks !== 'object' || Array.isArray(decks)) continue;
        const clean = {};
        for (const [fp, gen] of Object.entries(decks)) {
          if (!HEX_64_RE.test(fp)) continue;
          const n = Number(gen);
          if (Number.isInteger(n) && n >= 0) clean[fp] = n;
        }
        meta.generations[syncId] = clean;
      }
    }
    if (raw.pendingResets && typeof raw.pendingResets === 'object' && !Array.isArray(raw.pendingResets)) {
      for (const [syncId, decks] of Object.entries(raw.pendingResets)) {
        if (!HEX_64_RE.test(syncId) || !decks || typeof decks !== 'object' || Array.isArray(decks)) continue;
        const clean = {};
        for (const [deckId, token] of Object.entries(decks)) {
          if (RESET_TOKEN_RE.test(String(token || ''))) clean[deckId] = String(token);
        }
        meta.pendingResets[syncId] = clean;
      }
    }
    return meta;
  }

  function writeMeta(meta) {
    writeJson(META_KEY, meta);
  }

  function getGeneration(meta, syncId, fp) {
    const decks = meta.generations[syncId] || {};
    return Number.isInteger(decks[fp]) ? decks[fp] : 0;
  }

  function setGeneration(meta, syncId, fp, generation) {
    if (!meta.generations[syncId]) meta.generations[syncId] = {};
    meta.generations[syncId][fp] = Math.max(0, Number(generation) || 0);
  }

  function getPendingReset(meta, syncId, deckId) {
    const decks = meta.pendingResets[syncId] || {};
    return decks[deckId] || null;
  }

  function clearPendingReset(meta, syncId, deckId, token) {
    const decks = meta.pendingResets[syncId];
    if (!decks) return;
    if (token && decks[deckId] !== token) return;
    delete decks[deckId];
    if (!Object.keys(decks).length) delete meta.pendingResets[syncId];
  }

  function readFingerprintCache() {
    const raw = readJson(FINGERPRINT_KEY, {});
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  }

  function writeFingerprintCache(cache) {
    writeJson(FINGERPRINT_KEY, cache);
  }

  function cleanIdList(raw) {
    if (!Array.isArray(raw)) return [];
    const ids = new Set();
    for (const value of raw) {
      if (typeof value !== 'string' && typeof value !== 'number') continue;
      const id = String(value).trim();
      if (!id || id.length > 160) continue;
      ids.add(id);
    }
    return Array.from(ids).sort();
  }

  function cleanHistory(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const history = {};
    for (const date of Object.keys(raw).sort()) {
      if (!DATE_RE.test(date)) continue;
      const ids = cleanIdList(raw[date]);
      if (ids.length) history[date] = ids;
    }
    return history;
  }

  function readLocalProgress(deckId) {
    return {
      completed: cleanIdList(
        readJson('hskwriter:progress:' + deckId, [])
      ),
      history: cleanHistory(
        readJson('hskwriter:history:' + deckId, {})
      ),
    };
  }

  function writeLocalProgress(deckId, progress) {
    writeJson('hskwriter:progress:' + deckId, progress.completed);
    writeJson('hskwriter:history:' + deckId, progress.history);
  }

  function mergeProgress(left, right) {
    const completed = Array.from(
      new Set([...(left.completed || []), ...(right.completed || [])])
    ).sort();
    const dates = new Set([
      ...Object.keys(left.history || {}),
      ...Object.keys(right.history || {}),
    ]);
    const history = {};
    for (const date of Array.from(dates).sort()) {
      if (!DATE_RE.test(date)) continue;
      const ids = Array.from(
        new Set([
          ...((left.history || {})[date] || []),
          ...((right.history || {})[date] || []),
        ])
      ).sort();
      if (ids.length) history[date] = ids;
    }
    return { completed, history };
  }

  function progressEqual(left, right) {
    return (
      JSON.stringify({
        completed: cleanIdList(left.completed),
        history: cleanHistory(left.history),
      }) ===
      JSON.stringify({
        completed: cleanIdList(right.completed),
        history: cleanHistory(right.history),
      })
    );
  }

  function cleanExerciseCount(value, max) {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(Math.floor(n), max == null ? 1000000000 : max);
  }

  function cleanExerciseUpdatedAt(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(Math.floor(n), 9007199254740991);
  }

  function normalizeMeasureState(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { correct: 0, total: 0, streak: 0, bestStreak: 0, updatedAt: 0 };
    }
    const total = cleanExerciseCount(raw.total);
    const streak = cleanExerciseCount(raw.streak);
    return {
      correct: Math.min(total, cleanExerciseCount(raw.correct)),
      total,
      streak,
      bestStreak: Math.max(streak, cleanExerciseCount(raw.bestStreak)),
      updatedAt: cleanExerciseUpdatedAt(raw.updatedAt),
    };
  }

  function compareMeasureStates(left, right) {
    if (left.updatedAt !== right.updatedAt) return left.updatedAt > right.updatedAt ? 1 : -1;
    if (left.total !== right.total) return left.total > right.total ? 1 : -1;
    if (left.correct !== right.correct) return left.correct > right.correct ? 1 : -1;
    if (left.bestStreak !== right.bestStreak) return left.bestStreak > right.bestStreak ? 1 : -1;
    if (left.streak !== right.streak) return left.streak > right.streak ? 1 : -1;
    return 0;
  }

  function mergeMeasureStates(leftInput, rightInput) {
    const left = normalizeMeasureState(leftInput);
    const right = normalizeMeasureState(rightInput);
    return compareMeasureStates(left, right) >= 0 ? left : right;
  }

  function cleanConfusedWith(raw) {
    const confusedWith = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return confusedWith;
    let count = 0;
    for (const key of Object.keys(raw).sort()) {
      if (count >= MAX_MOOD_PATTERNS) break;
      if (!PATTERN_ID_RE.test(key) || key.length > 64) continue;
      const value = cleanExerciseCount(raw[key], MAX_MOOD_COUNT);
      if (!value) continue;
      confusedWith[key] = value;
      count++;
    }
    return confusedWith;
  }

  function normalizeMoodPattern(raw, patternId) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if (!PATTERN_ID_RE.test(patternId) || patternId.length > 64) return null;
    const easeRaw = Number(raw.ease);
    const ease = Number.isFinite(easeRaw)
      ? Math.min(3, Math.max(1, easeRaw))
      : 2.5;
    const nextDueIso =
      typeof raw.nextDueIso === 'string' && raw.nextDueIso.length <= 40
        ? raw.nextDueIso
        : new Date(0).toISOString();
    return {
      patternId,
      ease,
      intervalDays: cleanExerciseCount(raw.intervalDays, 36500),
      reps: cleanExerciseCount(raw.reps, MAX_MOOD_COUNT),
      lapses: cleanExerciseCount(raw.lapses, MAX_MOOD_COUNT),
      nextDueIso,
      introduced: !!raw.introduced,
      introducedOn: DATE_RE.test(String(raw.introducedOn || ''))
        ? String(raw.introducedOn)
        : null,
      confusedWith: cleanConfusedWith(raw.confusedWith),
      updatedAt: cleanExerciseUpdatedAt(raw.updatedAt),
    };
  }

  function normalizeMoodAttempt(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const frameId = String(raw.frameId || '').trim().slice(0, 160);
    const targetPatternId = String(raw.targetPatternId || '');
    const selectedSlotId = String(raw.selectedSlotId || '').trim().slice(0, 160);
    if (!frameId || !PATTERN_ID_RE.test(targetPatternId)) return null;
    const selectedPatternId = PATTERN_ID_RE.test(String(raw.selectedPatternId || ''))
      ? String(raw.selectedPatternId)
      : null;
    const dimension = MOOD_DIMENSIONS.has(raw.dimension) ? raw.dimension : 'force';
    const responseRaw = Number(raw.responseMs);
    const responseMs =
      Number.isFinite(responseRaw) && responseRaw >= 0
        ? Math.min(Math.floor(responseRaw), 3600000)
        : 0;
    return {
      frameId,
      targetPatternId,
      dimension,
      selectedSlotId,
      selectedPatternId,
      correct: !!raw.correct,
      responseMs,
      at: typeof raw.at === 'string' ? raw.at.slice(0, 40) : '',
    };
  }

  function attemptSignature(attempt) {
    return attempt.at + '\u0001' + attempt.frameId + '\u0001' + attempt.selectedSlotId;
  }

  function normalizeMoodAttempts(raw) {
    if (!Array.isArray(raw)) return [];
    const bySignature = new Map();
    for (const row of raw.slice(-1000)) {
      const attempt = normalizeMoodAttempt(row);
      if (!attempt) continue;
      const signature = attemptSignature(attempt);
      const existing = bySignature.get(signature);
      if (!existing || JSON.stringify(attempt) >= JSON.stringify(existing)) {
        bySignature.set(signature, attempt);
      }
    }
    return Array.from(bySignature.values())
      .sort((a, b) => {
        if (a.at !== b.at) return a.at < b.at ? -1 : 1;
        return attemptSignature(a) < attemptSignature(b) ? -1 : 1;
      })
      .slice(-MAX_MOOD_ATTEMPTS);
  }

  function normalizeMoodState(raw) {
    const source =
      raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const patterns = {};
    const sourcePatterns =
      source.patterns &&
      typeof source.patterns === 'object' &&
      !Array.isArray(source.patterns)
        ? source.patterns
        : {};
    let count = 0;
    for (const key of Object.keys(sourcePatterns).sort()) {
      if (count >= MAX_MOOD_PATTERNS) break;
      if (!PATTERN_ID_RE.test(key) || key.length > 64) continue;
      const pattern = normalizeMoodPattern(sourcePatterns[key], key);
      if (!pattern) continue;
      patterns[key] = pattern;
      count++;
    }
    const attempts = normalizeMoodAttempts(source.attempts);
    let updatedAt = cleanExerciseUpdatedAt(source.updatedAt);
    for (const pattern of Object.values(patterns)) {
      if (pattern.updatedAt > updatedAt) updatedAt = pattern.updatedAt;
    }
    return {
      generation: cleanExerciseCount(source.generation, 1000000000),
      patterns,
      attempts,
      updatedAt,
    };
  }

  function compareMoodPatterns(left, right) {
    if (left.updatedAt !== right.updatedAt) return left.updatedAt > right.updatedAt ? 1 : -1;
    if (left.reps !== right.reps) return left.reps > right.reps ? 1 : -1;
    if (left.lapses !== right.lapses) return left.lapses > right.lapses ? 1 : -1;
    if (left.introduced !== right.introduced) return left.introduced ? 1 : -1;
    const leftText = JSON.stringify(left);
    const rightText = JSON.stringify(right);
    if (leftText === rightText) return 0;
    return leftText > rightText ? 1 : -1;
  }

  function mergeMoodPatterns(leftInput, rightInput) {
    const left = normalizeMoodPattern(
      leftInput,
      (leftInput && leftInput.patternId) || ''
    );
    const right = normalizeMoodPattern(
      rightInput,
      (rightInput && rightInput.patternId) || ''
    );
    if (!left) return right;
    if (!right) return left;
    const chosen = compareMoodPatterns(left, right) >= 0 ? left : right;
    const other = chosen === left ? right : left;
    const keys = Array.from(
      new Set([
        ...Object.keys(left.confusedWith),
        ...Object.keys(right.confusedWith),
      ])
    ).sort();
    const confusedWith = {};
    for (const key of keys) {
      confusedWith[key] = Math.max(
        left.confusedWith[key] || 0,
        right.confusedWith[key] || 0
      );
    }
    return {
      patternId: chosen.patternId,
      ease: chosen.ease,
      intervalDays: chosen.intervalDays,
      reps: chosen.reps,
      lapses: chosen.lapses,
      nextDueIso: chosen.nextDueIso,
      introduced: left.introduced || right.introduced,
      introducedOn: chosen.introduced
        ? chosen.introducedOn
        : other.introducedOn || chosen.introducedOn,
      confusedWith,
      updatedAt: Math.max(left.updatedAt, right.updatedAt),
    };
  }

  function mergeMoodStates(leftInput, rightInput) {
    const left = normalizeMoodState(leftInput);
    const right = normalizeMoodState(rightInput);
    if (left.generation !== right.generation) {
      return left.generation > right.generation ? left : right;
    }
    const keys = Array.from(
      new Set([...Object.keys(left.patterns), ...Object.keys(right.patterns)])
    ).sort();
    const patterns = {};
    for (const key of keys) {
      patterns[key] = mergeMoodPatterns(left.patterns[key], right.patterns[key]);
    }
    const attempts = normalizeMoodAttempts([
      ...left.attempts,
      ...right.attempts,
    ]);
    let updatedAt = Math.max(left.updatedAt, right.updatedAt);
    for (const pattern of Object.values(patterns)) {
      if (pattern.updatedAt > updatedAt) updatedAt = pattern.updatedAt;
    }
    return {
      generation: left.generation,
      patterns,
      attempts,
      updatedAt,
    };
  }

  function normalizeLearningEvent(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const id = String(raw.id || '').trim().slice(0, 120);
    const feature = String(raw.feature || '').trim().slice(0, 32);
    const skillId = String(raw.skillId || '').trim().slice(0, 120);
    if (!id || !feature || !skillId) return null;
    const atValue = Number(raw.at);
    const at = Number.isFinite(atValue) && atValue >= 0
      ? Math.min(Math.floor(atValue), 9007199254740991)
      : 0;
    const difficultyRaw = Math.round(Number(raw.difficulty));
    const difficulty = Number.isFinite(difficultyRaw)
      ? Math.min(5, Math.max(1, difficultyRaw))
      : 3;
    const correct = !!raw.correct;
    const diffWeight = LEARNING_DIFFICULTY_WEIGHTS[difficulty] || 1;
    const weightRaw = Number(raw.weight);
    const weight =
      Number.isFinite(weightRaw) && weightRaw >= 0 && weightRaw <= 20
        ? Math.round(weightRaw * 1000) / 1000
        : Math.round(diffWeight * (correct ? 1 : 1.3) * 1000) / 1000;
    const responseRaw = Number(raw.responseMs);
    const responseMs = Number.isFinite(responseRaw) && responseRaw >= 0
      ? Math.min(Math.floor(responseRaw), 3600000)
      : 0;
    const base = LEARNING_BASE_POINTS[feature] || LEARNING_BASE_POINTS.measure;
    let pointsValue = Number(raw.points);
    if (!Number.isFinite(pointsValue) || pointsValue < 0) {
      pointsValue = (correct ? base.correct : base.wrong) * diffWeight;
      if (correct && responseMs > 0 && responseMs <= 3500 && feature !== 'practice') {
        pointsValue += 2;
      }
    }
    return {
      id,
      at,
      feature,
      skillId,
      label: String(raw.label || skillId).trim().slice(0, 160) || skillId,
      group: String(raw.group || feature).trim().slice(0, 64) || feature,
      correct,
      difficulty,
      weight,
      points: Math.min(1000, Math.floor(pointsValue)),
      responseMs,
      detail: String(raw.detail || '').trim().slice(0, 240),
    };
  }

  function normalizeLearningState(raw) {
    const state = { version: 1, generation: 0, points: 0, events: [], updatedAt: 0 };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state;
    state.generation = cleanExerciseCount(raw.generation, 1000000000);
    const source = Array.isArray(raw.events) ? raw.events.slice(-2000) : [];
    const byId = new Map();
    for (const row of source) {
      const event = normalizeLearningEvent(row);
      if (!event) continue;
      const existing = byId.get(event.id);
      if (!existing || JSON.stringify(event) >= JSON.stringify(existing)) {
        byId.set(event.id, event);
      }
    }
    const events = Array.from(byId.values())
      .sort((a, b) => (a.at !== b.at ? a.at - b.at : a.id.localeCompare(b.id)))
      .slice(-MAX_LEARNING_EVENTS);
    state.events = events;
    state.points = events.reduce((sum, event) => sum + event.points, 0);
    state.updatedAt = Math.max(
      cleanExerciseUpdatedAt(raw.updatedAt),
      events.reduce((max, event) => Math.max(max, event.at), 0)
    );
    return state;
  }

  function mergeLearningStates(leftInput, rightInput) {
    const left = normalizeLearningState(leftInput);
    const right = normalizeLearningState(rightInput);
    if (left.generation !== right.generation) {
      return left.generation > right.generation ? left : right;
    }
    return normalizeLearningState({
      version: 1,
      generation: left.generation,
      events: [...left.events, ...right.events],
      updatedAt: Math.max(left.updatedAt, right.updatedAt),
    });
  }

  function normalizeExercises(raw) {
    const source =
      raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    return {
      measure: normalizeMeasureState(source.measure),
      mood: normalizeMoodState(source.mood),
      learning: normalizeLearningState(source.learning),
    };
  }

  function mergeExercises(leftInput, rightInput) {
    const left = normalizeExercises(leftInput);
    const right = normalizeExercises(rightInput);
    return {
      measure: mergeMeasureStates(left.measure, right.measure),
      mood: mergeMoodStates(left.mood, right.mood),
    };
  }

  function readLocalExercises() {
    return normalizeExercises({
      measure: readJson(MEASURE_STORAGE_KEY, null),
      mood: readJson(MOOD_STORAGE_KEY, null),
      learning: readJson(LEARNING_STORAGE_KEY, null),
    });
  }

  function applyRemoteExercises(remoteInput) {
    const remote = normalizeExercises(remoteInput);
    const localMeasure = normalizeMeasureState(
      readJson(MEASURE_STORAGE_KEY, null)
    );
    const mergedMeasure = mergeMeasureStates(localMeasure, remote.measure);
    const measureChanged =
      JSON.stringify(mergedMeasure) !== JSON.stringify(localMeasure);
    if (measureChanged) {
      writeJson(MEASURE_STORAGE_KEY, { version: 1, ...mergedMeasure });
    }

    const localMoodRaw = readJson(MOOD_STORAGE_KEY, {});
    const localMood = normalizeMoodState(localMoodRaw);
    const mergedMood = mergeMoodStates(localMood, remote.mood);
    const moodChanged =
      JSON.stringify(mergedMood) !== JSON.stringify(localMood);
    if (moodChanged) {
      const base =
        localMoodRaw &&
        typeof localMoodRaw === 'object' &&
        !Array.isArray(localMoodRaw)
          ? localMoodRaw
          : {};
      writeJson(MOOD_STORAGE_KEY, {
        ...base,
        version: Number(base.version) || 1,
        generation: mergedMood.generation,
        patterns: mergedMood.patterns,
        attempts: mergedMood.attempts,
        updatedAt: mergedMood.updatedAt,
      });
    }
    const localLearning = normalizeLearningState(
      readJson(LEARNING_STORAGE_KEY, null)
    );
    const mergedLearning = mergeLearningStates(localLearning, remote.learning);
    const learningChanged =
      JSON.stringify(mergedLearning) !== JSON.stringify(localLearning);
    if (learningChanged) {
      writeJson(LEARNING_STORAGE_KEY, mergedLearning);
    }
    return {
      measureChanged,
      moodChanged,
      learningChanged,
      changed: measureChanged || moodChanged || learningChanged,
    };
  }

  function normalizeRemoteWorkspace(raw) {
    const decks = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { version: 1, decks, exercises: normalizeExercises(null) };
    }
    const source =
      raw.decks && typeof raw.decks === 'object' && !Array.isArray(raw.decks)
        ? raw.decks
        : {};
    for (const [fp, value] of Object.entries(source)) {
      if (!HEX_64_RE.test(fp) || !value || typeof value !== 'object' || Array.isArray(value)) {
        continue;
      }
      const generation = Number.isInteger(Number(value.generation))
        ? Math.max(0, Number(value.generation))
        : 0;
      const lastResetToken = RESET_TOKEN_RE.test(String(value.lastResetToken || ''))
        ? String(value.lastResetToken)
        : null;
      decks[fp] = {
        generation,
        lastResetToken,
        completed: cleanIdList(value.completed),
        history: cleanHistory(value.history),
      };
    }
    return {
      version: 1,
      decks,
      exercises: normalizeExercises(raw.exercises),
    };
  }

  function bytesToBase32(bytes) {
    let bits = 0;
    let value = 0;
    let out = '';
    for (const byte of bytes) {
      value = (value << 8) | byte;
      bits += 8;
      while (bits >= 5) {
        out += CODE_ALPHABET[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) {
      out += CODE_ALPHABET[(value << (5 - bits)) & 31];
    }
    return out;
  }

  function formatCode(normalized) {
    const groups = [];
    for (let i = 0; i < normalized.length; i += 4) {
      groups.push(normalized.slice(i, i + 4));
    }
    return groups.join('-');
  }

  function normalizeCode(input) {
    const normalized = String(input || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    if (normalized.length !== CODE_LENGTH) return null;
    for (const char of normalized) {
      if (!CODE_ALPHABET.includes(char)) return null;
    }
    return normalized;
  }

  function randomBytes(length) {
    if (!root.crypto || typeof root.crypto.getRandomValues !== 'function') {
      throw new Error('Secure random values are unavailable.');
    }
    const bytes = new Uint8Array(length);
    root.crypto.getRandomValues(bytes);
    return bytes;
  }

  async function sha256Hex(text) {
    if (!root.crypto || !root.crypto.subtle) {
      throw new Error('Secure hashing is unavailable.');
    }
    const data = new TextEncoder().encode(text);
    const digest = await root.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  async function hashCode(normalized) {
    return sha256Hex('hskwriter-sync-v1:' + normalized);
  }

  async function generateCode() {
    const normalized = bytesToBase32(randomBytes(16));
    return {
      normalized,
      code: formatCode(normalized),
      syncId: await hashCode(normalized),
    };
  }

  function generateResetToken() {
    return Array.from(randomBytes(16))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  async function fingerprintForDeck(deckId, cards) {
    const cache = readFingerprintCache();
    if (HEX_64_RE.test(String(cache[deckId] || ''))) {
      return cache[deckId];
    }
    const ids = (Array.isArray(cards) ? cards : [])
      .map((card) => String(card && card.id != null ? card.id : ''))
      .filter(Boolean)
      .sort();
    const fingerprint = await sha256Hex(
      'hskwriter-deck-v1\n' + ids.join('\n')
    );
    cache[deckId] = fingerprint;
    writeFingerprintCache(cache);
    return fingerprint;
  }

  async function collectLocalSnapshot(syncId) {
    const decks = await root.DeckDB.listDecks();
    const meta = readMeta();
    const payload = {};
    const deckByFp = {};
    for (const deck of decks) {
      let cards = [];
      try {
        cards = await root.DeckDB.getCards(deck.id);
      } catch (err) {
        cards = [];
      }
      const fp = await fingerprintForDeck(deck.id, cards);
      if (deckByFp[fp]) continue;
      deckByFp[fp] = deck.id;
      const progress = readLocalProgress(deck.id);
      const deckPayload = {
        generation: getGeneration(meta, syncId, fp),
        completed: progress.completed,
        history: progress.history,
      };
      const pendingToken = getPendingReset(meta, syncId, deck.id);
      if (pendingToken) deckPayload.resetToken = pendingToken;
      payload[fp] = deckPayload;
    }
    return {
      decks: payload,
      deckByFp,
      exercises: readLocalExercises(),
    };
  }

  function applyRemoteWorkspace(options) {
    const workspace = normalizeRemoteWorkspace(options.workspace);
    const syncId = options.syncId;
    const snapshot = options.snapshot;
    const meta = readMeta();
    const changedDeckIds = [];
    const resetDeckIds = [];

    for (const [fp, deckId] of Object.entries(snapshot.deckByFp)) {
      const remoteDeck = workspace.decks[fp];
      if (!remoteDeck) continue;
      const sent = snapshot.decks[fp] || { generation: 0 };
      const sentGen = Number(sent.generation) || 0;
      const sentToken = sent.resetToken || null;
      const pendingToken = getPendingReset(meta, syncId, deckId);
      const remoteGen = remoteDeck.generation;

      if (pendingToken && pendingToken !== sentToken) {
        if (sentToken && remoteGen > sentGen) {
          setGeneration(meta, syncId, fp, Math.max(getGeneration(meta, syncId, fp), remoteGen));
        }
        rerun = true;
        continue;
      }

      if (sentToken && remoteDeck.lastResetToken === sentToken) {
        setGeneration(meta, syncId, fp, Math.max(getGeneration(meta, syncId, fp), remoteGen));
        clearPendingReset(meta, syncId, deckId, sentToken);
        const current = readLocalProgress(deckId);
        const merged = mergeProgress(current, remoteDeck);
        if (!progressEqual(current, merged)) {
          writeLocalProgress(deckId, merged);
          changedDeckIds.push(deckId);
        }
        continue;
      }

      if (remoteGen > sentGen) {
        setGeneration(meta, syncId, fp, remoteGen);
        if (sentToken) clearPendingReset(meta, syncId, deckId, sentToken);
        writeLocalProgress(deckId, remoteDeck);
        changedDeckIds.push(deckId);
        resetDeckIds.push(deckId);
        continue;
      }

      if (remoteGen === sentGen) {
        if (sentToken) {
          rerun = true;
          continue;
        }
        const current = readLocalProgress(deckId);
        const merged = mergeProgress(current, remoteDeck);
        if (!progressEqual(current, merged)) {
          writeLocalProgress(deckId, merged);
          changedDeckIds.push(deckId);
        }
        continue;
      }

      rerun = true;
    }

    writeMeta(meta);
    const exerciseResult = applyRemoteExercises(workspace.exercises);
    return {
      changedDeckIds,
      resetDeckIds,
      exercisesChanged: exerciseResult.changed,
      measureChanged: exerciseResult.measureChanged,
      moodChanged: exerciseResult.moodChanged,
      learningChanged: exerciseResult.learningChanged,
    };
  }

  async function apiSync(syncId, decks, exercises) {
    if (typeof root.fetch !== 'function') {
      throw new Error('Fetch is unavailable.');
    }
    const response = await root.fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: syncId,
        data: {
          version: 1,
          decks,
          exercises: exercises || {},
        },
      }),
      cache: 'no-store',
      credentials: 'same-origin',
    });
    if (!response.ok) {
      const err = new Error('sync_http_' + response.status);
      err.status = response.status;
      throw err;
    }
    const payload = await response.json();
    if (
      !payload ||
      typeof payload !== 'object' ||
      !payload.workspace ||
      typeof payload.revision !== 'number'
    ) {
      throw new Error('Sync response is invalid.');
    }
    return payload;
  }

  function scheduleSync(delay) {
    if (!initialized) return;
    const config = readConfig();
    if (!config.syncId) return;
    if (inFlight) {
      rerun = true;
      return;
    }
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(
      () => {
        syncTimer = null;
        syncNow();
      },
      delay == null ? DEBOUNCE_MS : delay
    );
  }

  async function syncNow() {
    const config = readConfig();
    if (!config.syncId) {
      setStatus('off', 'Sync is off');
      return null;
    }
    if (inFlight) {
      rerun = true;
      return inFlight;
    }
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    if (root.navigator && root.navigator.onLine === false) {
      setStatus(
        'offline',
        'Offline — changes will sync automatically when you reconnect'
      );
      return null;
    }

    const syncId = config.syncId;
    inFlight = (async () => {
      setStatus('syncing', 'Syncing…');
      let snapshot = null;
      try {
        snapshot = await collectLocalSnapshot(syncId);
        const result = await apiSync(
          syncId,
          snapshot.decks,
          snapshot.exercises
        );
        const active = readConfig();
        if (active.syncId !== syncId) {
          rerun = true;
          return;
        }
        const applied = applyRemoteWorkspace({
          workspace: result.workspace,
          syncId,
          snapshot,
        });
        const latest = readConfig();
        if (latest.syncId === syncId) {
          latest.revision = Number(result.revision) || 0;
          latest.lastSyncAt = Date.now();
          writeConfig(latest);
        }
        setStatus('synced', 'Connected', null, Date.now());
        if (
          applied.changedDeckIds.length ||
          applied.resetDeckIds.length ||
          applied.exercisesChanged
        ) {
          root.dispatchEvent(
            new CustomEvent('progresssynced', {
              detail: {
                changedDeckIds: applied.changedDeckIds,
                resetDeckIds: applied.resetDeckIds,
                exercisesChanged: applied.exercisesChanged,
                measureChanged: applied.measureChanged,
                moodChanged: applied.moodChanged,
                learningChanged: applied.learningChanged,
              },
            })
          );
        }
      } catch (err) {
        const offline =
          root.navigator && root.navigator.onLine === false;
        if (offline) {
          setStatus(
            'offline',
            'Offline — changes will sync automatically when you reconnect'
          );
        } else {
          setStatus('error', 'Sync failed — changes will retry automatically');
        }
      }
    })().finally(() => {
      inFlight = null;
      const runAgain = rerun;
      rerun = false;
      if (runAgain && readConfig().syncId) scheduleSync(150);
    });

    return inFlight;
  }

  function showError(key) {
    errorKey = key || '';
    if (!els.syncError) return;
    if (errorKey) {
      els.syncError.textContent = t(errorKey);
      els.syncError.classList.remove('hidden');
    } else {
      els.syncError.textContent = '';
      els.syncError.classList.add('hidden');
    }
  }

  function statusText() {
    const base = t(status.key, status.params);
    if (status.state === 'synced' && status.lastSyncAt) {
      const time = new Date(status.lastSyncAt).toLocaleTimeString(
        root.I18N ? root.I18N.lang : 'en-US',
        { hour: '2-digit', minute: '2-digit' }
      );
      return base + ' · ' + time;
    }
    return base;
  }

  function setStatus(state, key, params, lastSyncAt) {
    status = {
      state,
      key,
      params: params || null,
      lastSyncAt: lastSyncAt || (state === 'synced' ? status.lastSyncAt : 0),
    };
    renderStatus();
    renderButton();
  }

  function renderStatus() {
    if (els.syncStatusText) els.syncStatusText.textContent = statusText();
    if (els.syncStatus) els.syncStatus.dataset.state = status.state;
  }

  function renderButton() {
    if (!els.syncBtn) return;
    els.syncBtn.dataset.state = status.state;
    const label = t('Sync progress');
    els.syncBtn.title = label;
    els.syncBtn.setAttribute('aria-label', label);
  }

  function renderSyncUI() {
    const config = readConfig();
    const linked = !!config.syncId;
    if (els.syncSetupPanel) {
      els.syncSetupPanel.classList.toggle('hidden', linked);
    }
    if (els.syncLinkedPanel) {
      els.syncLinkedPanel.classList.toggle('hidden', !linked);
    }
    if (els.syncCodeDisplay) {
      els.syncCodeDisplay.value = linked
        ? config.code || formatCode(normalizeCode(config.code) || '')
        : '';
    }
    if (els.syncCopyBtn) els.syncCopyBtn.disabled = !linked;
    if (els.syncCopyLinkBtn) els.syncCopyLinkBtn.disabled = !linked;
    if (els.syncNowBtn) els.syncNowBtn.disabled = !linked;
    if (els.syncDisconnectBtn) els.syncDisconnectBtn.disabled = !linked;
    if (els.syncError) showError(errorKey);
    renderStatus();
    renderButton();
  }

  function openDialog() {
    if (!els.syncDialog) return;
    renderSyncUI();
    if (typeof els.syncDialog.showModal === 'function') {
      if (!els.syncDialog.open) els.syncDialog.showModal();
    } else {
      els.syncDialog.setAttribute('open', '');
    }
  }

  function closeDialog() {
    if (!els.syncDialog) return;
    if (typeof els.syncDialog.close === 'function') {
      if (els.syncDialog.open) els.syncDialog.close();
    } else {
      els.syncDialog.removeAttribute('open');
    }
  }

  async function createWorkspace() {
    showError('');
    try {
      const generated = await generateCode();
      writeConfig({
        code: generated.code,
        syncId: generated.syncId,
        revision: 0,
        lastSyncAt: 0,
      });
      setStatus('syncing', 'Syncing…');
      renderSyncUI();
      await syncNow();
    } catch (err) {
      showError('Secure hashing is unavailable in this browser.');
    }
  }

  async function linkWorkspace(input) {
    showError('');
    const normalized = normalizeCode(input);
    if (!normalized) {
      showError('That sync code is not valid. Check it and try again.');
      return false;
    }
    try {
      const syncId = await hashCode(normalized);
      writeConfig({
        code: formatCode(normalized),
        syncId,
        revision: 0,
        lastSyncAt: 0,
      });
      setStatus('syncing', 'Syncing…');
      renderSyncUI();
      await syncNow();
      return true;
    } catch (err) {
      showError('Secure hashing is unavailable in this browser.');
      return false;
    }
  }

  function disconnectWorkspace() {
    if (
      !root.confirm(
        t(
          'Disconnect sync on this device? Local progress stays, but auto-sync will stop.'
        )
      )
    ) {
      return;
    }
    writeConfig(defaultConfig());
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    showError('');
    setStatus('off', 'Sync is off');
    renderSyncUI();
  }

  function copyText(text, button) {
    if (!text) return;
    const done = () => {
      if (!button) return;
      const originalKey = button.getAttribute('data-i18n') || '';
      const original = button.textContent;
      button.textContent = t('Copied');
      if (flashTimer) clearTimeout(flashTimer);
      flashTimer = setTimeout(() => {
        button.textContent = originalKey ? t(originalKey) : original;
      }, 1500);
    };
    if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) {
      root.navigator.clipboard.writeText(text).then(done).catch(() => {});
      return;
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      document.execCommand('copy');
      area.remove();
      done();
    } catch (err) {}
  }

  function markReset(deckId) {
    const config = readConfig();
    if (!config.syncId || !deckId) return;
    const token = generateResetToken();
    const meta = readMeta();
    if (!meta.pendingResets[config.syncId]) {
      meta.pendingResets[config.syncId] = {};
    }
    meta.pendingResets[config.syncId][deckId] = token;
    writeMeta(meta);
    scheduleSync(80);
  }

  function schedule() {
    scheduleSync();
  }

  function cacheEls() {
    els = {
      syncBtn: document.getElementById('syncBtn'),
      syncDialog: document.getElementById('syncDialog'),
      syncCloseBtn: document.getElementById('syncCloseBtn'),
      syncStatus: document.getElementById('syncStatus'),
      syncStatusText: document.getElementById('syncStatusText'),
      syncSetupPanel: document.getElementById('syncSetupPanel'),
      syncLinkedPanel: document.getElementById('syncLinkedPanel'),
      syncCreateBtn: document.getElementById('syncCreateBtn'),
      syncCodeInput: document.getElementById('syncCodeInput'),
      syncLinkBtn: document.getElementById('syncLinkBtn'),
      syncError: document.getElementById('syncError'),
      syncCodeDisplay: document.getElementById('syncCodeDisplay'),
      syncCopyBtn: document.getElementById('syncCopyBtn'),
      syncCopyLinkBtn: document.getElementById('syncCopyLinkBtn'),
      syncNowBtn: document.getElementById('syncNowBtn'),
      syncDisconnectBtn: document.getElementById('syncDisconnectBtn'),
    };
  }

  function bindEvents() {
    if (els.syncBtn) {
      els.syncBtn.addEventListener('click', openDialog);
    }
    if (els.syncCloseBtn) {
      els.syncCloseBtn.addEventListener('click', closeDialog);
    }
    if (els.syncDialog) {
      els.syncDialog.addEventListener('click', (event) => {
        if (event.target === els.syncDialog) closeDialog();
      });
    }
    if (els.syncCreateBtn) {
      els.syncCreateBtn.addEventListener('click', () => {
        createWorkspace();
      });
    }
    if (els.syncLinkBtn) {
      els.syncLinkBtn.addEventListener('click', () => {
        const value = els.syncCodeInput ? els.syncCodeInput.value : '';
        linkWorkspace(value).then((ok) => {
          if (ok && els.syncCodeInput) els.syncCodeInput.value = '';
        });
      });
    }
    if (els.syncCodeInput) {
      els.syncCodeInput.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        if (els.syncLinkBtn) els.syncLinkBtn.click();
      });
    }
    if (els.syncCopyBtn) {
      els.syncCopyBtn.addEventListener('click', () => {
        const config = readConfig();
        copyText(config.code || '', els.syncCopyBtn);
      });
    }
    if (els.syncCopyLinkBtn) {
      els.syncCopyLinkBtn.addEventListener('click', () => {
        const config = readConfig();
        if (!config.code) return;
        const base = root.location.origin + root.location.pathname;
        copyText(base + '#sync=' + encodeURIComponent(config.code), els.syncCopyLinkBtn);
      });
    }
    if (els.syncNowBtn) {
      els.syncNowBtn.addEventListener('click', () => {
        syncNow();
      });
    }
    if (els.syncDisconnectBtn) {
      els.syncDisconnectBtn.addEventListener('click', disconnectWorkspace);
    }
    root.addEventListener('online', () => {
      if (readConfig().syncId) syncNow();
    });
    root.addEventListener('offline', () => {
      if (readConfig().syncId) {
        setStatus(
          'offline',
          'Offline — changes will sync automatically when you reconnect'
        );
      }
    });
    root.addEventListener('focus', () => {
      const config = readConfig();
      if (config.syncId && Date.now() - config.lastSyncAt > 5000) {
        syncNow();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && readConfig().syncId) syncNow();
    });
    root.addEventListener('i18nchange', renderSyncUI);
    root.addEventListener('storage', (event) => {
      if (event.key !== CONFIG_KEY && event.key !== META_KEY) return;
      renderSyncUI();
      if (readConfig().syncId) scheduleSync(100);
    });
  }

  function consumeHashCode() {
    const hash = String(root.location.hash || '');
    if (!hash.startsWith('#sync=')) return null;
    let value = '';
    try {
      value = decodeURIComponent(hash.slice('#sync='.length));
    } catch (err) {
      return null;
    }
    const normalized = normalizeCode(value);
    if (!normalized) return null;
    try {
      root.history.replaceState(null, '', root.location.pathname + root.location.search);
    } catch (err) {}
    return normalized;
  }

  function init() {
    if (initialized) return;
    initialized = true;
    cacheEls();
    bindEvents();
    const config = readConfig();
    if (config.syncId) {
      status = {
        state: 'off',
        key: 'Syncing…',
        params: null,
        lastSyncAt: config.lastSyncAt || 0,
      };
    } else {
      status = {
        state: 'off',
        key: 'Sync is off',
        params: null,
        lastSyncAt: 0,
      };
    }
    renderSyncUI();
    const hashCodeValue = consumeHashCode();
    if (hashCodeValue && !config.syncId) {
      linkWorkspace(hashCodeValue).then((ok) => {
        if (ok) setTimeout(openDialog, 0);
      });
    } else if (hashCodeValue) {
      if (els.syncCodeInput) els.syncCodeInput.value = formatCode(hashCodeValue);
    }
    if (readConfig().syncId) {
      syncNow();
    }
    setInterval(() => {
      if (!document.hidden && readConfig().syncId) syncNow();
    }, POLL_MS);
  }

  root.ProgressSync = {
    init,
    schedule,
    markReset,
    syncNow,
    openDialog,
  };
})(window);

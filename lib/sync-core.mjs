export const SYNC_VERSION = 1;

const MAX_DECKS = 200;
const MAX_CARDS = 50000;
const MAX_HISTORY_DAYS = 10000;
const MAX_ID_LENGTH = 160;
const MAX_TOKEN_LENGTH = 128;
const MAX_GENERATION = 2147483647;
const MAX_APPLIED_RESETS = 24;
const HEX_64_RE = /^[a-f0-9]{64}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{8,128}$/;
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

export function isValidSyncKey(value) {
  return typeof value === 'string' && HEX_64_RE.test(value);
}

export function isValidResetToken(value) {
  return typeof value === 'string' && TOKEN_RE.test(value);
}

function cleanId(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  if (typeof value !== 'string') return '';
  const text = value.trim();
  if (!text || text.length > MAX_ID_LENGTH) return '';
  return text;
}

function cleanIdList(raw, maxCount) {
  if (!Array.isArray(raw)) return [];
  const ids = new Set();
  for (const value of raw) {
    const id = cleanId(value);
    if (id) ids.add(id);
  }
  return Array.from(ids).sort().slice(0, maxCount || MAX_CARDS);
}

function cleanGeneration(value) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) return 0;
  return Math.min(n, MAX_GENERATION);
}

function cleanHistory(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const history = {};
  let days = 0;
  for (const date of Object.keys(raw).sort()) {
    if (!DATE_RE.test(date)) continue;
    if (days >= MAX_HISTORY_DAYS) break;
    const ids = cleanIdList(raw[date]);
    if (!ids.length) continue;
    history[date] = ids;
    days++;
  }
  return history;
}

function cleanAppliedResets(raw, generation) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const entries = [];
  for (const [token, value] of Object.entries(raw)) {
    if (!isValidResetToken(token)) continue;
    const gen = cleanGeneration(value);
    if (gen < 1) continue;
    entries.push([token, gen]);
  }
  entries.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const applied = {};
  for (const [token, gen] of entries.slice(0, MAX_APPLIED_RESETS)) {
    applied[token] = Math.min(gen, generation || gen);
  }
  return applied;
}

function emptyStoredDeck() {
  return {
    generation: 0,
    lastResetToken: null,
    appliedResets: {},
    completed: [],
    history: {},
  };
}

function normalizeIncomingDeck(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const token =
    isValidResetToken(raw.resetToken) && raw.resetToken.length <= MAX_TOKEN_LENGTH
      ? raw.resetToken
      : null;
  return {
    generation: cleanGeneration(raw.generation),
    resetToken: token,
    completed: cleanIdList(raw.completed),
    history: cleanHistory(raw.history),
  };
}

function normalizeStoredDeck(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return emptyStoredDeck();
  }
  const generation = cleanGeneration(raw.generation);
  const appliedResets = cleanAppliedResets(raw.appliedResets, generation);
  let lastResetToken =
    isValidResetToken(raw.lastResetToken) &&
    raw.lastResetToken.length <= MAX_TOKEN_LENGTH
      ? raw.lastResetToken
      : null;
  if (!lastResetToken && generation > 0) {
    let bestGen = 0;
    for (const [token, gen] of Object.entries(appliedResets)) {
      if (gen === generation && gen > bestGen) {
        bestGen = gen;
        lastResetToken = token;
      }
    }
  }
  return {
    generation,
    lastResetToken,
    appliedResets,
    completed: cleanIdList(raw.completed),
    history: cleanHistory(raw.history),
  };
}

export function normalizeIncomingWorkspace(raw) {
  const decks = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const sourceDecks =
      raw.decks && typeof raw.decks === 'object' && !Array.isArray(raw.decks)
        ? raw.decks
        : {};
    let count = 0;
    for (const key of Object.keys(sourceDecks).sort()) {
      if (!isValidSyncKey(key)) continue;
      if (count >= MAX_DECKS) break;
      const deck = normalizeIncomingDeck(sourceDecks[key]);
      if (!deck) continue;
      decks[key] = deck;
      count++;
    }
  }
  return {
    version: SYNC_VERSION,
    decks,
    exercises: normalizeExercises(raw && raw.exercises),
  };
}

export function normalizeStoredWorkspace(raw) {
  const decks = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const sourceDecks =
      raw.decks && typeof raw.decks === 'object' && !Array.isArray(raw.decks)
        ? raw.decks
        : {};
    let count = 0;
    for (const key of Object.keys(sourceDecks).sort()) {
      if (!isValidSyncKey(key)) continue;
      if (count >= MAX_DECKS) break;
      decks[key] = normalizeStoredDeck(sourceDecks[key]);
      count++;
    }
  }
  return {
    version: SYNC_VERSION,
    decks,
    exercises: normalizeExercises(raw && raw.exercises),
  };
}

export function normalizePublicWorkspace(raw) {
  const decks = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const sourceDecks =
      raw.decks && typeof raw.decks === 'object' && !Array.isArray(raw.decks)
        ? raw.decks
        : {};
    let count = 0;
    for (const key of Object.keys(sourceDecks).sort()) {
      if (!isValidSyncKey(key)) continue;
      if (count >= MAX_DECKS) break;
      const deck = normalizeStoredDeck(sourceDecks[key]);
      decks[key] = {
        generation: deck.generation,
        lastResetToken: deck.lastResetToken,
        completed: deck.completed,
        history: deck.history,
      };
      count++;
    }
  }
  return {
    version: SYNC_VERSION,
    decks,
    exercises: normalizeExercises(raw && raw.exercises),
  };
}

function mergeProgress(left, right) {
  const completed = Array.from(
    new Set([...(left.completed || []), ...(right.completed || [])])
  )
    .sort()
    .slice(0, MAX_CARDS);
  const dates = new Set([
    ...Object.keys(left.history || {}),
    ...Object.keys(right.history || {}),
  ]);
  const history = {};
  let dayCount = 0;
  for (const date of Array.from(dates).sort()) {
    if (!DATE_RE.test(date)) continue;
    if (dayCount >= MAX_HISTORY_DAYS) break;
    const ids = Array.from(
      new Set([
        ...((left.history || {})[date] || []),
        ...((right.history || {})[date] || []),
      ])
    )
      .sort()
      .slice(0, MAX_CARDS);
    if (!ids.length) continue;
    history[date] = ids;
    dayCount++;
  }
  return { completed, history };
}

function trimApplied(applied) {
  const entries = Object.entries(applied).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
  );
  const trimmed = {};
  for (const [token, gen] of entries.slice(0, MAX_APPLIED_RESETS)) {
    trimmed[token] = gen;
  }
  return trimmed;
}

function mergeDeck(base, incoming) {
  let generation = base.generation;
  let lastResetToken = base.lastResetToken;
  let appliedResets = { ...base.appliedResets };
  let state = { completed: base.completed, history: base.history };
  const token = incoming.resetToken;

  if (token) {
    if (Object.prototype.hasOwnProperty.call(appliedResets, token)) {
      if (appliedResets[token] === generation) {
        state = mergeProgress(state, incoming);
      }
    } else if (generation < MAX_GENERATION) {
      generation += 1;
      lastResetToken = token;
      appliedResets[token] = generation;
      appliedResets = trimApplied(appliedResets);
      state = mergeProgress({ completed: [], history: {} }, incoming);
    }
  } else if (incoming.generation === generation) {
    state = mergeProgress(state, incoming);
  } else if (incoming.generation > generation) {
    generation = incoming.generation;
    lastResetToken = null;
    appliedResets = {};
    state = {
      completed: incoming.completed,
      history: incoming.history,
    };
  }

  return {
    generation,
    lastResetToken,
    appliedResets,
    completed: state.completed,
    history: state.history,
  };
}

function cleanCount(value, max = 1000000000) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(Math.floor(n), max);
}

function cleanUpdatedAt(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(Math.floor(n), 9007199254740991);
}

function emptyMeasureState() {
  return { correct: 0, total: 0, streak: 0, bestStreak: 0, updatedAt: 0 };
}

export function normalizeMeasureState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return emptyMeasureState();
  }
  const total = cleanCount(raw.total);
  const correct = Math.min(total, cleanCount(raw.correct));
  const streak = cleanCount(raw.streak);
  return {
    correct,
    total,
    streak,
    bestStreak: Math.max(streak, cleanCount(raw.bestStreak)),
    updatedAt: cleanUpdatedAt(raw.updatedAt),
  };
}

function compareMeasureStates(left, right) {
  if (left.updatedAt !== right.updatedAt) {
    return left.updatedAt > right.updatedAt ? 1 : -1;
  }
  if (left.total !== right.total) return left.total > right.total ? 1 : -1;
  if (left.correct !== right.correct) return left.correct > right.correct ? 1 : -1;
  if (left.bestStreak !== right.bestStreak) {
    return left.bestStreak > right.bestStreak ? 1 : -1;
  }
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
    const value = cleanCount(raw[key], MAX_MOOD_COUNT);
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
    intervalDays: cleanCount(raw.intervalDays, 36500),
    reps: cleanCount(raw.reps, MAX_MOOD_COUNT),
    lapses: cleanCount(raw.lapses, MAX_MOOD_COUNT),
    nextDueIso,
    introduced: !!raw.introduced,
    introducedOn: DATE_RE.test(String(raw.introducedOn || ''))
      ? String(raw.introducedOn)
      : null,
    confusedWith: cleanConfusedWith(raw.confusedWith),
    updatedAt: cleanUpdatedAt(raw.updatedAt),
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
  const responseMs = Number.isFinite(responseRaw) && responseRaw >= 0
    ? Math.min(Math.floor(responseRaw), 3600000)
    : 0;
  const at = typeof raw.at === 'string' ? raw.at.slice(0, 40) : '';
  return {
    frameId,
    targetPatternId,
    dimension,
    selectedSlotId,
    selectedPatternId,
    correct: !!raw.correct,
    responseMs,
    at,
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

export function normalizeMoodState(raw) {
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
  let updatedAt = cleanUpdatedAt(source.updatedAt);
  for (const pattern of Object.values(patterns)) {
    if (pattern.updatedAt > updatedAt) updatedAt = pattern.updatedAt;
  }
  return {
    generation: cleanCount(source.generation, 1000000000),
    patterns,
    attempts,
    updatedAt,
  };
}

function compareMoodPatterns(left, right) {
  if (left.updatedAt !== right.updatedAt) {
    return left.updatedAt > right.updatedAt ? 1 : -1;
  }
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

export function mergeMoodStates(leftInput, rightInput) {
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
  const points = Math.min(1000, Math.floor(pointsValue));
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
    points,
    responseMs,
    detail: String(raw.detail || '').trim().slice(0, 240),
  };
}

export function normalizeLearningState(raw) {
  const state = { version: 1, generation: 0, points: 0, events: [], updatedAt: 0 };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state;
  state.generation = cleanCount(raw.generation, 1000000000);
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
    cleanUpdatedAt(raw.updatedAt),
    events.reduce((max, event) => Math.max(max, event.at), 0)
  );
  return state;
}

export function mergeLearningStates(leftInput, rightInput) {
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

export function normalizeExercises(raw) {
  const source =
    raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    measure: normalizeMeasureState(source.measure),
    mood: normalizeMoodState(source.mood),
    learning: normalizeLearningState(source.learning),
  };
}

export function mergeExercises(leftInput, rightInput) {
  const left = normalizeExercises(leftInput);
  const right = normalizeExercises(rightInput);
  return {
    measure: mergeMeasureStates(left.measure, right.measure),
    mood: mergeMoodStates(left.mood, right.mood),
    learning: mergeLearningStates(left.learning, right.learning),
  };
}

export function mergeWorkspaces(storedInput, incomingInput) {
  const stored = normalizeStoredWorkspace(storedInput);
  const incoming = normalizeIncomingWorkspace(incomingInput);
  const keys = Array.from(
    new Set([
      ...Object.keys(stored.decks),
      ...Object.keys(incoming.decks),
    ])
  ).sort();
  const decks = {};
  for (const key of keys) {
    const base = stored.decks[key] || emptyStoredDeck();
    const next = incoming.decks[key];
    decks[key] = next ? mergeDeck(base, next) : base;
  }
  return {
    version: SYNC_VERSION,
    decks,
    exercises: mergeExercises(stored.exercises, incoming.exercises),
  };
}

export function toPublicWorkspace(internalInput) {
  const internal = normalizeStoredWorkspace(internalInput);
  return normalizePublicWorkspace(internal);
}

function stableValue(value) {
  if (Array.isArray(value)) {
    return value.map(stableValue);
  }
  if (value && typeof value === 'object') {
    const result = {};
    for (const key of Object.keys(value).sort()) {
      result[key] = stableValue(value[key]);
    }
    return result;
  }
  return value;
}

export function stableStringify(value) {
  return JSON.stringify(stableValue(value));
}

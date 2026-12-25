export const SYNC_VERSION = 1;

const MAX_DECKS = 200;
const MAX_CARDS = 50000;
const MAX_HISTORY_DAYS = 10000;
const MAX_ID_LENGTH = 160;
const MAX_TOKEN_LENGTH = 128;
const MAX_GENERATION = 2147483647;
const MAX_APPLIED_RESETS = 24;
const MAX_SCENE_FIELDS = 10000;
const MAX_SCENE_KEY_LENGTH = 32;
const MAX_SCENE_VALUE_LENGTH = 5000;
const MAX_SCENE_CLOCK = 9007199254740991;
const HEX_64_RE = /^[a-f0-9]{64}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{8,128}$/;
const SCENE_KEY_RE = /^[spafr]:[^\u0000-\u001f]{1,32}$/;
const SCENE_DEVICE_RE = /^[A-Za-z0-9._-]{1,64}$/;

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

function cleanSceneRecord(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const c = Number(raw.c);
  if (!Number.isInteger(c) || c < 0 || c > MAX_SCENE_CLOCK) return null;
  const d = String(raw.d || '');
  if (!SCENE_DEVICE_RE.test(d)) return null;
  const atNumber = Number(raw.at);
  const at =
    Number.isFinite(atNumber) && atNumber >= 0
      ? Math.min(Math.floor(atNumber), 9999999999999)
      : 0;
  if (raw.v != null && typeof raw.v !== 'string') return null;
  const record = { c, d, at };
  if (typeof raw.v === 'string' && raw.v.trim()) {
    record.v = raw.v.slice(0, MAX_SCENE_VALUE_LENGTH);
  }
  return record;
}

export function normalizeScenes(raw) {
  const fields = {};
  const source =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? raw.fields && typeof raw.fields === 'object' && !Array.isArray(raw.fields)
        ? raw.fields
        : raw
      : null;
  if (!source) return { fields };
  let count = 0;
  for (const key of Object.keys(source).sort()) {
    if (count >= MAX_SCENE_FIELDS) break;
    if (
      !SCENE_KEY_RE.test(key) ||
      key.length > MAX_SCENE_KEY_LENGTH + 2
    ) {
      continue;
    }
    const record = cleanSceneRecord(source[key]);
    if (!record) continue;
    fields[key] = record;
    count++;
  }
  return { fields };
}

function compareSceneRecords(left, right) {
  if (left.c !== right.c) return left.c < right.c ? -1 : 1;
  if (left.d !== right.d) return left.d < right.d ? -1 : 1;
  if (left.at !== right.at) return left.at < right.at ? -1 : 1;
  const leftValue = typeof left.v === 'string' ? '1' + left.v : '0';
  const rightValue = typeof right.v === 'string' ? '1' + right.v : '0';
  if (leftValue !== rightValue) return leftValue < rightValue ? -1 : 1;
  return 0;
}

export function mergeScenes(leftInput, rightInput) {
  const left = normalizeScenes(leftInput);
  const right = normalizeScenes(rightInput);
  const keys = Array.from(
    new Set([...Object.keys(left.fields), ...Object.keys(right.fields)])
  )
    .sort()
    .slice(0, MAX_SCENE_FIELDS);
  const fields = {};
  for (const key of keys) {
    const a = left.fields[key];
    const b = right.fields[key];
    if (!a) fields[key] = b;
    else if (!b) fields[key] = a;
    else fields[key] = compareSceneRecords(a, b) >= 0 ? a : b;
  }
  return { fields };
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
    scenes: normalizeScenes(raw && raw.scenes),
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
    scenes: normalizeScenes(raw && raw.scenes),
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
    scenes: normalizeScenes(raw && raw.scenes),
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
    scenes: mergeScenes(stored.scenes, incoming.scenes),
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

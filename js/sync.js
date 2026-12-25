(function (root) {
  'use strict';

  const CONFIG_KEY = 'hskwriter:sync';
  const META_KEY = 'hskwriter:sync-meta';
  const FINGERPRINT_KEY = 'hskwriter:sync-fingerprints';
  const SCENE_KEY = 'hskwriter:movie-method';
  const API_URL = '/api/sync';
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const CODE_LENGTH = 26;
  const DEBOUNCE_MS = 700;
  const POLL_MS = 25000;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const HEX_64_RE = /^[a-f0-9]{64}$/;
  const RESET_TOKEN_RE = /^[A-Za-z0-9_-]{8,128}$/;
  const SCENE_KEY_RE = /^[spafr]:[^\u0000-\u001f]{1,32}$/;
  const SCENE_DEVICE_RE = /^[A-Za-z0-9._-]{1,64}$/;
  const MAX_SCENE_FIELDS = 10000;
  const MAX_SCENE_VALUE_LENGTH = 5000;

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

  function normalizeRemoteWorkspace(raw) {
    const decks = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { version: 1, decks, scenes: { fields: {} } };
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
      scenes: { fields: cleanSceneFields(raw.scenes) },
    };
  }

  function cleanSceneRecord(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const c = Number(raw.c);
    const d = String(raw.d || '');
    if (!Number.isInteger(c) || c < 0 || !SCENE_DEVICE_RE.test(d)) return null;
    if (raw.v != null && typeof raw.v !== 'string') return null;
    const atNumber = Number(raw.at);
    const record = {
      c,
      d,
      at:
        Number.isFinite(atNumber) && atNumber >= 0
          ? Math.floor(atNumber)
          : 0,
    };
    if (typeof raw.v === 'string' && raw.v.trim()) {
      record.v = raw.v.slice(0, MAX_SCENE_VALUE_LENGTH);
    }
    return record;
  }

  function cleanSceneFields(raw) {
    const fields = {};
    const source =
      raw && typeof raw === 'object' && !Array.isArray(raw)
        ? raw.fields && typeof raw.fields === 'object' && !Array.isArray(raw.fields)
          ? raw.fields
          : raw
        : null;
    if (!source) return fields;
    let count = 0;
    for (const key of Object.keys(source).sort()) {
      if (count >= MAX_SCENE_FIELDS) break;
      if (!SCENE_KEY_RE.test(key)) continue;
      const record = cleanSceneRecord(source[key]);
      if (!record) continue;
      fields[key] = record;
      count++;
    }
    return fields;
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

  function mergeSceneFields(leftFields, rightFields) {
    const keys = Array.from(
      new Set([
        ...Object.keys(leftFields || {}),
        ...Object.keys(rightFields || {}),
      ])
    )
      .sort()
      .slice(0, MAX_SCENE_FIELDS);
    const fields = {};
    for (const key of keys) {
      const left = leftFields && leftFields[key];
      const right = rightFields && rightFields[key];
      if (!left) fields[key] = right;
      else if (!right) fields[key] = left;
      else fields[key] = compareSceneRecords(left, right) >= 0 ? left : right;
    }
    return fields;
  }

  function sceneRecordSignature(record) {
    return [
      record.c,
      record.d,
      record.at,
      typeof record.v === 'string' ? '1' + record.v : '0',
    ].join('\u0001');
  }

  function sceneFieldsEqual(left, right) {
    const leftKeys = Object.keys(left || {}).sort();
    const rightKeys = Object.keys(right || {}).sort();
    if (leftKeys.length !== rightKeys.length) return false;
    for (let i = 0; i < leftKeys.length; i++) {
      if (leftKeys[i] !== rightKeys[i]) return false;
      if (
        sceneRecordSignature(left[leftKeys[i]]) !==
        sceneRecordSignature(right[rightKeys[i]])
      ) {
        return false;
      }
    }
    return true;
  }

  function sceneMapSignature(map, extra) {
    return JSON.stringify(
      Object.keys(map || {})
        .sort()
        .map((key) => [
          key,
          extra ? extra(map[key]) : map[key],
        ])
    );
  }

  function sceneMapsSignature(state) {
    return JSON.stringify([
      sceneMapSignature(state.scenes, (scene) => scene && scene.script),
      sceneMapSignature(state.props),
      sceneMapSignature(state.actors),
      sceneMapSignature(state.sets),
      sceneMapSignature(state.rooms),
    ]);
  }

  function randomSceneDeviceId() {
    try {
      return (
        'd-' +
        Array.from(randomBytes(8))
          .map((byte) => byte.toString(16).padStart(2, '0'))
          .join('')
      );
    } catch (err) {
      return (
        'd-' +
        Date.now().toString(36) +
        Math.random().toString(36).slice(2, 10)
      );
    }
  }

  function cleanSceneStringMap(raw) {
    const map = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return map;
    for (const [key, value] of Object.entries(raw)) {
      if (typeof value === 'string' && value.trim()) map[key] = value;
    }
    return map;
  }

  function readLocalSceneState() {
    const rawValue = readJson(SCENE_KEY, {});
    const raw =
      rawValue && typeof rawValue === 'object' && !Array.isArray(rawValue)
        ? rawValue
        : {};
    const syncRaw =
      raw.sync && typeof raw.sync === 'object' && !Array.isArray(raw.sync)
        ? raw.sync
        : {};
    let deviceId = SCENE_DEVICE_RE.test(String(syncRaw.deviceId || ''))
      ? String(syncRaw.deviceId)
      : '';
    let needsWrite = !deviceId;
    if (!deviceId) deviceId = randomSceneDeviceId();
    let counter = Number(syncRaw.counter);
    if (!Number.isInteger(counter) || counter < 0) {
      counter = 0;
      needsWrite = true;
    }
    const fields = cleanSceneFields(syncRaw.fields);
    const scenes = {};
    const rawScenes =
      raw.scenes && typeof raw.scenes === 'object' && !Array.isArray(raw.scenes)
        ? raw.scenes
        : {};
    for (const [char, scene] of Object.entries(rawScenes)) {
      if (!scene || typeof scene !== 'object') continue;
      const script = String(
        scene.script || scene.story || scene.setting || ''
      ).trim();
      if (script) {
        scenes[char] = {
          script,
          updatedAt: Number(scene.updatedAt) || 0,
        };
      }
    }
    const props = cleanSceneStringMap(raw.props || raw.components);
    const actors = cleanSceneStringMap(raw.actors);
    const sets = cleanSceneStringMap(raw.sets);
    const rooms = cleanSceneStringMap(raw.rooms);

    function addMissingField(key, value, at) {
      if (fields[key] || !String(value || '').trim()) return;
      fields[key] = {
        c: 0,
        d: deviceId,
        at: Number.isFinite(Number(at)) ? Math.floor(Number(at)) : 0,
        v: String(value).slice(0, MAX_SCENE_VALUE_LENGTH),
      };
      needsWrite = true;
    }
    for (const [char, scene] of Object.entries(scenes)) {
      addMissingField('s:' + char, scene.script, scene.updatedAt);
    }
    for (const [component, visual] of Object.entries(props)) {
      addMissingField('p:' + component, visual, 0);
    }
    for (const [initial, actor] of Object.entries(actors)) {
      addMissingField('a:' + initial, actor, 0);
    }
    for (const [final, set] of Object.entries(sets)) {
      addMissingField('f:' + final, set, 0);
    }
    for (const [tone, room] of Object.entries(rooms)) {
      addMissingField('r:' + tone, room, 0);
    }
    let maxClock = 0;
    for (const record of Object.values(fields)) {
      if (record.c > maxClock) maxClock = record.c;
    }
    if (maxClock > counter) {
      counter = maxClock;
      needsWrite = true;
    }
    if (Number(raw.version) !== 3 || !raw.sync) needsWrite = true;
    return {
      raw,
      deviceId,
      counter,
      fields,
      scenes,
      props,
      actors,
      sets,
      rooms,
      needsWrite,
    };
  }

  function applySceneFields(state, fields) {
    const scenes = { ...state.scenes };
    const props = { ...state.props };
    const actors = { ...state.actors };
    const sets = { ...state.sets };
    const rooms = { ...state.rooms };
    for (const [key, record] of Object.entries(fields)) {
      const value =
        typeof record.v === 'string' && record.v.trim() ? record.v : '';
      const id = key.slice(2);
      if (key.startsWith('s:')) {
        if (value) {
          const previous = scenes[id];
          scenes[id] = {
            script: value,
            updatedAt:
              Number(record.at) || (previous && previous.updatedAt) || 0,
          };
        } else {
          delete scenes[id];
        }
      } else if (key.startsWith('p:')) {
        if (value) props[id] = value;
        else delete props[id];
      } else if (key.startsWith('a:')) {
        if (value) actors[id] = value;
        else delete actors[id];
      } else if (key.startsWith('f:')) {
        if (value) sets[id] = value;
        else delete sets[id];
      } else if (key.startsWith('r:')) {
        if (value) rooms[id] = value;
        else delete rooms[id];
      }
    }
    return { ...state, scenes, props, actors, sets, rooms };
  }

  function applyRemoteScenes(remoteScenes) {
    const local = readLocalSceneState();
    const remoteFields = cleanSceneFields(remoteScenes);
    const mergedFields = mergeSceneFields(local.fields, remoteFields);
    const mergedState = applySceneFields(local, mergedFields);
    let counter = local.counter;
    for (const record of Object.values(mergedFields)) {
      if (record.c > counter) counter = record.c;
    }
    const fieldsChanged = !sceneFieldsEqual(local.fields, mergedFields);
    const mapsChanged =
      sceneMapsSignature(local) !== sceneMapsSignature(mergedState);
    const scenesChanged =
      fieldsChanged || mapsChanged || local.needsWrite;
    if (scenesChanged) {
      const nextRaw = {
        ...local.raw,
        version: 3,
        scenes: mergedState.scenes,
        props: mergedState.props,
        actors: mergedState.actors,
        sets: mergedState.sets,
        rooms: mergedState.rooms,
        sync: {
          deviceId: local.deviceId,
          counter,
          fields: mergedFields,
        },
      };
      writeJson(SCENE_KEY, nextRaw);
    }
    return { scenesChanged };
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
    const localScenes = readLocalSceneState();
    return {
      decks: payload,
      deckByFp,
      sceneFields: localScenes.fields,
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
    const sceneResult = applyRemoteScenes(workspace.scenes);
    return {
      changedDeckIds,
      resetDeckIds,
      scenesChanged: sceneResult.scenesChanged,
    };
  }

  async function apiSync(syncId, decks, sceneFields) {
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
          scenes: { fields: sceneFields || {} },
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
          snapshot.sceneFields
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
          applied.scenesChanged
        ) {
          root.dispatchEvent(
            new CustomEvent('progresssynced', {
              detail: {
                changedDeckIds: applied.changedDeckIds,
                resetDeckIds: applied.resetDeckIds,
                scenesChanged: applied.scenesChanged,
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

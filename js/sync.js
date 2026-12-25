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
      return { version: 1, decks };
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
    return { version: 1, decks };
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
    return { decks: payload, deckByFp };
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
    return { changedDeckIds, resetDeckIds };
  }

  async function apiSync(syncId, decks) {
    if (typeof root.fetch !== 'function') {
      throw new Error('Fetch is unavailable.');
    }
    const response = await root.fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: syncId,
        data: { version: 1, decks },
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
        const result = await apiSync(syncId, snapshot.decks);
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
        if (applied.changedDeckIds.length || applied.resetDeckIds.length) {
          root.dispatchEvent(
            new CustomEvent('progresssynced', {
              detail: {
                changedDeckIds: applied.changedDeckIds,
                resetDeckIds: applied.resetDeckIds,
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

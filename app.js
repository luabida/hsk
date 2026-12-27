/* 写字 — Chinese writing & listening practice */
(function () {
  'use strict';

  const els = {};
  let pad = null;
  let importInProgress = false;
  let dragDepth = 0;
  let voices = [];
  let dictionaryIndex = null;
  let dictionarySearchCache = new Map();
  let dictionarySearchTimer = null;
  let learnedCharCache = null;
  let sceneData = null;
  let scenePractice = { char: null, selected: null, options: [] };
  let pendingSceneImageKey = null;
  const SCENE_IMAGE_MAX_SIZE = 1024;
  const sceneComponentsCache = new Map();
  const sceneReadingCache = new Map();
  const sceneImageUrlCache = new Map();
  const sceneImagePromiseCache = new Map();
  const sceneImageVersions = new Map();
  let sceneCompletionMetaCache = null;

  const DICTIONARY_RESULTS_LIMIT = 120;
  const DICTIONARY_DEFAULT_LIMIT = 60;
  const ADVERB_DIRECTORY_LIMIT = 120;
  const MEASURE_LIST_LIMIT = 60;
  const MOOD_STORAGE_KEY = 'hskwriter:mood-words';
  const MOOD_PREFS_KEY = 'hskwriter:mood-words:prefs';

  const state = {
    decks: [],
    currentDeck: null,
    cards: [],
    cardById: new Map(),
    completed: new Set(),
    daily: null,
    history: {},
    progressMonth: null,
    progressSelectedDate: null,
    page: 'study',
    revealed: false,
    selectedChar: null,
    dictionaryQuery: '',
    dictionarySelected: null,
    dictionaryHistory: [],
    dictionaryHistoryIndex: -1,
    adverbBuilderId: null,
    adverbVariantId: null,
    adverbCategory: 'all',
    adverbDirectoryQuery: '',
    adverbMobileTab: 'directory',
    adverbDirectoryVisible: 12,
    measureNounZh: null,
    measureQuestion: null,
    measureChoice: null,
    measureAnswered: false,
    measureStats: { correct: 0, total: 0, streak: 0 },
    measureNounQuery: '',
    measureClassifierQuery: '',
    measureNounsVisible: MEASURE_LIST_LIMIT,
    measureDirectoryVisible: MEASURE_LIST_LIMIT,
    measureSelectedClassifier: null,
    moodState: null,
    moodSession: null,
    moodIndex: 0,
    moodMode: 'cloze',
    moodAnswered: false,
    moodSelection: null,
    moodContrast: null,
    moodLadder: null,
    moodSessionScore: { correct: 0, total: 0 },
    moodLastAudio: null,
    moodQuestionStartedAt: 0,
    sceneCharacter: null,
    sceneSearchQuery: '',
    mode: 'study',
    guideVisible: true,
    listenGuideVisible: false,
    currentAudio: null,
    mediaUrlCache: new Map(),
  };

  const prefs = {
    lastDeckId: null,
    mode: 'study',
    guideVisible: true,
    listenGuideVisible: false,
    wordsPerDay: 10,
  };

  const FONT_STACK =
    '"Noto Serif CJK SC", "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "SimSun", serif';

  const HAN_RE = /\p{Script=Han}/u;
  let simplifiedSceneCharSet = null;

  function isSimplifiedSceneChar(char) {
    const text = String(char || '');
    if (!HAN_RE.test(text)) return false;
    if (!simplifiedSceneCharSet) {
      const set = new Set();
      const data = window.HANZI_GRAPH_DATA;
      const seenRanks = new Set();
      if (data && Array.isArray(data.characters)) {
        for (const row of data.characters) {
          const glyph = String(row && row[0] != null ? row[0] : '');
          if (!glyph) continue;
          const rank = row[1];
          if (rank != null) {
            if (seenRanks.has(rank)) continue;
            seenRanks.add(rank);
          }
          set.add(glyph);
        }
      }
      simplifiedSceneCharSet = set;
    }
    return simplifiedSceneCharSet.has(text);
  }

  const ORIGIN_TYPE_LABELS = {
    meaning: 'meaning',
    sound: 'sound',
    iconic: 'iconic',
    simplified: 'shortened',
    deleted: 'removed',
    unknown: 'unclear',
  };

  const SCENE_ROOM_DEFAULTS = {
    '1': 'Entrance',
    '2': 'Kitchen / hallway',
    '3': 'Bedroom / living room',
    '4': 'Bathroom / backyard',
    '5': 'Roof',
  };

  const MONTH_NAMES = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const WEEKDAY_NAMES = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];

  /* ---------- tiny helpers ---------- */

  function $(id) {
    return document.getElementById(id);
  }

  function t(key, vars) {
    return window.I18N ? window.I18N.t(key, vars) : key;
  }

  function numberLabel(value) {
    return window.I18N ? window.I18N.number(value) : String(value);
  }

  function storeGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function storeSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {}
  }

  const progressKey = (deckId) => 'hskwriter:progress:' + deckId;
  const dailyKey = (deckId) => 'hskwriter:daily:' + deckId;
  const historyKey = (deckId) => 'hskwriter:history:' + deckId;
  const indexKey = (deckId) => 'hskwriter:index:' + deckId;

  function clampWordsPerDay(value) {
    const n = Math.floor(Number(value));
    if (!Number.isFinite(n) || n < 1) return 10;
    return Math.min(n, 999);
  }

  function dateKey(date) {
    const d = date || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function monthKey(date) {
    const d = date || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }

  function parseMonthKey(key) {
    const [year, month] = String(key || '').split('-').map(Number);
    if (!Number.isFinite(year) || !Number.isFinite(month)) {
      const now = new Date();
      return { year: now.getFullYear(), month: now.getMonth() };
    }
    return { year, month: Math.max(0, Math.min(11, month - 1)) };
  }

  function parseDateKey(key) {
    const [year, month, day] = String(key || '').split('-').map(Number);
    return new Date(year, (month || 1) - 1, day || 1, 12);
  }

  function formatDayTitle(key) {
    const d = parseDateKey(key);
    return t('{weekday}, {day} {month} {year}', {
      weekday: t(WEEKDAY_NAMES[d.getDay()]),
      day: d.getDate(),
      month: t(MONTH_NAMES[d.getMonth()]),
      year: d.getFullYear(),
    });
  }

  function formatMonthTitle(month, year) {
    return t('{month} {year}', {
      month: t(MONTH_NAMES[month]),
      year,
    });
  }

  function formatWait(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return minutes + ':' + String(seconds).padStart(2, '0');
  }

  function plural(n, word) {
    if (window.I18N) return window.I18N.plural(n, word);
    return n + ' ' + word + (n === 1 ? '' : 's');
  }

  function sceneRoomDefaultLabel(toneKey) {
    return t(SCENE_ROOM_DEFAULTS[toneKey] || 'Room');
  }

  function sceneHintValue(entry) {
    if (!entry) return '';
    if (typeof entry === 'string') return entry;
    const isPt = !!(window.I18N && window.I18N.lang === 'pt-BR');
    return isPt ? entry.pt || entry.en || '' : entry.en || '';
  }

  function sceneActorHint(initialKey) {
    const hints = window.SCENE_HINTS;
    if (!hints || !hints.actors) return '';
    const alias = hints.actorAliases && hints.actorAliases[initialKey];
    const actor =
      hints.actors[initialKey] ||
      (alias ? hints.actors[alias] : '') ||
      hints.actors['∅'];
    return actor || '';
  }

  function sceneSetHint(finalKey) {
    const hints = window.SCENE_HINTS;
    if (!hints || !hints.sets) return '';
    const aliases = hints.setFinalAliases || {};
    const base = aliases[finalKey] || finalKey || '∅';
    const entry = hints.sets[base] || hints.sets['∅'];
    return sceneHintValue(entry);
  }

  function scenePropHint(componentChar) {
    const hints = window.SCENE_HINTS;
    const entry = hints && hints.props ? hints.props[componentChar] : null;
    const example = sceneHintValue(entry);
    if (example) return example;
    return t('Prop for {char}', { char: componentChar });
  }

  function makeSceneImageIcon() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', '3.5');
    rect.setAttribute('y', '5');
    rect.setAttribute('width', '17');
    rect.setAttribute('height', '14');
    rect.setAttribute('rx', '2');
    rect.setAttribute('fill', 'none');
    rect.setAttribute('stroke', 'currentColor');
    rect.setAttribute('stroke-width', '1.7');
    const circle = document.createElementNS(ns, 'circle');
    circle.setAttribute('cx', '9');
    circle.setAttribute('cy', '10');
    circle.setAttribute('r', '1.4');
    circle.setAttribute('fill', 'currentColor');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute(
      'd',
      'm4 17 5-4 4 3 3-2 4 3'
    );
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.7');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.append(rect, circle, path);
    return svg;
  }

  function invalidateSceneImage(key) {
    sceneImageVersions.set(key, (sceneImageVersions.get(key) || 0) + 1);
    const url = sceneImageUrlCache.get(key);
    if (url) {
      try {
        URL.revokeObjectURL(url);
      } catch (err) {}
    }
    sceneImageUrlCache.delete(key);
    sceneImagePromiseCache.delete(key);
  }

  async function loadSceneImageUrl(key) {
    if (sceneImageUrlCache.has(key)) return sceneImageUrlCache.get(key);
    if (sceneImagePromiseCache.has(key)) return sceneImagePromiseCache.get(key);
    const version = sceneImageVersions.get(key) || 0;
    const promise = (async () => {
      try {
        if (!window.DeckDB || typeof DeckDB.getSceneImage !== 'function') {
          return null;
        }
        const blob = await DeckDB.getSceneImage(key);
        if ((sceneImageVersions.get(key) || 0) !== version) return null;
        if (!blob) {
          sceneImageUrlCache.set(key, null);
          return null;
        }
        const url = URL.createObjectURL(blob);
        sceneImageUrlCache.set(key, url);
        return url;
      } catch (err) {
        return null;
      } finally {
        if (sceneImagePromiseCache.get(key) === promise) {
          sceneImagePromiseCache.delete(key);
        }
      }
    })();
    sceneImagePromiseCache.set(key, promise);
    return promise;
  }

  function setSceneImageControl(container, key, label) {
    if (!container) return;
    container.dataset.imageKey = key;
    container.replaceChildren();
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'scene-image-btn';
    const image = document.createElement('img');
    image.className = 'scene-image-thumb hidden';
    image.alt = '';
    image.loading = 'lazy';
    const icon = document.createElement('span');
    icon.className = 'scene-image-icon';
    icon.append(makeSceneImageIcon());
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'scene-image-remove hidden';
    remove.textContent = '×';
    const setLabels = (hasImage) => {
      const labelText = hasImage
        ? t('Change image for {label}', { label })
        : t('Add image for {label}', { label });
      button.title = labelText;
      button.setAttribute('aria-label', labelText);
      remove.title = t('Remove image for {label}', { label });
      remove.setAttribute('aria-label', remove.title);
    };
    setLabels(false);
    button.append(icon, image);
    button.addEventListener('click', () => openSceneImagePicker(key));
    remove.addEventListener('click', () => removeSceneImage(key));
    container.append(button, remove);
    loadSceneImageUrl(key).then((url) => {
      if (!container.isConnected || container.dataset.imageKey !== key) return;
      if (url) {
        image.src = url;
        image.classList.remove('hidden');
        icon.classList.add('hidden');
        button.classList.add('has-image');
        remove.classList.remove('hidden');
        setLabels(true);
      } else {
        image.removeAttribute('src');
        image.classList.add('hidden');
        icon.classList.remove('hidden');
        button.classList.remove('has-image');
        remove.classList.add('hidden');
        setLabels(false);
      }
    });
  }

  function openSceneImagePicker(key) {
    pendingSceneImageKey = key;
    if (!els.sceneImageInput) return;
    els.sceneImageInput.value = '';
    els.sceneImageInput.click();
  }

  function loadSceneImageElement(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(url);
        resolve(image);
      };
      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('image_load_failed'));
      };
      image.src = url;
    });
  }

  async function prepareSceneImage(file) {
    if (!file || !/^image\//i.test(file.type || '')) {
      throw new Error('invalid_image');
    }
    let source;
    let width;
    let height;
    try {
      if (typeof window.createImageBitmap === 'function') {
        source = await window.createImageBitmap(file);
        width = source.width;
        height = source.height;
      } else {
        source = await loadSceneImageElement(file);
        width = source.naturalWidth;
        height = source.naturalHeight;
      }
    } catch (err) {
      source = await loadSceneImageElement(file);
      width = source.naturalWidth;
      height = source.naturalHeight;
    }
    if (!width || !height) throw new Error('invalid_image');
    const scale = Math.min(1, SCENE_IMAGE_MAX_SIZE / Math.max(width, height));
    if (scale === 1 && file.size <= 450 * 1024) {
      if (source && typeof source.close === 'function') source.close();
      return file;
    }
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const context = canvas.getContext('2d');
    if (!context) {
      if (source && typeof source.close === 'function') source.close();
      return file;
    }
    context.fillStyle = '#fff';
    context.fillRect(0, 0, targetWidth, targetHeight);
    context.drawImage(source, 0, 0, targetWidth, targetHeight);
    if (source && typeof source.close === 'function') source.close();
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.84)
    );
    return blob || file;
  }

  async function handleSceneImageFile(file) {
    const key = pendingSceneImageKey;
    pendingSceneImageKey = null;
    if (!key || !file) return;
    try {
      const blob = await prepareSceneImage(file);
      await DeckDB.saveSceneImage(key, blob);
      invalidateSceneImage(key);
      renderScenesPage();
    } catch (err) {
      showToast(t('Could not save this image.'), { error: true });
    }
  }

  async function removeSceneImage(key) {
    try {
      await DeckDB.deleteSceneImage(key);
      invalidateSceneImage(key);
      renderScenesPage();
    } catch (err) {
      showToast(t('Could not save this image.'), { error: true });
    }
  }

  function showToast(message, options) {
    options = options || {};
    if (!els.toasts) return;
    const node = document.createElement('div');
    node.className = 'toast' + (options.error ? ' error' : '');
    node.textContent = message;
    els.toasts.appendChild(node);
    requestAnimationFrame(() => node.classList.add('show'));
    const duration = options.duration || 2800;
    setTimeout(() => {
      node.classList.remove('show');
      setTimeout(() => node.remove(), 260);
    }, duration);
  }

  function showBusy(text) {
    if (els.busyText) els.busyText.textContent = text || t('Loading…');
    if (els.busy) els.busy.classList.remove('hidden');
  }

  function hideBusy() {
    if (els.busy) els.busy.classList.add('hidden');
  }

  /* ---------- writing pad ---------- */

  function createPad(canvas) {
    const ctx = canvas.getContext('2d');
    const p = {
      strokes: [],
      current: null,
      drawing: false,
      guideText: '',
      showGuide: true,
      width: 0,
      height: 0,
      dpr: 1,
    };

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      p.width = rect.width;
      p.height = rect.height;
      p.dpr = dpr;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    }

    function drawGrid() {
      const w = p.width;
      const h = p.height;
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#d8cbb6';
      ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(178, 59, 46, 0.24)';
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.moveTo(0, 0);
      ctx.lineTo(w, h);
      ctx.moveTo(w, 0);
      ctx.lineTo(0, h);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    function drawGuide() {
      if (!p.showGuide || !p.guideText) return;
      const text = p.guideText;
      const w = p.width;
      const h = p.height;
      const base = Math.min(w, h) * 0.72;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(36, 33, 28, 0.13)';
      ctx.font = '400 ' + base + 'px ' + FONT_STACK;
      const measured = ctx.measureText(text).width || base;
      const maxW = w * 0.84;
      const fontSize = measured > maxW ? base * (maxW / measured) : base;
      ctx.font = '400 ' + fontSize + 'px ' + FONT_STACK;
      ctx.fillText(text, w / 2, h / 2 + fontSize * 0.03);
      ctx.restore();
    }

    function drawStroke(points) {
      if (!points || !points.length) return;
      const w = p.width;
      const h = p.height;
      const lw = Math.max(4, Math.min(w, h) * 0.022);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#23211d';
      ctx.fillStyle = '#23211d';
      ctx.lineWidth = lw;
      if (points.length === 1) {
        ctx.beginPath();
        ctx.arc(points[0].x * w, points[0].y * h, lw / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }
      ctx.beginPath();
      ctx.moveTo(points[0].x * w, points[0].y * h);
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const cur = points[i];
        const mx = ((prev.x + cur.x) / 2) * w;
        const my = ((prev.y + cur.y) / 2) * h;
        ctx.quadraticCurveTo(prev.x * w, prev.y * h, mx, my);
      }
      const last = points[points.length - 1];
      ctx.lineTo(last.x * w, last.y * h);
      ctx.stroke();
      ctx.restore();
    }

    function redraw() {
      if (!p.width || !p.height) return;
      ctx.clearRect(0, 0, p.width, p.height);
      drawGrid();
      drawGuide();
      for (const stroke of p.strokes) drawStroke(stroke);
      if (p.current) drawStroke(p.current);
    }

    function pointFromEvent(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
        y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
      };
    }

    function endStroke() {
      if (!p.drawing) return;
      p.drawing = false;
      if (p.current && p.current.length) p.strokes.push(p.current);
      p.current = null;
      redraw();
    }

    canvas.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.preventDefault();
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch (err) {}
      p.drawing = true;
      p.current = [pointFromEvent(event)];
      redraw();
    });

    canvas.addEventListener('pointermove', (event) => {
      if (!p.drawing || !p.current) return;
      event.preventDefault();
      const pt = pointFromEvent(event);
      const last = p.current[p.current.length - 1];
      if (Math.hypot(pt.x - last.x, pt.y - last.y) < 0.002) return;
      p.current.push(pt);
      redraw();
    });

    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);
    canvas.addEventListener('lostpointercapture', endStroke);

    return {
      resize,
      redraw,
      undo() {
        if (p.drawing) return;
        if (p.strokes.length) {
          p.strokes.pop();
          redraw();
        }
      },
      clear() {
        p.strokes = [];
        p.current = null;
        p.drawing = false;
        redraw();
      },
      setGuide(text, visible) {
        p.guideText = text || '';
        if (visible !== undefined) p.showGuide = !!visible;
        redraw();
      },
    };
  }

  /* ---------- audio ---------- */

  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    try {
      voices = window.speechSynthesis.getVoices() || [];
    } catch (err) {
      voices = [];
    }
  }

  function speak(text) {
    if (!text || !('speechSynthesis' in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.85;
      if (!voices.length) loadVoices();
      const voice =
        voices.find((v) => /^zh[-_]?CN/i.test(v.lang)) ||
        voices.find((v) => /^zh/i.test(v.lang));
      if (voice) utterance.voice = voice;
      window.speechSynthesis.speak(utterance);
      return true;
    } catch (err) {
      return false;
    }
  }

  async function resolveMediaRef(ref) {
    if (!ref || !state.currentDeck) return null;
    const s = String(ref).trim();
    if (!s) return null;
    if (/^(https?:|data:|blob:)/i.test(s)) return s;

    const deckId = state.currentDeck.id;
    const cacheKey = deckId + '::' + s;
    if (state.mediaUrlCache.has(cacheKey)) return state.mediaUrlCache.get(cacheKey);

    let blob = null;
    try {
      blob = await DeckDB.getMediaBlob(deckId, s);
      if (!blob) {
        const base = s.split(/[\\/]/).pop();
        if (base && base !== s) blob = await DeckDB.getMediaBlob(deckId, base);
      }
      if (!blob) {
        try {
          const decoded = decodeURIComponent(s);
          if (decoded !== s) {
            blob = await DeckDB.getMediaBlob(deckId, decoded);
            if (!blob) {
              const base = decoded.split(/[\\/]/).pop();
              if (base && base !== decoded) blob = await DeckDB.getMediaBlob(deckId, base);
            }
          }
        } catch (err) {}
      }
    } catch (err) {
      blob = null;
    }

    if (!blob) {
      if (s.includes('/') || /\.(mp3|ogg|oga|wav|m4a|opus|flac|jpe?g|png|gif|webp|svg|avif)$/i.test(s)) {
        state.mediaUrlCache.set(cacheKey, s);
        return s;
      }
      state.mediaUrlCache.set(cacheKey, null);
      return null;
    }

    const url = URL.createObjectURL(blob);
    state.mediaUrlCache.set(cacheKey, url);
    return url;
  }

  async function playMediaRef(ref) {
    const url = await resolveMediaRef(ref);
    if (!url) return false;
    try {
      if (state.currentAudio) {
        try {
          state.currentAudio.pause();
        } catch (err) {}
      }
      const audio = new Audio(url);
      state.currentAudio = audio;
      await audio.play();
      return true;
    } catch (err) {
      return false;
    }
  }

  async function playWord() {
    const card = currentCard();
    if (!card) return;
    let played = false;
    if (card.audio) played = await playMediaRef(card.audio);
    if (!played) {
      if (!speak(card.simplified)) {
        showToast(t('No audio is available for this card.'), { error: true });
      }
    }
  }

  async function playSentence() {
    const card = currentCard();
    if (!card) return;
    if (!card.sentence && !card.sentenceAudio) {
      showToast(t('This card has no example sentence.'));
      return;
    }
    let played = false;
    if (card.sentenceAudio) played = await playMediaRef(card.sentenceAudio);
    if (!played) {
      if (!speak(card.sentence)) {
        showToast(t('No audio is available for this sentence.'), { error: true });
      }
    }
  }

  /* ---------- card rendering ---------- */

  const sentencePinyinCache = new Map();

  function sentencePinyinFor(card) {
    if (!card) return '';
    if (card.sentencePinyin) return card.sentencePinyin;
    const sentence = (card.sentence || '').trim();
    if (!sentence) return '';
    if (sentencePinyinCache.has(sentence)) return sentencePinyinCache.get(sentence);

    let converted = '';
    try {
      const api = window.pinyinPro;
      if (api && typeof api.pinyin === 'function') {
        converted = String(
          api.pinyin(sentence, {
            toneType: 'symbol',
            type: 'string',
            nonZh: 'consecutive',
          }) || ''
        )
          .replace(/\s+([，。！？；：、,.!?;:])/g, '$1')
          .trim();
      }
    } catch (err) {
      converted = '';
    }
    sentencePinyinCache.set(sentence, converted);
    return converted;
  }

  const adverbPinyinCache = new Map();

  function segmentedPinyinFor(text, segments) {
    const source = String(text || '');
    const chars = Array.from(source);
    const api = window.pinyinPro;
    let perChar = [];
    try {
      if (api && typeof api.pinyin === 'function') {
        perChar = api.pinyin(source, {
          toneType: 'symbol',
          type: 'array',
          nonZh: 'consecutive',
        });
      }
    } catch (err) {
      perChar = [];
    }
    if (!Array.isArray(perChar) || perChar.length !== chars.length) {
      return sentencePinyinFor({ sentence: source });
    }

    const raw = [];
    let offset = 0;
    for (const rawSegment of segments) {
      const segment = String(rawSegment == null ? '' : rawSegment);
      const segmentChars = Array.from(segment);
      if (
        chars.slice(offset, offset + segmentChars.length).join('') !==
        segmentChars.join('')
      ) {
        return sentencePinyinFor({ sentence: source });
      }
      let pinyin = '';
      let punct = '';
      for (let i = 0; i < segmentChars.length; i++) {
        const char = segmentChars[i];
        if (HAN_RE.test(char)) {
          pinyin += String(perChar[offset + i] || '');
        } else {
          punct += char;
        }
      }
      raw.push({ text: segment, pinyin, punct });
      offset += segmentChars.length;
    }

    const merged = [];
    for (let i = 0; i < raw.length; i++) {
      const segment = raw[i];
      const previous = merged[merged.length - 1];
      const nextText = i + 1 < raw.length ? raw[i + 1].text : '';
      const attachParticle =
        segment.text === '过' ||
        segment.text === '着' ||
        (segment.text === '了' && HAN_RE.test(nextText));
      if (
        attachParticle &&
        previous &&
        previous.pinyin &&
        !previous.punct
      ) {
        previous.pinyin += segment.pinyin;
        previous.text += segment.text;
      } else {
        merged.push({ ...segment });
      }
    }

    const groups = [];
    let leading = '';
    for (const segment of merged) {
      if (segment.pinyin) {
        groups.push({
          pinyin: segment.pinyin,
          punct: segment.punct || '',
        });
      } else if (segment.punct || segment.text) {
        const suffix = segment.punct || segment.text;
        if (groups.length) groups[groups.length - 1].punct += suffix;
        else leading += suffix;
      }
    }
    if (!groups.length) return sentencePinyinFor({ sentence: source });

    groups[0].pinyin =
      groups[0].pinyin.charAt(0).toUpperCase() + groups[0].pinyin.slice(1);
    let out = leading;
    for (let i = 0; i < groups.length; i++) {
      if (i > 0) out += ' ';
      out += groups[i].pinyin + groups[i].punct;
    }
    return out;
  }

  function adverbPinyinFor(builder, variant) {
    if (adverbPinyinCache.has(variant.id)) {
      return adverbPinyinCache.get(variant.id);
    }
    const segments = [];
    for (let i = 0; i <= builder.tokens.length; i++) {
      if (i === variant.insertAt) segments.push(variant.adverb.zh);
      if (i < builder.tokens.length) segments.push(builder.tokens[i]);
    }
    const pinyin =
      segments.join('') === variant.zh
        ? segmentedPinyinFor(variant.zh, segments)
        : sentencePinyinFor({ sentence: variant.zh });
    adverbPinyinCache.set(variant.id, pinyin);
    return pinyin;
  }

  /* ---------- daily queue ---------- */

  function isReady(id, now) {
    const daily = state.daily;
    if (!daily) return false;
    const due = Number(daily.due && daily.due[id]);
    return !Number.isFinite(due) || due <= (now === undefined ? Date.now() : now);
  }

  function firstReadyFrom(startIndex, now) {
    const daily = state.daily;
    if (!daily || !daily.queue.length) return null;
    const at = now === undefined ? Date.now() : now;
    const len = daily.queue.length;
    for (let offset = 0; offset < len; offset++) {
      const idx = (((startIndex + offset) % len) + len) % len;
      const id = daily.queue[idx];
      if (!state.completed.has(id) && isReady(id, at)) return id;
    }
    return null;
  }

  function findOtherReady(id, step, now) {
    const daily = state.daily;
    if (!daily) return null;
    const queue = daily.queue;
    const idx = queue.indexOf(id);
    if (idx < 0) return firstReadyFrom(0, now);
    const at = now === undefined ? Date.now() : now;
    for (let offset = 1; offset < queue.length; offset++) {
      const i = (((idx + step * offset) % queue.length) + queue.length) % queue.length;
      const cid = queue[i];
      if (cid !== id && !state.completed.has(cid) && isReady(cid, at)) return cid;
    }
    return null;
  }

  function resolveCurrentCard() {
    const daily = state.daily;
    if (!daily) return false;
    const now = Date.now();
    const prev = daily.currentId;
    if (prev) {
      const id = String(prev);
      if (daily.queue.includes(id) && !state.completed.has(id) && isReady(id, now)) {
        daily.currentId = id;
        if (daily.due[id] !== undefined && Number(daily.due[id]) <= now) delete daily.due[id];
        return false;
      }
    }
    const next = firstReadyFrom(0, now);
    daily.currentId = next || null;
    if (next) delete daily.due[next];
    return daily.currentId !== prev;
  }

  function buildFreshDaily() {
    const goal = clampWordsPerDay(prefs.wordsPerDay);
    const assigned = [];
    for (const card of state.cards) {
      if (assigned.length >= goal) break;
      const id = String(card.id);
      if (!state.completed.has(id)) assigned.push(id);
    }
    return {
      date: dateKey(),
      assigned,
      queue: assigned.slice(),
      due: {},
      currentId: null,
    };
  }

  function normalizeStoredDaily(raw) {
    if (!raw || raw.date !== dateKey()) return null;
    if (!Array.isArray(raw.assigned) || !Array.isArray(raw.queue)) return null;

    const assigned = [];
    const assignedSet = new Set();
    for (const value of raw.assigned) {
      const id = String(value);
      if (!state.cardById.has(id) || assignedSet.has(id)) continue;
      assigned.push(id);
      assignedSet.add(id);
    }

    const queue = [];
    const queueSet = new Set();
    for (const value of raw.queue) {
      const id = String(value);
      if (!assignedSet.has(id) || state.completed.has(id) || queueSet.has(id)) continue;
      queue.push(id);
      queueSet.add(id);
    }
    for (const id of assigned) {
      if (!state.completed.has(id) && !queueSet.has(id)) {
        queue.push(id);
        queueSet.add(id);
      }
    }

    const now = Date.now();
    const due = {};
    if (raw.due && typeof raw.due === 'object') {
      for (const id of queue) {
        const timestamp = Number(raw.due[id]);
        if (Number.isFinite(timestamp) && timestamp > now) due[id] = timestamp;
      }
    }

    let currentId = raw.currentId != null ? String(raw.currentId) : null;
    if (!currentId || !queueSet.has(currentId) || state.completed.has(currentId)) {
      currentId = null;
    }

    return { date: raw.date, assigned, queue, due, currentId };
  }

  function syncDailyToGoal() {
    const daily = state.daily;
    if (!daily) return false;
    const goal = clampWordsPerDay(prefs.wordsPerDay);
    let completedToday = 0;
    for (const id of daily.assigned) {
      if (state.completed.has(id)) completedToday++;
    }
    const targetKeep = Math.max(goal, completedToday);
    let changed = false;

    if (daily.assigned.length > targetKeep) {
      const removeIds = new Set();
      for (
        let i = daily.assigned.length - 1;
        i >= 0 && daily.assigned.length - removeIds.size > targetKeep;
        i--
      ) {
        const id = daily.assigned[i];
        if (!state.completed.has(id)) removeIds.add(id);
      }
      if (removeIds.size) {
        daily.assigned = daily.assigned.filter((id) => !removeIds.has(id));
        daily.queue = daily.queue.filter((id) => !removeIds.has(id));
        for (const id of removeIds) delete daily.due[id];
        if (daily.currentId && removeIds.has(daily.currentId)) daily.currentId = null;
        changed = true;
      }
    }

    if (daily.assigned.length < goal) {
      const assignedSet = new Set(daily.assigned);
      for (const card of state.cards) {
        if (daily.assigned.length >= goal) break;
        const id = String(card.id);
        if (state.completed.has(id) || assignedSet.has(id)) continue;
        daily.assigned.push(id);
        daily.queue.push(id);
        assignedSet.add(id);
        changed = true;
      }
    }

    return changed;
  }

  function ensureDailyForToday() {
    if (!state.currentDeck || !state.cards.length) {
      state.daily = null;
      return false;
    }
    let changed = false;
    if (!state.daily || state.daily.date !== dateKey()) {
      state.daily = buildFreshDaily();
      state.revealed = false;
      if (pad) clearPractice();
      changed = true;
    }
    if (syncDailyToGoal()) changed = true;
    if (resolveCurrentCard()) changed = true;
    if (changed) saveDaily();
    return changed;
  }

  function currentCard() {
    if (!state.daily || !state.daily.currentId) return null;
    return state.cardById.get(String(state.daily.currentId)) || null;
  }

  function playListenSoon() {
    if (state.mode !== 'listen') return;
    setTimeout(() => {
      if (state.mode === 'listen' && !state.revealed) playWord();
    }, 140);
  }

  function updateWaitCountdown() {
    if (!els.waitState || els.waitState.classList.contains('hidden')) return;
    const daily = state.daily;
    if (!daily || !daily.queue.length) return;
    const now = Date.now();
    let nextDue = Infinity;
    for (const id of daily.queue) {
      const due = Number(daily.due[id]);
      if (Number.isFinite(due) && due > now && due < nextDue) nextDue = due;
    }
    if (!Number.isFinite(nextDue)) return;
    const text = t('{cards} waiting to return · next in {time}', {
      cards: plural(daily.queue.length, 'card'),
      time: formatWait(nextDue - now),
    });
    if (els.waitText.textContent !== text) els.waitText.textContent = text;
  }

  function renderWaitState(completedToday, assignedTotal, completedCount) {
    const daily = state.daily;
    const total = state.cards.length;
    const remaining = Math.max(0, total - completedCount);

    if (!daily || !daily.queue.length) {
      els.waitNowBtn.classList.add('hidden');
      if (remaining === 0) {
        els.waitTitle.textContent = t('Deck complete');
        els.waitText.textContent = t(
          'Reset progress to study this deck again.'
        );
      } else if (assignedTotal > 0) {
        els.waitTitle.textContent = t('Done for today');
        els.waitText.textContent = t(
          'You completed {completed} of {assigned} scheduled words. {remaining} left for upcoming days — come back tomorrow or raise Daily words.',
          {
            completed: completedToday,
            assigned: assignedTotal,
            remaining: plural(remaining, 'word'),
          }
        );
      } else {
        els.waitTitle.textContent = t('Nothing scheduled');
        els.waitText.textContent = t(
          'There are no unfinished words in this deck.'
        );
      }
      return;
    }

    els.waitNowBtn.classList.remove('hidden');
    els.waitTitle.textContent = t('Taking a short break');
    updateWaitCountdown();
  }

  function showWaitingCardNow() {
    const daily = state.daily;
    if (!daily || !daily.queue.length) return;
    const now = Date.now();
    let nextId = null;
    let nextDue = Infinity;
    for (const id of daily.queue) {
      const due = Number(daily.due[id]);
      if (Number.isFinite(due) && due > now && due < nextDue) {
        nextId = id;
        nextDue = due;
      }
    }
    if (!nextId) nextId = firstReadyFrom(0, now);
    if (!nextId) return;
    delete daily.due[nextId];
    daily.currentId = nextId;
    state.revealed = false;
    clearPractice();
    saveDaily();
    renderCard();
    playListenSoon();
  }

  function hanziFontSize(text) {
    const len = Array.from(String(text || '')).length;
    if (len <= 1) return 'clamp(76px, 22vw, 150px)';
    if (len === 2) return 'clamp(50px, 14vw, 96px)';
    if (len === 3) return 'clamp(38px, 10vw, 68px)';
    return 'clamp(28px, 7.5vw, 52px)';
  }

  function updateModeUI() {
    els.modeTabs.forEach((btn) => {
      const active = btn.dataset.mode === state.mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function updateNavUI() {
    const hasDeck = !!(state.currentDeck && state.cards.length);
    const isStudy = state.page === 'study';
    if (els.topbar) els.topbar.classList.toggle('hide-deck', !isStudy);
    if (els.deckPicker) els.deckPicker.classList.toggle('hidden', !isStudy);
    if (els.importBtn) els.importBtn.classList.toggle('hidden', !isStudy);
    els.navButtons.forEach((btn) => {
      const active = btn.dataset.page === state.page;
      btn.classList.toggle('active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
      if (btn.dataset.page === 'progress') btn.disabled = !hasDeck;
    });
  }

  function setPage(page) {
    if (
      page !== 'study' &&
      page !== 'progress' &&
      page !== 'dictionary' &&
      page !== 'adverbs' &&
      page !== 'measure' &&
      page !== 'mood' &&
      page !== 'scenes'
    ) {
      return;
    }
    if (page === 'progress' && (!state.currentDeck || !state.cards.length)) return;
    if (state.page === page) {
      if (window.scrollY > 0) window.scrollTo({ top: 0, left: 0 });
      return;
    }
    state.page = page;
    window.scrollTo({ top: 0, left: 0 });
    if (page === 'progress' && !state.progressMonth) {
      state.progressMonth = monthKey(new Date());
    }
    renderCard();
  }

  function updateDailyProgress() {
    let completedCount = 0;
    for (const card of state.cards) {
      if (state.completed.has(String(card.id))) completedCount++;
    }
    let completedToday = 0;
    let assignedTotal = 0;
    if (state.daily) {
      assignedTotal = state.daily.assigned.length;
      for (const id of state.daily.assigned) {
        if (state.completed.has(id)) completedToday++;
      }
    }
    els.cardCounter.textContent = t('Today {completed} / {assigned}', {
      completed: completedToday,
      assigned: assignedTotal,
    });
    els.progressBar.style.width = assignedTotal
      ? (completedToday / assignedTotal) * 100 + '%'
      : '0%';
    return { completedCount, completedToday, assignedTotal };
  }

  function clearTyping() {
    if (!els.typeInput) return;
    els.typeInput.value = '';
    els.typeInput.classList.remove('is-correct', 'is-incorrect');
    els.typeInput.removeAttribute('aria-invalid');
    updateTypePreview();
  }

  function clearCharSelection() {
    state.selectedChar = null;
    if (els.originPanel) els.originPanel.classList.add('hidden');
    if (els.originList) els.originList.replaceChildren();
    for (const btn of document.querySelectorAll('.hanzi-link.is-active')) {
      btn.classList.remove('is-active');
    }
  }

  function clearPractice() {
    if (pad) pad.clear();
    clearTyping();
    clearCharSelection();
  }

  function updateTypedState(showIncorrect) {
    if (!els.typeInput) return;
    const input = els.typeInput;
    input.classList.remove('is-correct', 'is-incorrect');
    input.removeAttribute('aria-invalid');
    const card = currentCard();
    const normalize = (value) => String(value || '').replace(/\s+/g, '');
    const typed = normalize(input.value);
    if (!card || !typed) return;
    const targets = [card.simplified, card.traditional]
      .filter(Boolean)
      .map(normalize);
    if (targets.includes(typed)) input.classList.add('is-correct');
    else if (showIncorrect) {
      input.classList.add('is-incorrect');
      input.setAttribute('aria-invalid', 'true');
    }
  }

  function linkIdeogram(element, char) {
    element.classList.add('hanzi-link');
    element.dataset.hanzi = char;
    element.dataset.char = char;
    const graph = window.HanziGraph;
    const known = !!(graph && graph.has(char));
    element.dataset.hanziKnown = known ? 'true' : 'false';
    if (known) element.dataset.hanziRank = String(graph.rankOf(char));
    return element;
  }

  function createIdeogramLink(char, className) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hanzi-link';
    if (className) button.classList.add(className);
    button.textContent = char;
    button.title = t('Show details for {char}', { char });
    button.setAttribute('aria-label', t('Show details for {char}', { char }));
    linkIdeogram(button, char);
    if (state.selectedChar === char) button.classList.add('is-active');
    button.addEventListener('click', () => showCharDetails(char, button));
    return button;
  }

  function renderHanziLinks(container, text, className) {
    if (!container) return;
    container.replaceChildren();
    for (const char of Array.from(String(text || ''))) {
      if (!HAN_RE.test(char)) {
        container.append(document.createTextNode(char));
        continue;
      }
      container.append(createIdeogramLink(char, className));
    }
  }

  function renderClickableSentence(container, text) {
    renderHanziLinks(container, text, 'sentence-char');
  }

  function updateTypePreview() {
    if (!els.typeInput || !els.typePreview) return;
    const text = els.typeInput.value || '';
    renderClickableSentence(els.typePreview, text);
    els.typePreview.classList.toggle('hidden', !text.trim());
  }

  function getPrimitiveBreakdown(char) {
    const graph = window.HanziGraph;
    if (!graph || !graph.has(char)) return [];
    const components = graph.componentsOf(char, 'primitive') || [];
    if (!components.length) return [];
    if (components.length === 1 && components[0] === char) return [];
    return components.map((component) => {
      const details = getCharDetails(component);
      return {
        char: component,
        pinyin: details.pinyin,
        definition: details.definition,
      };
    });
  }

  function compactComponentMeaning(definition) {
    let text = String(definition || '')
      .replace(/["“”]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!text) return '';
    text = text.replace(/^([^,;]+?)\s+radical\b.*$/i, '$1').trim();
    const first = text.split(/;\s*/)[0].trim();
    return first.length > 42 ? first.slice(0, 39).trim() + '…' : first;
  }

  function createDecompBadge(text, className, title) {
    const badge = document.createElement('span');
    badge.className = 'dtree-badge ' + className;
    badge.textContent = text;
    badge.title = title;
    badge.setAttribute('aria-label', title);
    return badge;
  }

  function createDecompTreeNode(node, isRoot, context) {
    const char = Array.isArray(node) ? String(node[0] || '') : '';
    const children = Array.isArray(node) ? node.slice(1) : [];
    const wrap = document.createElement('div');
    wrap.className = 'dtree-node';
    let box;

    if (!char) {
      box = document.createElement('span');
      box.className = 'dtree-box dtree-box-gap';
      box.textContent = '?';
      box.title = t('Unencoded component');
    } else {
      box = document.createElement(isRoot ? 'span' : 'button');
      if (!isRoot) box.type = 'button';
      box.className =
        'dtree-box ' + (isRoot ? 'dtree-box-root' : 'dtree-box-link');
      const glyph = document.createElement('span');
      glyph.className = 'dtree-box-char';
      glyph.textContent = char;
      box.append(glyph);
      linkIdeogram(box, char);
      if (!isRoot && context.selectedChar === char) {
        box.classList.add('is-active');
      }

      const badges = document.createElement('span');
      badges.className = 'dtree-badges';
      if (context.radical && context.radical.glyph === char) {
        const title = t('Radical {number}: {char} ({meaning})', {
          number: context.radical.number,
          char,
          meaning: context.radical.meaning,
        });
        badges.append(
          createDecompBadge('R', 'dtree-badge-radical', title)
        );
      }
      const phonetic = context.phonetics && context.phonetics[char];
      if (phonetic) {
        const exact = phonetic[1] === 1;
        const title =
          (exact ? t('Sound match') : t('Partial sound match')) +
          ': ' +
          char +
          (phonetic[0] ? ' ' + phonetic[0] : '');
        badges.append(
          createDecompBadge(
            'P',
            'dtree-badge-phonetic' + (exact ? '' : ' dtree-badge-partial'),
            title
          )
        );
      }
      if (badges.childElementCount) box.append(badges);

      if (!isRoot) {
        box.title = t('Show details for {char}', { char });
        box.setAttribute('aria-label', t('Show details for {char}', { char }));
        box.addEventListener('click', () => context.onSelect(char, box));
      }
    }

    wrap.append(box);
    if (children.length) {
      const list = document.createElement('div');
      list.className = 'dtree-children';
      for (const child of children) {
        const item = document.createElement('div');
        item.className = 'dtree-child';
        item.append(createDecompTreeNode(child, false, context));
        list.append(item);
      }
      wrap.append(list);
    }
    return wrap;
  }

  function createDecompRow(level, label, content) {
    const row = document.createElement('div');
    row.className = 'decomp-row';
    const head = document.createElement('div');
    head.className = 'decomp-title';
    const number = document.createElement('span');
    number.className = 'decomp-level';
    number.textContent = String(level);
    const text = document.createElement('span');
    text.className = 'decomp-label';
    text.textContent = label;
    head.append(number, text);
    row.append(head, content);
    return row;
  }

  function createDecompTile(row, context) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'decomp-tile decomp-tile-link';
    const glyph = document.createElement('span');
    glyph.className = 'decomp-tile-char';
    glyph.textContent = row.char;
    const meaningText = compactComponentMeaning(row.definition) || t('N/A');
    const meaning = document.createElement('span');
    meaning.className =
      'decomp-tile-meaning' +
      (meaningText === t('N/A') ? ' decomp-tile-meaning-na' : '');
    meaning.textContent = meaningText;
    button.append(glyph, meaning);
    linkIdeogram(button, row.char);
    if (context.selectedChar === row.char) button.classList.add('is-active');
    button.title =
      [row.char, row.pinyin, row.definition].filter(Boolean).join(' · ') ||
      t('Show details for {char}', { char: row.char });
    button.setAttribute(
      'aria-label',
      t('Show details for {char}', { char: row.char }) +
        (row.pinyin ? ' (' + row.pinyin + ')' : '') +
        ': ' +
        meaningText
    );
    button.addEventListener('click', () => context.onSelect(row.char, button));
    return button;
  }

  function createGraphicalTile(stroke) {
    const tile = document.createElement('span');
    tile.className = 'decomp-tile decomp-tile-static';
    const glyph = document.createElement('span');
    glyph.className = 'decomp-tile-char';
    glyph.textContent = stroke;
    tile.append(glyph);
    tile.title = stroke;
    return tile;
  }

  function createDecompositionSection(char, selection) {
    const decomposition =
      window.HanziDecomposition && window.HanziDecomposition.get
        ? window.HanziDecomposition.get(char)
        : null;
    const breakdown = getPrimitiveBreakdown(char);
    if (!decomposition && !breakdown.length) return null;

    const activeChar = selection ? selection.selectedChar : state.selectedChar;
    const onSelect = selection && selection.onSelect ? selection.onSelect : showCharDetails;
    const context = {
      selectedChar: activeChar,
      onSelect,
      radical: decomposition ? decomposition.radical : null,
      phonetics: decomposition ? decomposition.phonetics : null,
    };
    const section = document.createElement('div');
    section.className = 'decomp-section';

    if (decomposition && Array.isArray(decomposition.tree)) {
      const treeWrap = document.createElement('div');
      treeWrap.className = 'dtree-wrap';
      const tree = document.createElement('div');
      tree.className = 'dtree';
      tree.append(createDecompTreeNode(decomposition.tree, true, context));
      treeWrap.append(tree);

      const legend = document.createElement('div');
      legend.className = 'dtree-legend';
      const radicalItem = document.createElement('span');
      radicalItem.className = 'dtree-legend-item';
      radicalItem.append(
        createDecompBadge('R', 'dtree-badge-radical', t('Radical')),
        document.createTextNode(t('Radical'))
      );
      const phoneticItem = document.createElement('span');
      phoneticItem.className = 'dtree-legend-item';
      phoneticItem.append(
        createDecompBadge(
          'P',
          'dtree-badge-phonetic dtree-badge-partial',
          t('Partial sound match')
        ),
        document.createTextNode(t('Partial sound match'))
      );
      legend.append(radicalItem, phoneticItem);
      treeWrap.append(legend);
      section.append(createDecompRow(1, t('Breakdown'), treeWrap));
    }

    if (breakdown.length) {
      const box = document.createElement('div');
      box.className = 'decomp-box';
      const source = document.createElement('span');
      source.className = 'decomp-source';
      source.textContent = char;
      const arrow = document.createElement('span');
      arrow.className = 'decomp-arrow';
      arrow.textContent = '→';
      const components = document.createElement('div');
      components.className = 'decomp-components';
      for (const row of breakdown) {
        components.append(createDecompTile(row, context));
      }
      box.append(source, arrow, components);
      section.append(createDecompRow(2, t('Components'), box));
    }

    if (
      decomposition &&
      decomposition.graphical.length &&
      (decomposition.graphical.length > 1 || decomposition.graphical[0] !== char)
    ) {
      const box = document.createElement('div');
      box.className = 'decomp-box';
      const source = document.createElement('span');
      source.className = 'decomp-source';
      source.textContent = char;
      const arrow = document.createElement('span');
      arrow.className = 'decomp-arrow';
      arrow.textContent = '→';
      const components = document.createElement('div');
      components.className = 'decomp-components';
      for (const stroke of decomposition.graphical) {
        components.append(createGraphicalTile(stroke));
      }
      box.append(source, arrow, components);
      section.append(createDecompRow(3, t('Graphical'), box));
    }

    return section.childElementCount ? section : null;
  }

  function createOriginEntry(char, details, selection) {
    const activeChar = selection ? selection.selectedChar : state.selectedChar;
    const onSelect = selection && selection.onSelect ? selection.onSelect : showCharDetails;
    const entry = document.createElement('div');
    entry.className = 'origin-entry';

    const badge = document.createElement('button');
    badge.type = 'button';
    badge.className = 'origin-char';
    badge.textContent = char;
    badge.title = t('Show details for {char}', { char });
    badge.setAttribute('aria-label', t('Show details for {char}', { char }));
    linkIdeogram(badge, char);
    if (activeChar === char) badge.classList.add('is-active');
    badge.addEventListener('click', () => onSelect(char, badge));

    const body = document.createElement('div');
    body.className = 'origin-body';

    if (details.pinyin || details.definition) {
      const title = document.createElement('div');
      title.className = 'origin-title';
      if (details.pinyin) {
        const pinyin = document.createElement('span');
        pinyin.className = 'origin-pinyin';
        pinyin.textContent = details.pinyin;
        title.append(pinyin);
      }
      if (details.definition) {
        const definition = document.createElement('span');
        definition.className = 'origin-definition';
        definition.textContent = details.definition;
        title.append(definition);
      }
      body.append(title);
    }

    if (details.notes) {
      const p = document.createElement('p');
      p.className = 'origin-notes';
      p.textContent = details.notes;
      body.append(p);
    }

    const decomposition = createDecompositionSection(char, selection);
    if (decomposition) body.append(decomposition);

    const chips = [];
    for (const component of details.components) {
      if (!Array.isArray(component) || component.length < 2) continue;
      const rawType = String(component[0] || 'unknown');
      const compChar = String(component[1] || '');
      if (!compChar) continue;
      const type = Object.prototype.hasOwnProperty.call(ORIGIN_TYPE_LABELS, rawType)
        ? rawType
        : 'unknown';
      const label = t(ORIGIN_TYPE_LABELS[type]);
      const detail = String(component[2] || '');
      const note = String(component[3] || '');

      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'origin-chip is-' + type;
      const glyph = document.createElement('b');
      glyph.textContent = compChar;
      const text = document.createElement('span');
      text.textContent = label + (detail ? ' · ' + detail : '');
      chip.append(glyph, text);
      linkIdeogram(chip, compChar);
      if (activeChar === compChar) chip.classList.add('is-active');
      chip.setAttribute(
        'aria-label',
        [compChar, label, detail, note].filter(Boolean).join(', ')
      );
      chip.title = note
        ? [label, detail, note].filter(Boolean).join('\n')
        : t('Show details for {char}', { char: compChar });
      chip.addEventListener('click', () => onSelect(compChar, chip));
      chips.push(chip);
    }

    if (chips.length) {
      const row = document.createElement('div');
      row.className = 'origin-components';
      row.append(...chips);
      body.append(row);
    }

    entry.append(badge, body);
    return entry;
  }

  function cleanOriginNotes(notes) {
    let text = String(notes || '').replace(/\s+/g, ' ').trim();
    if (!text) return '';
    text = text
      .replace(/\bPhonosemantic compou\w*\b[^.]*\.\s*/gi, ' ')
      .replace(/\bThe traditional component [^.]+ was removed for simplification\.\s*/gi, ' ');
    const sentences = text.match(/[^.!?]+[.!?]*|[.!?]+/g) || [text];
    const kept = [];
    for (const raw of sentences) {
      const sentence = raw.trim();
      if (!sentence) continue;
      const role =
        /\b(represents?|represent|provides?|provide)\b.*\b(meaning|sound|semantic|phonetic)\b/i.test(sentence) ||
        /\b(meaning|sound|semantic|phonetic)\b.*\b(represents?|represent|provides?|provide)\b/i.test(sentence) ||
        /\bserves?\s+as\b.*\b(meaning|sound|semantic|phonetic)\b/i.test(sentence);
      const explanatory =
        /\b(depict\w*|depiction|pictograph\w*|loan|originally|original meaning|replaced|similar|abbreviated|unclear|removed|remnant|because|since|based on)\b/i.test(
          sentence
        ) || /["“”]/.test(sentence);
      if (role && !explanatory) continue;
      kept.push(sentence);
    }
    return kept.join(' ').replace(/\s{2,}/g, ' ').replace(/\s+([.!?])/g, '$1').trim();
  }

  function refineOriginDefinition(definition, notes) {
    if (!definition) return '';
    const parts = String(definition)
      .split(/;\s*/)
      .map((part) => part.trim())
      .filter(Boolean);
    const kept = parts.filter((part) => {
      const match = part.match(/^\((.+)\)$/);
      if (!match) return true;
      return !notes.toLowerCase().includes('"' + match[1].toLowerCase() + '"');
    });
    return (kept.length ? kept : parts).join('; ');
  }

  function getCharDetails(char) {
    const etym = window.HANZI_ETYMOLOGY && window.HANZI_ETYMOLOGY[char];
    const dict = (window.HANZI_MEANINGS && window.HANZI_MEANINGS[char]) || [];
    const firstDict = Array.isArray(dict[0]) ? dict[0] : [];
    let notes = Array.isArray(etym) ? String(etym[0] || '') : '';
    notes = cleanOriginNotes(notes);
    const components = Array.isArray(etym) && Array.isArray(etym[1]) ? etym[1] : [];
    let definition = Array.isArray(etym) ? String(etym[2] || '') : '';
    let pinyin = Array.isArray(etym) ? String(etym[3] || '') : '';
    if (!definition) {
      definition = String(firstDict[1] || '');
      pinyin = pinyin || String(firstDict[0] || '');
    }
    definition = refineOriginDefinition(definition, notes);
    return { pinyin, definition, notes, components };
  }

  function hasCharacterContent(char, details) {
    return !!(
      details.pinyin ||
      details.definition ||
      details.notes ||
      details.components.length ||
      (window.HanziDecomposition &&
        window.HanziDecomposition.has &&
        window.HanziDecomposition.has(char))
    );
  }

  function showCharDetails(char, sourceButton) {
    if (state.selectedChar === char) {
      clearCharSelection();
      return;
    }
    state.selectedChar = char;
    for (const btn of document.querySelectorAll('.hanzi-link.is-active')) {
      btn.classList.remove('is-active');
    }
    if (sourceButton) sourceButton.classList.add('is-active');

    if (!els.originPanel || !els.originList) return;
    els.originList.replaceChildren();
    const details = getCharDetails(char);
    if (hasCharacterContent(char, details)) {
      els.originList.append(createOriginEntry(char, details));
    } else {
      const empty = document.createElement('p');
      empty.className = 'origin-empty';
      empty.textContent = t('No meaning or origin found for this character.');
      els.originList.append(empty);
    }
    els.originPanel.classList.remove('hidden');
  }

  function normalizeDictionaryText(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[üǖǘǚǜ]/g, 'v')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[’']/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getLearnedCharacters() {
    if (learnedCharCache) return learnedCharCache;
    const learned = new Set();
    for (const id of state.completed || []) {
      const card = state.cardById.get(String(id));
      if (!card) continue;
      for (const text of [card.simplified, card.traditional]) {
        for (const char of Array.from(String(text || ''))) {
          if (HAN_RE.test(char)) learned.add(char);
        }
      }
    }
    learnedCharCache = learned;
    return learned;
  }

  function markLearnedClass(element, char) {
    if (getLearnedCharacters().has(char)) {
      element.classList.add('is-learned');
    }
    return element;
  }

  function normalizeToneReading(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/u:/g, 'ü')
      .replace(/v/g, 'ü')
      .normalize('NFC')
      .replace(/\s+/g, '')
      .trim();
  }

  function getDictionaryIndex() {
    if (dictionaryIndex) return dictionaryIndex;
    const graph = window.HanziGraph;
    const graphChars = graph ? graph.characters : [];
    const graphSet = new Set(graphChars);
    const meanings = window.HANZI_MEANINGS || {};
    const etymology = window.HANZI_ETYMOLOGY || {};
    const characters = new Set(graphChars);
    for (const char of Object.keys(meanings)) characters.add(char);
    for (const char of Object.keys(etymology)) characters.add(char);

    const entries = [];
    const byChar = new Map();
    let graphCount = 0;
    for (const char of characters) {
      if (Array.from(char).length !== 1 || !HAN_RE.test(char)) continue;
      const dict = Array.isArray(meanings[char]) ? meanings[char] : [];
      const etym = Array.isArray(etymology[char]) ? etymology[char] : null;
      const pinyinParts = [];
      const definitionParts = [];
      let firstPinyin = '';
      let firstDefinition = '';
      for (const row of dict) {
        if (!Array.isArray(row)) continue;
        const pinyin = String(row[0] || '');
        const definition = String(row[1] || '');
        if (!firstPinyin && pinyin) firstPinyin = pinyin;
        if (!firstDefinition && definition) firstDefinition = definition;
        if (pinyin) pinyinParts.push(pinyin);
        if (definition) definitionParts.push(definition);
      }
      if (etym) {
        if (etym[3]) pinyinParts.push(String(etym[3]));
        if (etym[2]) definitionParts.push(String(etym[2]));
      }
      const hasGraph = graphSet.has(char);
      if (hasGraph) graphCount++;
      const pinyinTokens = new Set();
      for (const part of pinyinParts) {
        const normalized = normalizeDictionaryText(part);
        for (const token of normalized.split(/[^a-zv]+/)) {
          if (token) pinyinTokens.add(token);
        }
      }
      const pinyinReadings = new Set();
      for (const part of pinyinParts) {
        for (const token of String(part).split(/[;,/、\s]+/)) {
          const reading = normalizeToneReading(token);
          if (reading) pinyinReadings.add(reading);
        }
      }
      const definitionText = Array.from(new Set(definitionParts)).join(' | ');
      const entry = {
        char,
        rank: hasGraph ? graph.rankOf(char) : null,
        pinyin: String((etym && etym[3]) || firstPinyin || ''),
        definition: String((etym && etym[2]) || firstDefinition || ''),
        pinyinTokensText:
          ' ' + Array.from(pinyinTokens).join(' ') + ' ',
        pinyinReadingsText: Array.from(pinyinReadings).join(' '),
        pinyinNormalized: normalizeDictionaryText(
          Array.from(new Set(pinyinParts)).join(' ')
        ).replace(/\s+/g, ''),
        definitionWords:
          ' ' +
          normalizeDictionaryText(definitionText)
            .replace(/[^a-z0-9]+/g, ' ')
            .trim() +
          ' ',
        order: entries.length,
      };
      entries.push(entry);
      byChar.set(char, entry);
    }
    entries.sort((a, b) => {
      const aRank = a.rank == null ? Infinity : a.rank;
      const bRank = b.rank == null ? Infinity : b.rank;
      if (aRank !== bRank) return aRank - bRank;
      return a.order - b.order;
    });
    const homophones = new Map();
    for (const entry of entries) {
      if (!entry.pinyinReadingsText) continue;
      for (const reading of entry.pinyinReadingsText.split(' ')) {
        if (!reading) continue;
        let list = homophones.get(reading);
        if (!list) {
          list = [];
          homophones.set(reading, list);
        }
        list.push(entry);
      }
    }
    dictionaryIndex = {
      entries,
      byChar,
      homophones,
      total: entries.length,
      graphCount,
    };
    return dictionaryIndex;
  }

  function computeDictionarySearch(query) {
    const index = getDictionaryIndex();
    const raw = String(query == null ? '' : query).trim();
    if (!raw) {
      return {
        entries: index.entries.slice(0, DICTIONARY_DEFAULT_LIMIT),
        total: index.entries.length,
        defaultList: true,
      };
    }

    if (window.ComponentInput) {
      const componentMatches = window.ComponentInput.search(raw);
      if (componentMatches.length) {
        const compositionEntries = [];
        for (const match of componentMatches) {
          const entry = index.byChar.get(match.char);
          if (entry) compositionEntries.push(entry);
        }
        if (compositionEntries.length) {
          const topMatch = componentMatches[0];
          return {
            entries: compositionEntries.slice(0, DICTIONARY_RESULTS_LIMIT),
            total: compositionEntries.length,
            defaultList: false,
            composition: {
              components: topMatch.components.slice(),
              expression: topMatch.components.join(' + '),
              guess: topMatch.char,
              mode: topMatch.mode,
            },
          };
        }
      }
    }

    const matches = [];
    if (HAN_RE.test(raw)) {
      const queryChars = Array.from(raw);
      for (const entry of index.entries) {
        let score = 0;
        if (entry.char === raw) score = 1000;
        else if (queryChars.length > 1) {
          const position = queryChars.indexOf(entry.char);
          if (position !== -1) score = 600 - Math.min(position, 100);
        }
        if (score) matches.push({ entry, score });
      }
    } else {
      const normalized = normalizeDictionaryText(raw);
      const compact = normalized.replace(/\s+/g, '');
      const tokens = normalized.split(/\s+/).filter(Boolean);
      for (const entry of index.entries) {
        let score = 0;
        if (compact) {
          if (entry.pinyinTokensText.includes(' ' + compact + ' ')) {
            score = Math.max(score, 850);
          } else if (entry.pinyinNormalized === compact) {
            score = Math.max(score, 800);
          } else if (entry.pinyinNormalized.startsWith(compact)) {
            score = Math.max(score, 650);
          } else if (entry.pinyinNormalized.includes(compact)) {
            score = Math.max(score, 450);
          }
        }
        if (tokens.length) {
          const allTokens = tokens.every((token) =>
            entry.definitionWords.includes(' ' + token + ' ')
          );
          if (allTokens) {
            const phrase =
              normalized &&
              entry.definitionWords.includes(' ' + normalized + ' ');
            score = Math.max(score, phrase ? 300 : 200);
          }
        }
        if (score) matches.push({ entry, score });
      }
    }

    matches.sort((a, b) => {
      if (a.score !== b.score) return b.score - a.score;
      const aRank = a.entry.rank == null ? Infinity : a.entry.rank;
      const bRank = b.entry.rank == null ? Infinity : b.entry.rank;
      if (aRank !== bRank) return aRank - bRank;
      return a.entry.order - b.entry.order;
    });
    return {
      entries: matches.slice(0, DICTIONARY_RESULTS_LIMIT).map((match) => match.entry),
      total: matches.length,
      defaultList: false,
    };
  }

  function searchDictionary(query) {
    const key = String(query == null ? '' : query).trim();
    if (dictionarySearchCache.has(key)) {
      return dictionarySearchCache.get(key);
    }
    const result = computeDictionarySearch(query);
    if (dictionarySearchCache.size >= 200) dictionarySearchCache.clear();
    dictionarySearchCache.set(key, result);
    return result;
  }

  function renderDictionaryResults(result) {
    const container = els.dictionaryResults;
    if (!container) return;
    if (els.dictionaryResultsTitle) {
      els.dictionaryResultsTitle.textContent = result.composition
        ? t('Component matches')
        : result.defaultList
          ? t('Common characters')
          : t('Search results');
    }
    if (els.dictionaryHint) {
      const hasComposition = !!(result.composition && result.entries.length);
      els.dictionaryHint.classList.toggle('is-composition', hasComposition);
      els.dictionaryHint.textContent = hasComposition
        ? t('Components: {parts} → {char} · press Enter to use it.', {
            parts: result.composition.expression,
            char: result.composition.guess,
          })
        : t(
            'Try a Hanzi, pinyin, English, or components like 女 子 / nv zi — press Enter to turn components into the character.'
          );
    }
    if (els.dictionaryResultsMeta) {
      if (!result.total) {
        els.dictionaryResultsMeta.textContent = t('No matches');
      } else if (result.defaultList) {
        els.dictionaryResultsMeta.textContent = t(
          'Top {count} by frequency',
          { count: result.entries.length }
        );
      } else if (result.total > result.entries.length) {
        els.dictionaryResultsMeta.textContent = t(
          'Showing {shown} of {total}',
          {
            shown: result.entries.length,
            total: numberLabel(result.total),
          }
        );
      } else {
        els.dictionaryResultsMeta.textContent =
          result.total === 1
            ? t('1 match')
            : t('{count} matches', { count: numberLabel(result.total) });
      }
    }

    container.replaceChildren();
    if (!result.entries.length) {
      const empty = document.createElement('p');
      empty.className = 'dictionary-empty';
      empty.textContent = t(
        'No characters found. Try a Hanzi, pinyin, or English word.'
      );
      container.append(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const entry of result.entries) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'dictionary-result';
      button.setAttribute('role', 'option');
      const active = state.dictionarySelected === entry.char;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      button.dataset.hanzi = entry.char;
      markLearnedClass(button, entry.char);

      const glyph = document.createElement('span');
      glyph.className = 'dictionary-result-char';
      glyph.textContent = entry.char;
      const body = document.createElement('span');
      body.className = 'dictionary-result-body';
      const pinyin = document.createElement('span');
      pinyin.className = 'dictionary-result-pinyin';
      pinyin.textContent = entry.pinyin || '—';
      const definition = document.createElement('span');
      definition.className = 'dictionary-result-meaning';
      definition.textContent = entry.definition || t('No definition');
      body.append(pinyin, definition);
      button.append(glyph, body);
      button.title = [entry.char, entry.pinyin, entry.definition]
        .filter(Boolean)
        .join(' · ');
      button.addEventListener('click', () =>
        showDictionaryEntry(entry.char, { scroll: true })
      );
      fragment.append(button);
    }
    container.append(fragment);
  }

  function updateDictionaryResultSelection() {
    if (!els.dictionaryResults) return;
    for (const button of els.dictionaryResults.querySelectorAll('.dictionary-result')) {
      const active = button.dataset.hanzi === state.dictionarySelected;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    }
  }

  function createDictionaryWordTile(entry, char, active, pinyinOverride) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'word-tile';
    button.dataset.hanzi = char;
    button.setAttribute('role', 'option');
    button.classList.toggle('is-active', !!active);
    button.setAttribute('aria-selected', active ? 'true' : 'false');
    const glyph = document.createElement('b');
    glyph.textContent = char;
    const pinyin = document.createElement('span');
    pinyin.textContent =
      pinyinOverride ||
      (entry && entry.pinyin ? entry.pinyin.split(';')[0].trim() : '');
    button.append(glyph, pinyin);
    const label = [
      char,
      pinyinOverride || (entry && entry.pinyin),
      entry && entry.definition,
    ]
      .filter(Boolean)
      .join(' · ');
    button.title = label || char;
    button.setAttribute(
      'aria-label',
      t('Show details for {char}', { char: label || char })
    );
    button.addEventListener('click', () => showDictionaryEntry(char));
    return button;
  }

  function renderDictionaryWords() {
    const panel = els.dictionaryWordsPanel;
    const container = els.dictionaryWords;
    if (!panel || !container) return;
    const char = state.dictionarySelected;
    if (!char) {
      panel.classList.add('hidden');
      container.replaceChildren();
      if (els.dictionaryWordsTitle) {
        els.dictionaryWordsTitle.textContent = t('Words');
      }
      if (els.dictionaryWordsMeta) els.dictionaryWordsMeta.textContent = '';
      return;
    }

    const graph = window.HanziGraph;
    let words = [];
    if (graph && graph.has(char)) {
      words = graph.charactersWithComponent(char, {
        recursive: true,
        includeSelf: true,
      });
    }
    if (!words.length) words = [char];

    panel.classList.remove('hidden');
    if (els.dictionaryWordsTitle) {
      els.dictionaryWordsTitle.textContent = t('Words containing {char}', {
        char,
      });
    }
    if (els.dictionaryWordsMeta) {
      els.dictionaryWordsMeta.textContent = plural(words.length, 'word');
    }
    container.replaceChildren();

    const index = getDictionaryIndex();
    const fragment = document.createDocumentFragment();
    for (const word of words) {
      fragment.append(
        createDictionaryWordTile(index.byChar.get(word), word, word === char)
      );
    }
    container.append(fragment);
  }

  function renderDictionaryHomophones() {
    const panel = els.dictionaryHomophonesPanel;
    const container = els.dictionaryHomophones;
    if (!panel || !container) return;
    const char = state.dictionarySelected;
    if (!char) {
      panel.classList.add('hidden');
      container.replaceChildren();
      if (els.dictionaryHomophonesMeta) {
        els.dictionaryHomophonesMeta.textContent = '';
      }
      return;
    }

    panel.classList.remove('hidden');
    container.replaceChildren();
    const index = getDictionaryIndex();
    const entry = index.byChar.get(char);
    const readings = entry && entry.pinyinReadingsText
      ? entry.pinyinReadingsText.split(' ').filter(Boolean)
      : [];
    if (!readings.length) {
      const empty = document.createElement('p');
      empty.className = 'dictionary-empty';
      empty.textContent = t(
        'No pronunciation available for this character.'
      );
      container.append(empty);
      if (els.dictionaryHomophonesMeta) {
        els.dictionaryHomophonesMeta.textContent = '';
      }
      return;
    }

    const seen = new Set([char]);
    const matches = [];
    for (const reading of readings) {
      for (const candidate of index.homophones.get(reading) || []) {
        if (seen.has(candidate.char)) continue;
        seen.add(candidate.char);
        matches.push(candidate);
      }
    }
    matches.sort((a, b) => {
      const aRank = a.rank == null ? Infinity : a.rank;
      const bRank = b.rank == null ? Infinity : b.rank;
      if (aRank !== bRank) return aRank - bRank;
      return a.order - b.order;
    });

    const readingLabel = readings.join('; ');
    if (els.dictionaryHomophonesMeta) {
      els.dictionaryHomophonesMeta.textContent =
        readingLabel +
        ' · ' +
        (matches.length
          ? plural(matches.length, 'word')
          : t('No other matches'));
    }
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.className = 'dictionary-empty';
      empty.textContent = t(
        'No other words share this pronunciation.'
      );
      container.append(empty);
      return;
    }
    const fragment = document.createDocumentFragment();
    for (const match of matches) {
      const matchReadings = match.pinyinReadingsText
        ? match.pinyinReadingsText.split(' ')
        : [];
      const sharedReadings = readings.filter((reading) =>
        matchReadings.includes(reading)
      );
      fragment.append(
        createDictionaryWordTile(
          match,
          match.char,
          false,
          sharedReadings.join('; ')
        )
      );
    }
    container.append(fragment);
  }

  function renderDictionaryDetail() {
    const container = els.dictionaryDetail;
    if (!container) return;
    container.replaceChildren();
    const char = state.dictionarySelected;
    if (!char) {
      const empty = document.createElement('p');
      empty.className = 'dictionary-empty';
      empty.textContent = t(
        'Search for a character or choose one from the list to see its meanings, origin, and primitive components.'
      );
      container.append(empty);
      return;
    }

    const details = getCharDetails(char);
    if (hasCharacterContent(char, details)) {
      container.append(
        createOriginEntry(char, details, {
          selectedChar: state.dictionarySelected,
          onSelect: showDictionaryEntry,
        })
      );
    } else {
      const empty = document.createElement('p');
      empty.className = 'dictionary-empty';
      empty.textContent = t(
        'No meaning or origin found for this character.'
      );
      container.append(empty);
    }
  }

  function updateDictionaryHistoryButtons() {
    const canBack = state.dictionaryHistoryIndex > 0;
    const canForward =
      state.dictionaryHistoryIndex >= 0 &&
      state.dictionaryHistoryIndex < state.dictionaryHistory.length - 1;
    if (els.dictionaryBackBtn) els.dictionaryBackBtn.disabled = !canBack;
    if (els.dictionaryForwardBtn) {
      els.dictionaryForwardBtn.disabled = !canForward;
    }
  }

  function recordDictionaryHistory(char) {
    const history = state.dictionaryHistory;
    if (history[state.dictionaryHistoryIndex] === char) return;
    if (state.dictionaryHistoryIndex < history.length - 1) {
      history.splice(state.dictionaryHistoryIndex + 1);
    }
    history.push(char);
    state.dictionaryHistoryIndex = history.length - 1;
  }

  function navigateDictionaryHistory(delta) {
    const next = state.dictionaryHistoryIndex + delta;
    if (next < 0 || next >= state.dictionaryHistory.length) return;
    state.dictionaryHistoryIndex = next;
    showDictionaryEntry(state.dictionaryHistory[next], { fromHistory: true });
  }

  function showDictionaryEntry(char, options) {
    const settings = options || {};
    state.dictionarySelected = char;
    if (!settings.fromHistory) recordDictionaryHistory(char);
    if (els.dictionaryPage) {
      els.dictionaryPage.classList.add('has-dictionary-selection');
    }
    renderDictionaryDetail();
    renderDictionaryWords();
    renderDictionaryHomophones();
    updateDictionaryResultSelection();
    updateDictionaryHistoryButtons();
    if (
      settings.scroll &&
      els.dictionaryDetailPanel &&
      window.matchMedia &&
      window.matchMedia('(max-width: 900px)').matches
    ) {
      els.dictionaryDetailPanel.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }

  function acceptDictionaryComposition() {
    if (!els.dictionarySearch) return false;
    const result = searchDictionary(state.dictionaryQuery);
    if (!result.composition || !result.entries.length) return false;
    const guess = result.entries[0].char;
    state.dictionaryQuery = guess;
    els.dictionarySearch.value = guess;
    if (els.dictionaryClearBtn) els.dictionaryClearBtn.classList.remove('hidden');
    renderDictionaryResults(searchDictionary(guess));
    showDictionaryEntry(guess, { scroll: true });
    return true;
  }

  function cancelDictionarySearchTimer() {
    if (dictionarySearchTimer) {
      clearTimeout(dictionarySearchTimer);
      dictionarySearchTimer = null;
    }
  }

  function updateDictionaryQuery(query) {
    cancelDictionarySearchTimer();
    state.dictionaryQuery = String(query || '');
    if (els.dictionaryClearBtn) {
      els.dictionaryClearBtn.classList.toggle('hidden', !state.dictionaryQuery);
    }
    renderDictionaryResults(searchDictionary(state.dictionaryQuery));
  }

  function scheduleDictionaryQuery(query) {
    const value = String(query || '');
    cancelDictionarySearchTimer();
    if (els.dictionaryClearBtn) {
      els.dictionaryClearBtn.classList.toggle('hidden', !value);
    }
    if (value === state.dictionaryQuery) return;
    if (!value) {
      updateDictionaryQuery('');
      return;
    }
    dictionarySearchTimer = setTimeout(() => {
      dictionarySearchTimer = null;
      updateDictionaryQuery(value);
    }, 70);
  }

  function flushDictionaryQuery(query) {
    const value = String(query || '');
    cancelDictionarySearchTimer();
    if (value !== state.dictionaryQuery) {
      updateDictionaryQuery(value);
    } else if (els.dictionaryClearBtn) {
      els.dictionaryClearBtn.classList.toggle('hidden', !value);
    }
  }

  function clearDictionarySearch() {
    cancelDictionarySearchTimer();
    state.dictionaryQuery = '';
    if (els.dictionarySearch) {
      els.dictionarySearch.value = '';
      els.dictionarySearch.focus();
    }
    if (els.dictionaryClearBtn) els.dictionaryClearBtn.classList.add('hidden');
    renderDictionaryResults(searchDictionary(''));
  }

  function renderDictionaryPage() {
    if (!els.dictionaryPage) return;
    const index = getDictionaryIndex();
    if (
      els.dictionarySearch &&
      els.dictionarySearch.value !== state.dictionaryQuery
    ) {
      els.dictionarySearch.value = state.dictionaryQuery;
    }
    if (els.dictionaryClearBtn) {
      els.dictionaryClearBtn.classList.toggle('hidden', !state.dictionaryQuery);
    }
    els.dictionaryPage.classList.toggle(
      'has-dictionary-selection',
      !!state.dictionarySelected
    );
    renderDictionaryResults(searchDictionary(state.dictionaryQuery));
    renderDictionaryDetail();
    renderDictionaryWords();
    renderDictionaryHomophones();
    updateDictionaryHistoryButtons();
  }

  function getAdverbSelection() {
    const api = window.AdverbBuilder;
    if (!api) return null;
    const builders = api.listBuilders();
    if (!builders.length) return null;
    const savedBuilder = api.getBuilder(state.adverbBuilderId);
    const builder = savedBuilder || builders[0];
    let variant = api.getVariant(state.adverbVariantId);
    if (!variant || variant.builderId !== builder.id) {
      variant = builder.variants[0];
    }
    if (!savedBuilder) {
      state.adverbCategory = builder.category || 'all';
    }
    state.adverbBuilderId = builder.id;
    state.adverbVariantId = variant.id;
    return { api, builders, builder, variant };
  }

  const ADVERB_GROUP_SHORT_KEYS = {
    time: 'Time',
    degree: 'Degree',
    scope: 'Scope',
    negation: 'Negation',
    possibility: 'Possibility',
    attitude: 'Attitude',
    manner: 'Manner',
    construction: 'Correlative',
    other: 'Other',
  };

  function adverbGroupLabel(group, fallback) {
    return t(ADVERB_GROUP_SHORT_KEYS[group] || fallback || group || '');
  }

  function isMobileAdverbLayout() {
    return !!(
      window.matchMedia &&
      window.matchMedia('(max-width: 860px)').matches
    );
  }

  function updateAdverbMobileTabs() {
    if (els.adverbsPage) {
      els.adverbsPage.dataset.mobileTab = state.adverbMobileTab;
    }
    if (!els.adverbsMobileTabs) return;
    for (const button of els.adverbsMobileTabs.querySelectorAll(
      '[data-adverb-tab]'
    )) {
      const active = button.dataset.adverbTab === state.adverbMobileTab;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    }
  }

  function selectAdverbBuilder(id) {
    const api = window.AdverbBuilder;
    const builder = api && api.getBuilder(id);
    if (!builder) return;
    const current = api.getVariant(state.adverbVariantId);
    const sameAdverb =
      current && builder.variants.find((v) => v.advId === current.advId);
    state.adverbBuilderId = builder.id;
    state.adverbVariantId = (sameAdverb || builder.variants[0]).id;
    state.adverbCategory = builder.category || 'all';
    state.adverbDirectoryVisible = 12;
    if (
      isMobileAdverbLayout() &&
      state.adverbMobileTab === 'builders'
    ) {
      state.adverbMobileTab = 'sentence';
      window.scrollTo({ top: 0, left: 0 });
    }
    renderAdverbsPage();
  }

  function selectAdverbVariant(id) {
    const api = window.AdverbBuilder;
    const variant = api && api.getVariant(id);
    if (!variant) return;
    state.adverbBuilderId = variant.builderId;
    state.adverbVariantId = variant.id;
    renderAdverbsPage();
  }

  function renderAdverbBuilders(builders, selectedBuilder) {
    const container = els.adverbsBuilders;
    if (!container) return;
    container.replaceChildren();
    for (const builder of builders) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'adverb-builder';
      button.dataset.builderId = builder.id;
      button.setAttribute('role', 'option');
      const active = builder.id === selectedBuilder.id;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      const verb = document.createElement('span');
      verb.className = 'adverb-builder-verb';
      verb.textContent = builder.verb;
      const body = document.createElement('span');
      body.className = 'adverb-builder-body';
      const label = document.createElement('b');
      label.textContent = t(builder.label);
      const reference = document.createElement('span');
      reference.textContent = builder.referenceZh;
      body.append(label, reference);
      button.append(verb, body);
      button.title =
        builder.verb +
        ' · ' +
        t(builder.label) +
        ' · ' +
        adverbGroupLabel(builder.category, builder.categoryLabel) +
        ' · ' +
        builder.referenceZh;
      button.addEventListener('click', () => selectAdverbBuilder(builder.id));
      container.append(button);
    }
  }

  function renderAdverbSentence(builder, variant) {
    const container = els.adverbsSentence;
    if (!container) return;
    container.replaceChildren();
    if (els.adverbsSentenceMeta) {
      els.adverbsSentenceMeta.textContent =
        builder.verb +
        ' · ' +
        t(builder.label) +
        ' · ' +
        adverbGroupLabel(builder.category, builder.categoryLabel);
    }

    const reference = document.createElement('div');
    reference.className = 'adverbs-reference';
    const referenceLabel = document.createElement('span');
    referenceLabel.className = 'adverbs-reference-label';
    referenceLabel.textContent = t('Reference');
    const referenceText = document.createElement('span');
    referenceText.textContent = builder.referenceZh;
    reference.append(referenceLabel, referenceText);

    const before = builder.tokens.slice(0, variant.insertAt).join('');
    const after = builder.tokens.slice(variant.insertAt).join('');
    const zh = document.createElement('p');
    zh.className = 'adverbs-sentence-zh';
    zh.append(document.createTextNode(before));
    const mark = document.createElement('mark');
    mark.className = 'adverbs-adverb';
    mark.textContent = variant.adverb.zh;
    zh.append(mark, document.createTextNode(after));

    const pinyin = document.createElement('p');
    pinyin.className = 'adverbs-sentence-pinyin';
    pinyin.textContent = adverbPinyinFor(builder, variant);

    const en = document.createElement('p');
    en.className = 'adverbs-sentence-en';
    en.textContent = variant.en;

    const meaning = document.createElement('div');
    meaning.className = 'adverbs-meaning';
    const meaningLabel = document.createElement('span');
    meaningLabel.className = 'adverbs-meaning-label';
    meaningLabel.textContent = t('Adverb');
    const adverb = document.createElement('strong');
    adverb.textContent = variant.adverb.zh + ' · ' + variant.adverb.pinyin;
    const gloss = document.createElement('span');
    gloss.textContent = variant.adverb.meaning;
    meaning.append(meaningLabel, adverb, gloss);

    const note = document.createElement('p');
    note.className = 'adverbs-note';
    note.textContent = t(
      'Only the highlighted adverb changes; all other words stay fixed.'
    );

    container.append(reference, zh, pinyin, en, meaning, note);
  }

  function renderAdverbChoices(builder, variant) {
    const container = els.adverbsChoices;
    if (!container) return;
    container.replaceChildren();
    if (els.adverbsChoicesMeta) {
      els.adverbsChoicesMeta.textContent =
        plural(builder.variants.length, 'adverb');
    }
    for (const candidate of builder.variants) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'adverb-choice';
      button.dataset.adverbId = candidate.advId;
      button.setAttribute('role', 'option');
      const active = candidate.id === variant.id;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      const word = document.createElement('span');
      word.className = 'adverb-choice-word';
      const glyph = document.createElement('b');
      glyph.textContent = candidate.adverb.zh;
      const pinyin = document.createElement('i');
      pinyin.textContent = candidate.adverb.pinyin;
      word.append(glyph, pinyin);
      const meaning = document.createElement('span');
      meaning.className = 'adverb-choice-meaning';
      meaning.textContent = candidate.adverb.meaning;
      button.title = [
        candidate.adverb.zh + ' (' + candidate.adverb.pinyin + ')',
        candidate.adverb.meaning,
      ]
        .filter(Boolean)
        .join(' · ');
      button.setAttribute(
        'aria-label',
        t('{word} ({pinyin}): {meaning}', {
          word: candidate.adverb.zh,
          pinyin: candidate.adverb.pinyin,
          meaning: candidate.adverb.meaning,
        })
      );
      button.append(word, meaning);
      button.addEventListener('click', () => selectAdverbVariant(candidate.id));
      container.append(button);
    }
  }

  function renderAdverbDirectory() {
    const container = els.adverbsDirectory;
    if (!container) return;
    const api = window.AdverbBuilder;
    if (!api) return;
    const all = api.listAdverbs();
    const groups = api.listGroups();
    const counts = new Map();
    for (const adverb of all) {
      counts.set(adverb.group, (counts.get(adverb.group) || 0) + 1);
    }

    if (els.adverbsCategoryFilters) {
      els.adverbsCategoryFilters.replaceChildren();
      const categories = [
        { id: 'all', label: t('All'), count: all.length },
      ].concat(
        groups
          .filter((group) => counts.get(group.id))
          .map((group) => ({
            id: group.id,
            label: adverbGroupLabel(group.id, group.label),
            count: counts.get(group.id),
          }))
      );
      if (!categories.some((category) => category.id === state.adverbCategory)) {
        state.adverbCategory = 'all';
      }
      for (const category of categories) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'category-filter';
        button.dataset.category = category.id;
        button.setAttribute('role', 'tab');
        const active = category.id === state.adverbCategory;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-selected', active ? 'true' : 'false');
        button.textContent = category.label + ' · ' + numberLabel(category.count);
        button.addEventListener('click', () => {
          state.adverbCategory = category.id;
          state.adverbDirectoryVisible = 12;
          renderAdverbDirectory();
        });
        els.adverbsCategoryFilters.append(button);
      }
    }

    const rawQuery = String(state.adverbDirectoryQuery || '').trim();
    const normalizedQuery = normalizeDictionaryText(rawQuery);
    const selectedGroup = state.adverbCategory || 'all';
    const filtered = all.filter((adverb) => {
      if (selectedGroup !== 'all' && adverb.group !== selectedGroup) return false;
      if (!normalizedQuery) return true;
      const searchText = normalizeDictionaryText(
        [
          adverb.zh,
          adverb.pinyin,
          adverb.meaning,
          adverb.groupLabel,
          (adverb.categories || []).join(' '),
        ].join(' ')
      );
      return searchText.includes(normalizedQuery);
    });
    const mobile = isMobileAdverbLayout();
    const directoryLimit = mobile
      ? Math.max(12, Number(state.adverbDirectoryVisible) || 12)
      : ADVERB_DIRECTORY_LIMIT;
    const shown = filtered.slice(0, directoryLimit);
    if (els.adverbsDirectoryClearBtn) {
      els.adverbsDirectoryClearBtn.classList.toggle('hidden', !rawQuery);
    }
    if (els.adverbsDirectoryMoreBtn) {
      const hasMore = mobile && filtered.length > shown.length;
      els.adverbsDirectoryMoreBtn.classList.toggle('hidden', !hasMore);
    }
    if (els.adverbsDirectoryMeta) {
      if (!filtered.length) {
        els.adverbsDirectoryMeta.textContent = t('No matches');
      } else if (rawQuery) {
        els.adverbsDirectoryMeta.textContent = t(
          'Showing {shown} of {total} matches',
          {
            shown: numberLabel(shown.length),
            total: numberLabel(filtered.length),
          }
        );
      } else if (selectedGroup !== 'all') {
        const group = groups.find((g) => g.id === selectedGroup);
        els.adverbsDirectoryMeta.textContent = t(
          'Showing {shown} of {total} in {group}',
          {
            shown: numberLabel(shown.length),
            total: numberLabel(filtered.length),
            group: group ? adverbGroupLabel(group.id, group.label) : selectedGroup,
          }
        );
      } else {
        els.adverbsDirectoryMeta.textContent = t(
          'Showing {shown} of {total} adverbs',
          {
            shown: numberLabel(shown.length),
            total: numberLabel(all.length),
          }
        );
      }
    }

    container.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'dictionary-empty';
      empty.textContent = t(
        'No adverbs found. Try another word, pinyin, meaning, or category.'
      );
      container.append(empty);
      return;
    }

    const registerLabels = {
      core: t('Core'),
      hsk: 'HSK',
      extended: t('Extended'),
    };
    const fragment = document.createDocumentFragment();
    for (const entry of shown) {
      const article = document.createElement('article');
      article.className = 'adverb-entry';
      article.setAttribute('role', 'listitem');
      article.dataset.adverbId = entry.id;
      article.dataset.hanzi = entry.zh;

      const head = document.createElement('div');
      head.className = 'adverb-entry-head';
      const glyph = document.createElement('b');
      glyph.textContent = entry.zh;
      const pinyin = document.createElement('i');
      pinyin.textContent = entry.pinyin || '—';
      head.append(glyph, pinyin);

      const meaning = document.createElement('div');
      meaning.className = 'adverb-entry-meaning';
      meaning.textContent = entry.meaning || t('No definition');

      const tags = document.createElement('div');
      tags.className = 'adverb-entry-tags';
      const groupTag = document.createElement('span');
      groupTag.className = 'adverb-entry-tag is-category';
      groupTag.textContent = adverbGroupLabel(
        entry.group,
        entry.groupLabel || entry.group
      );
      const registerTag = document.createElement('span');
      registerTag.className = 'adverb-entry-tag is-' + entry.register;
      registerTag.textContent = registerLabels[entry.register] || entry.register;
      tags.append(groupTag, registerTag);
      if (entry.builderCovered) {
        const builderTag = document.createElement('span');
        builderTag.className = 'adverb-entry-tag is-builder';
        builderTag.textContent = t('Builder');
        tags.append(builderTag);
      }

      article.title = [
        entry.zh + ' (' + (entry.pinyin || '—') + ')',
        entry.meaning,
        t(entry.groupLabel || entry.group),
        t('Categories: {value}', {
          value: (entry.categories || []).join(', '),
        }),
        t('Positions: {value}', {
          value: (entry.positions || []).join(', '),
        }),
        t('Sources: {value}', { value: (entry.sources || []).join(', ') }),
      ]
        .filter(Boolean)
        .join('\n');
      article.append(head, meaning, tags);
      fragment.append(article);
    }
    container.append(fragment);
  }

  function updateAdverbsDirectoryQuery(value) {
    state.adverbDirectoryQuery = String(value || '');
    state.adverbDirectoryVisible = 12;
    if (els.adverbsDirectoryClearBtn) {
      els.adverbsDirectoryClearBtn.classList.toggle(
        'hidden',
        !state.adverbDirectoryQuery.trim()
      );
    }
    renderAdverbDirectory();
  }

  function clearAdverbsDirectorySearch() {
    state.adverbDirectoryQuery = '';
    state.adverbDirectoryVisible = 12;
    if (els.adverbsDirectorySearch) {
      els.adverbsDirectorySearch.value = '';
      els.adverbsDirectorySearch.focus();
    }
    if (els.adverbsDirectoryClearBtn) {
      els.adverbsDirectoryClearBtn.classList.add('hidden');
    }
    renderAdverbDirectory();
  }

  function renderAdverbsPage() {
    if (!els.adverbsPage) return;
    updateAdverbMobileTabs();
    const selection = getAdverbSelection();
    if (!selection) {
      if (els.adverbsSentence) els.adverbsSentence.replaceChildren();
      if (els.adverbsChoices) els.adverbsChoices.replaceChildren();
      renderAdverbDirectory();
      return;
    }
    const { builders, builder, variant } = selection;
    if (els.adverbsBuildersMeta) {
      els.adverbsBuildersMeta.textContent = plural(builders.length, 'builder');
    }
    if (
      els.adverbsDirectorySearch &&
      els.adverbsDirectorySearch.value !== state.adverbDirectoryQuery
    ) {
      els.adverbsDirectorySearch.value = state.adverbDirectoryQuery;
    }
    renderAdverbBuilders(builders, builder);
    renderAdverbSentence(builder, variant);
    renderAdverbChoices(builder, variant);
    renderAdverbDirectory();
  }


  const measurePinyinCache = new Map();

  function measureSentencePinyin(text) {
    const source = String(text || '');
    if (!source) return '';
    if (measurePinyinCache.has(source)) return measurePinyinCache.get(source);
    let converted = '';
    try {
      const api = window.pinyinPro;
      if (api && typeof api.pinyin === 'function') {
        converted = String(
          api.pinyin(source, {
            toneType: 'symbol',
            type: 'string',
            nonZh: 'consecutive',
          }) || ''
        )
          .replace(/\s+([，。！？；：、,.!?;:])/g, '$1')
          .trim();
      }
    } catch (err) {
      converted = '';
    }
    measurePinyinCache.set(source, converted);
    return converted;
  }

  function isMeasureNarrowLayout() {
    return !!(
      window.matchMedia && window.matchMedia('(max-width: 900px)').matches
    );
  }

  function getMeasureQuestion() {
    const api = window.MeasureWords;
    if (!api) return null;
    if (
      !state.measureQuestion ||
      state.measureQuestion.noun.zh !== state.measureNounZh
    ) {
      let noun = state.measureNounZh ? api.getNoun(state.measureNounZh) : null;
      if (!noun) noun = api.randomNoun(null);
      state.measureNounZh = noun.zh;
      state.measureQuestion = api.buildQuestion(noun);
      state.measureChoice = null;
      state.measureAnswered = false;
    }
    return state.measureQuestion;
  }

  function startMeasureNoun(zh, options) {
    const api = window.MeasureWords;
    const noun = api && api.getNoun(zh);
    if (!noun) return;
    state.measureNounZh = noun.zh;
    state.measureQuestion = api.buildQuestion(noun);
    state.measureChoice = null;
    state.measureAnswered = false;
    if (options && options.scroll && isMeasureNarrowLayout()) {
      window.scrollTo({ top: 0, left: 0 });
    }
    renderMeasureQuiz();
    renderMeasureNouns();
  }

  function nextMeasureNoun() {
    const api = window.MeasureWords;
    if (!api) return;
    const noun = api.randomNoun(state.measureNounZh);
    startMeasureNoun(noun.zh);
  }

  function answerMeasure(zh) {
    if (state.measureAnswered) return;
    const question = getMeasureQuestion();
    const api = window.MeasureWords;
    if (!question || !api) return;
    const result = api.checkAnswer(question, zh);
    state.measureChoice = zh;
    state.measureAnswered = true;
    state.measureStats.total += 1;
    if (result.correct) {
      state.measureStats.correct += 1;
      state.measureStats.streak += 1;
    } else {
      state.measureStats.streak = 0;
    }
    renderMeasureQuiz();
  }

  function renderMeasureQuiz() {
    if (!els.measureSentence) return;
    const api = window.MeasureWords;
    const question = getMeasureQuestion();
    if (!api || !question) return;
    const answered = state.measureAnswered;
    const chosenZh = state.measureChoice;
    const result = answered ? api.checkAnswer(question, chosenZh) : null;

    if (els.measureStats) {
      els.measureStats.textContent = t(
        '{correct}/{total} correct · {streak} streak',
        {
          correct: state.measureStats.correct,
          total: state.measureStats.total,
          streak: state.measureStats.streak,
        }
      );
    }

    els.measureSentence.replaceChildren();
    const parts = String(question.sentence || '').split('{blank}');
    const before = parts[0] || '';
    const after = parts.slice(1).join('');
    els.measureSentence.append(document.createTextNode(before));
    const blank = document.createElement('span');
    blank.className = 'measure-blank';
    if (answered) {
      blank.textContent = chosenZh;
      blank.classList.add(result.correct ? 'is-correct' : 'is-wrong');
    } else {
      blank.textContent = '＿＿';
      blank.classList.add('is-empty');
    }
    els.measureSentence.append(blank, document.createTextNode(after));

    if (els.measureSentencePinyin) {
      els.measureSentencePinyin.textContent = answered
        ? measureSentencePinyin(
            String(question.sentence || '').replace('{blank}', chosenZh)
          )
        : '';
    }

    if (els.measureNounInfo) {
      els.measureNounInfo.replaceChildren();
      const zhEl = document.createElement('span');
      zhEl.className = 'measure-noun-zh';
      zhEl.textContent = question.noun.zh;
      const pinyinEl = document.createElement('span');
      pinyinEl.className = 'measure-noun-pinyin';
      pinyinEl.textContent = question.noun.pinyin;
      const enEl = document.createElement('span');
      enEl.className = 'measure-noun-en';
      enEl.textContent = question.noun.en;
      els.measureNounInfo.append(zhEl, pinyinEl, enEl);
    }

    if (els.measureOptions) {
      els.measureOptions.replaceChildren();
      for (const option of question.options) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'measure-option';
        button.dataset.classifier = option.zh;
        button.title = option.en;
        if (option.top) button.classList.add('is-top');
        const zhEl = document.createElement('span');
        zhEl.className = 'measure-option-zh';
        zhEl.textContent = option.zh;
        const pinyinEl = document.createElement('span');
        pinyinEl.className = 'measure-option-pinyin';
        pinyinEl.textContent = option.pinyin;
        button.append(zhEl, pinyinEl);
        if (answered) {
          const valid = question.answers.some((a) => a.zh === option.zh);
          if (valid) button.classList.add('is-correct');
          if (option.zh === question.formal) button.classList.add('is-formal');
          if (option.zh === chosenZh) {
            button.classList.add(valid ? 'is-selected' : 'is-wrong');
          }
          if (option.zh === question.formal) {
            const tag = document.createElement('span');
            tag.className = 'measure-option-tag';
            tag.textContent = t('Most formal');
            button.append(tag);
          } else if (valid) {
            const tag = document.createElement('span');
            tag.className = 'measure-option-tag is-accepted';
            tag.textContent = t('Also correct');
            button.append(tag);
          }
          button.disabled = true;
          button.setAttribute('aria-disabled', 'true');
        }
        button.addEventListener('click', () => answerMeasure(option.zh));
        els.measureOptions.append(button);
      }
    }

    if (els.measureFeedback) {
      els.measureFeedback.replaceChildren();
      if (answered && result) {
        const formal = api.getClassifier(question.formal);
        const line = document.createElement('p');
        line.className =
          'measure-feedback-line ' +
          (result.correct ? 'is-correct' : 'is-wrong');
        if (result.correct && result.isFormal) {
          line.textContent = t(
            'Correct! {word} ({pinyin}) is the most formal choice.',
            { word: formal.zh, pinyin: formal.pinyin }
          );
        } else if (result.correct) {
          line.textContent = t(
            'Correct! {word} ({pinyin}) is accepted, but the most formal choice is {formal} ({formalPinyin}).',
            {
              word: result.chosen.zh,
              pinyin: result.chosen.pinyin,
              formal: formal.zh,
              formalPinyin: formal.pinyin,
            }
          );
        } else {
          line.textContent = t(
            'Not quite. The most formal choice is {formal} ({formalPinyin}).',
            { formal: formal.zh, formalPinyin: formal.pinyin }
          );
        }
        els.measureFeedback.append(line);
        if (result.accepted.length) {
          const accepted = document.createElement('p');
          accepted.className = 'measure-feedback-accepted';
          const words = result.accepted
            .map((a) =>
              a.classifier
                ? a.classifier.zh + ' (' + a.classifier.pinyin + ')'
                : a.zh
            )
            .join('、');
          accepted.textContent = t('Also accepted: {words}.', { words });
          els.measureFeedback.append(accepted);
        }
      }
    }
  }

  function renderMeasureNouns() {
    if (!els.measureNounList) return;
    const api = window.MeasureWords;
    if (!api) return;
    if (
      els.measureNounSearch &&
      els.measureNounSearch.value !== state.measureNounQuery
    ) {
      els.measureNounSearch.value = state.measureNounQuery;
    }
    if (els.measureNounClearBtn) {
      els.measureNounClearBtn.classList.toggle('hidden', !state.measureNounQuery);
    }
    const matched = api.listNouns(state.measureNounQuery);
    const visible = matched.slice(0, state.measureNounsVisible);
    els.measureNounList.replaceChildren();
    if (!visible.length) {
      const empty = document.createElement('p');
      empty.className = 'measure-empty';
      empty.textContent = t('No matches');
      els.measureNounList.append(empty);
    } else {
      for (const noun of visible) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'measure-noun-item';
        button.dataset.noun = noun.zh;
        button.setAttribute('role', 'option');
        const active = noun.zh === state.measureNounZh;
        button.setAttribute('aria-selected', active ? 'true' : 'false');
        if (active) button.classList.add('is-active');
        const zhEl = document.createElement('span');
        zhEl.className = 'measure-noun-item-zh';
        zhEl.textContent = noun.zh;
        const body = document.createElement('span');
        body.className = 'measure-noun-item-body';
        const top = document.createElement('span');
        top.className = 'measure-noun-item-top';
        const pinyinEl = document.createElement('span');
        pinyinEl.className = 'measure-noun-item-pinyin';
        pinyinEl.textContent = noun.pinyin;
        const enEl = document.createElement('span');
        enEl.className = 'measure-noun-item-en';
        enEl.textContent = noun.en;
        top.append(pinyinEl, enEl);
        body.append(top);
        const answerEl = document.createElement('span');
        answerEl.className = 'measure-noun-item-answer';
        answerEl.textContent = noun.formal;
        button.append(zhEl, body, answerEl);
        button.addEventListener('click', () =>
          startMeasureNoun(noun.zh, { scroll: true })
        );
        els.measureNounList.append(button);
      }
    }
    if (els.measureNounsMeta) {
      els.measureNounsMeta.textContent = matched.length
        ? t('{shown} of {total} nouns', {
            shown: visible.length,
            total: matched.length,
          })
        : t('No matches');
    }
    if (els.measureNounsMoreBtn) {
      els.measureNounsMoreBtn.classList.toggle(
        'hidden',
        visible.length >= matched.length
      );
    }
  }

  function renderMeasureDirectory() {
    if (!els.measureDirectory) return;
    const api = window.MeasureWords;
    if (!api) return;
    if (
      els.measureClassifierSearch &&
      els.measureClassifierSearch.value !== state.measureClassifierQuery
    ) {
      els.measureClassifierSearch.value = state.measureClassifierQuery;
    }
    if (els.measureClassifierClearBtn) {
      els.measureClassifierClearBtn.classList.toggle(
        'hidden',
        !state.measureClassifierQuery
      );
    }
    const matched = api.listClassifiers(state.measureClassifierQuery);
    const visible = matched.slice(0, state.measureDirectoryVisible);
    els.measureDirectory.replaceChildren();

    const selected = state.measureSelectedClassifier
      ? api.getClassifier(state.measureSelectedClassifier)
      : null;
    if (selected) {
      const detail = document.createElement('div');
      detail.className = 'measure-directory-detail';
      const head = document.createElement('div');
      head.className = 'measure-directory-detail-head';
      const zhEl = document.createElement('span');
      zhEl.className = 'measure-detail-zh';
      zhEl.textContent = selected.zh;
      const pinyinEl = document.createElement('span');
      pinyinEl.className = 'measure-detail-pinyin';
      pinyinEl.textContent = selected.pinyin;
      const enEl = document.createElement('span');
      enEl.className = 'measure-detail-en';
      enEl.textContent = selected.en;
      head.append(zhEl, pinyinEl, enEl);
      if (selected.top) {
        const badge = document.createElement('span');
        badge.className = 'measure-top-badge';
        badge.textContent = t('Top 10');
        head.append(badge);
      }
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'measure-detail-close';
      closeBtn.setAttribute('aria-label', t('Close'));
      closeBtn.title = t('Close');
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', () => {
        state.measureSelectedClassifier = null;
        renderMeasureDirectory();
      });
      head.append(closeBtn);
      detail.append(head);

      const examplesLabel = document.createElement('span');
      examplesLabel.className = 'measure-detail-label';
      examplesLabel.textContent = t('Examples');
      detail.append(examplesLabel);

      const nouns = api.getNounsForClassifier(selected.zh);
      if (!nouns.length) {
        const empty = document.createElement('p');
        empty.className = 'measure-empty';
        empty.textContent = t('No nouns use this measure word yet.');
        detail.append(empty);
      } else {
        const examples = document.createElement('div');
        examples.className = 'measure-detail-examples';
        for (const noun of nouns.slice(0, 24)) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'measure-example';
          button.dataset.noun = noun.zh;
          const exampleZh = document.createElement('span');
          exampleZh.className = 'measure-example-zh';
          exampleZh.textContent = '一' + selected.zh + noun.zh;
          const exampleEn = document.createElement('span');
          exampleEn.className = 'measure-example-en';
          exampleEn.textContent = noun.en;
          button.append(exampleZh, exampleEn);
          button.addEventListener('click', () =>
            startMeasureNoun(noun.zh, { scroll: true })
          );
          examples.append(button);
        }
        detail.append(examples);
      }
      els.measureDirectory.append(detail);
    }

    if (!visible.length) {
      const empty = document.createElement('p');
      empty.className = 'measure-empty';
      empty.textContent = t('No matches');
      els.measureDirectory.append(empty);
    } else {
      for (const classifier of visible) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'measure-directory-item';
        button.dataset.classifier = classifier.zh;
        if (classifier.top) button.classList.add('is-top');
        if (
          state.measureSelectedClassifier &&
          classifier.zh === state.measureSelectedClassifier
        ) {
          button.classList.add('is-selected');
        }
        const zhEl = document.createElement('span');
        zhEl.className = 'measure-item-zh';
        zhEl.textContent = classifier.zh;
        const pinyinEl = document.createElement('span');
        pinyinEl.className = 'measure-item-pinyin';
        pinyinEl.textContent = classifier.pinyin;
        const enEl = document.createElement('span');
        enEl.className = 'measure-item-en';
        enEl.textContent = classifier.en;
        button.append(zhEl, pinyinEl, enEl);
        if (classifier.top) {
          const badge = document.createElement('span');
          badge.className = 'measure-top-badge';
          badge.textContent = t('Top 10');
          button.append(badge);
        }
        button.addEventListener('click', () => {
          state.measureSelectedClassifier =
            state.measureSelectedClassifier === classifier.zh
              ? null
              : classifier.zh;
          renderMeasureDirectory();
        });
        els.measureDirectory.append(button);
      }
    }

    if (els.measureDirectoryMeta) {
      els.measureDirectoryMeta.textContent = matched.length
        ? t('{shown} of {total} measure words', {
            shown: visible.length,
            total: matched.length,
          })
        : t('No matches');
    }
    if (els.measureDirectoryMoreBtn) {
      els.measureDirectoryMoreBtn.classList.toggle(
        'hidden',
        visible.length >= matched.length
      );
    }
  }

  function renderMeasurePage() {
    if (!els.measurePage) return;
    getMeasureQuestion();
    renderMeasureQuiz();
    renderMeasureNouns();
    renderMeasureDirectory();
  }

  function updateMeasureNounQuery(value) {
    state.measureNounQuery = String(value || '');
    state.measureNounsVisible = MEASURE_LIST_LIMIT;
    renderMeasureNouns();
  }

  function clearMeasureNounSearch() {
    state.measureNounQuery = '';
    state.measureNounsVisible = MEASURE_LIST_LIMIT;
    if (els.measureNounSearch) {
      els.measureNounSearch.value = '';
      els.measureNounSearch.focus();
    }
    renderMeasureNouns();
  }

  function updateMeasureClassifierQuery(value) {
    state.measureClassifierQuery = String(value || '');
    state.measureDirectoryVisible = MEASURE_LIST_LIMIT;
    renderMeasureDirectory();
  }

  function clearMeasureClassifierSearch() {
    state.measureClassifierQuery = '';
    state.measureDirectoryVisible = MEASURE_LIST_LIMIT;
    if (els.measureClassifierSearch) {
      els.measureClassifierSearch.value = '';
      els.measureClassifierSearch.focus();
    }
    renderMeasureDirectory();
  }


  const moodPinyinCache = new Map();
  const MOOD_DIMENSION_KEYS = {
    force: 'Force / speech act',
    epistemic: 'Epistemic stance',
    aspect_state: 'State change',
    discourse_redirect: 'Discourse redirect',
    affect: 'Affect / emotion',
  };
  const MOOD_SHIFT_KEYS = {
    truth_value: 'Truth / certainty',
    change_of_state: 'Change of state',
    interpersonal_pressure: 'Interpersonal pressure',
    speaker_affect: 'Speaker affect',
    discourse_redirect: 'Topic / focus shift',
  };
  const MOOD_LADDER_STEP_KEYS = {
    neutral: 'Neutral inquiry',
    soft: 'Soft nudge',
    urgent: 'Urgent / emotional cue',
  };
  const MOOD_STATUS_KEYS = {
    new: 'New',
    due: 'Due',
    learning: 'Learning',
    mastered: 'Mastered',
  };

  function moodHash(value) {
    let hash = 2166136261;
    const text = String(value == null ? '' : value);
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function moodShuffle(list, seed) {
    const array = list.slice();
    let state = moodHash(seed) || 1;
    for (let i = array.length - 1; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = state % (i + 1);
      const tmp = array[i];
      array[i] = array[j];
      array[j] = tmp;
    }
    return array;
  }

  function moodPinyin(text) {
    const source = String(text || '');
    if (!source) return '';
    if (moodPinyinCache.has(source)) return moodPinyinCache.get(source);
    let converted = '';
    try {
      const api = window.pinyinPro;
      if (api && typeof api.pinyin === 'function') {
        converted = String(
          api.pinyin(source, {
            toneType: 'symbol',
            type: 'string',
            nonZh: 'consecutive',
          }) || ''
        )
          .replace(/\s+([，。！？；：、,.!?;:])/g, '$1')
          .trim();
      }
    } catch (err) {
      converted = '';
    }
    moodPinyinCache.set(source, converted);
    return converted;
  }

  function moodPlayAudio(text) {
    if (!text || !('speechSynthesis' in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.85;
      if (!voices.length) loadVoices();
      const voice =
        voices.find((v) => /^zh[-_]?(CN|Hans)/i.test(v.lang)) ||
        voices.find((v) => /^zh/i.test(v.lang));
      if (voice) utterance.voice = voice;
      window.speechSynthesis.speak(utterance);
      state.moodLastAudio = { text };
      return true;
    } catch (err) {
      return false;
    }
  }

  function moodReplayAudio() {
    if (state.page !== 'mood') return;
    if (state.moodLastAudio && state.moodLastAudio.text) {
      moodPlayAudio(state.moodLastAudio.text);
      return;
    }
    const frame = currentMoodFrame();
    if (frame) moodPlayAudio(frame.baseProposition);
  }

  function loadMoodPrefs() {
    const prefs = storeGet(MOOD_PREFS_KEY, null);
    if (!prefs || typeof prefs !== 'object') return;
    if (['cloze', 'contrast', 'ladder'].includes(prefs.mode)) {
      state.moodMode = prefs.mode;
    }
  }

  function saveMoodPrefs() {
    storeSet(MOOD_PREFS_KEY, { mode: state.moodMode });
  }

  function ensureMoodState() {
    if (state.moodState) return state.moodState;
    const api = window.MoodWords;
    if (!api) return null;
    state.moodState = api.normalizeState(storeGet(MOOD_STORAGE_KEY, null));
    return state.moodState;
  }

  function persistMoodState() {
    if (!state.moodState) return;
    storeSet(MOOD_STORAGE_KEY, state.moodState);
  }

  function resetMoodQuestionState() {
    state.moodAnswered = false;
    state.moodSelection = null;
    state.moodContrast = null;
    state.moodLadder = null;
    state.moodQuestionStartedAt = Date.now();
  }

  function ensureMoodSession() {
    const api = window.MoodWords;
    if (!api) return null;
    const data = ensureMoodState();
    if (!data) return null;
    const dateKey = api.localDateKeyFromDate(new Date());
    const nowIso = new Date().toISOString();
    if (
      !state.moodSession ||
      state.moodSession.date !== dateKey ||
      !state.moodSession.frameIds.length
    ) {
      let daily = data.daily;
      if (
        !daily ||
        daily.version !== 2 ||
        daily.date !== dateKey ||
        !Array.isArray(daily.frameIds) ||
        !daily.frameIds.length
      ) {
        daily = api.getDailySession(data, dateKey, nowIso);
        api.markSessionIntroduced(data, daily, nowIso);
        data.daily = daily;
        persistMoodState();
      }
      state.moodSession = {
        date: daily.date,
        frameIds: daily.frameIds.slice(),
        newPatternIds: (daily.newPatternIds || []).slice(),
        newPatternId: daily.newPatternId || null,
      };
      state.moodIndex = 0;
      state.moodSessionScore = { correct: 0, total: 0 };
      resetMoodQuestionState();
    }
    return state.moodSession;
  }

  function currentMoodFrame() {
    const api = window.MoodWords;
    if (!api) return null;
    const session = state.moodSession || ensureMoodSession();
    if (!session || state.moodIndex >= session.frameIds.length) return null;
    const currentId = session.frameIds[state.moodIndex];
    if (state.moodMode === 'ladder') {
      const ladder = api.listLadderFrames();
      const exact = ladder.find((frame) => frame.id === currentId);
      if (exact) return exact;
      const seed = session.date + ':' + state.moodIndex;
      return ladder[moodHash(seed) % ladder.length] || null;
    }
    return api.getFrame(currentId);
  }

  function getMoodContrast(frame) {
    const api = window.MoodWords;
    if (!api || !frame) return null;
    if (state.moodContrast && state.moodContrast.frameId === frame.id) {
      return state.moodContrast;
    }
    const targetSlot = api.getSlot(frame, frame.targetSlotId);
    const candidates = frame.slots.filter(
      (slot) => slot.patternId !== targetSlot.patternId
    );
    if (!candidates.length) return null;
    const diffDim = candidates.filter(
      (slot) => slot.dimension !== targetSlot.dimension
    );
    const pool = diffDim.length ? diffDim : candidates;
    const seed = state.moodSession.date + ':' + state.moodIndex + ':' + frame.id;
    const baseSlot = pool[moodHash(seed) % pool.length];
    state.moodContrast = {
      frameId: frame.id,
      targetSlotId: targetSlot.id,
      contrastSlotId: baseSlot.id,
      correctShift: api.contrastShift(targetSlot, baseSlot),
    };
    return state.moodContrast;
  }

  function getMoodLadder(frame) {
    const api = window.MoodWords;
    if (!api || !frame) return null;
    if (state.moodLadder && state.moodLadder.frameId === frame.id) {
      return state.moodLadder;
    }
    const neutral =
      frame.slots.find((s) => s.patternId === 'P11_completive_check') ||
      frame.slots.find((s) => s.patternId === 'P01_question_flip');
    const soft = frame.slots.find(
      (s) => s.patternId === 'P02_soft_suggestion_guess'
    );
    const urgent = frame.slots.find(
      (s) => s.patternId === 'P07_status_emotion_fusion'
    );
    if (!neutral || !soft || !urgent) return null;
    const seed = state.moodSession.date + ':' + state.moodIndex + ':' + frame.id;
    const optionIds = moodShuffle(frame.slots, seed).map((slot) => slot.id);
    state.moodLadder = {
      frameId: frame.id,
      steps: [
        { key: 'neutral', expectedSlotId: neutral.id },
        { key: 'soft', expectedSlotId: soft.id },
        { key: 'urgent', expectedSlotId: urgent.id },
      ],
      optionIds,
      selections: [null, null, null],
      checked: false,
      allCorrect: false,
    };
    return state.moodLadder;
  }

  function moodStartExtraSession() {
    const api = window.MoodWords;
    if (!api) return;
    const data = ensureMoodState();
    if (!data) return;
    const dateKey = api.localDateKeyFromDate(new Date());
    const nowIso = new Date().toISOString();
    const daily = api.getDailySession(data, dateKey, nowIso);
    api.markSessionIntroduced(data, daily, nowIso);
    data.daily = daily;
    persistMoodState();
    state.moodSession = {
      date: daily.date,
      frameIds: daily.frameIds.slice(),
      newPatternIds: (daily.newPatternIds || []).slice(),
      newPatternId: daily.newPatternId || null,
    };
    state.moodIndex = 0;
    state.moodSessionScore = { correct: 0, total: 0 };
    resetMoodQuestionState();
    renderMoodPage();
  }

  function moodAnswerCloze(slotId) {
    if (state.moodAnswered) return;
    const api = window.MoodWords;
    const frame = currentMoodFrame();
    if (!api || !frame) return;
    const now = new Date();
    const result = api.recordAttempt(
      state.moodState,
      frame.id,
      slotId,
      Math.max(0, Date.now() - state.moodQuestionStartedAt),
      now.toISOString(),
      api.localDateKeyFromDate(now)
    );
    if (!result) return;
    state.moodSelection = slotId;
    state.moodAnswered = true;
    state.moodSessionScore.total += 1;
    if (result.correct) state.moodSessionScore.correct += 1;
    const targetSlot = api.getSlot(frame, frame.targetSlotId);
    state.moodLastAudio = { text: api.sentenceFor(frame, targetSlot) };
    persistMoodState();
    renderMoodPage();
  }

  function moodAnswerContrast(shift) {
    if (state.moodAnswered) return;
    const api = window.MoodWords;
    const frame = currentMoodFrame();
    const contrast = state.moodContrast || (frame && getMoodContrast(frame));
    if (!api || !frame || !contrast) return;
    const correct = shift === contrast.correctShift;
    const selectedSlotId = correct
      ? frame.targetSlotId
      : contrast.contrastSlotId;
    const now = new Date();
    const result = api.recordAttempt(
      state.moodState,
      frame.id,
      selectedSlotId,
      Math.max(0, Date.now() - state.moodQuestionStartedAt),
      now.toISOString(),
      api.localDateKeyFromDate(now)
    );
    if (!result) return;
    state.moodSelection = shift;
    state.moodAnswered = true;
    state.moodSessionScore.total += 1;
    if (result.correct) state.moodSessionScore.correct += 1;
    const targetSlot = api.getSlot(frame, frame.targetSlotId);
    state.moodLastAudio = { text: api.sentenceFor(frame, targetSlot) };
    persistMoodState();
    renderMoodPage();
  }

  function moodLadderSelect(stepIndex, slotId) {
    const frame = currentMoodFrame();
    const ladder = frame ? getMoodLadder(frame) : null;
    if (!ladder || ladder.checked) return;
    if (stepIndex < 0 || stepIndex >= ladder.steps.length) return;
    ladder.selections[stepIndex] = slotId;
    renderMoodPage();
  }

  function moodLadderCheck() {
    const api = window.MoodWords;
    const frame = currentMoodFrame();
    const ladder = frame ? getMoodLadder(frame) : null;
    if (!api || !frame || !ladder || ladder.checked) return;
    if (ladder.selections.some((id) => !id)) return;
    const allCorrect = ladder.steps.every(
      (step, index) => ladder.selections[index] === step.expectedSlotId
    );
    ladder.checked = true;
    ladder.allCorrect = allCorrect;
    let selectedSlotId = frame.targetSlotId;
    if (!allCorrect) {
      const wrongIndex = ladder.steps.findIndex(
        (step, index) => ladder.selections[index] !== step.expectedSlotId
      );
      const wrongSelection = ladder.selections[wrongIndex];
      if (wrongSelection && wrongSelection !== frame.targetSlotId) {
        selectedSlotId = wrongSelection;
      } else {
        selectedSlotId =
          ladder.optionIds.find((id) => id !== frame.targetSlotId) ||
          frame.targetSlotId;
      }
    }
    const now = new Date();
    api.recordAttempt(
      state.moodState,
      frame.id,
      selectedSlotId,
      Math.max(0, Date.now() - state.moodQuestionStartedAt),
      now.toISOString(),
      api.localDateKeyFromDate(now)
    );
    state.moodAnswered = true;
    state.moodSessionScore.total += 1;
    if (allCorrect) state.moodSessionScore.correct += 1;
    const steps = ladder.steps;
    state.moodLastAudio = {
      text: api.sentenceFor(frame, api.getSlot(frame, steps[2].expectedSlotId)),
    };
    persistMoodState();
    renderMoodPage();
  }

  function moodNextCard() {
    const session = state.moodSession;
    if (!session) return;
    if (state.moodIndex < session.frameIds.length) {
      state.moodIndex += 1;
    }
    resetMoodQuestionState();
    renderMoodPage();
  }

  function renderMoodCard() {
    if (!els.moodCard) return;
    const api = window.MoodWords;
    if (!api) return;
    els.moodCard.replaceChildren();
    const session = state.moodSession;
    if (!session) return;
    if (state.moodIndex >= session.frameIds.length) {
      const wrap = document.createElement('div');
      wrap.className = 'mood-complete';
      const title = document.createElement('h3');
      title.textContent = t('Session complete');
      const text = document.createElement('p');
      text.textContent = t('You scored {correct}/{total} in this session.', {
        correct: state.moodSessionScore.correct,
        total: state.moodSessionScore.total,
      });
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn btn-primary';
      button.textContent = t('Start another session');
      button.addEventListener('click', moodStartExtraSession);
      wrap.append(title, text, button);
      els.moodCard.append(wrap);
      return;
    }
    const frame = currentMoodFrame();
    if (!frame) return;

    const context = document.createElement('p');
    context.className = 'mood-context';
    context.textContent = frame.contextPrompt;

    if (state.moodMode === 'contrast') {
      const contrast = getMoodContrast(frame);
      if (!contrast) return;
      const targetSlot = api.getSlot(frame, frame.targetSlotId);
      const baseSlot = api.getSlot(frame, contrast.contrastSlotId);
      els.moodCard.append(context);
      const grid = document.createElement('div');
      grid.className = 'mood-contrast-grid';
      grid.append(
        buildMoodUtteranceBox(frame, baseSlot, 'A'),
        buildMoodUtteranceBox(frame, targetSlot, 'B')
      );
      els.moodCard.append(grid);
      const question = document.createElement('p');
      question.className = 'mood-question';
      question.textContent = t(
        'What changed when the ending changed from A to B?'
      );
      els.moodCard.append(question);
      const allShifts = Object.keys(MOOD_SHIFT_KEYS);
      const others = moodShuffle(
        allShifts.filter((key) => key !== contrast.correctShift),
        session.date + ':shift:' + state.moodIndex + ':' + frame.id
      ).slice(0, 3);
      const options = moodShuffle(
        [contrast.correctShift, ...others],
        session.date + ':shiftopt:' + state.moodIndex + ':' + frame.id
      );
      const list = document.createElement('div');
      list.className = 'mood-shift-options';
      options.forEach((shift, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'mood-shift-option';
        button.dataset.moodOption = shift;
        const num = document.createElement('span');
        num.className = 'mood-option-num';
        num.textContent = String(index + 1);
        const label = document.createElement('span');
        label.textContent = t(MOOD_SHIFT_KEYS[shift]);
        button.append(num, label);
        if (state.moodAnswered) {
          if (shift === contrast.correctShift) button.classList.add('is-correct');
          if (shift === state.moodSelection) {
            button.classList.add(
              shift === contrast.correctShift ? 'is-selected' : 'is-wrong'
            );
          }
          button.disabled = true;
        } else {
          button.addEventListener('click', () => moodAnswerContrast(shift));
        }
        list.append(button);
      });
      els.moodCard.append(list);
      return;
    }

    if (state.moodMode === 'ladder') {
      const ladder = getMoodLadder(frame);
      if (!ladder) return;
      els.moodCard.append(context);
      const prompt = document.createElement('div');
      prompt.className = 'mood-prompt';
      const zh = document.createElement('span');
      zh.className = 'mood-prompt-zh';
      zh.textContent = frame.baseProposition;
      const pinyin = document.createElement('span');
      pinyin.className = 'mood-prompt-pinyin-inline';
      pinyin.textContent = frame.basePinyin;
      prompt.append(zh, pinyin);
      const instruction = document.createElement('p');
      instruction.className = 'mood-instruction';
      instruction.textContent = t('Build three versions of the same sentence.');
      els.moodCard.append(prompt, instruction);

      ladder.steps.forEach((step, stepIndex) => {
        const row = document.createElement('div');
        row.className = 'mood-ladder-step';
        const label = document.createElement('div');
        label.className = 'mood-ladder-label';
        label.textContent =
          stepIndex + 1 + '. ' + t(MOOD_LADDER_STEP_KEYS[step.key]);
        const optionsWrap = document.createElement('div');
        optionsWrap.className = 'mood-ladder-options';
        for (const slotId of ladder.optionIds) {
          const slot = api.getSlot(frame, slotId);
          if (!slot) continue;
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'mood-ladder-option';
          const zhSpan = document.createElement('span');
          zhSpan.className = 'mood-ladder-option-zh';
          zhSpan.textContent = slot.particle;
          const pySpan = document.createElement('span');
          pySpan.className = 'mood-ladder-option-pinyin';
          pySpan.textContent = slot.pinyin;
          button.append(zhSpan, pySpan);
          const selected = ladder.selections[stepIndex] === slotId;
          if (selected) button.classList.add('is-selected');
          if (ladder.checked) {
            button.disabled = true;
            if (slotId === step.expectedSlotId) button.classList.add('is-correct');
            else if (selected) button.classList.add('is-wrong');
          } else {
            button.addEventListener('click', () =>
              moodLadderSelect(stepIndex, slotId)
            );
          }
          optionsWrap.append(button);
        }
        row.append(label, optionsWrap);
        els.moodCard.append(row);
      });
      if (!ladder.checked) {
        const check = document.createElement('button');
        check.type = 'button';
        check.className = 'btn btn-primary mood-check-btn';
        check.textContent = t('Check');
        check.disabled = ladder.selections.some((id) => !id);
        check.addEventListener('click', moodLadderCheck);
        els.moodCard.append(check);
      }
      return;
    }

    // Mode A: reverse cloze
    const targetSlot = api.getSlot(frame, frame.targetSlotId);
    els.moodCard.append(context);
    const prompt = document.createElement('div');
    prompt.className = 'mood-prompt';
    const zh = document.createElement('span');
    zh.className = 'mood-prompt-zh';
    zh.textContent = frame.baseProposition;
    const blank = document.createElement('span');
    blank.className = 'mood-blank';
    if (state.moodAnswered) {
      const selectedSlot = api.getSlot(frame, state.moodSelection);
      blank.textContent = selectedSlot ? selectedSlot.particle : '';
      blank.classList.add(
        state.moodSelection === frame.targetSlotId ? 'is-correct' : 'is-wrong'
      );
    } else {
      blank.textContent = '___';
      blank.classList.add('is-empty');
    }
    prompt.append(zh, blank);
    const pinyin = document.createElement('div');
    pinyin.className = 'mood-prompt-pinyin';
    if (state.moodAnswered) {
      const selectedSlot = api.getSlot(frame, state.moodSelection) || targetSlot;
      pinyin.textContent = moodPinyin(api.utteranceFor(frame, selectedSlot));
    } else {
      pinyin.textContent = frame.basePinyin;
    }
    const gloss = document.createElement('div');
    gloss.className = 'mood-gloss';
    gloss.textContent = frame.baseGloss;
    const instruction = document.createElement('p');
    instruction.className = 'mood-instruction';
    instruction.textContent = t('Choose the ending that matches the context.');
    els.moodCard.append(prompt, pinyin, gloss, instruction);

    const options = moodShuffle(
      frame.slots,
      session.date + ':cloze:' + state.moodIndex + ':' + frame.id
    );
    const list = document.createElement('div');
    list.className = 'mood-options';
    options.forEach((slot, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mood-option';
      button.dataset.moodOption = slot.id;
      const num = document.createElement('span');
      num.className = 'mood-option-num';
      num.textContent = String(index + 1);
      const zhEl = document.createElement('span');
      zhEl.className = 'mood-option-zh';
      zhEl.textContent = slot.particle;
      const pyEl = document.createElement('span');
      pyEl.className = 'mood-option-pinyin';
      pyEl.textContent = slot.pinyin;
      button.append(num, zhEl, pyEl);
      if (state.moodAnswered) {
        if (slot.patternId === frame.targetPatternId) {
          button.classList.add('is-correct');
          const tag = document.createElement('span');
          tag.className = 'mood-option-tag';
          tag.textContent = t('Answer');
          button.append(tag);
        }
        if (slot.id === state.moodSelection) {
          button.classList.add(
            slot.patternId === frame.targetPatternId ? 'is-selected' : 'is-wrong'
          );
        }
        button.disabled = true;
      } else {
        button.addEventListener('click', () => moodAnswerCloze(slot.id));
      }
      list.append(button);
    });
    els.moodCard.append(list);
  }

  function buildMoodUtteranceBox(frame, slot, label) {
    const api = window.MoodWords;
    const box = document.createElement('div');
    box.className = 'mood-utterance-box';
    const labelEl = document.createElement('span');
    labelEl.className = 'mood-utterance-label';
    labelEl.textContent = label;
    const zh = document.createElement('div');
    zh.className = 'mood-utterance-zh';
    zh.textContent = api.sentenceFor(frame, slot);
    const pinyin = document.createElement('div');
    pinyin.className = 'mood-utterance-pinyin';
    pinyin.textContent = moodPinyin(api.utteranceFor(frame, slot));
    const controls = document.createElement('div');
    controls.className = 'mood-utterance-controls';
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'btn btn-small mood-audio-btn';
    play.textContent = t('Play');
    play.addEventListener('click', () =>
      moodPlayAudio(api.sentenceFor(frame, slot))
    );
    controls.append(play);
    box.append(labelEl, zh, pinyin, controls);
    return box;
  }

  function buildMoodStanceBar(stanceValue) {
    const wrap = document.createElement('div');
    wrap.className = 'mood-stance';
    const label = document.createElement('span');
    label.className = 'mood-stance-label';
    label.textContent = t('Stance');
    const track = document.createElement('div');
    track.className = 'mood-stance-track';
    const marker = document.createElement('span');
    marker.className = 'mood-stance-marker';
    const pct = Math.max(0, Math.min(100, ((stanceValue + 1) / 2) * 100));
    marker.style.left = pct + '%';
    track.append(marker);
    const value = document.createElement('span');
    value.className = 'mood-stance-value';
    value.textContent = (stanceValue > 0 ? '+' : '') + stanceValue.toFixed(1);
    wrap.append(label, track, value);
    return wrap;
  }

  function buildMoodPatternDetail(frame, slot, pattern) {
    const api = window.MoodWords;
    const detail = document.createElement('div');
    detail.className = 'mood-detail';
    const sentenceRow = document.createElement('div');
    sentenceRow.className = 'mood-detail-sentence-row';
    const zh = document.createElement('span');
    zh.className = 'mood-detail-sentence';
    zh.textContent = api.sentenceFor(frame, slot);
    const pinyin = document.createElement('span');
    pinyin.className = 'mood-detail-pinyin';
    pinyin.textContent = moodPinyin(api.utteranceFor(frame, slot));
    sentenceRow.append(zh, pinyin);

    const controls = document.createElement('div');
    controls.className = 'mood-detail-controls';
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'btn btn-small mood-audio-btn';
    play.textContent = t('Play');
    play.addEventListener('click', () =>
      moodPlayAudio(api.sentenceFor(frame, slot))
    );
    controls.append(play);

    const meta = document.createElement('div');
    meta.className = 'mood-detail-meta';
    const patternChip = document.createElement('span');
    patternChip.className = 'mood-chip';
    patternChip.textContent = slot.particle + ' · ' + pattern.label;
    const dimChip = document.createElement('span');
    dimChip.className = 'mood-chip is-dim';
    dimChip.textContent = t(MOOD_DIMENSION_KEYS[pattern.dimension]);
    meta.append(patternChip, dimChip);
    if (slot.registerWarning) {
      const warn = document.createElement('span');
      warn.className = 'mood-chip is-warning';
      warn.textContent = t('Register warning');
      meta.append(warn);
    }

    detail.append(sentenceRow);
    detail.append(meta);
    if (pattern.summary) {
      const summary = document.createElement('p');
      summary.className = 'mood-detail-summary';
      summary.textContent = pattern.summary;
      detail.append(summary);
    }
    detail.append(buildMoodStanceBar(slot.stanceValue));
    if (slot.registerWarning) {
      const warning = document.createElement('p');
      warning.className = 'mood-warning';
      warning.textContent = t('Register warning') + ': ' + slot.registerWarning;
      detail.append(warning);
    }
    detail.append(controls);
    return detail;
  }

  function renderMoodFeedback() {
    if (!els.moodFeedback) return;
    els.moodFeedback.replaceChildren();
    const api = window.MoodWords;
    if (!api || !state.moodAnswered) return;
    const frame = currentMoodFrame();
    if (!frame) return;

    const headline = document.createElement('p');
    headline.className = 'mood-feedback-headline';

    if (state.moodMode === 'contrast') {
      const contrast = state.moodContrast || getMoodContrast(frame);
      if (!contrast) return;
      const correct = state.moodSelection === contrast.correctShift;
      headline.classList.add(correct ? 'is-correct' : 'is-wrong');
      headline.textContent = t(
        correct
          ? 'Correct! The main shift is: {shift}.'
          : 'Not quite. The main shift is: {shift}.',
        { shift: t(MOOD_SHIFT_KEYS[contrast.correctShift]) }
      );
      els.moodFeedback.append(headline);
      const targetSlot = api.getSlot(frame, frame.targetSlotId);
      const baseSlot = api.getSlot(frame, contrast.contrastSlotId);
      const targetPattern = api.getPattern(targetSlot.patternId);
      const basePattern = api.getPattern(baseSlot.patternId);
      const compare = document.createElement('p');
      compare.className = 'mood-compare';
      compare.textContent =
        'A: ' +
        api.sentenceFor(frame, baseSlot) +
        ' (' +
        basePattern.label +
        ') → B: ' +
        api.sentenceFor(frame, targetSlot) +
        ' (' +
        targetPattern.label +
        ')';
      els.moodFeedback.append(compare);
      els.moodFeedback.append(
        buildMoodPatternDetail(frame, targetSlot, targetPattern)
      );
      if (
        baseSlot.registerWarning &&
        baseSlot.patternId !== targetSlot.patternId
      ) {
        const extraWarn = document.createElement('p');
        extraWarn.className = 'mood-warning';
        extraWarn.textContent =
          'A · ' +
          t('Register warning') +
          ': ' +
          baseSlot.registerWarning;
        els.moodFeedback.append(extraWarn);
      }
      return;
    }

    if (state.moodMode === 'ladder') {
      const ladder = state.moodLadder || getMoodLadder(frame);
      if (!ladder || !ladder.checked) return;
      headline.classList.add(ladder.allCorrect ? 'is-correct' : 'is-wrong');
      headline.textContent = t(
        ladder.allCorrect
          ? 'All three match!'
          : 'Not quite. Check the highlighted endings.'
      );
      els.moodFeedback.append(headline);
      const list = document.createElement('div');
      list.className = 'mood-ladder-feedback';
      ladder.steps.forEach((step, index) => {
        const slot = api.getSlot(frame, step.expectedSlotId);
        const pattern = slot ? api.getPattern(slot.patternId) : null;
        if (!slot || !pattern) return;
        const row = document.createElement('div');
        row.className = 'mood-ladder-feedback-row';
        const label = document.createElement('span');
        label.className = 'mood-ladder-feedback-label';
        label.textContent =
          index + 1 + '. ' + t(MOOD_LADDER_STEP_KEYS[step.key]);
        const sentence = document.createElement('span');
        sentence.className = 'mood-ladder-feedback-sentence';
        sentence.textContent = api.sentenceFor(frame, slot);
        const pinyin = document.createElement('span');
        pinyin.className = 'mood-ladder-feedback-pinyin';
        pinyin.textContent = moodPinyin(api.utteranceFor(frame, slot));
        const patternLabel = document.createElement('span');
        patternLabel.className = 'mood-ladder-feedback-pattern';
        patternLabel.textContent = pattern.label;
        const play = document.createElement('button');
        play.type = 'button';
        play.className = 'btn btn-small mood-audio-btn';
        play.textContent = t('Play');
        play.addEventListener('click', () =>
          moodPlayAudio(api.sentenceFor(frame, slot))
        );
        row.append(label, sentence, pinyin, patternLabel, play);
        list.append(row);
      });
      els.moodFeedback.append(list);
      return;
    }

    // Mode A feedback
    const targetSlot = api.getSlot(frame, frame.targetSlotId);
    const selectedSlot = api.getSlot(frame, state.moodSelection);
    const correct = state.moodSelection === frame.targetSlotId;
    const targetPattern = api.getPattern(targetSlot.patternId);
    headline.classList.add(correct ? 'is-correct' : 'is-wrong');
    headline.textContent = correct ? t('Correct!') : t('Not quite.');
    els.moodFeedback.append(headline);
    if (!correct && selectedSlot) {
      const selectedPattern = api.getPattern(selectedSlot.patternId);
      const compare = document.createElement('p');
      compare.className = 'mood-compare';
      compare.textContent = t('Your choice: {particle} ({label})', {
        particle: selectedSlot.particle,
        label: selectedPattern ? selectedPattern.label : selectedSlot.patternId,
      });
      els.moodFeedback.append(compare);
    }
    els.moodFeedback.append(
      buildMoodPatternDetail(frame, targetSlot, targetPattern)
    );
  }

  function renderMoodStats() {
    const api = window.MoodWords;
    if (!api || !els.moodDimensionBars) return;
    const stats = api.computeStats(state.moodState, new Date().toISOString());
    if (els.moodStatsMeta) {
      els.moodStatsMeta.textContent = stats.total
        ? t('{correct}/{total} correct · {streak} streak', {
            correct: stats.correct,
            total: stats.total,
            streak: stats.streak,
          })
        : t('No attempts yet.');
    }
    els.moodDimensionBars.replaceChildren();
    for (const dim of api.dimensions) {
      const info = stats.dimensions[dim];
      const row = document.createElement('div');
      row.className = 'mood-dim-row';
      const label = document.createElement('span');
      label.className = 'mood-dim-label';
      label.textContent = t(MOOD_DIMENSION_KEYS[dim]);
      const track = document.createElement('div');
      track.className = 'mood-dim-track';
      const fill = document.createElement('span');
      fill.className = 'mood-dim-fill';
      const pct = info.total ? Math.round(info.accuracy * 100) : 0;
      fill.style.width = pct + '%';
      if (info.total && info.accuracy >= 0.8) fill.classList.add('is-high');
      else if (info.total && info.accuracy < 0.5) fill.classList.add('is-low');
      track.append(fill);
      const value = document.createElement('span');
      value.className = 'mood-dim-value';
      value.textContent = info.total
        ? pct + '% (' + info.correct + '/' + info.total + ')'
        : '—';
      row.append(label, track, value);
      els.moodDimensionBars.append(row);
    }
    if (els.moodConfusions) {
      els.moodConfusions.replaceChildren();
      if (stats.confusions.length) {
        const heading = document.createElement('div');
        heading.className = 'mood-subhead';
        heading.textContent = t('Confusions');
        els.moodConfusions.append(heading);
        for (const pair of stats.confusions.slice(0, 5)) {
          const from = api.getPattern(pair.fromPatternId);
          const to = api.getPattern(pair.toPatternId);
          if (!from || !to) continue;
          const row = document.createElement('div');
          row.className = 'mood-confusion-row';
          row.textContent =
            from.particle + ' ' + from.label + ' → ' + to.particle + ' ' + to.label + ' (' + pair.count + ')';
          els.moodConfusions.append(row);
        }
      }
    }
  }

  function renderMoodPatterns() {
    const api = window.MoodWords;
    if (!api || !els.moodPatterns) return;
    const stats = api.computeStats(state.moodState, new Date().toISOString());
    const introduced = stats.patterns.filter((p) => p.introduced).length;
    if (els.moodPatternsMeta) {
      els.moodPatternsMeta.textContent = t(
        '{introduced} of {total} patterns introduced',
        { introduced, total: stats.patterns.length }
      );
    }
    els.moodPatterns.replaceChildren();
    for (const pattern of stats.patterns) {
      const row = document.createElement('div');
      row.className = 'mood-pattern-row';
      row.title = pattern.summary;
      const particle = document.createElement('span');
      particle.className = 'mood-pattern-particle';
      particle.textContent = pattern.particle;
      const body = document.createElement('div');
      body.className = 'mood-pattern-body';
      const title = document.createElement('span');
      title.className = 'mood-pattern-title';
      title.textContent = pattern.label;
      const sub = document.createElement('span');
      sub.className = 'mood-pattern-sub';
      sub.textContent =
        t(MOOD_DIMENSION_KEYS[pattern.dimension]) +
        ' · ' +
        t('Reps {reps} · lapses {lapses}', {
          reps: pattern.reps,
          lapses: pattern.lapses,
        });
      body.append(title, sub);
      const status = document.createElement('span');
      status.className = 'mood-status is-' + pattern.status;
      status.textContent = t(MOOD_STATUS_KEYS[pattern.status] || 'Learning');
      row.append(particle, body, status);
      els.moodPatterns.append(row);
    }
  }

  function renderMoodPage() {
    if (!els.moodPage) return;
    const api = window.MoodWords;
    if (!api) return;
    ensureMoodSession();
    if (!state.moodSession) return;
    if (els.moodModeTabs) {
      for (const button of els.moodModeTabs.querySelectorAll('[data-mood-mode]')) {
        const active = button.dataset.moodMode === state.moodMode;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-selected', active ? 'true' : 'false');
      }
    }
    const stats = api.computeStats(state.moodState, new Date().toISOString());
    if (els.moodSessionMeta) {
      if (state.moodIndex >= state.moodSession.frameIds.length) {
        els.moodSessionMeta.textContent = t('Session complete');
      } else {
        els.moodSessionMeta.textContent =
          t('Card {current}/{total}', {
            current: state.moodIndex + 1,
            total: state.moodSession.frameIds.length,
          }) +
          ' · ' +
          t('{correct}/{total} correct · {streak} streak', {
            correct: state.moodSessionScore.correct,
            total: state.moodSessionScore.total,
            streak: stats.streak,
          });
      }
    }
    renderMoodCard();
    renderMoodFeedback();
    renderMoodStats();
    renderMoodPatterns();
    const complete = state.moodIndex >= state.moodSession.frameIds.length;
    for (const button of [els.moodNextBtn, els.moodSkipBtn, els.moodReplayBtn]) {
      if (button) button.classList.toggle('hidden', complete);
    }
  }

  function moodResetProgress() {
    const api = window.MoodWords;
    if (!api) return;
    if (!window.confirm(t('Reset all mood word progress?'))) return;
    state.moodState = api.createState();
    state.moodState.daily = null;
    state.moodSession = null;
    state.moodIndex = 0;
    state.moodSessionScore = { correct: 0, total: 0 };
    state.moodLastAudio = null;
    resetMoodQuestionState();
    persistMoodState();
    renderMoodPage();
  }

  function randomSceneDeviceId() {
    try {
      const bytes = new Uint8Array(8);
      window.crypto.getRandomValues(bytes);
      return (
        'd-' +
        Array.from(bytes)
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

  function normalizeSceneSyncRecord(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const c = Number(raw.c);
    const d = String(raw.d || '');
    if (!Number.isInteger(c) || c < 0 || !/^[A-Za-z0-9._-]{1,64}$/.test(d)) {
      return null;
    }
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
      record.v = raw.v.slice(0, 5000);
    }
    return record;
  }

  function markSceneSyncField(data, key, value, at) {
    const sync = data.sync;
    sync.counter = Math.max(0, Number(sync.counter) || 0) + 1;
    const clockAt = at || Date.now();
    const record = { c: sync.counter, d: sync.deviceId, at: clockAt };
    const text = String(value == null ? '' : value);
    if (text.trim()) record.v = text.slice(0, 5000);
    sync.fields[key] = record;
    return record;
  }

  function stringMap(value) {
    const source =
      value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const out = {};
    for (const [key, item] of Object.entries(source)) {
      if (typeof item === 'string' && item.trim()) out[key] = item;
      else if (typeof item === 'number' && Number.isFinite(item)) {
        out[key] = String(item);
      }
    }
    return out;
  }

  function getSceneData() {
    if (sceneData) return sceneData;
    const raw = storeGet('hskwriter:movie-method', {});
    const safe = raw && typeof raw === 'object' ? raw : {};
    const objectOrEmpty = (value) =>
      value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const legacyProps = objectOrEmpty(safe.props || safe.components);
    const props = {};
    for (const [component, info] of Object.entries(legacyProps)) {
      const visual =
        typeof info === 'string'
          ? info
          : info && typeof info === 'object'
            ? String(info.visual || '')
            : '';
      if (visual.trim()) props[component] = visual;
    }
    const legacyScenes = objectOrEmpty(safe.scenes);
    const scenes = {};
    for (const [char, scene] of Object.entries(legacyScenes)) {
      if (!scene || typeof scene !== 'object') continue;
      const script = String(
        scene.script || scene.story || scene.setting || ''
      ).trim();
      if (script) {
        scenes[char] = {
          script,
          updatedAt: Number(scene.updatedAt) || Date.now(),
        };
      }
    }
    const actors = stringMap(safe.actors);
    const sets = stringMap(safe.sets);
    const rooms = stringMap(safe.rooms);

    const rawSync = objectOrEmpty(safe.sync);
    let migrated = safe.version !== 3 || !safe.sync;
    let deviceId =
      typeof rawSync.deviceId === 'string' &&
      /^[A-Za-z0-9._-]{1,64}$/.test(rawSync.deviceId)
        ? rawSync.deviceId
        : randomSceneDeviceId();
    if (deviceId !== rawSync.deviceId) migrated = true;
    let counter = Number(rawSync.counter);
    if (!Number.isInteger(counter) || counter < 0) {
      counter = 0;
      migrated = true;
    }
    const fields = {};
    const rawFields = objectOrEmpty(rawSync.fields);
    for (const [key, record] of Object.entries(rawFields)) {
      const normalized = normalizeSceneSyncRecord(record);
      if (normalized) fields[key] = normalized;
    }
    function addLegacyField(key, value, at) {
      if (fields[key] || !String(value || '').trim()) return;
      fields[key] = {
        c: 0,
        d: deviceId,
        at: Number.isFinite(Number(at)) ? Math.floor(Number(at)) : 0,
        v: String(value).slice(0, 5000),
      };
      migrated = true;
    }
    for (const [char, scene] of Object.entries(scenes)) {
      addLegacyField('s:' + char, scene.script, scene.updatedAt);
    }
    for (const [component, visual] of Object.entries(props)) {
      addLegacyField('p:' + component, visual, 0);
    }
    for (const [initial, actor] of Object.entries(actors)) {
      addLegacyField('a:' + initial, actor, 0);
    }
    for (const [final, set] of Object.entries(sets)) {
      addLegacyField('f:' + final, set, 0);
    }
    for (const [tone, room] of Object.entries(rooms)) {
      addLegacyField('r:' + tone, room, 0);
    }
    for (const record of Object.values(fields)) {
      if (record.c > counter) {
        counter = record.c;
        migrated = true;
      }
    }

    sceneData = {
      version: 3,
      scenes,
      props,
      actors,
      sets,
      rooms,
      sync: { deviceId, counter, fields },
    };
    if (migrated) storeSet('hskwriter:movie-method', sceneData);
    return sceneData;
  }

  function saveSceneData() {
    if (!sceneData) return;
    storeSet('hskwriter:movie-method', sceneData);
    if (window.ProgressSync) window.ProgressSync.schedule();
  }

  function sceneComponentsFor(char) {
    if (sceneComponentsCache.has(char)) {
      return sceneComponentsCache.get(char);
    }
    const breakdown = getPrimitiveBreakdown(char);
    let components;
    if (breakdown.length) {
      components = breakdown;
    } else {
      const details = getCharDetails(char);
      components = [
        {
          char,
          pinyin: details.pinyin,
          definition: details.definition,
        },
      ];
    }
    sceneComponentsCache.set(char, components);
    return components;
  }

  function parsePinyinReading(raw) {
    const source = String(raw || '')
      .trim()
      .toLowerCase()
      .replace(/u:/g, 'ü')
      .replace(/v/g, 'ü')
      .normalize('NFD');
    let base = '';
    let tone = 0;
    for (const part of source) {
      if (part === '\u0304') {
        tone = 1;
      } else if (part === '\u0301') {
        tone = 2;
      } else if (part === '\u030c') {
        tone = 3;
      } else if (part === '\u0300') {
        tone = 4;
      } else if (part === '\u0308') {
        if (base.endsWith('u')) base = base.slice(0, -1) + 'ü';
      } else if (part >= '0' && part <= '9') {
        tone = Number(part);
      } else if (/[a-z]/.test(part)) {
        base += part;
      }
    }
    if (!base) return null;
    if (/^(ng|n|m|hm|hng)$/.test(base)) {
      return { initial: '', final: base, tone };
    }
    const initials = [
      'zh',
      'ch',
      'sh',
      'b',
      'p',
      'm',
      'f',
      'd',
      't',
      'n',
      'l',
      'g',
      'k',
      'h',
      'j',
      'q',
      'x',
      'r',
      'z',
      'c',
      's',
      'y',
      'w',
    ];
    let initial = '';
    let final = base;
    for (const candidate of initials) {
      if (base.startsWith(candidate)) {
        initial = candidate;
        final = base.slice(candidate.length);
        break;
      }
    }
    if (final && /^[jqx]$/.test(initial) && final.startsWith('u')) {
      final = 'ü' + final.slice(1);
    }
    return { initial, final, tone };
  }

  function sceneReadingInfo(char) {
    let cached = sceneReadingCache.get(char);
    if (!cached) {
      const index = getDictionaryIndex();
      const entry = index.byChar.get(char);
      const reading =
        entry && entry.pinyinReadingsText
          ? entry.pinyinReadingsText.split(' ')[0]
          : entry && entry.pinyin
            ? String(entry.pinyin).split(';')[0].trim()
            : '';
      let initial = '';
      let final = '';
      let tone = 0;
      try {
        const api = window.pinyinPro;
        if (api && typeof api.pinyin === 'function') {
          const values = api.pinyin(char, { type: 'all', toneType: 'none' });
          const info = Array.isArray(values) ? values[0] : null;
          if (info) {
            initial = String(info.initial || '');
            final = String(info.final || '');
            tone = Number(info.num) || 0;
          }
        }
      } catch (err) {}
      if (!initial && !final && reading) {
        const parsed = parsePinyinReading(reading);
        if (parsed) {
          initial = parsed.initial;
          final = parsed.final;
          tone = parsed.tone;
        }
      }
      const toneNumber = tone === 0 ? 5 : tone;
      cached = {
        reading,
        initial,
        initialKey: initial || '∅',
        final,
        finalKey: final || '∅',
        tone: toneNumber,
        toneKey: String(toneNumber),
      };
      sceneReadingCache.set(char, cached);
    }
    return {
      ...cached,
      toneLabel:
        cached.tone === 5
          ? t('Neutral tone')
          : t('Tone {number}', { number: cached.tone }),
    };
  }

  function sceneRoomName(info) {
    const data = getSceneData();
    return (
      data.rooms[info.toneKey] ||
      sceneRoomDefaultLabel(info.toneKey) ||
      info.toneLabel
    );
  }

  function sceneHasContent(char) {
    const data = getSceneData();
    const scene = data.scenes[char];
    if (scene && String(scene.script || '').trim()) return true;
    return sceneComponentsFor(char).some((component) =>
      String(data.props[component.char] || '').trim()
    );
  }

  function sceneIsComplete(char) {
    const data = getSceneData();
    const info = sceneReadingInfo(char);
    if (!String(data.actors[info.initialKey] || '').trim()) return false;
    if (!String(data.sets[info.finalKey] || '').trim()) return false;
    if (!String(sceneRoomName(info) || '').trim()) return false;
    const components = sceneComponentsFor(char);
    if (!components.length) return false;
    return components.every((component) =>
      String(data.props[component.char] || '').trim()
    );
  }

  function getSceneCompletionMeta() {
    if (sceneCompletionMetaCache) return sceneCompletionMetaCache;
    const index = getDictionaryIndex();
    const meta = [];
    for (const entry of index.entries) {
      if (!isSimplifiedSceneChar(entry.char)) continue;
      const info = sceneReadingInfo(entry.char);
      const components = sceneComponentsFor(entry.char);
      if (!components.length) continue;
      meta.push({
        char: entry.char,
        initialKey: info.initialKey,
        finalKey: info.finalKey,
        toneKey: info.toneKey,
        componentChars: components.map((component) => component.char),
      });
    }
    sceneCompletionMetaCache = meta;
    return meta;
  }

  function updateSceneStats() {
    if (!els.sceneStats) return;
    const data = getSceneData();
    let scenes = 0;
    const hasActors = Object.keys(data.actors).length > 0;
    const hasSets = Object.keys(data.sets).length > 0;
    const hasProps = Object.keys(data.props).length > 0;
    if (hasActors && hasSets && hasProps) {
      for (const item of getSceneCompletionMeta()) {
        if (!String(data.actors[item.initialKey] || '').trim()) continue;
        if (!String(data.sets[item.finalKey] || '').trim()) continue;
        if (
          !String(
            data.rooms[item.toneKey] ||
              sceneRoomDefaultLabel(item.toneKey) ||
              ''
          ).trim()
        ) {
          continue;
        }
        if (
          !item.componentChars.every((component) =>
            String(data.props[component] || '').trim()
          )
        ) {
          continue;
        }
        scenes++;
      }
    }
    const cues =
      Object.keys(data.props).length +
      Object.keys(data.actors).length +
      Object.keys(data.sets).length +
      Object.keys(data.rooms).length;
    els.sceneStats.textContent =
      plural(scenes, 'scene') + ' · ' + plural(cues, 'visual cue');
  }

  function renderSceneSearchResults() {
    const container = els.sceneSearchResults;
    if (!container) return;
    const raw = String(state.sceneSearchQuery || '').trim();
    if (els.sceneSearchClearBtn) {
      els.sceneSearchClearBtn.classList.toggle('hidden', !raw);
    }
    container.replaceChildren();
    if (!raw) {
      container.classList.add('hidden');
      return;
    }
    container.classList.remove('hidden');
    const matches = searchDictionary(raw).entries
      .filter((entry) => isSimplifiedSceneChar(entry.char))
      .slice(0, 12);
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.className = 'dictionary-empty';
      empty.textContent = t('No matching characters.');
      container.append(empty);
      return;
    }
    for (const entry of matches) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'scene-search-result';
      button.dataset.hanzi = entry.char;
      button.setAttribute('role', 'option');
      const glyph = document.createElement('b');
      glyph.textContent = entry.char;
      const body = document.createElement('span');
      body.className = 'scene-search-result-body';
      const pinyin = document.createElement('span');
      pinyin.className = 'scene-search-result-pinyin';
      pinyin.textContent = entry.pinyin || '—';
      const meaning = document.createElement('span');
      meaning.className = 'scene-search-result-meaning';
      meaning.textContent = entry.definition || t('No definition');
      body.append(pinyin, meaning);
      button.append(glyph, body);
      button.title = [entry.char, entry.pinyin, entry.definition]
        .filter(Boolean)
        .join(' · ');
      button.addEventListener('click', () => selectSceneCharacter(entry.char));
      container.append(button);
    }
  }

  function updateSceneSearchQuery(value) {
    state.sceneSearchQuery = String(value || '');
    renderSceneSearchResults();
  }

  function clearSceneSearch() {
    state.sceneSearchQuery = '';
    if (els.sceneSearch) {
      els.sceneSearch.value = '';
      els.sceneSearch.focus();
    }
    renderSceneSearchResults();
  }

  function selectSceneCharacter(char) {
    if (!char || !isSimplifiedSceneChar(char)) return;
    state.sceneCharacter = char;
    state.sceneSearchQuery = '';
    if (els.sceneSearch) els.sceneSearch.value = '';
    scenePractice = { char: null, selected: null, options: [] };
    renderScenesPage();
  }

  function updateSceneField(field, value) {
    const char = state.sceneCharacter;
    if (!char) return;
    const data = getSceneData();
    const existing = data.scenes[char] || { script: '' };
    const text = String(value || '');
    const clockAt = Date.now();
    markSceneSyncField(data, 's:' + char, text, clockAt);
    existing[field] = text;
    existing.updatedAt = clockAt;
    if (!String(existing.script || '').trim()) {
      delete data.scenes[char];
    } else {
      data.scenes[char] = existing;
    }
    saveSceneData();
    scenePractice.selected = null;
    updateSceneStats();
    renderSceneHomophones(char);
    renderScenePattern();
    renderScenePractice(char);
  }

  function updateSceneProp(component, value) {
    const data = getSceneData();
    const text = String(value || '');
    markSceneSyncField(data, 'p:' + component, text);
    if (text.trim()) data.props[component] = text;
    else delete data.props[component];
    saveSceneData();
    scenePractice.selected = null;
    updateSceneStats();
    renderScenePattern();
    renderScenePractice(state.sceneCharacter);
    renderSceneHomophones(state.sceneCharacter);
  }

  function updateScenePart(kind, key, value) {
    const data = getSceneData();
    const bucket =
      kind === 'actor' ? data.actors : kind === 'set' ? data.sets : data.rooms;
    const prefix = kind === 'actor' ? 'a' : kind === 'set' ? 'f' : 'r';
    const text = String(value || '');
    const isDefaultRoom =
      kind === 'room' &&
      (SCENE_ROOM_DEFAULTS[key] || '') === text;
    const storedText = !text.trim() || isDefaultRoom ? '' : text;
    markSceneSyncField(data, prefix + ':' + key, storedText);
    if (storedText) bucket[key] = text;
    else delete bucket[key];
    saveSceneData();
    scenePractice.selected = null;
    updateSceneStats();
    renderScenePattern();
    renderScenePractice(state.sceneCharacter);
    renderSceneHomophones(state.sceneCharacter);
  }

  function renderSceneBuilder(char) {
    if (!els.sceneBuilderChar) return;
    const details = getCharDetails(char);
    const info = sceneReadingInfo(char);
    const data = getSceneData();
    const scene = data.scenes[char] || { script: '' };

    if (els.sceneBuilderMeta) {
      els.sceneBuilderMeta.textContent = t(
        '{reading} · initial {initial} · final {final} · {tone}',
        {
          reading: info.reading || '—',
          initial: info.initialKey,
          final: info.finalKey,
          tone: info.toneLabel,
        }
      );
    }

    els.sceneBuilderChar.replaceChildren();
    const glyph = document.createElement('span');
    glyph.className = 'scene-builder-glyph';
    glyph.textContent = char;
    const summary = document.createElement('div');
    summary.className = 'scene-builder-summary';
    const pinyin = document.createElement('span');
    pinyin.className = 'scene-builder-pinyin';
    pinyin.textContent = details.pinyin || info.reading || '';
    const meaning = document.createElement('span');
    meaning.className = 'scene-builder-meaning';
    meaning.textContent = details.definition || t('No definition');
    summary.append(pinyin, meaning);
    els.sceneBuilderChar.append(glyph, summary);

    if (els.sceneStory) els.sceneStory.value = scene.script || '';
    if (els.sceneReadingMeta) {
      els.sceneReadingMeta.textContent = t(
        'initial {initial} · final {final} · {tone}',
        {
          initial: info.initialKey,
          final: info.finalKey,
          tone: info.toneLabel,
        }
      );
    }
    if (els.sceneInitialLabel) {
      els.sceneInitialLabel.textContent = info.initial || '∅';
    }
    if (els.sceneFinalLabel) {
      els.sceneFinalLabel.textContent = info.final || '—';
    }
    if (els.sceneToneLabel) els.sceneToneLabel.textContent = info.toneLabel;
    if (els.sceneActorCue) {
      els.sceneActorCue.value = data.actors[info.initialKey] || '';
      els.sceneActorCue.placeholder = sceneActorHint(info.initialKey);
    }
    if (els.sceneActorImageControl) {
      setSceneImageControl(
        els.sceneActorImageControl,
        'a:' + info.initialKey,
        t('Actor')
      );
    }
    if (els.sceneSetCue) {
      els.sceneSetCue.value = data.sets[info.finalKey] || '';
      els.sceneSetCue.placeholder = sceneSetHint(info.finalKey);
    }
    if (els.sceneSetImageControl) {
      setSceneImageControl(
        els.sceneSetImageControl,
        'f:' + info.finalKey,
        t('Set')
      );
    }
    if (els.sceneRoomCue) {
      els.sceneRoomCue.value = data.rooms[info.toneKey] || '';
      els.sceneRoomCue.placeholder = sceneRoomDefaultLabel(info.toneKey);
    }
    if (els.sceneRoomImageControl) {
      setSceneImageControl(
        els.sceneRoomImageControl,
        'r:' + info.toneKey,
        t('Room')
      );
    }
    if (els.sceneScriptMeta) {
      els.sceneScriptMeta.textContent = char + ' · ' + (info.reading || '—');
    }

    const components = sceneComponentsFor(char);
    if (els.sceneComponentsMeta) {
      els.sceneComponentsMeta.textContent = plural(components.length, 'prop');
    }
    const container = els.sceneComponents;
    if (!container) return;
    container.replaceChildren();
    for (const component of components) {
      const visualValue = String(data.props[component.char] || '');
      const row = document.createElement('div');
      row.className = 'scene-component-row';

      const glyphBox = document.createElement('span');
      glyphBox.className = 'scene-component-glyph';
      glyphBox.textContent = component.char;
      const infoBox = document.createElement('span');
      infoBox.className = 'scene-component-info';
      const reading = document.createElement('b');
      reading.textContent = component.pinyin || component.char;
      const meaning = document.createElement('span');
      meaning.textContent =
        compactComponentMeaning(component.definition) || t('N/A');
      infoBox.append(reading, meaning);

      const visual = document.createElement('input');
      visual.type = 'text';
      visual.className = 'scene-component-visual';
      visual.value = visualValue;
      visual.placeholder = scenePropHint(component.char);
      visual.setAttribute(
        'aria-label',
        t('Prop for component {char}', { char: component.char })
      );
      visual.addEventListener('input', () => {
        updateSceneProp(component.char, visual.value);
      });
      const controls = document.createElement('div');
      controls.className = 'scene-component-controls';
      const imageControl = document.createElement('div');
      imageControl.className = 'scene-image-control';
      controls.append(visual, imageControl);
      row.append(glyphBox, infoBox, controls);
      container.append(row);
      setSceneImageControl(
        imageControl,
        'p:' + component.char,
        t('Prop') + ' ' + component.char
      );
    }
  }

  function renderSceneHomophones(char) {
    const container = els.sceneHomophones;
    if (!container) return;
    const info = sceneReadingInfo(char);
    const index = getDictionaryIndex();
    const homophones = info.reading
      ? (index.homophones.get(info.reading) || []).filter((entry) =>
          isSimplifiedSceneChar(entry.char)
        )
      : [];
    if (els.sceneHomophonesMeta) {
      els.sceneHomophonesMeta.textContent = info.reading
        ? info.reading + ' · ' + plural(homophones.length, 'homophone')
        : '';
    }
    container.replaceChildren();
    if (!homophones.length) {
      const empty = document.createElement('p');
      empty.className = 'dictionary-empty';
      empty.textContent = t('No homophones found for this reading.');
      container.append(empty);
      return;
    }
    for (const entry of homophones) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'scene-homophone';
      button.dataset.hanzi = entry.char;
      button.setAttribute('role', 'option');
      const active = entry.char === char;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      const glyph = document.createElement('b');
      glyph.textContent = entry.char;
      button.append(glyph);
      if (sceneIsComplete(entry.char)) {
        button.classList.add('has-scene');
        const marked = document.createElement('span');
        marked.textContent = t('scene');
        button.append(marked);
      }
      button.title = [entry.char, entry.pinyin, entry.definition]
        .filter(Boolean)
        .join(' · ');
      button.addEventListener('click', () => selectSceneCharacter(entry.char));
      container.append(button);
    }
  }

  let sceneImageCount = 0;
  function renderSceneImages(char) {
    const container = els.sceneImages;
    if (!container) return;
    const token = ++sceneImageCount;
    container.replaceChildren();
    if (els.sceneImagesMeta) els.sceneImagesMeta.textContent = '';
    if (!char) return;
    const info = sceneReadingInfo(char);
    const cues = [
      {
        key: 'a:' + info.initialKey,
        label: t('Actor') + ' · ' + (info.initial || '∅'),
      },
      {
        key: 'f:' + info.finalKey,
        label: t('Set') + ' · ' + (info.final || '—'),
      },
      {
        key: 'r:' + info.toneKey,
        label: t('Room') + ' · ' + info.toneLabel,
      },
      ...sceneComponentsFor(char).map((component) => ({
        key: 'p:' + component.char,
        label: t('Prop') + ' ' + component.char,
      })),
    ];
    Promise.all(
      cues.map((cue) =>
        loadSceneImageUrl(cue.key).then((url) => ({ cue, url }))
      )
    ).then((entries) => {
      if (token !== sceneImageCount || !container.isConnected) return;
      container.replaceChildren();
      const visible = entries.filter((entry) => entry.url);
      if (els.sceneImagesMeta) {
        els.sceneImagesMeta.textContent = visible.length
          ? plural(visible.length, 'image')
          : '';
      }
      if (!visible.length) {
        const empty = document.createElement('p');
        empty.className = 'scene-images-empty';
        empty.textContent = t(
          'Add images to the actor, set, room, or props to see them here.'
        );
        container.append(empty);
        return;
      }
      const grid = document.createElement('div');
      grid.className = 'scene-images-grid';
      for (const entry of visible) {
        const figure = document.createElement('figure');
        figure.className = 'scene-image-tile';
        const image = document.createElement('img');
        image.src = entry.url;
        image.alt = entry.cue.label;
        image.loading = 'lazy';
        const caption = document.createElement('figcaption');
        caption.textContent = entry.cue.label;
        figure.append(image, caption);
        grid.append(figure);
      }
      container.append(grid);
    });
  }

  function renderScenePattern() {
    const container = els.scenePattern;
    if (!container) return;
    const data = getSceneData();
    const entries = [];
    const graph = window.HanziGraph;
    const scenes = Object.keys(data.scenes);

    for (const [glyph, value] of Object.entries(data.props)) {
      const visual = String(value || '').trim();
      if (!visual) continue;
      const sceneCount = scenes.filter((char) =>
        sceneComponentsFor(char).some((component) => component.char === glyph)
      ).length;
      const charCount =
        graph && graph.has(glyph) ? graph.componentCount(glyph) : 0;
      entries.push({
        kind: 'Prop',
        title: glyph,
        tag: t('Prop'),
        visual,
        meta:
          plural(charCount, 'character') +
          ' · ' +
          plural(sceneCount, 'saved scene'),
        isGlyph: true,
      });
    }

    for (const [initial, value] of Object.entries(data.actors)) {
      const visual = String(value || '').trim();
      if (!visual) continue;
      entries.push({
        kind: 'Actor',
        title: initial === '∅' ? t('No initial') : initial,
        tag: t('Initial actor'),
        visual,
        meta:
          initial === '∅'
            ? t('Used for characters with no initial')
            : t('Used for every character with initial {initial}', {
                initial,
              }),
        isGlyph: false,
      });
    }

    for (const [final, value] of Object.entries(data.sets)) {
      const visual = String(value || '').trim();
      if (!visual) continue;
      entries.push({
        kind: 'Set',
        title: final === '∅' ? t('No final') : final,
        tag: t('Final set'),
        visual,
        meta:
          final === '∅'
            ? t('Used for characters with no final')
            : t('Used for every character with final {final}', {
                final,
              }),
        isGlyph: false,
      });
    }

    for (const [tone, value] of Object.entries(data.rooms)) {
      const visual = String(value || '').trim();
      if (!visual) continue;
      entries.push({
        kind: 'Room',
        title:
          tone === '5'
            ? t('Neutral tone')
            : t('Tone {number}', { number: tone }),
        tag: t('Custom room'),
        visual,
        meta: t('Default: {room}', {
          room: sceneRoomDefaultLabel(tone),
        }),
        isGlyph: false,
      });
    }

    if (els.scenePatternMeta) {
      els.scenePatternMeta.textContent = plural(entries.length, 'visual cue');
    }
    container.replaceChildren();
    if (!entries.length) {
      const empty = document.createElement('p');
      empty.className = 'dictionary-empty';
      empty.textContent = t(
        'Define props, actors, sets, or rooms. Reused cues will collect here as a pattern.'
      );
      container.append(empty);
      return;
    }

    for (const entry of entries) {
      const card = document.createElement('div');
      card.className = 'scene-pattern-card';
      const head = document.createElement('div');
      head.className = 'scene-pattern-head';
      const kind = document.createElement('span');
      kind.className = 'scene-pattern-kind is-' + entry.kind.toLowerCase();
      kind.textContent = t(entry.kind);
      const title = document.createElement('b');
      title.textContent = entry.title;
      if (entry.isGlyph) title.classList.add('is-glyph');
      const tag = document.createElement('span');
      tag.className = 'scene-pattern-tag';
      tag.textContent = entry.tag;
      head.append(kind, title, tag);
      const visual = document.createElement('div');
      visual.className = 'scene-pattern-visual';
      visual.textContent = entry.visual;
      const meta = document.createElement('div');
      meta.className = 'scene-pattern-meta';
      meta.textContent = entry.meta;
      card.append(head, visual, meta);
      container.append(card);
    }
  }

  function renderScenePractice(char) {
    const container = els.scenePractice;
    if (!container) return;
    const info = sceneReadingInfo(char);
    const index = getDictionaryIndex();
    const homophones = info.reading
      ? (index.homophones.get(info.reading) || []).filter((entry) =>
          isSimplifiedSceneChar(entry.char)
        )
      : [];
    if (els.scenePracticeMeta) {
      els.scenePracticeMeta.textContent = info.reading
        ? plural(homophones.length, 'choice')
        : '';
    }
    container.replaceChildren();

    if (homophones.length < 2) {
      const empty = document.createElement('p');
      empty.className = 'dictionary-empty';
      empty.textContent = t(
        'This reading has no homophone group to practise against.'
      );
      container.append(empty);
      return;
    }
    if (!sceneHasContent(char)) {
      const empty = document.createElement('p');
      empty.className = 'dictionary-empty';
      empty.textContent = t(
        'Add a script or prop visual for {char} to practise it against its homophones.',
        { char }
      );
      container.append(empty);
      return;
    }

    if (scenePractice.char !== char) {
      scenePractice = { char, selected: null, options: [] };
    }
    if (!scenePractice.options.length) {
      const options = [char].concat(
        homophones
          .filter((entry) => entry.char !== char)
          .slice(0, 5)
          .map((entry) => entry.char)
      );
      for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = options[i];
        options[i] = options[j];
        options[j] = temp;
      }
      scenePractice.options = options;
    }

    const data = getSceneData();
    const scene = data.scenes[char] || { script: '' };
    const clues = document.createElement('div');
    clues.className = 'scene-practice-clues';
    const reading = document.createElement('div');
    reading.className = 'scene-practice-reading';
    reading.textContent =
      info.reading +
      ' · ' +
      info.initialKey +
      ' + ' +
      info.finalKey +
      ' · ' +
      info.toneLabel;
    clues.append(reading);

    const cueItems = [];
    const actor = String(data.actors[info.initialKey] || '').trim();
    if (actor) {
      cueItems.push(
        t('Actor ({initial}): {actor}', {
          initial: info.initial || '∅',
          actor,
        })
      );
    }
    const set = String(data.sets[info.finalKey] || '').trim();
    if (set) {
      cueItems.push(
        t('Set ({final}): {set}', {
          final: info.final || '—',
          set,
        })
      );
    }
    cueItems.push(t('Room: {room}', { room: sceneRoomName(info) }));
    if (cueItems.length) {
      const cues = document.createElement('div');
      cues.className = 'scene-practice-cues';
      for (const text of cueItems) {
        const chip = document.createElement('span');
        chip.textContent = text;
        cues.append(chip);
      }
      clues.append(cues);
    }

    if (String(scene.script || '').trim()) {
      const line = document.createElement('p');
      line.className = 'scene-practice-line';
      const label = document.createElement('b');
      label.textContent = t('Script: ');
      line.append(label, document.createTextNode(scene.script.trim()));
      clues.append(line);
    }

    const visualClues = [];
    for (const component of sceneComponentsFor(char)) {
      const prop = String(data.props[component.char] || '').trim();
      if (!prop) continue;
      visualClues.push(prop);
    }
    if (visualClues.length) {
      const list = document.createElement('div');
      list.className = 'scene-practice-cues is-visuals';
      for (const visual of visualClues) {
        const chip = document.createElement('span');
        chip.textContent = t('Prop: {prop}', { prop: visual });
        list.append(chip);
      }
      clues.append(list);
    }

    const imageClues = [
      ['a:' + info.initialKey, t('Actor')],
      ['f:' + info.finalKey, t('Set')],
      ['r:' + info.toneKey, t('Room')],
      ...sceneComponentsFor(char).map((component) => [
        'p:' + component.char,
        t('Prop') + ' ' + component.char,
      ]),
    ];
    const images = document.createElement('div');
    images.className = 'scene-practice-images hidden';
    clues.append(images);
    for (const [imageKey, label] of imageClues) {
      loadSceneImageUrl(imageKey).then((url) => {
        if (!url || !images.isConnected) return;
        const wrap = document.createElement('span');
        wrap.className = 'scene-practice-image';
        wrap.title = label;
        const img = document.createElement('img');
        img.src = url;
        img.alt = label;
        img.loading = 'lazy';
        wrap.append(img);
        images.append(wrap);
        images.classList.remove('hidden');
      });
    }

    const options = document.createElement('div');
    options.className = 'scene-practice-options';
    for (const optionChar of scenePractice.options) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'scene-practice-option';
      button.textContent = optionChar;
      button.dataset.hanzi = optionChar;
      if (scenePractice.selected) {
        button.disabled = true;
        if (optionChar === char) button.classList.add('is-correct');
        else if (optionChar === scenePractice.selected) {
          button.classList.add('is-wrong');
        }
      }
      button.addEventListener('click', () => {
        if (scenePractice.selected) return;
        scenePractice.selected = optionChar;
        renderScenePractice(state.sceneCharacter);
      });
      options.append(button);
    }

    const prompt = document.createElement('p');
    prompt.className = 'scene-practice-prompt';
    prompt.textContent = t('Which character belongs to this scene?');
    container.append(prompt, clues, options);

    if (scenePractice.selected) {
      const correct = scenePractice.selected === char;
      const feedback = document.createElement('div');
      feedback.className =
        'scene-practice-feedback ' + (correct ? 'is-correct' : 'is-wrong');
      const title = document.createElement('b');
      title.textContent = correct
        ? t('Correct — {char}', { char })
        : t('Not quite — it is {char}', { char });
      const details = getCharDetails(char);
      const line = document.createElement('span');
      line.textContent = details.definition
        ? details.pinyin
          ? details.pinyin + ' · ' + details.definition
          : details.definition
        : '';
      feedback.append(title);
      if (line.textContent) feedback.append(line);
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'scene-practice-retry';
      retry.textContent = t('Try again');
      retry.addEventListener('click', () => {
        scenePractice.selected = null;
        renderScenePractice(state.sceneCharacter);
      });
      feedback.append(retry);
      container.append(feedback);
    }
  }

  function renderScenesPage() {
    if (!els.scenesPage) return;
    const index = getDictionaryIndex();
    if (
      !state.sceneCharacter ||
      !index.byChar.has(state.sceneCharacter) ||
      !isSimplifiedSceneChar(state.sceneCharacter)
    ) {
      const first =
        index.entries.find((entry) => isSimplifiedSceneChar(entry.char)) ||
        index.entries[0];
      state.sceneCharacter = first ? first.char : null;
      scenePractice = { char: null, selected: null, options: [] };
    }
    if (
      els.sceneSearch &&
      els.sceneSearch.value !== state.sceneSearchQuery
    ) {
      els.sceneSearch.value = state.sceneSearchQuery;
    }
    updateSceneStats();
    renderSceneSearchResults();
    if (!state.sceneCharacter) return;
    renderSceneBuilder(state.sceneCharacter);
    renderSceneImages(state.sceneCharacter);
    renderSceneHomophones(state.sceneCharacter);
    renderScenePattern();
    renderScenePractice(state.sceneCharacter);
  }

  function historyCount(date) {
    const list = state.history && state.history[date];
    return Array.isArray(list) ? list.length : 0;
  }

  function heatLevel(count, max) {
    if (!count) return 0;
    if (!max || count >= max) return 4;
    const ratio = count / max;
    if (ratio >= 0.65) return 3;
    if (ratio >= 0.35) return 2;
    return 1;
  }

  function renderProgressDay() {
    const head = els.dayDetailHead;
    const container = els.dayWords;
    if (!head || !container) return;
    head.replaceChildren();
    container.replaceChildren();

    const date = state.progressSelectedDate;
    if (!date || !String(date).startsWith(String(state.progressMonth || '') + '-')) {
      const empty = document.createElement('p');
      empty.className = 'day-empty';
      empty.textContent = t('Select a day to see the words learned.');
      container.append(empty);
      return;
    }

    const ids = Array.isArray(state.history[date]) ? state.history[date] : [];
    const dateEl = document.createElement('div');
    dateEl.className = 'day-detail-date';
    dateEl.textContent =
      (date === dateKey() ? t('Today · ') : '') + formatDayTitle(date);
    const countEl = document.createElement('span');
    countEl.className = 'day-detail-count';
    countEl.textContent = plural(ids.length, 'word');
    head.append(dateEl, countEl);

    if (!ids.length) {
      const empty = document.createElement('p');
      empty.className = 'day-empty';
      empty.textContent = t('No words learned on this day.');
      container.append(empty);
      return;
    }

    let count = 0;
    for (const id of ids) {
      const card = state.cardById.get(String(id));
      if (!card) continue;
      const chip = document.createElement('span');
      chip.className = 'day-word';
      const word = document.createElement('b');
      word.textContent = card.simplified || card.traditional || card.meaning || '—';
      const pinyin = document.createElement('small');
      pinyin.textContent = card.pinyin || '';
      chip.append(word, pinyin);
      chip.title = [card.simplified, card.pinyin, card.meaning]
        .filter(Boolean)
        .join(' · ');
      container.append(chip);
      count++;
    }

    if (!count) {
      const empty = document.createElement('p');
      empty.className = 'day-empty';
      empty.textContent = t('No words learned on this day.');
      container.append(empty);
    }
  }

  function renderMonthlyProgress() {
    if (!state.currentDeck) return;
    const now = new Date();
    const currentMonth = monthKey(now);
    if (!state.progressMonth) state.progressMonth = currentMonth;
    if (state.progressMonth > currentMonth) state.progressMonth = currentMonth;

    const { year, month } = parseMonthKey(state.progressMonth);
    const first = new Date(year, month, 1, 12);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = dateKey(now);
    const monthPrefix = state.progressMonth + '-';
    const dayCounts = {};
    let total = 0;
    let activeDays = 0;
    let maxCount = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      const date =
        year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      const count = historyCount(date);
      dayCounts[date] = count;
      if (count > 0) {
        activeDays++;
        total += count;
        if (count > maxCount) maxCount = count;
      }
    }

    els.monthTitle.textContent = formatMonthTitle(month, year);
    els.monthSummary.textContent =
      total === 0
        ? t('No words learned')
        : plural(total, 'learned word') +
          ' · ' +
          plural(activeDays, 'active day');
    els.monthNextBtn.disabled = state.progressMonth >= currentMonth;

    if (!state.progressSelectedDate || !state.progressSelectedDate.startsWith(monthPrefix)) {
      if (state.progressMonth === currentMonth) {
        state.progressSelectedDate = today;
      } else {
        let latest = null;
        for (let day = daysInMonth; day >= 1; day--) {
          const date =
            year +
            '-' +
            String(month + 1).padStart(2, '0') +
            '-' +
            String(day).padStart(2, '0');
          if (dayCounts[date] > 0) {
            latest = date;
            break;
          }
        }
        state.progressSelectedDate = latest;
      }
    }

    els.monthHeatmap.replaceChildren();
    const offset = (first.getDay() + 6) % 7;
    const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;
    for (let index = 0; index < totalCells; index++) {
      const day = index - offset + 1;
      if (day < 1 || day > daysInMonth) {
        const blank = document.createElement('span');
        blank.className = 'heatmap-cell is-empty';
        blank.setAttribute('aria-hidden', 'true');
        els.monthHeatmap.append(blank);
        continue;
      }
      const date =
        year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      const count = dayCounts[date];
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'heatmap-cell is-level-' + heatLevel(count, maxCount);
      if (date === today) cell.classList.add('is-today');
      if (date === state.progressSelectedDate) cell.classList.add('is-selected');
      cell.dataset.date = date;
      const label = t('{date} · {learned}', {
        date: formatDayTitle(date),
        learned: plural(count, 'learned word'),
      });
      cell.title = label;
      cell.setAttribute('aria-label', label);
      cell.addEventListener('click', () => {
        state.progressSelectedDate = date;
        renderMonthlyProgress();
      });
      els.monthHeatmap.append(cell);
    }

    renderProgressDay();
  }

  function changeProgressMonth(delta) {
    const current =
      state.progressMonth ||
      monthKey(new Date());
    const { year, month } = parseMonthKey(current);
    const targetDate = new Date(year, month + delta, 1, 12);
    const target = monthKey(targetDate);
    if (target > monthKey(new Date())) return;
    state.progressMonth = target;
    state.progressSelectedDate = null;
    renderMonthlyProgress();
  }

  function renderCard() {
    ensureDailyForToday();
    if (state.page === 'progress' && (!state.currentDeck || !state.cards.length)) {
      state.page = 'study';
    }
    updateModeUI();
    updateNavUI();
    const card = currentCard();

    if (state.page === 'dictionary') {
      els.studyPage.classList.add('hidden');
      els.progressPage.classList.add('hidden');
      els.adverbsPage.classList.add('hidden');
      els.measurePage.classList.add('hidden');
      els.moodPage.classList.add('hidden');
      els.scenesPage.classList.add('hidden');
      els.dictionaryPage.classList.remove('hidden');
      els.actionDock.classList.add('hidden');
      document.title = t('写字 · Dictionary');
      renderDictionaryPage();
      return;
    }

    if (state.page === 'adverbs') {
      els.studyPage.classList.add('hidden');
      els.progressPage.classList.add('hidden');
      els.dictionaryPage.classList.add('hidden');
      els.measurePage.classList.add('hidden');
      els.moodPage.classList.add('hidden');
      els.scenesPage.classList.add('hidden');
      els.adverbsPage.classList.remove('hidden');
      els.actionDock.classList.add('hidden');
      document.title = t('写字 · Adverbs');
      renderAdverbsPage();
      return;
    }

    if (state.page === 'measure') {
      els.studyPage.classList.add('hidden');
      els.progressPage.classList.add('hidden');
      els.dictionaryPage.classList.add('hidden');
      els.adverbsPage.classList.add('hidden');
      els.moodPage.classList.add('hidden');
      els.scenesPage.classList.add('hidden');
      els.measurePage.classList.remove('hidden');
      els.actionDock.classList.add('hidden');
      document.title = t('写字 · Measure words');
      renderMeasurePage();
      return;
    }

    if (state.page === 'mood') {
      els.studyPage.classList.add('hidden');
      els.progressPage.classList.add('hidden');
      els.dictionaryPage.classList.add('hidden');
      els.adverbsPage.classList.add('hidden');
      els.measurePage.classList.add('hidden');
      els.scenesPage.classList.add('hidden');
      els.moodPage.classList.remove('hidden');
      els.actionDock.classList.add('hidden');
      document.title = t('写字 · Mood words');
      renderMoodPage();
      return;
    }

    if (state.page === 'scenes') {
      els.studyPage.classList.add('hidden');
      els.progressPage.classList.add('hidden');
      els.dictionaryPage.classList.add('hidden');
      els.adverbsPage.classList.add('hidden');
      els.measurePage.classList.add('hidden');
      els.moodPage.classList.add('hidden');
      els.scenesPage.classList.remove('hidden');
      els.actionDock.classList.add('hidden');
      document.title = t('写字 · Scenes');
      renderScenesPage();
      return;
    }

    if (state.page === 'progress') {
      els.studyPage.classList.add('hidden');
      els.dictionaryPage.classList.add('hidden');
      els.adverbsPage.classList.add('hidden');
      els.measurePage.classList.add('hidden');
      els.moodPage.classList.add('hidden');
      els.scenesPage.classList.add('hidden');
      els.progressPage.classList.remove('hidden');
      els.actionDock.classList.add('hidden');
      els.typingPanel.classList.add('hidden');
      els.originPanel.classList.add('hidden');
      updateDailyProgress();
      document.title = t('写字 · Progress · {deck}', {
        deck: state.currentDeck.name,
      });
      renderMonthlyProgress();
      return;
    }
    els.progressPage.classList.add('hidden');
    els.dictionaryPage.classList.add('hidden');
    els.adverbsPage.classList.add('hidden');
    els.measurePage.classList.add('hidden');
    els.moodPage.classList.add('hidden');
    els.scenesPage.classList.add('hidden');
    els.studyPage.classList.remove('hidden');

    if (!state.currentDeck || !state.cards.length) {
      els.studyArea.classList.add('hidden');
      els.emptyState.classList.remove('hidden');
      els.waitState.classList.add('hidden');
      els.typingPanel.classList.add('hidden');
      els.originPanel.classList.add('hidden');
      els.actionDock.classList.add('hidden');
      els.revealBtn.classList.add('hidden');
      els.deferRow.classList.add('hidden');
      els.navRow.classList.add('hidden');
      els.cardCounter.textContent = t('Today {completed} / {assigned}', {
        completed: 0,
        assigned: 0,
      });
      els.progressBar.style.width = '0%';
      els.flashcard.classList.remove('listen', 'revealed');
      pad.setGuide('', false);
      return;
    }

    els.emptyState.classList.add('hidden');
    els.studyArea.classList.remove('hidden');

    // Deck select may be empty before decks load.
    if (state.currentDeck && els.deckSelect.value !== state.currentDeck.id) {
      els.deckSelect.value = state.currentDeck.id;
    }

    const progress = updateDailyProgress();
    document.title = t('写字 · {deck}', { deck: state.currentDeck.name });

    if (!card) {
      els.flashcard.classList.add('hidden');
      els.deferRow.classList.add('hidden');
      els.navRow.classList.add('hidden');
      els.actionDock.classList.add('hidden');
      els.revealBtn.classList.add('hidden');
      els.waitState.classList.remove('hidden');
      els.typingPanel.classList.add('hidden');
      els.originPanel.classList.add('hidden');
      els.flashcard.classList.remove('listen', 'revealed');
      pad.setGuide('', false);
      renderWaitState(
        progress.completedToday,
        progress.assignedTotal,
        progress.completedCount
      );
      return;
    }

    els.waitState.classList.add('hidden');
    els.flashcard.classList.remove('hidden');
    els.typingPanel.classList.remove('hidden');
    els.deferRow.classList.remove('hidden');
    els.navRow.classList.remove('hidden');
    els.actionDock.classList.remove('hidden');
    els.revealBtn.classList.remove('hidden');

    const hanziText = card.simplified || card.meaning || '—';
    renderHanziLinks(els.hanziMain, hanziText, 'hanzi-main-link');
    els.hanziMain.style.fontSize = hanziFontSize(hanziText);

    const trad =
      card.traditional && card.traditional !== card.simplified ? card.traditional : '';
    renderHanziLinks(els.hanziTrad, trad, 'hanzi-trad-link');
    renderClickableSentence(els.frontSentence, card.sentence || '');
    updateTypePreview();

    els.pinyin.textContent = card.pinyin || '';
    els.pos.textContent = card.pos || '';
    els.meaning.textContent = card.meaning || '';

    const hasSentence = !!(
      card.sentence ||
      card.sentencePinyin ||
      card.sentenceMeaning ||
      card.sentenceAudio
    );
    els.sentenceBlock.classList.toggle('hidden', !hasSentence);
    renderClickableSentence(els.sentenceZh, card.sentence || '');
    els.sentencePinyin.textContent = sentencePinyinFor(card);
    els.sentenceEn.textContent = card.sentenceMeaning || '';

    els.extraFields.replaceChildren();
    for (const item of card.extra || []) {
      if (!item || !item.value) continue;
      const row = document.createElement('div');
      row.className = 'extra-row';
      const dt = document.createElement('dt');
      dt.textContent = item.name || '';
      const dd = document.createElement('dd');
      dd.textContent = item.value;
      row.append(dt, dd);
      els.extraFields.append(row);
    }

    updateTypePreview();

    const isListen = state.mode === 'listen';
    els.flashcard.classList.toggle('listen', isListen);
    els.flashcard.classList.toggle('revealed', state.revealed);
    els.frontSentenceRow.classList.toggle(
      'hidden',
      isListen || state.revealed || !card.sentence
    );
    els.answer.classList.toggle('hidden', !state.revealed);
    els.listenPrompt.classList.toggle('hidden', !(isListen && !state.revealed));
    const revealLabel = state.revealed ? t('Hide answer') : t('Show answer');
    els.revealBtn.setAttribute('aria-pressed', state.revealed ? 'true' : 'false');
    els.revealBtn.title = state.revealed
      ? t('Hide answer (Space)')
      : t('Show answer (Space)');
    els.revealBtn.setAttribute('aria-label', revealLabel);
    updateTypedState(state.revealed);

    const guideVisible = isListen
      ? state.listenGuideVisible
      : state.guideVisible;
    els.guideToggle.setAttribute(
      'aria-pressed',
      guideVisible ? 'true' : 'false'
    );
    pad.setGuide(card.simplified || '', guideVisible);
  }

  /* ---------- navigation & progress ---------- */

  function saveCompleted() {
    learnedCharCache = null;
    if (state.currentDeck) {
      storeSet(progressKey(state.currentDeck.id), Array.from(state.completed));
      if (window.ProgressSync) window.ProgressSync.schedule();
    }
  }

  function saveDaily() {
    if (state.currentDeck && state.daily) {
      storeSet(dailyKey(state.currentDeck.id), state.daily);
    }
  }

  function normalizeHistory(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    for (const [date, ids] of Object.entries(raw)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Array.isArray(ids)) continue;
      const seen = new Set();
      const cleaned = [];
      for (const value of ids) {
        const id = String(value);
        if (!state.cardById.has(id) || seen.has(id)) continue;
        seen.add(id);
        cleaned.push(id);
      }
      if (cleaned.length) out[date] = cleaned;
    }
    return out;
  }

  function saveHistory() {
    if (state.currentDeck) {
      storeSet(historyKey(state.currentDeck.id), state.history);
      if (window.ProgressSync) window.ProgressSync.schedule();
    }
  }

  function recordLearned(id) {
    const date = dateKey();
    const list = Array.isArray(state.history[date]) ? state.history[date] : [];
    if (!list.includes(id)) list.push(id);
    state.history[date] = list;
    saveHistory();
  }

  function navigate(delta) {
    const card = currentCard();
    const daily = state.daily;
    if (!card || !daily) return;
    const id = String(card.id);
    const step = delta < 0 ? -1 : 1;
    const nextId = findOtherReady(id, step, Date.now());
    if (!nextId) {
      if (daily.queue.length > 1) {
        showToast(t('Other cards are waiting for their timer.'));
      }
      return;
    }
    daily.currentId = nextId;
    delete daily.due[nextId];
    state.revealed = false;
    clearPractice();
    saveDaily();
    renderCard();
    playListenSoon();
  }

  function completeCurrent() {
    const card = currentCard();
    const daily = state.daily;
    if (!card || !daily) return;
    const id = String(card.id);
    const idx = daily.queue.indexOf(id);
    state.completed.add(id);
    saveCompleted();
    recordLearned(id);

    if (idx !== -1) daily.queue.splice(idx, 1);
    else daily.queue = daily.queue.filter((item) => item !== id);
    delete daily.due[id];
    daily.currentId = null;
    const nextId = firstReadyFrom(idx, Date.now());
    if (nextId) {
      daily.currentId = nextId;
      delete daily.due[nextId];
    }

    state.revealed = false;
    clearPractice();
    saveDaily();
    renderCard();
    playListenSoon();
  }

  function deferCurrent(minutes) {
    const card = currentCard();
    const daily = state.daily;
    if (!card || !daily) return;
    const id = String(card.id);
    const idx = daily.queue.indexOf(id);
    if (idx !== -1) {
      daily.queue.splice(idx, 1);
      daily.queue.push(id);
    }
    daily.due[id] = Date.now() + minutes * 60000;
    daily.currentId = null;
    const nextId = firstReadyFrom(idx, Date.now());
    if (nextId) {
      daily.currentId = nextId;
      delete daily.due[nextId];
    }

    state.revealed = false;
    clearPractice();
    saveDaily();
    renderCard();
    playListenSoon();
    showToast(t('Scheduled again in {minutes} min', { minutes }));
  }

  function toggleReveal(force) {
    if (!currentCard()) return;
    state.revealed = force === undefined ? !state.revealed : force;
    renderCard();
  }

  function toggleGuide() {
    if (state.mode === 'listen') {
      state.listenGuideVisible = !state.listenGuideVisible;
    } else {
      state.guideVisible = !state.guideVisible;
    }
    savePrefs();
    renderCard();
  }

  function setMode(mode) {
    if (mode !== 'study' && mode !== 'listen') return;
    if (state.mode === mode) return;
    state.mode = mode;
    state.revealed = false;
    savePrefs();
    renderCard();
  }

  function changeDailyGoal(raw) {
    const goal = clampWordsPerDay(raw);
    prefs.wordsPerDay = goal;
    if (els.dailyGoalInput) els.dailyGoalInput.value = String(goal);
    savePrefs();
    if (!state.currentDeck) return;
    const previousId = state.daily ? state.daily.currentId : null;
    ensureDailyForToday();
    if (state.daily && state.daily.currentId !== previousId) {
      state.revealed = false;
      clearPractice();
    }
    renderCard();
  }

  function shuffleDeck() {
    const daily = state.daily;
    if (!daily || !daily.queue.length) {
      showToast(t('Nothing to shuffle in today’s queue.'));
      return;
    }
    const arr = daily.queue.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    daily.queue = arr;
    daily.currentId = null;
    const nextId = firstReadyFrom(0, Date.now());
    if (nextId) {
      daily.currentId = nextId;
      delete daily.due[nextId];
    }
    state.revealed = false;
    clearPractice();
    saveDaily();
    renderCard();
    playListenSoon();
    showToast(t('Today’s queue shuffled'));
  }

  function resetProgress() {
    if (!state.currentDeck) return;
    if (
      !window.confirm(
        t(
          'Reset all progress for “{deck}”? This clears completed words, today’s queue, and learning history.',
          { deck: state.currentDeck.name }
        )
      )
    ) {
      return;
    }
    state.completed = new Set();
    state.history = {};
    state.daily = buildFreshDaily();
    resolveCurrentCard();
    state.revealed = false;
    clearPractice();
    saveCompleted();
    saveHistory();
    saveDaily();
    try {
      localStorage.removeItem(indexKey(state.currentDeck.id));
    } catch (err) {}
    if (window.ProgressSync) window.ProgressSync.markReset(state.currentDeck.id);
    renderCard();
    showToast(t('Progress reset'));
  }

  /* ---------- decks ---------- */

  function savePrefs() {
    prefs.mode = state.mode;
    prefs.guideVisible = state.guideVisible;
    prefs.listenGuideVisible = state.listenGuideVisible;
    prefs.wordsPerDay = clampWordsPerDay(prefs.wordsPerDay);
    if (state.currentDeck) prefs.lastDeckId = state.currentDeck.id;
    storeSet('hskwriter:prefs', prefs);
  }

  function loadPrefs() {
    const saved = storeGet('hskwriter:prefs', {});
    if (saved && typeof saved === 'object') Object.assign(prefs, saved);
    prefs.wordsPerDay = clampWordsPerDay(prefs.wordsPerDay);
    state.mode = prefs.mode === 'listen' ? 'listen' : 'study';
    state.guideVisible = prefs.guideVisible !== false;
    state.listenGuideVisible = prefs.listenGuideVisible === true;
    if (els.dailyGoalInput) els.dailyGoalInput.value = String(prefs.wordsPerDay);
  }

  function reloadCurrentProgressFromSync(detail) {
    if (!state.currentDeck || !detail) return;
    const deckId = state.currentDeck.id;
    const changed = Array.isArray(detail.changedDeckIds)
      ? detail.changedDeckIds
      : [];
    const resets = Array.isArray(detail.resetDeckIds)
      ? detail.resetDeckIds
      : [];
    if (!changed.includes(deckId) && !resets.includes(deckId)) return;

    const knownArr = storeGet(progressKey(deckId), []);
    const completed = new Set();
    for (const value of Array.isArray(knownArr) ? knownArr : []) {
      const id = String(value);
      if (state.cardById.has(id)) completed.add(id);
    }
    state.completed = completed;
    state.history = normalizeHistory(storeGet(historyKey(deckId), {}));
    learnedCharCache = null;

    if (resets.includes(deckId)) {
      state.daily = buildFreshDaily();
      state.revealed = false;
      clearPractice();
    } else if (state.daily) {
      state.daily = normalizeStoredDaily(state.daily) || buildFreshDaily();
      if (state.daily.currentId && state.completed.has(state.daily.currentId)) {
        state.daily.currentId = null;
      }
      if (!state.daily.currentId) resolveCurrentCard();
      state.revealed = false;
      clearPractice();
    }
    saveDaily();
    renderCard();
  }

  function reloadScenesFromSync(detail) {
    if (!detail || !detail.scenesChanged) return;
    sceneData = null;
    scenePractice = { char: null, selected: null, options: [] };
    if (state.page === 'scenes') renderScenesPage();
  }

  async function repairImportedDeckNames(decks) {
    if (storeGet('hskwriter:deck-name-repair-v1', false)) return;
    let changed = false;
    for (const deck of decks) {
      if (deck.source !== 'import' || /hsk\s*\d/i.test(deck.name || '')) continue;
      let cards = [];
      try {
        cards = await DeckDB.getCards(deck.id);
      } catch (err) {
        continue;
      }
      const levels = new Set();
      for (const card of cards) {
        for (const tag of card.tags || []) {
          const match = String(tag).trim().match(/^HSK\s*(\d+(?:\.\d+)?)$/i);
          if (match) levels.add(match[1]);
        }
      }
      if (levels.size !== 1) continue;
      const name = 'HSK ' + Array.from(levels)[0];
      try {
        await DeckDB.addDeck({ ...deck, name }, cards, null);
        changed = true;
      } catch (err) {}
    }
    if (changed) return;
    storeSet('hskwriter:deck-name-repair-v1', true);
  }

  async function refreshDecks() {
    await repairImportedDeckNames(await DeckDB.listDecks());
    storeSet('hskwriter:deck-name-repair-v1', true);
    state.decks = await DeckDB.listDecks();
    const select = els.deckSelect;
    select.replaceChildren();
    if (!state.decks.length) {
      const opt = document.createElement('option');
      opt.textContent = t('No decks');
      select.append(opt);
      select.disabled = true;
    } else {
      select.disabled = false;
      for (const deck of state.decks) {
        const opt = document.createElement('option');
        opt.value = deck.id;
        opt.textContent = deck.name;
        select.append(opt);
      }
      if (
        state.currentDeck &&
        state.decks.some((d) => d.id === state.currentDeck.id)
      ) {
        select.value = state.currentDeck.id;
      }
    }
    renderHelpDeckList();
  }

  async function loadDeck(deckId) {
    const meta = state.decks.find((d) => d.id === deckId);
    if (!meta) return;
    let cards = [];
    try {
      cards = await DeckDB.getCards(deckId);
    } catch (err) {
      showToast(t('Could not load this deck.'), { error: true });
      return;
    }
    const knownArr = storeGet(progressKey(deckId), []);
    state.currentDeck = meta;
    state.cards = cards;
    state.cardById = new Map(cards.map((card) => [String(card.id), card]));
    const completed = new Set();
    for (const value of Array.isArray(knownArr) ? knownArr : []) {
      const id = String(value);
      if (state.cardById.has(id)) completed.add(id);
    }
    state.completed = completed;
    learnedCharCache = null;
    state.history = normalizeHistory(storeGet(historyKey(deckId), {}));
    state.progressMonth = monthKey(new Date());
    state.progressSelectedDate = dateKey();
    state.daily = normalizeStoredDaily(storeGet(dailyKey(deckId), null));
    state.revealed = false;
    els.deckSelect.value = deckId;
    clearPractice();
    savePrefs();
    ensureDailyForToday();
    renderCard();
    // Make sure the canvas picks up its size after being revealed.
    requestAnimationFrame(() => pad.resize());
  }

  async function importFile(file) {
    if (importInProgress) return;
    if (!file || !/\.(apkg|zip)$/i.test(file.name)) {
      showToast(t('Please choose an Anki .apkg deck file.'), { error: true });
      return;
    }
    importInProgress = true;
    showBusy(t('Importing {name}…', { name: file.name }));
    await new Promise((resolve) => setTimeout(resolve, 40));
    try {
      const parsed = await ApkgParser.parse(file);
      if (!parsed.cards || !parsed.cards.length) {
        throw new Error(t('No notes were found in this deck.'));
      }
      const id =
        'deck-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
      const meta = {
        id,
        name: parsed.name,
        source: 'import',
        createdAt: Date.now(),
        cardCount: parsed.cards.length,
        mediaCount: parsed.mediaCount || 0,
      };
      await DeckDB.addDeck(meta, parsed.cards, parsed.media || {});
      await refreshDecks();
      await loadDeck(id);
      showToast(
        t('Imported “{name}” · {cards}', {
          name: parsed.name,
          cards: plural(parsed.cards.length, 'card'),
        })
      );
    } catch (err) {
      console.error(err);
      showToast(
        t('Import failed: {message}', {
          message: t(
            err && err.message ? err.message : String(err)
          ),
        }),
        { error: true, duration: 7000 }
      );
    } finally {
      importInProgress = false;
      hideBusy();
    }
  }

  async function deleteDeck(deck) {
    if (
      !window.confirm(
        t('Delete “{deck}” and its progress?', { deck: deck.name })
      )
    ) {
      return;
    }
    await DeckDB.deleteDeck(deck.id);
    try {
      localStorage.removeItem(progressKey(deck.id));
      localStorage.removeItem(dailyKey(deck.id));
      localStorage.removeItem(historyKey(deck.id));
      localStorage.removeItem(indexKey(deck.id));
    } catch (err) {}
    for (const [key, url] of Array.from(state.mediaUrlCache.entries())) {
      if (key.startsWith(deck.id + '::')) {
        if (url && /^blob:/i.test(url)) {
          try {
            URL.revokeObjectURL(url);
          } catch (err) {}
        }
        state.mediaUrlCache.delete(key);
      }
    }
    await refreshDecks();
    if (state.currentDeck && state.currentDeck.id === deck.id) {
      if (state.decks.length) {
        await loadDeck(state.decks[0].id);
      } else {
        state.currentDeck = null;
        state.cards = [];
        state.cardById = new Map();
        state.completed = new Set();
        learnedCharCache = null;
        state.history = {};
        state.daily = null;
        state.progressMonth = null;
        state.progressSelectedDate = null;
        state.page = 'study';
        state.revealed = false;
        storeSet('hskwriter:prefs', {
          lastDeckId: null,
          mode: state.mode,
          guideVisible: state.guideVisible,
          listenGuideVisible: state.listenGuideVisible,
          wordsPerDay: prefs.wordsPerDay,
        });
        renderCard();
      }
    }
    renderHelpDeckList();
    showToast(t('Deleted “{deck}”', { deck: deck.name }));
  }

  function renderHelpDeckList() {
    if (!els.helpDeckList) return;
    els.helpDeckList.replaceChildren();
    if (!state.decks.length) {
      const p = document.createElement('p');
      p.textContent = t('No decks yet. Import an .apkg to get started.');
      els.helpDeckList.append(p);
      return;
    }
    for (const deck of state.decks) {
      const row = document.createElement('div');
      row.className = 'help-deck-row';

      const info = document.createElement('div');
      info.className = 'help-deck-info';
      const name = document.createElement('div');
      name.className = 'help-deck-name';
      name.textContent = deck.name;
      const meta = document.createElement('div');
      meta.className = 'help-deck-meta';
      const bits = [plural(deck.cardCount, 'card')];
      if (deck.mediaCount) {
        bits.push(plural(deck.mediaCount, 'media item'));
      }
      if (deck.createdAt) {
        bits.push(
          t('added {date}', {
            date: new Date(deck.createdAt).toLocaleDateString(
              window.I18N ? window.I18N.lang : 'en-US'
            ),
          })
        );
      }
      meta.textContent = bits.join(' · ');
      info.append(name, meta);

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn-small';
      del.textContent = t('Delete');
      del.addEventListener('click', () => deleteDeck(deck));

      row.append(info, del);
      els.helpDeckList.append(row);
    }
  }

  function updateLanguageButton() {
    if (!els.langBtn) return;
    const isPt = !!(window.I18N && window.I18N.lang === 'pt-BR');
    els.langBtn.textContent = isPt ? 'EN' : 'PT';
    const label = t(
      isPt ? 'Switch to English' : 'Switch to Portuguese (Brazil)'
    );
    els.langBtn.title = label;
    els.langBtn.setAttribute('aria-label', label);
  }

  function relocalizeUI() {
    if (els.deckSelect && !state.decks.length) {
      const option = els.deckSelect.querySelector('option');
      if (option) option.textContent = t('No decks');
    }
    updateLanguageButton();
    renderHelpDeckList();
    renderCard();
    if (
      state.selectedChar &&
      els.originPanel &&
      !els.originPanel.classList.contains('hidden')
    ) {
      const selected = state.selectedChar;
      const active = document.querySelector('.hanzi-link.is-active');
      state.selectedChar = null;
      showCharDetails(selected, active);
    }
  }

  /* ---------- events ---------- */

  function cacheEls() {
    els.topbar = document.querySelector('.topbar');
    els.deckPicker = document.querySelector('.deck-picker');
    els.studyPage = $('studyPage');
    els.dictionaryPage = $('dictionaryPage');
    els.dictionarySearch = $('dictionarySearch');
    els.dictionaryClearBtn = $('dictionaryClearBtn');
    els.dictionaryHint = $('dictionaryHint');
    els.dictionaryResultsTitle = $('dictionaryResultsTitle');
    els.dictionaryResultsMeta = $('dictionaryResultsMeta');
    els.dictionaryResults = $('dictionaryResults');
    els.dictionaryDetailPanel = $('dictionaryDetailPanel');
    els.dictionaryDetail = $('dictionaryDetail');
    els.dictionaryBackBtn = $('dictionaryBackBtn');
    els.dictionaryForwardBtn = $('dictionaryForwardBtn');
    els.dictionaryWordsPanel = $('dictionaryWordsPanel');
    els.dictionaryWordsTitle = $('dictionaryWordsTitle');
    els.dictionaryWordsMeta = $('dictionaryWordsMeta');
    els.dictionaryWords = $('dictionaryWords');
    els.dictionaryHomophonesPanel = $('dictionaryHomophonesPanel');
    els.dictionaryHomophonesMeta = $('dictionaryHomophonesMeta');
    els.dictionaryHomophones = $('dictionaryHomophones');
    els.adverbsPage = $('adverbsPage');
    els.adverbsMobileTabs = $('adverbsMobileTabs');
    els.adverbsBuildersMeta = $('adverbsBuildersMeta');
    els.adverbsBuilders = $('adverbsBuilders');
    els.adverbsSentenceMeta = $('adverbsSentenceMeta');
    els.adverbsSentence = $('adverbsSentence');
    els.adverbsChoicesMeta = $('adverbsChoicesMeta');
    els.adverbsChoices = $('adverbsChoices');
    els.adverbsDirectoryMeta = $('adverbsDirectoryMeta');
    els.adverbsDirectorySearch = $('adverbsDirectorySearch');
    els.adverbsDirectoryClearBtn = $('adverbsDirectoryClearBtn');
    els.adverbsCategoryFilters = $('adverbsCategoryFilters');
    els.adverbsDirectory = $('adverbsDirectory');
    els.adverbsDirectoryMoreBtn = $('adverbsDirectoryMoreBtn');
    els.measurePage = $('measurePage');
    els.measureStats = $('measureStats');
    els.measureSentence = $('measureSentence');
    els.measureSentencePinyin = $('measureSentencePinyin');
    els.measureNounInfo = $('measureNounInfo');
    els.measureOptions = $('measureOptions');
    els.measureFeedback = $('measureFeedback');
    els.measureNextBtn = $('measureNextBtn');
    els.measureSkipBtn = $('measureSkipBtn');
    els.measureNounsMeta = $('measureNounsMeta');
    els.measureNounSearch = $('measureNounSearch');
    els.measureNounClearBtn = $('measureNounClearBtn');
    els.measureNounList = $('measureNounList');
    els.measureNounsMoreBtn = $('measureNounsMoreBtn');
    els.measureDirectoryMeta = $('measureDirectoryMeta');
    els.measureClassifierSearch = $('measureClassifierSearch');
    els.measureClassifierClearBtn = $('measureClassifierClearBtn');
    els.measureDirectory = $('measureDirectory');
    els.measureDirectoryMoreBtn = $('measureDirectoryMoreBtn');
    els.moodPage = $('moodPage');
    els.moodSessionMeta = $('moodSessionMeta');
    els.moodModeTabs = $('moodModeTabs');
    els.moodCard = $('moodCard');
    els.moodFeedback = $('moodFeedback');
    els.moodNextBtn = $('moodNextBtn');
    els.moodSkipBtn = $('moodSkipBtn');
    els.moodReplayBtn = $('moodReplayBtn');
    els.moodStatsMeta = $('moodStatsMeta');
    els.moodDimensionBars = $('moodDimensionBars');
    els.moodConfusions = $('moodConfusions');
    els.moodPatternsMeta = $('moodPatternsMeta');
    els.moodPatterns = $('moodPatterns');
    els.moodResetBtn = $('moodResetBtn');
    els.scenesPage = $('scenesPage');
    els.sceneStats = $('sceneStats');
    els.sceneSearch = $('sceneSearch');
    els.sceneSearchClearBtn = $('sceneSearchClearBtn');
    els.sceneSearchResults = $('sceneSearchResults');
    els.sceneBuilderMeta = $('sceneBuilderMeta');
    els.sceneBuilderChar = $('sceneBuilderChar');
    els.sceneStory = $('sceneStory');
    els.sceneReadingMeta = $('sceneReadingMeta');
    els.sceneInitialLabel = $('sceneInitialLabel');
    els.sceneActorCue = $('sceneActorCue');
    els.sceneActorImageControl = $('sceneActorImageControl');
    els.sceneFinalLabel = $('sceneFinalLabel');
    els.sceneSetCue = $('sceneSetCue');
    els.sceneSetImageControl = $('sceneSetImageControl');
    els.sceneToneLabel = $('sceneToneLabel');
    els.sceneRoomCue = $('sceneRoomCue');
    els.sceneRoomImageControl = $('sceneRoomImageControl');
    els.sceneScriptMeta = $('sceneScriptMeta');
    els.sceneComponentsMeta = $('sceneComponentsMeta');
    els.sceneComponents = $('sceneComponents');
    els.sceneImagesMeta = $('sceneImagesMeta');
    els.sceneImages = $('sceneImages');
    els.sceneSaveStatus = $('sceneSaveStatus');
    els.sceneHomophonesMeta = $('sceneHomophonesMeta');
    els.sceneHomophones = $('sceneHomophones');
    els.scenePatternMeta = $('scenePatternMeta');
    els.scenePattern = $('scenePattern');
    els.scenePracticeMeta = $('scenePracticeMeta');
    els.scenePractice = $('scenePractice');
    els.progressPage = $('progressPage');
    els.navButtons = Array.from(document.querySelectorAll('.nav-link'));
    els.busy = $('busy');
    els.busyText = $('busyText');
    els.deckSelect = $('deckSelect');
    els.langBtn = $('langBtn');
    els.importBtn = $('importBtn');
    els.helpBtn = $('helpBtn');
    els.cardCounter = $('cardCounter');
    els.progressBar = $('progressBar');
    els.dailyGoalInput = $('dailyGoalInput');
    els.shuffleBtn = $('shuffleBtn');
    els.resetBtn = $('resetBtn');
    els.modeTabs = Array.from(document.querySelectorAll('.mode-tab'));
    els.progressArea = $('progressArea');
    els.monthTitle = $('monthTitle');
    els.monthSummary = $('monthSummary');
    els.monthPrevBtn = $('monthPrevBtn');
    els.monthNextBtn = $('monthNextBtn');
    els.monthHeatmap = $('monthHeatmap');
    els.dayDetailHead = $('dayDetailHead');
    els.dayWords = $('dayWords');
    els.emptyState = $('emptyState');
    els.emptyImportBtn = $('emptyImportBtn');
    els.studyArea = $('studyArea');
    els.waitState = $('waitState');
    els.waitTitle = $('waitTitle');
    els.waitText = $('waitText');
    els.waitNowBtn = $('waitNowBtn');
    els.flashcard = $('flashcard');
    els.hanziMain = $('hanziMain');
    els.hanziTrad = $('hanziTrad');
    els.frontSentence = $('frontSentence');
    els.frontSentenceRow = $('frontSentenceRow');
    els.listenPrompt = $('listenPrompt');
    els.playFrontBtn = $('playFrontBtn');
    els.playWordBtn = $('playWordBtn');
    els.playFrontSentenceBtn = $('playFrontSentenceBtn');
    els.revealBtn = $('revealBtn');
    els.answer = $('answer');
    els.pinyin = $('pinyin');
    els.pos = $('pos');
    els.meaning = $('meaning');
    els.sentenceBlock = $('sentenceBlock');
    els.sentenceZh = $('sentenceZh');
    els.sentencePinyin = $('sentencePinyin');
    els.sentenceEn = $('sentenceEn');
    els.playSentenceBtn = $('playSentenceBtn');
    els.extraFields = $('extraFields');
    els.prevBtn = $('prevBtn');
    els.completeBtn = $('completeBtn');
    els.nextBtn = $('nextBtn');
    els.deferRow = $('deferRow');
    els.deferButtons = Array.from(document.querySelectorAll('#deferRow [data-minutes]'));
    els.navRow = $('navRow');
    els.actionDock = $('actionDock');
    els.guideToggle = $('guideToggle');
    els.undoBtn = $('undoBtn');
    els.clearBtn = $('clearBtn');
    els.typingPanel = $('typingPanel');
    els.typeInput = $('typeInput');
    els.typeClearBtn = $('typeClearBtn');
    els.originPanel = $('originPanel');
    els.originList = $('originList');
    els.typePreview = $('typePreview');
    els.pad = $('pad');
    els.dropOverlay = $('dropOverlay');
    els.fileInput = $('fileInput');
    els.sceneImageInput = $('sceneImageInput');
    els.helpDialog = $('helpDialog');
    els.helpCloseBtn = $('helpCloseBtn');
    els.helpDeckList = $('helpDeckList');
    els.toasts = $('toasts');
  }

  function bindEvents() {
    els.importBtn.addEventListener('click', () => {
      els.fileInput.value = '';
      els.fileInput.click();
    });
    els.emptyImportBtn.addEventListener('click', () => {
      els.fileInput.value = '';
      els.fileInput.click();
    });
    els.fileInput.addEventListener('change', () => {
      const file = els.fileInput.files && els.fileInput.files[0];
      if (file) importFile(file);
    });
    if (els.sceneImageInput) {
      els.sceneImageInput.addEventListener('change', () => {
        const file =
          els.sceneImageInput.files && els.sceneImageInput.files[0];
        if (file) handleSceneImageFile(file);
        else pendingSceneImageKey = null;
      });
    }

    els.deckSelect.addEventListener('change', () => {
      loadDeck(els.deckSelect.value);
    });
    if (els.langBtn) {
      els.langBtn.addEventListener('click', () => {
        if (window.I18N) window.I18N.toggle();
      });
    }
    window.addEventListener('i18nchange', relocalizeUI);

    els.modeTabs.forEach((btn) => {
      btn.addEventListener('click', () => setMode(btn.dataset.mode));
    });
    els.navButtons.forEach((btn) => {
      btn.addEventListener('click', () => setPage(btn.dataset.page));
    });
    if (els.dictionarySearch) {
      els.dictionarySearch.addEventListener('input', () => {
        scheduleDictionaryQuery(els.dictionarySearch.value);
      });
      els.dictionarySearch.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          flushDictionaryQuery(els.dictionarySearch.value);
          if (acceptDictionaryComposition()) return;
          const first = els.dictionaryResults
            ? els.dictionaryResults.querySelector('.dictionary-result')
            : null;
          if (first && first.dataset.hanzi) {
            showDictionaryEntry(first.dataset.hanzi, { scroll: true });
          }
        } else if (event.key === 'Escape' && state.dictionaryQuery) {
          event.preventDefault();
          clearDictionarySearch();
        }
      });
    }
    if (els.dictionaryClearBtn) {
      els.dictionaryClearBtn.addEventListener('click', clearDictionarySearch);
    }
    if (els.dictionaryBackBtn) {
      els.dictionaryBackBtn.addEventListener('click', () =>
        navigateDictionaryHistory(-1)
      );
    }
    if (els.dictionaryForwardBtn) {
      els.dictionaryForwardBtn.addEventListener('click', () =>
        navigateDictionaryHistory(1)
      );
    }
    if (els.adverbsDirectorySearch) {
      els.adverbsDirectorySearch.addEventListener('input', () => {
        updateAdverbsDirectoryQuery(els.adverbsDirectorySearch.value);
      });
      els.adverbsDirectorySearch.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && state.adverbDirectoryQuery) {
          event.preventDefault();
          clearAdverbsDirectorySearch();
        }
      });
    }
    if (els.adverbsDirectoryClearBtn) {
      els.adverbsDirectoryClearBtn.addEventListener(
        'click',
        clearAdverbsDirectorySearch
      );
    }
    if (els.adverbsMobileTabs) {
      els.adverbsMobileTabs.addEventListener('click', (event) => {
        const button =
          event.target && event.target.closest
            ? event.target.closest('[data-adverb-tab]')
            : null;
        if (!button) return;
        state.adverbMobileTab = button.dataset.adverbTab || 'directory';
        window.scrollTo({ top: 0, left: 0 });
        updateAdverbMobileTabs();
        renderAdverbsPage();
      });
    }
    if (els.adverbsDirectoryMoreBtn) {
      els.adverbsDirectoryMoreBtn.addEventListener('click', () => {
        state.adverbDirectoryVisible =
          Math.max(12, Number(state.adverbDirectoryVisible) || 12) + 12;
        renderAdverbDirectory();
      });
    }
    if (els.measureNounSearch) {
      els.measureNounSearch.addEventListener('input', () => {
        updateMeasureNounQuery(els.measureNounSearch.value);
      });
      els.measureNounSearch.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && state.measureNounQuery) {
          event.preventDefault();
          clearMeasureNounSearch();
        }
      });
    }
    if (els.measureNounClearBtn) {
      els.measureNounClearBtn.addEventListener('click', clearMeasureNounSearch);
    }
    if (els.measureNounsMoreBtn) {
      els.measureNounsMoreBtn.addEventListener('click', () => {
        state.measureNounsVisible =
          Math.max(
            MEASURE_LIST_LIMIT,
            Number(state.measureNounsVisible) || MEASURE_LIST_LIMIT
          ) + MEASURE_LIST_LIMIT;
        renderMeasureNouns();
      });
    }
    if (els.measureClassifierSearch) {
      els.measureClassifierSearch.addEventListener('input', () => {
        updateMeasureClassifierQuery(els.measureClassifierSearch.value);
      });
      els.measureClassifierSearch.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && state.measureClassifierQuery) {
          event.preventDefault();
          clearMeasureClassifierSearch();
        }
      });
    }
    if (els.measureClassifierClearBtn) {
      els.measureClassifierClearBtn.addEventListener(
        'click',
        clearMeasureClassifierSearch
      );
    }
    if (els.measureDirectoryMoreBtn) {
      els.measureDirectoryMoreBtn.addEventListener('click', () => {
        state.measureDirectoryVisible =
          Math.max(
            MEASURE_LIST_LIMIT,
            Number(state.measureDirectoryVisible) || MEASURE_LIST_LIMIT
          ) + MEASURE_LIST_LIMIT;
        renderMeasureDirectory();
      });
    }
    if (els.measureNextBtn) {
      els.measureNextBtn.addEventListener('click', nextMeasureNoun);
    }
    if (els.measureSkipBtn) {
      els.measureSkipBtn.addEventListener('click', nextMeasureNoun);
    }
    if (els.moodModeTabs) {
      els.moodModeTabs.addEventListener('click', (event) => {
        const button =
          event.target && event.target.closest
            ? event.target.closest('[data-mood-mode]')
            : null;
        if (!button) return;
        const mode = button.dataset.moodMode;
        if (!mode || mode === state.moodMode) return;
        state.moodMode = mode;
        saveMoodPrefs();
        resetMoodQuestionState();
        renderMoodPage();
      });
    }
    if (els.moodNextBtn) {
      els.moodNextBtn.addEventListener('click', moodNextCard);
    }
    if (els.moodSkipBtn) {
      els.moodSkipBtn.addEventListener('click', moodNextCard);
    }
    if (els.moodReplayBtn) {
      els.moodReplayBtn.addEventListener('click', moodReplayAudio);
    }
    if (els.moodResetBtn) {
      els.moodResetBtn.addEventListener('click', moodResetProgress);
    }
    document.addEventListener('keydown', (event) => {
      if (state.page !== 'mood') return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      const tag = target && target.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        (target && target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('dialog[open]')) return;
      if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        moodReplayAudio();
        return;
      }
      if (event.key === 'Enter') {
        const complete =
          state.moodSession &&
          state.moodIndex >= state.moodSession.frameIds.length;
        if (complete) {
          event.preventDefault();
          moodStartExtraSession();
          return;
        }
        if (!state.moodAnswered && state.moodMode === 'ladder') {
          const frame = currentMoodFrame();
          const ladder = frame ? getMoodLadder(frame) : null;
          if (
            ladder &&
            !ladder.checked &&
            ladder.selections.every((id) => !!id)
          ) {
            event.preventDefault();
            moodLadderCheck();
          }
          return;
        }
        if (state.moodAnswered) {
          event.preventDefault();
          moodNextCard();
        }
        return;
      }
      if (
        /^[1-5]$/.test(event.key) &&
        !state.moodAnswered &&
        (state.moodMode === 'cloze' || state.moodMode === 'contrast')
      ) {
        const buttons = els.moodCard
          ? Array.from(els.moodCard.querySelectorAll('[data-mood-option]'))
          : [];
        const button = buttons[Number(event.key) - 1];
        if (button) {
          event.preventDefault();
          button.click();
        }
      }
    });
    if (els.sceneSearch) {
      els.sceneSearch.addEventListener('input', () => {
        updateSceneSearchQuery(els.sceneSearch.value);
      });
      els.sceneSearch.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          const first = els.sceneSearchResults
            ? els.sceneSearchResults.querySelector('.scene-search-result')
            : null;
          if (first && first.dataset.hanzi) {
            selectSceneCharacter(first.dataset.hanzi);
          }
        } else if (event.key === 'Escape' && state.sceneSearchQuery) {
          event.preventDefault();
          clearSceneSearch();
        }
      });
    }
    if (els.sceneSearchClearBtn) {
      els.sceneSearchClearBtn.addEventListener('click', clearSceneSearch);
    }
    if (els.sceneStory) {
      els.sceneStory.addEventListener('input', () => {
        updateSceneField('script', els.sceneStory.value);
      });
    }
    if (els.sceneActorCue) {
      els.sceneActorCue.addEventListener('input', () => {
        if (!state.sceneCharacter) return;
        const info = sceneReadingInfo(state.sceneCharacter);
        updateScenePart('actor', info.initialKey, els.sceneActorCue.value);
      });
    }
    if (els.sceneSetCue) {
      els.sceneSetCue.addEventListener('input', () => {
        if (!state.sceneCharacter) return;
        const info = sceneReadingInfo(state.sceneCharacter);
        updateScenePart('set', info.finalKey, els.sceneSetCue.value);
      });
    }
    if (els.sceneRoomCue) {
      els.sceneRoomCue.addEventListener('input', () => {
        if (!state.sceneCharacter) return;
        const info = sceneReadingInfo(state.sceneCharacter);
        updateScenePart('room', info.toneKey, els.sceneRoomCue.value);
      });
    }
    els.monthPrevBtn.addEventListener('click', () => changeProgressMonth(-1));
    els.monthNextBtn.addEventListener('click', () => changeProgressMonth(1));

    els.revealBtn.addEventListener('click', () => toggleReveal());
    els.playWordBtn.addEventListener('click', playWord);
    els.playFrontBtn.addEventListener('click', playWord);
    els.playFrontSentenceBtn.addEventListener('click', playSentence);
    els.playSentenceBtn.addEventListener('click', playSentence);
    els.prevBtn.addEventListener('click', () => navigate(-1));
    els.nextBtn.addEventListener('click', () => navigate(1));
    els.completeBtn.addEventListener('click', completeCurrent);
    els.deferButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        deferCurrent(Number(btn.dataset.minutes) || 1);
      });
    });
    els.waitNowBtn.addEventListener('click', showWaitingCardNow);
    els.dailyGoalInput.addEventListener('change', () => {
      changeDailyGoal(els.dailyGoalInput.value);
    });
    els.dailyGoalInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        els.dailyGoalInput.blur();
      }
    });
    els.typeInput.addEventListener('input', () => {
      updateTypedState(false);
      updateTypePreview();
    });
    els.typeInput.addEventListener('focus', () => updateTypedState(false));
    els.typeInput.addEventListener('blur', () => updateTypedState(true));
    els.typeInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        els.typeInput.blur();
      }
    });
    els.shuffleBtn.addEventListener('click', shuffleDeck);
    els.resetBtn.addEventListener('click', resetProgress);
    els.guideToggle.addEventListener('click', toggleGuide);
    els.undoBtn.addEventListener('click', () => pad.undo());
    els.clearBtn.addEventListener('click', () => pad.clear());
    els.typeClearBtn.addEventListener('click', clearTyping);

    els.helpBtn.addEventListener('click', () => {
      renderHelpDeckList();
      if (typeof els.helpDialog.showModal === 'function') els.helpDialog.showModal();
      else els.helpDialog.setAttribute('open', '');
    });
    els.helpCloseBtn.addEventListener('click', () => {
      if (typeof els.helpDialog.close === 'function') els.helpDialog.close();
      else els.helpDialog.removeAttribute('open');
    });
    els.helpDialog.addEventListener('click', (event) => {
      if (event.target === els.helpDialog) {
        if (typeof els.helpDialog.close === 'function') els.helpDialog.close();
        else els.helpDialog.removeAttribute('open');
      }
    });
    window.addEventListener('progresssynced', (event) => {
      reloadCurrentProgressFromSync(event.detail);
      reloadScenesFromSync(event.detail);
    });

    // Drag & drop import
    const hasFiles = (event) =>
      event.dataTransfer &&
      Array.from(event.dataTransfer.types || []).includes('Files');
    window.addEventListener('dragenter', (event) => {
      if (!hasFiles(event) || state.page !== 'study') return;
      event.preventDefault();
      dragDepth++;
      els.dropOverlay.classList.remove('hidden');
    });
    window.addEventListener('dragover', (event) => {
      if (!hasFiles(event) || state.page !== 'study') return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    });
    window.addEventListener('dragleave', (event) => {
      if (!hasFiles(event)) return;
      if (!event.relatedTarget) dragDepth = 0;
      else dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth) els.dropOverlay.classList.add('hidden');
    });
    window.addEventListener('drop', (event) => {
      if (!hasFiles(event)) return;
      if (state.page !== 'study') return;
      event.preventDefault();
      dragDepth = 0;
      els.dropOverlay.classList.add('hidden');
      const files = Array.from((event.dataTransfer && event.dataTransfer.files) || []);
      const file = files.find((f) => /\.(apkg|zip)$/i.test(f.name)) || files[0];
      if (file) importFile(file);
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (event) => {
      if (els.helpDialog.open) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'select' || tag === 'textarea' || (target && target.isContentEditable)) {
        return;
      }
      if (state.page !== 'study') return;
      switch (event.key) {
        case ' ':
          event.preventDefault();
          toggleReveal();
          break;
        case 'ArrowRight':
          event.preventDefault();
          navigate(1);
          break;
        case 'ArrowLeft':
          event.preventDefault();
          navigate(-1);
          break;
        case 'a':
        case 'A':
          playWord();
          break;
        case 's':
        case 'S':
          playSentence();
          break;
        case 'k':
        case 'K':
          completeCurrent();
          break;
        case 'l':
        case 'L':
          setMode(state.mode === 'listen' ? 'study' : 'listen');
          break;
        case 'g':
        case 'G':
          toggleGuide();
          break;
        case 'u':
        case 'U':
          pad.undo();
          break;
        case 'c':
        case 'C':
          clearPractice();
          break;
        default:
          break;
      }
    });
  }

  function tick() {
    if (!state.currentDeck || !state.cards.length) return;
    if (state.page !== 'study') return;
    if (!state.daily || state.daily.date !== dateKey()) {
      if (ensureDailyForToday()) renderCard();
      return;
    }
    if (!currentCard()) {
      const now = Date.now();
      const nextId = firstReadyFrom(0, now);
      if (nextId) {
        state.daily.currentId = nextId;
        delete state.daily.due[nextId];
        state.revealed = false;
        clearPractice();
        saveDaily();
        renderCard();
        playListenSoon();
      } else {
        updateWaitCountdown();
      }
    }
  }

  function initPad() {
    pad = createPad(els.pad);
    const wrap = els.pad.parentElement;
    if (typeof ResizeObserver !== 'undefined' && wrap) {
      const observer = new ResizeObserver(() => pad.resize());
      observer.observe(wrap);
    }
    window.addEventListener('resize', () => pad.resize());
    requestAnimationFrame(() => pad.resize());

    if ('speechSynthesis' in window) {
      loadVoices();
      try {
        window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      } catch (err) {}
    }
  }

  async function init() {
    cacheEls();
    updateLanguageButton();
    loadPrefs();
    loadMoodPrefs();
    getSceneData();
    initPad();
    bindEvents();
    if (window.ProgressSync) window.ProgressSync.init();
    setInterval(tick, 500);

    await refreshDecks();

    if (state.decks.length) {
      const saved = prefs.lastDeckId
        ? state.decks.find((d) => d.id === prefs.lastDeckId)
        : null;
      await loadDeck((saved || state.decks[0]).id);
    } else {
      renderCard();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

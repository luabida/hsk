/* 写字 — Chinese writing & listening practice */
(function () {
  'use strict';

  const els = {};
  let pad = null;
  let importInProgress = false;
  let dragDepth = 0;
  let voices = [];
  let dictionaryIndex = null;
  let dictionaryWordIndex = null;
  let dictionarySearchCache = new Map();
  let dictionarySearchTimer = null;
  let learnedCharCache = null;

  const DICTIONARY_RESULTS_LIMIT = 120;
  const DICTIONARY_WORDS_LIMIT = 60;
  const DICTIONARY_DEFAULT_LIMIT = 60;
  const ADVERB_DIRECTORY_LIMIT = 120;
  const MEASURE_LIST_LIMIT = 60;
  const RADICAL_DIRECTORY_LIMIT = 48;
  const SOUND_FAMILY_LIMIT = 12;
  const MOOD_STORAGE_KEY = 'hskwriter:mood-words';
  const MEASURE_STORAGE_KEY = 'hskwriter:measure-words';
  const RADICAL_STORAGE_KEY = 'hskwriter:radicals';
  const WUBI_STORAGE_KEY = 'hskwriter:wubi';
  const WUBI_ROADMAP_STORAGE_KEY = 'hskwriter:wubi-roadmap';
  const ADVERB_STORAGE_KEY = 'hskwriter:adverb-practice';
  const PAGE_DATA_GROUPS = {
    dictionary: ['dictionary'],
    radicals: ['radicals'],
    adverbs: ['adverbs'],
    mood: ['mood'],
  };
  let pageLoadToken = 0;
  let pendingPageLoad = false;
  const LEARNING_STORAGE_KEY = 'hskwriter:learning';
  const ROLE_COLORS_STORAGE_KEY = 'hskwriter:role-colors';
  const ROLE_COLOR_DEFAULTS = {
    noun: '#2e7d32',
    verb: '#c62828',
    pronoun: '#c25e00',
    adjective: '#8a7900',
    adverb: '#b02a6b',
    classifier: '#7a4a24',
    numeral: '#4b5563',
    function: '#7b3fa0',
    time: '#1565c0',
    other: '#64748b',
  };
  const ROLE_COLOR_GROUPS = {
    noun: 'noun',
    'proper noun': 'noun',
    'place word': 'noun',
    verb: 'verb',
    auxiliary: 'verb',
    pronoun: 'pronoun',
    adjective: 'adjective',
    adverb: 'adverb',
    classifier: 'classifier',
    numeral: 'numeral',
    particle: 'function',
    preposition: 'function',
    conjunction: 'function',
    'time word': 'time',
    locative: 'time',
  };
  const ROLE_COLOR_SWATCHES = [
    '#2e7d32', '#1565c0', '#c62828', '#7b3fa0', '#c25e00',
    '#8a7900', '#b02a6b', '#7a4a24', '#4b5563', '#00838f',
    '#ad1457', '#d9480f', '#000000', '#64748b',
  ];
  let roleColorPrefs = {};
  let roleColorMenu = null;
  let roleColorMenuAnchors = [];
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
    dictionaryWordsVisible: DICTIONARY_WORDS_LIMIT,
    dictionaryHistory: [],
    dictionaryHistoryIndex: -1,
    floatingHistory: [],
    floatingHistoryIndex: -1,
    adverbBuilderId: null,
    adverbVariantId: null,
    adverbCategory: 'all',
    adverbDirectoryQuery: '',
    adverbMobileTab: 'directory',
    adverbDirectoryVisible: 12,
    adverbAnswered: false,
    adverbChoice: null,
    adverbStats: { correct: 0, total: 0, streak: 0, bestStreak: 0, updatedAt: 0 },
    adverbQuestionStartedAt: 0,
    measureNounZh: null,
    measureQuestion: null,
    measureChoice: null,
    measureAnswered: false,
    measureStats: { correct: 0, total: 0, streak: 0, bestStreak: 0, updatedAt: 0 },
    measureQuestionStartedAt: 0,
    radicalQuestion: null,
    radicalChoice: null,
    radicalStep: 'meaning',
    radicalMeaningPlaced: null,
    radicalSoundPlaced: null,
    radicalMistakes: 0,
    radicalWrongGlyph: null,
    radicalAnswered: false,
    radicalCheck: null,
    radicalCheckFor: null,
    radicalCheckChoice: '',
    radicalCheckAnswered: false,
    radicalCheckCount: 0,
    recentRadicalChars: [],
    radicalStats: { correct: 0, total: 0, streak: 0, bestStreak: 0, updatedAt: 0 },
    radicalQuestionStartedAt: 0,
    wubiMode: 'rootToKey',
    wubiQuestion: null,
    wubiWrongLetter: null,
    wubiWrongRoot: null,
    wubiAnswered: false,
    wubiMistakes: 0,
    wubiHintLevel: 0,
    wubiStats: { correct: 0, total: 0, streak: 0, bestStreak: 0, updatedAt: 0 },
    wubiQuestionStartedAt: 0,
    wubiFocus: 'roadmap',
    wubiRoadmapProgress: null,
    wubiRoadmapView: null,
    soundFamilyQuery: '',
    soundFamilyVisible: SOUND_FAMILY_LIMIT,
    learningState: null,
    learningSummary: null,
    measureNounQuery: '',
    measureClassifierQuery: '',
    measureNounsVisible: MEASURE_LIST_LIMIT,
    measureDirectoryVisible: MEASURE_LIST_LIMIT,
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
    learningPointsGoal: 50,
  };

  const FONT_STACK =
    '"Noto Serif CJK SC", "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "SimSun", serif';

  const HAN_RE = /\p{Script=Han}/u;

  const ORIGIN_TYPE_LABELS = {
    meaning: 'meaning',
    sound: 'sound',
    iconic: 'iconic',
    simplified: 'shortened',
    deleted: 'removed',
    unknown: 'unclear',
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

  function loadLearningState() {
    const api = window.LearningProfile;
    if (!api) return null;
    state.learningState = api.normalizeState(
      storeGet(LEARNING_STORAGE_KEY, null)
    );
    state.learningSummary = null;
    return state.learningState;
  }

  function persistLearningState() {
    if (!state.learningState) return;
    storeSet(LEARNING_STORAGE_KEY, state.learningState);
    if (window.ProgressSync) window.ProgressSync.schedule();
  }

  function getLearningSummary() {
    if (state.learningSummary) return state.learningSummary;
    const api = window.LearningProfile;
    if (!api) return null;
    if (!state.learningState) loadLearningState();
    state.learningSummary = api.summarize(state.learningState, {
      now: Date.now(),
    });
    return state.learningSummary;
  }

  function recordLearningEvent(input) {
    const api = window.LearningProfile;
    if (!api) return null;
    if (!state.learningState) loadLearningState();
    const event = api.recordEvent(state.learningState, input, Date.now());
    if (!event) return null;
    state.learningSummary = null;
    persistLearningState();
    if (state.page === 'progress') {
      renderLearningPath();
      renderLearningProfile();
    }
    return event;
  }

  function pickMeasureNoun(excludeZh) {
    const api = window.MeasureWords;
    if (!api) return null;
    const pool = api
      .listNouns('')
      .filter((noun) => noun.zh !== excludeZh);
    if (!pool.length) return api.randomNoun(excludeZh);
    const profileApi = window.LearningProfile;
    if (!profileApi) {
      return pool[Math.floor(Math.random() * pool.length)];
    }
    const summary = getLearningSummary();
    const now = Date.now();
    const weighted = [];
    let total = 0;
    for (const noun of pool) {
      const skill =
        summary && summary.skillMap.get('measure:' + noun.zh);
      const weight = skill
        ? profileApi.weightForSkill(skill, now)
        : 1.4;
      weighted.push([noun, weight]);
      total += weight;
    }
    let roll = Math.random() * total;
    for (const [noun, weight] of weighted) {
      roll -= weight;
      if (roll <= 0) return noun;
    }
    return weighted[weighted.length - 1][0];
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

  function clampLearningPointsGoal(value) {
    const n = Math.floor(Number(value));
    if (!Number.isFinite(n) || n < 10) return 50;
    return Math.min(n, 500);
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

  function isDataReady(groups) {
    if (!window.DataLoader) return true;
    return window.DataLoader.isReady(groups);
  }

  function ensureData(groups) {
    const list = Array.isArray(groups) ? groups : [groups];
    if (!window.DataLoader) return Promise.resolve(true);
    const wasReady = isDataReady(list);
    return window.DataLoader.ensure(list).then((result) => {
      if (
        !wasReady &&
        list.some(
          (name) =>
            name === 'dictionary' ||
            name === 'dictionaryWords' ||
            name === 'etymology'
        )
      ) {
        dictionaryWordIndex = null;
        dictionaryIndex = null;
      }
      return result;
    });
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

  const pinyinProseCache = new Map();
  const PINYIN_NEUTRAL_BASES = new Set([
    'zi',
    'men',
    'de',
    'le',
    'ma',
    'ne',
    'ba',
    'a',
    'ya',
    'la',
    'me',
    'ge',
    'tou',
    'er',
    'jie',
    'li',
    'zhe',
    'guo',
  ]);

  function pinyinHasToneMark(syllable) {
    return /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(String(syllable || ''));
  }

  function pinyinToneBase(syllable) {
    return String(syllable || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ü/g, 'v')
      .replace(/[0-5]/g, '');
  }

  function stripTerminalChinesePeriod(text) {
    return String(text || '').replace(/。+\s*$/, '');
  }

  function formatPinyinProse(text) {
    const source = stripTerminalChinesePeriod(text);
    if (!source) return '';
    if (pinyinProseCache.has(source)) return pinyinProseCache.get(source);
    const api = window.pinyinPro;
    if (!api || typeof api.pinyin !== 'function') return '';

    const chars = Array.from(source);
    let readings = [];
    try {
      readings = api.pinyin(source, {
        toneType: 'symbol',
        type: 'array',
        nonZh: 'all',
      });
    } catch (err) {
      readings = [];
    }
    if (!Array.isArray(readings) || readings.length !== chars.length) {
      readings = chars.map((char) => {
        if (!HAN_RE.test(char)) return char;
        try {
          return String(
            api.pinyin(char, { toneType: 'symbol', type: 'string' }) || char
          );
        } catch (err) {
          return char;
        }
      });
    }

    const analyzer = window.SentenceAnalyzer;
    const tokens =
      analyzer && typeof analyzer.analyze === 'function'
        ? analyzer.analyze(source).tokens
        : [];
    const charTokenIds = new Array(chars.length).fill(-1);
    let tokenIndex = 0;
    let tokenRemaining = 0;
    let activeTokenId = -1;
    for (let i = 0; i < chars.length; i++) {
      if (!HAN_RE.test(chars[i])) continue;
      if (tokenRemaining === 0 && tokenIndex < tokens.length) {
        activeTokenId = tokenIndex++;
        tokenRemaining = Array.from(tokens[activeTokenId].text).length;
      }
      if (tokenRemaining > 0) {
        charTokenIds[i] = activeTokenId;
        tokenRemaining--;
      }
    }

    const items = [];
    let word = null;
    const flushWord = () => {
      if (word) {
        items.push({ text: word.text, isHan: true });
        word = null;
      }
    };
    for (let i = 0; i < chars.length; i++) {
      const char = chars[i];
      if (!HAN_RE.test(char)) {
        flushWord();
        items.push({ text: char, isHan: false });
        continue;
      }
      const reading = String(readings[i] || char);
      const id = charTokenIds[i];
      if (!word || word.id !== id) {
        flushWord();
        word = { id, text: '' };
      }
      word.text += reading;
    }
    flushWord();

    let output = '';
    for (const item of items) {
      if (!item.isHan) {
        output += item.text;
      } else {
        if (
          output &&
          !/\s/.test(output.slice(-1)) &&
          !/[（【「『《]/.test(output.slice(-1))
        ) {
          output += ' ';
        }
        output += item.text;
      }
    }
    output = output
      .replace(/\s+([，。！？；：、,.!?;:])/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^([^A-Za-zÀ-ÿ]*)([a-zà-ÿ])/, (match, prefix, letter) =>
        prefix + letter.toUpperCase()
      );
    if (pinyinProseCache.size >= 200) pinyinProseCache.clear();
    pinyinProseCache.set(source, output);
    return output;
  }

  function sentencePinyinFor(card) {
    if (!card) return '';
    if (card.sentencePinyin) return card.sentencePinyin;
    const sentence = (card.sentence || '').trim();
    if (!sentence) return '';
    if (sentencePinyinCache.has(sentence)) return sentencePinyinCache.get(sentence);
    const converted = formatPinyinProse(sentence);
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
    const isStudy = state.page === 'study';
    if (els.topbar) els.topbar.classList.toggle('hide-deck', !isStudy);
    if (els.deckPicker) els.deckPicker.classList.toggle('hidden', !isStudy);
    if (els.importBtn) els.importBtn.classList.toggle('hidden', !isStudy);
    els.navButtons.forEach((btn) => {
      const active = btn.dataset.page === state.page;
      btn.classList.toggle('active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  function setPageNow(page) {
    state.page = page;
    window.scrollTo({ top: 0, left: 0 });
    if (page === 'progress' && !state.progressMonth) {
      state.progressMonth = monthKey(new Date());
    }
    renderCard();
  }

  function setPage(page) {
    if (
      page !== 'study' &&
      page !== 'progress' &&
      page !== 'dictionary' &&
      page !== 'adverbs' &&
      page !== 'measure' &&
      page !== 'mood' &&
      page !== 'radicals' &&
      page !== 'wubi'
    ) {
      return;
    }
    if (state.page === page) {
      if (pendingPageLoad) {
        pageLoadToken += 1;
        pendingPageLoad = false;
        hideBusy();
      }
      if (window.scrollY > 0) window.scrollTo({ top: 0, left: 0 });
      return;
    }
    const required = PAGE_DATA_GROUPS[page];
    if (required && !isDataReady(required)) {
      const token = ++pageLoadToken;
      pendingPageLoad = true;
      showBusy(t('Loading…'));
      ensureData(required)
        .then(() => {
          if (token !== pageLoadToken) return;
          pageLoadToken += 1;
          pendingPageLoad = false;
          hideBusy();
          if (state.page === page) return;
          setPageNow(page);
        })
        .catch(() => {
          if (token !== pageLoadToken) return;
          pendingPageLoad = false;
          hideBusy();
          showToast(t('Could not load this page.'), { error: true });
        });
      return;
    }
    if (pendingPageLoad) {
      pendingPageLoad = false;
      hideBusy();
    }
    pageLoadToken += 1;
    setPageNow(page);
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
    closeFloatingDictionary();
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

  function createWordLink(text, className, options) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hanzi-link';
    if (className) button.classList.add(className);
    button.textContent = text;
    button.title = t('Show details for {char}', { char: text });
    button.setAttribute('aria-label', t('Show details for {char}', { char: text }));
    linkIdeogram(button, text);
    if (options && options.contextRole) {
      button.classList.add(
        'role-' + String(options.contextRole).replace(/\s+/g, '-')
      );
    }
    if (state.selectedChar === text) button.classList.add('is-active');
    button.addEventListener('click', () => showCharDetails(text, button, options));
    return button;
  }

  function createLookupWordButton(text, className, options) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lookup-word-link' + (className ? ' ' + className : '');
    button.textContent = text;
    button.title = t('Show details for {char}', { char: text });
    button.setAttribute('aria-label', t('Show details for {char}', { char: text }));
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      openFloatingDictionary(text, options);
    });
    return button;
  }

  function appendLookupWords(container, text, className, options) {
    const source = stripTerminalChinesePeriod(text);
    if (!source) return;
    const api = window.SentenceAnalyzer;
    if (!api || typeof api.analyze !== 'function') {
      container.append(document.createTextNode(source));
      return;
    }
    const tokens = api.analyze(source).tokens;
    if (!tokens.length) {
      container.append(document.createTextNode(source));
      return;
    }
    let cursor = 0;
    for (const token of tokens) {
      const index = source.indexOf(token.text, cursor);
      if (index < 0) continue;
      if (index > cursor) {
        container.append(document.createTextNode(source.slice(cursor, index)));
      }
      container.append(
        createLookupWordButton(token.text, className, {
          pinyin: token.pinyin,
          definition: token.meaning,
          roles: [token.role],
          contextRole: token.role,
        })
      );
      cursor = index + token.text.length;
    }
    if (cursor < source.length) {
      container.append(document.createTextNode(source.slice(cursor)));
    }
  }

  function renderWordLink(container, text, className, options) {
    if (!container) return;
    container.replaceChildren();
    const value = String(text || '');
    if (!value) return;
    if (!HAN_RE.test(value)) {
      container.append(document.createTextNode(value));
      return;
    }
    container.append(createWordLink(value, className, options));
  }

  function renderClickableSentence(container, text) {
    if (!container) return;
    container.replaceChildren();
    const source = stripTerminalChinesePeriod(text);
    if (!source) return;
    const api = window.SentenceAnalyzer;
    if (!api || typeof api.analyze !== 'function') {
      renderHanziLinks(container, source, 'sentence-char');
      return;
    }
    const result = api.analyze(source);
    if (!result.tokens.length) {
      container.append(document.createTextNode(source));
      return;
    }
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const token of result.tokens) {
      const index = source.indexOf(token.text, cursor);
      if (index < 0) continue;
      if (index > cursor) {
        fragment.append(document.createTextNode(source.slice(cursor, index)));
      }
      fragment.append(
        createWordLink(token.text, 'sentence-char', {
          pinyin: token.pinyin,
          definition: token.meaning,
          roles: [token.role],
          contextRole: token.role,
        })
      );
      cursor = index + token.text.length;
    }
    if (cursor < source.length) {
      fragment.append(document.createTextNode(source.slice(cursor)));
    }
    container.append(fragment);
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
      const text = document.createElement('span');
      text.className = 'dtree-box-text';
      const glyph = document.createElement('span');
      glyph.className = 'dtree-box-char';
      glyph.textContent = char;
      text.append(glyph);
      const nodePinyin = getCharDetails(char).pinyin;
      if (nodePinyin) {
        const py = document.createElement('span');
        py.className = 'dtree-box-pinyin';
        py.textContent = String(nodePinyin).split(/[;,]/)[0].trim();
        text.append(py);
      }
      box.append(text);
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
    const pinyinText = String(row.pinyin || '').split(/[;,]/)[0].trim();
    if (pinyinText) {
      const pinyin = document.createElement('span');
      pinyin.className = 'decomp-tile-pinyin';
      pinyin.textContent = pinyinText;
      button.append(pinyin);
    }
    const meaningText = compactComponentMeaning(row.definition) || t('N/A');
    const meaning = document.createElement('span');
    meaning.className =
      'decomp-tile-meaning' +
      (meaningText === t('N/A') ? ' decomp-tile-meaning-na' : '');
    meaning.textContent = meaningText;
    button.append(meaning);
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

  function createDecompDetails(level, label, content) {
    const details = document.createElement('details');
    details.className = 'decomp-row decomp-details';
    if (state.page === 'dictionary') details.open = true;
    const summary = document.createElement('summary');
    summary.className = 'decomp-title';
    const number = document.createElement('span');
    number.className = 'decomp-level';
    number.textContent = String(level);
    const text = document.createElement('span');
    text.className = 'decomp-label';
    text.textContent = label;
    summary.append(number, text);
    const body = document.createElement('div');
    body.className = 'decomp-details-body';
    body.append(content);
    details.append(summary, body);
    return details;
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
    const onBadgeSelect =
      selection && selection.onBadgeSelect ? selection.onBadgeSelect : onSelect;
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
      section.append(createDecompDetails(3, t('Graphical'), box));
    }

    if (!section.childElementCount) return null;
    const fold = document.createElement('details');
    fold.className = 'decomp-fold';
    if (state.page === 'dictionary') fold.open = true;
    const summary = document.createElement('summary');
    summary.className = 'decomp-fold-summary';
    summary.textContent = t('Character breakdown');
    fold.append(summary, section);
    fold.addEventListener('toggle', () => {
      const floating = fold.closest('.floating-dictionary');
      if (floating) floating.classList.toggle('is-expanded', fold.open);
    });
    return fold;
  }

  function originPosTags(char, selection) {
    const roles = [];
    const add = (role) => {
      if (role && !roles.includes(role)) roles.push(role);
    };
    if (selection && Array.isArray(selection.roles)) {
      selection.roles.forEach(add);
    } else if (state.page === 'study') {
      const card = currentCard();
      const api = window.SentenceAnalyzer;
      if (card && api) {
        const word = card.simplified || '';
        if (word && word.includes(char) && api.posTags) {
          api.posTags(word).forEach(add);
        }
        if (card.sentence) {
          for (const token of api.analyze(card.sentence).tokens) {
            if (token.text.includes(char)) add(token.role);
          }
        }
      }
    }
    const api = window.SentenceAnalyzer;
    if (api && api.posTags) api.posTags(char).forEach(add);
    return roles;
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
    badge.addEventListener('click', () => onBadgeSelect(char, badge));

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
      title.append(createWordAudioButton(char));
      body.append(title);
    }

    const posRoles = originPosTags(char, selection);
    if (posRoles.length) {
      const tags = document.createElement('div');
      tags.className = 'origin-tags';
      for (const role of posRoles) {
        const tag = document.createElement('span');
        tag.className =
          'origin-tag role-' + String(role).replace(/\s+/g, '-');
        tag.textContent = sentenceRoleLabel(role);
        markRoleColorTrigger(tag, role);
        tags.append(tag);
      }
      body.append(tags);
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

  function getOriginWordEntry(word, options) {
    const opts = options || {};
    const indexEntry = getWordIndex().byWord.get(word);
    const card = state.page === 'study' && currentCard ? currentCard() : null;
    const isCardWord =
      card &&
      (card.simplified === word || card.traditional === word);
    const pinyin =
      opts.pinyin ||
      (indexEntry && indexEntry.pinyin) ||
      (isCardWord ? card.pinyin || '' : '') ||
      sentenceTokenPinyin({ text: word, pinyin: '' });
    const definition =
      (indexEntry && indexEntry.definition) ||
      opts.definition ||
      (isCardWord ? card.meaning || '' : '');
    const api = window.SentenceAnalyzer;
    const baseRoles =
      indexEntry && indexEntry.roles && indexEntry.roles.length
        ? indexEntry.roles.slice()
        : api && api.posTags
          ? api.posTags(word)
          : [];
    const roles = [];
    const addRole = (role) => {
      if (role && !roles.includes(role)) roles.push(role);
    };
    if (opts.contextRole) addRole(opts.contextRole);
    if (Array.isArray(opts.roles)) opts.roles.forEach(addRole);
    baseRoles.forEach(addRole);
    if (!pinyin && !definition && !roles.length) return null;
    return { word, pinyin, definition, roles };
  }

  function renderPracticeTokenLegend(tokens) {
    if (!els.practiceTokenLegend) return;
    els.practiceTokenLegend.replaceChildren();
    const seen = new Set();
    const fragment = document.createDocumentFragment();
    for (const token of tokens) {
      const role = token.role || 'unknown';
      if (seen.has(role)) continue;
      seen.add(role);
      const slug = String(role).replace(/\s+/g, '-');
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'practice-legend-item role-' + slug;
      item.textContent = sentenceRoleLabel(role);
      item.setAttribute('aria-haspopup', 'dialog');
      item.setAttribute('aria-expanded', 'false');
      markRoleColorTrigger(item, role);
      fragment.append(item);
    }
    if (fragment.childElementCount) {
      els.practiceTokenLegend.append(fragment);
      els.practiceTokenLegend.classList.remove('hidden');
    } else {
      els.practiceTokenLegend.classList.add('hidden');
    }
  }

  function renderPracticeTranslation(container, text, tokens) {
    if (!container) return;
    container.replaceChildren();
    const source = String(text || '');
    if (!source) return;
    const api = window.SentenceTranslation;
    if (!api || !tokens || !tokens.length) {
      container.textContent = source;
      return;
    }
    const segments = api.annotate(tokens, source);
    const fragment = document.createDocumentFragment();
    for (const segment of segments) {
      if (!segment.role) {
        fragment.append(document.createTextNode(segment.text));
        continue;
      }
      const span = document.createElement('span');
      span.className =
        'translation-word role-' + String(segment.role).replace(/\s+/g, '-');
      span.textContent = segment.text;
      span.title = sentenceRoleLabel(segment.role);
      fragment.append(span);
    }
    container.append(fragment);
  }

  function floatingEntryOptions(options) {
    const opts = options || {};
    const plain = { pinyin: opts.pinyin, definition: opts.definition };
    if (Array.isArray(opts.roles)) plain.roles = opts.roles.slice();
    if (opts.contextRole) plain.contextRole = opts.contextRole;
    if (opts.measure) plain.measure = true;
    return plain;
  }

  function updateFloatingDictionaryNav() {
    const history = state.floatingHistory;
    const index = state.floatingHistoryIndex;
    if (els.floatingDictionaryBackBtn) {
      els.floatingDictionaryBackBtn.disabled = index <= 0;
    }
    if (els.floatingDictionaryForwardBtn) {
      els.floatingDictionaryForwardBtn.disabled =
        index < 0 || index >= history.length - 1;
    }
  }

  function closeFloatingDictionary() {
    if (!els.floatingDictionary) return;
    els.floatingDictionary.classList.add('hidden');
    if (els.floatingDictionaryBody) {
      els.floatingDictionaryBody.replaceChildren();
    }
  }

  function createMeasureCallout(classifier) {
    const api = window.MeasureWords;
    const box = document.createElement('div');
    box.className = 'floating-measure-callout';
    const head = document.createElement('div');
    head.className = 'floating-measure-callout-head';
    const label = document.createElement('span');
    label.className = 'floating-measure-callout-label';
    label.textContent = t('Measure word');
    const definition = document.createElement('span');
    definition.className = 'floating-measure-callout-definition';
    definition.textContent = classifier.en || '';
    head.append(label, definition);
    box.append(head);
    const nouns =
      api && typeof api.getNounsForClassifier === 'function'
        ? api.getNounsForClassifier(classifier.zh)
        : [];
    if (nouns.length) {
      const examples = document.createElement('div');
      examples.className = 'floating-measure-callout-examples';
      const items = nouns
        .slice(0, 4)
        .map((noun) => '一' + classifier.zh + noun.zh);
      examples.textContent =
        t('Examples') +
        ': ' +
        items.join(' · ') +
        (nouns.length > items.length ? ' …' : '');
      box.append(examples);
    }
    return box;
  }

  function renderFloatingDictionary() {
    const container = els.floatingDictionaryBody;
    if (!container) return;
    const history = state.floatingHistory;
    const index = state.floatingHistoryIndex;
    const current = index >= 0 ? history[index] : null;
    if (!current) {
      closeFloatingDictionary();
      return;
    }
    const text = current.text;
    const requiredData =
      Array.from(text).length > 1
        ? ['etymology', 'dictionaryWords']
        : ['etymology'];
    if (!isDataReady(requiredData)) {
      container.replaceChildren();
      const loading = document.createElement('p');
      loading.className = 'dictionary-empty';
      loading.textContent = t('Loading…');
      container.append(loading);
      if (els.floatingDictionary) els.floatingDictionary.classList.remove('hidden');
      ensureData(requiredData)
        .then(() => {
          if (
            els.floatingDictionary &&
            !els.floatingDictionary.classList.contains('hidden')
          ) {
            renderFloatingDictionary();
          }
        })
        .catch(() => {});
      return;
    }
    container.replaceChildren();
    if (els.floatingDictionary) {
      els.floatingDictionary.classList.remove('is-expanded');
    }
    if (els.floatingDictionaryAudioSlot) {
      els.floatingDictionaryAudioSlot.replaceChildren();
    }
    const options = current.options || {};
    if (options.measure && window.MeasureWords) {
      const classifier = window.MeasureWords.getClassifier(text);
      if (classifier) container.append(createMeasureCallout(classifier));
    }
    if (Array.from(text).length > 1) {
      const wordEntry = getOriginWordEntry(text, options);
      if (wordEntry) {
        container.append(
          createDictionaryWordEntry(
            text,
            wordEntry,
            (part) => openFloatingDictionary(part),
            { onBadgeSelect: openDictionaryPageForWord }
          )
        );
      } else {
        const empty = document.createElement('p');
        empty.className = 'dictionary-empty';
        empty.textContent = t('No meaning or origin found for this character.');
        container.append(empty);
      }
    } else {
      const details = getCharDetails(text);
      if (hasCharacterContent(text, details)) {
        container.append(
          createOriginEntry(text, details, {
            selectedChar: text,
            onSelect: (part) => openFloatingDictionary(part),
            onBadgeSelect: openDictionaryPageForWord,
          })
        );
      } else {
        const empty = document.createElement('p');
        empty.className = 'dictionary-empty';
        empty.textContent = t('No meaning or origin found for this character.');
        container.append(empty);
      }
    }
    const audioBtn = container.querySelector('.origin-title .word-audio-btn');
    if (audioBtn && els.floatingDictionaryAudioSlot) {
      els.floatingDictionaryAudioSlot.append(audioBtn);
    }
    els.floatingDictionary.classList.remove('hidden');
    updateFloatingDictionaryNav();
  }

  function openFloatingDictionary(text, options) {
    const value = String(text == null ? '' : text).trim();
    if (!value || !els.floatingDictionary) return;
    const settings = options || {};
    const savedOptions = floatingEntryOptions(settings);
    if (settings.fromHistory) {
      renderFloatingDictionary();
    } else {
      const history = state.floatingHistory;
      const index = state.floatingHistoryIndex;
      if (
        history[index] &&
        history[index].text === value &&
        els.floatingDictionary &&
        !els.floatingDictionary.classList.contains('hidden')
      ) {
        closeFloatingDictionary();
        state.selectedChar = null;
        for (const btn of document.querySelectorAll('.hanzi-link.is-active')) {
          btn.classList.remove('is-active');
        }
        return;
      }
      history.splice(index + 1);
      history.push({ text: value, options: savedOptions });
      state.floatingHistoryIndex = history.length - 1;
      renderFloatingDictionary();
    }
    if (els.floatingDictionary) {
      els.floatingDictionary.removeAttribute('hidden');
    }
  }

  function navigateFloatingDictionary(delta) {
    const next = state.floatingHistoryIndex + delta;
    if (next < 0 || next >= state.floatingHistory.length) return;
    state.floatingHistoryIndex = next;
    renderFloatingDictionary();
  }

  function showCharDetails(char, sourceButton, options) {
    const text = String(char == null ? '' : char).trim();
    if (!text) return;
    state.selectedChar = text;
    for (const btn of document.querySelectorAll('.hanzi-link.is-active')) {
      btn.classList.remove('is-active');
    }
    if (sourceButton) sourceButton.classList.add('is-active');
    if (els.originPanel) els.originPanel.classList.add('hidden');
    openFloatingDictionary(text, options);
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

  function markLearnedClass(element, text) {
    const learned = getLearnedCharacters();
    const chars = Array.from(String(text || ''));
    if (
      chars.length &&
      chars.every((char) => !HAN_RE.test(char) || learned.has(char))
    ) {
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

  function getWordIndex() {
    if (dictionaryWordIndex) return dictionaryWordIndex;
    const lexicon = window.WORD_LEXICON || {};
    const entries = [];
    const byWord = new Map();
    const byChar = new Map();
    let order = 0;
    for (const word of Object.keys(lexicon)) {
      const raw = lexicon[word];
      if (!Array.isArray(raw)) continue;
      const chars = Array.from(word);
      if (!chars.length) continue;
      const pinyin = String(raw[0] || '');
      const posCodes = String(raw[1] || '');
      const definition = String(raw[2] || '');
      const normalizedPinyin = normalizeDictionaryText(pinyin);
      const compactPinyin = normalizedPinyin.replace(/\s+/g, '');
      const roles =
        window.SentenceAnalyzer && window.SentenceAnalyzer.posTags
          ? window.SentenceAnalyzer.posTags(word)
          : [];
      const entry = {
        word,
        chars,
        length: chars.length,
        pinyin,
        posCodes,
        definition,
        roles,
        pinyinNormalized: compactPinyin,
        pinyinTokensText: ' ' + normalizedPinyin + ' ',
        definitionWords:
          ' ' +
          normalizeDictionaryText(definition)
            .replace(/[^a-z0-9]+/g, ' ')
            .trim() +
          ' ',
        order: order++,
      };
      entries.push(entry);
      byWord.set(word, entry);
      if (chars.length > 1) {
        for (const char of new Set(chars)) {
          if (!byChar.has(char)) byChar.set(char, []);
          byChar.get(char).push(entry);
        }
      }
    }
    const extraWords = window.DICTIONARY_WORDS || {};
    for (const word of Object.keys(extraWords)) {
      if (byWord.has(word)) continue;
      const raw = extraWords[word];
      if (!Array.isArray(raw)) continue;
      const chars = Array.from(word);
      if (!chars.length) continue;
      const pinyin = String(raw[0] || '');
      const definition = String(raw[1] || '');
      if (!pinyin && !definition) continue;
      const normalizedPinyin = normalizeDictionaryText(pinyin);
      const entry = {
        word,
        chars,
        length: chars.length,
        pinyin,
        posCodes: '',
        definition,
        roles: [],
        pinyinNormalized: normalizedPinyin.replace(/\s+/g, ''),
        pinyinTokensText: ' ' + normalizedPinyin + ' ',
        definitionWords:
          ' ' +
          normalizeDictionaryText(definition)
            .replace(/[^a-z0-9]+/g, ' ')
            .trim() +
          ' ',
        order: order++,
      };
      entries.push(entry);
      byWord.set(word, entry);
      if (chars.length > 1) {
        for (const char of new Set(chars)) {
          if (!byChar.has(char)) byChar.set(char, []);
          byChar.get(char).push(entry);
        }
      }
    }
    dictionaryWordIndex = { entries, byWord, byChar };
    return dictionaryWordIndex;
  }

  function getWordsForChar(char) {
    return (getWordIndex().byChar.get(char) || []).slice();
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
    const wordIndex = getWordIndex();
    if (HAN_RE.test(raw)) {
      const queryChars = Array.from(raw);
      const cleanQuery = raw.replace(/\s+/g, '');
      for (const entry of index.entries) {
        let score = 0;
        if (entry.char === raw) score = 1000;
        else if (queryChars.length > 1) {
          const position = queryChars.indexOf(entry.char);
          if (position !== -1) score = 600 - Math.min(position, 100);
        }
        if (score) matches.push({ entry, score });
      }
      if (cleanQuery.length > 1) {
        for (const entry of wordIndex.entries) {
          if (entry.length < 2) continue;
          let score = 0;
          if (entry.word === cleanQuery) score = 1600;
          else if (entry.word.startsWith(cleanQuery)) score = 900;
          else if (entry.word.includes(cleanQuery)) score = 700;
          if (score) matches.push({ entry, score });
        }
      }
    } else {
      const normalized = normalizeDictionaryText(raw);
      const compact = normalized.replace(/\s+/g, '');
      const tokens = normalized.split(/\s+/).filter(Boolean);
      const searchPool = index.entries.concat(wordIndex.entries);
      for (const entry of searchPool) {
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
      const text = entry.word || entry.char;
      const isWord = !!entry.word && entry.length > 1;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'dictionary-result' + (isWord ? ' is-word' : '');
      button.setAttribute('role', 'option');
      const active = state.dictionarySelected === text;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      button.dataset.hanzi = text;
      markLearnedClass(button, text);

      const glyph = document.createElement('span');
      glyph.className = 'dictionary-result-char' + (isWord ? ' is-word' : '');
      glyph.textContent = text;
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
      button.title = [text, entry.pinyin, entry.definition]
        .filter(Boolean)
        .join(' · ');
      button.addEventListener('click', () =>
        showDictionaryEntry(text, { scroll: true })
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

  function createDictionaryWordTile(entry, text, active, pinyinOverride) {
    const button = document.createElement('button');
    button.type = 'button';
    const isMulti = Array.from(String(text || '')).length > 1;
    button.className = 'word-tile' + (isMulti ? ' is-word' : '');
    button.dataset.hanzi = text;
    button.setAttribute('role', 'option');
    button.classList.toggle('is-active', !!active);
    button.setAttribute('aria-selected', active ? 'true' : 'false');
    const glyph = document.createElement('b');
    glyph.textContent = text;
    const pinyin = document.createElement('span');
    const displayPinyin =
      pinyinOverride ||
      (entry && entry.pinyin
        ? entry.pinyin.split(';')[0].replace(/\s+/g, '').trim()
        : '');
    pinyin.textContent = displayPinyin;
    button.append(glyph, pinyin);
    const label = [
      text,
      pinyinOverride || (entry && entry.pinyin),
      entry && entry.definition,
    ]
      .filter(Boolean)
      .join(' · ');
    button.title = label || text;
    button.setAttribute(
      'aria-label',
      t('Show details for {char}', { char: label || text })
    );
    button.addEventListener('click', () => showDictionaryEntry(text));
    return button;
  }

  function renderDictionaryWords() {
    const panel = els.dictionaryWordsPanel;
    const container = els.dictionaryWords;
    if (!panel || !container) return;
    const selected = state.dictionarySelected;
    if (!selected || Array.from(selected).length !== 1) {
      panel.classList.add('hidden');
      container.replaceChildren();
      if (els.dictionaryWordsTitle) {
        els.dictionaryWordsTitle.textContent = t('Words');
      }
      if (els.dictionaryWordsMeta) els.dictionaryWordsMeta.textContent = '';
      return;
    }

    const words = getWordsForChar(selected);
    if (!words.length) {
      panel.classList.add('hidden');
      container.replaceChildren();
      if (els.dictionaryWordsMeta) els.dictionaryWordsMeta.textContent = '';
      if (els.dictionaryWordsMoreBtn) {
        els.dictionaryWordsMoreBtn.classList.add('hidden');
      }
      return;
    }

    const visibleWords = words.slice(0, state.dictionaryWordsVisible);
    panel.classList.remove('hidden');
    if (els.dictionaryWordsTitle) {
      els.dictionaryWordsTitle.textContent = t('Words containing {char}', {
        char: selected,
      });
    }
    if (els.dictionaryWordsMeta) {
      els.dictionaryWordsMeta.textContent = plural(words.length, 'word');
    }
    container.replaceChildren();

    const fragment = document.createDocumentFragment();
    for (const entry of visibleWords) {
      fragment.append(
        createDictionaryWordTile(entry, entry.word, entry.word === selected)
      );
    }
    container.append(fragment);
    if (els.dictionaryWordsMoreBtn) {
      els.dictionaryWordsMoreBtn.classList.toggle(
        'hidden',
        visibleWords.length >= words.length
      );
    }
  }

  function renderDictionaryHomophones() {
    const panel = els.dictionaryHomophonesPanel;
    const container = els.dictionaryHomophones;
    if (!panel || !container) return;
    const char = state.dictionarySelected;
    if (!char || Array.from(char).length !== 1) {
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

  function createDictionaryWordEntry(word, entry, onSelect, options) {
    const settings = options || {};
    const wrap = document.createElement('div');
    wrap.className = 'origin-entry dictionary-word-entry';

    const badge = document.createElement('button');
    badge.type = 'button';
    badge.className = 'origin-char is-word';
    badge.textContent = word;
    badge.title = t('Open {word} in Dictionary', { word });
    badge.setAttribute(
      'aria-label',
      t('Open {word} in Dictionary', { word })
    );
    badge.addEventListener('click', () => {
      if (settings.onBadgeSelect) settings.onBadgeSelect(word);
      else (onSelect || showDictionaryEntry)(word);
    });

    const body = document.createElement('div');
    body.className = 'origin-body';

    const title = document.createElement('div');
    title.className = 'origin-title';
    const pinyin = document.createElement('span');
    pinyin.className = 'origin-pinyin';
    pinyin.textContent = sentenceTokenPinyin({
      text: word,
      pinyin: entry.pinyin,
    });
    const definition = document.createElement('span');
    definition.className = 'origin-definition';
    definition.textContent = entry.definition || t('No definition');
    title.append(pinyin, definition, createWordAudioButton(word));
    body.append(title);

    if (entry.roles && entry.roles.length) {
      const tags = document.createElement('div');
      tags.className = 'origin-tags';
      for (const role of entry.roles) {
        const tag = document.createElement('span');
        tag.className =
          'origin-tag role-' + String(role).replace(/\s+/g, '-');
        tag.textContent = sentenceRoleLabel(role);
        markRoleColorTrigger(tag, role);
        tags.append(tag);
      }
      body.append(tags);
    }

    const chars = document.createElement('div');
    chars.className = 'origin-components';
    for (const char of Array.from(word)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'origin-chip is-meaning';
      const glyph = document.createElement('b');
      glyph.textContent = char;
      const label = document.createElement('span');
      const charDetails = getCharDetails(char);
      label.textContent = charDetails.pinyin || '';
      button.append(glyph, label);
      button.title = t('Show details for {char}', { char });
      button.setAttribute('aria-label', t('Show details for {char}', { char }));
      button.addEventListener('click', () => (onSelect || showDictionaryEntry)(char));
      chars.append(button);
    }
    body.append(chars);

    wrap.append(badge, body);
    return wrap;
  }

  function renderDictionaryDetail() {
    const container = els.dictionaryDetail;
    if (!container) return;
    container.replaceChildren();
    const selected = state.dictionarySelected;
    if (!selected) {
      const empty = document.createElement('p');
      empty.className = 'dictionary-empty';
      empty.textContent = t(
        'Search for a character or choose one from the list to see its meanings, origin, and primitive components.'
      );
      container.append(empty);
      return;
    }

    if (Array.from(selected).length > 1) {
      const wordEntry = getWordIndex().byWord.get(selected);
      if (wordEntry) {
        container.append(createDictionaryWordEntry(selected, wordEntry));
        return;
      }
    }

    const details = getCharDetails(selected);
    if (hasCharacterContent(selected, details)) {
      container.append(
        createOriginEntry(selected, details, {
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

  function openDictionaryPageForWord(word) {
    const value = String(word || '').trim();
    if (!value) return;
    closeFloatingDictionary();
    cancelDictionarySearchTimer();
    state.dictionaryQuery = value;
    state.dictionarySelected = value;
    if (els.dictionarySearch) els.dictionarySearch.value = value;
    if (els.dictionaryClearBtn) els.dictionaryClearBtn.classList.remove('hidden');
    setPage('dictionary');
    showDictionaryEntry(value, { scroll: true });
  }

  function showDictionaryEntry(char, options) {
    const settings = options || {};
    if (state.dictionarySelected !== char) {
      state.dictionaryWordsVisible = DICTIONARY_WORDS_LIMIT;
    }
    state.dictionarySelected = char;
    if (!settings.fromHistory) recordDictionaryHistory(char);
    if (els.dictionaryPage) {
      els.dictionaryPage.classList.add('has-dictionary-selection');
    }
    closeFloatingDictionary();
    const render = () => {
      if (state.dictionarySelected !== char) return;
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
    };
    if (!isDataReady('dictionary')) {
      ensureData('dictionary')
        .then(() => {
          if (state.page === 'dictionary') render();
        })
        .catch(() => {});
      return;
    }
    render();
  }

  const SENTENCE_ROLE_KEYS = {
    noun: 'Noun',
    'proper noun': 'Proper noun',
    'place word': 'Place word',
    verb: 'Verb',
    auxiliary: 'Auxiliary verb',
    pronoun: 'Pronoun',
    adjective: 'Adjective',
    adverb: 'Adverb',
    classifier: 'Classifier',
    numeral: 'Numeral',
    preposition: 'Preposition',
    conjunction: 'Conjunction',
    particle: 'Particle',
    'time word': 'Time word',
    locative: 'Locative',
    expression: 'Expression',
    interjection: 'Interjection',
    onomatopoeia: 'Onomatopoeia',
    morpheme: 'Morpheme',
    prefix: 'Prefix',
    suffix: 'Suffix',
    unknown: 'Unknown',
  };

  function sentenceRoleLabel(role) {
    return t(SENTENCE_ROLE_KEYS[role] || role);
  }

  function roleColorGroup(role) {
    return ROLE_COLOR_GROUPS[role] || 'other';
  }

  function roleTextColor(hex) {
    const value = String(hex || '').replace('#', '');
    if (!/^[0-9a-f]{6}$/i.test(value)) return '#ffffff';
    const channel = (offset) => {
      const c = parseInt(value.slice(offset, offset + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    const luminance =
      0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
    return luminance > 0.55 ? '#111111' : '#ffffff';
  }

  function applyRoleColors() {
    if (typeof document === 'undefined' || !document.documentElement) return;
    const root = document.documentElement.style;
    for (const [group, fallback] of Object.entries(ROLE_COLOR_DEFAULTS)) {
      const color = roleColorPrefs[group] || fallback;
      root.setProperty('--role-color-' + group, color);
      root.setProperty('--role-text-' + group, roleTextColor(color));
    }
  }

  function markRoleColorTrigger(element, role) {
    element.dataset.colorGroup = roleColorGroup(role);
    element.dataset.role = role;
    element.title = t('Change color');
    if (element.tagName !== 'BUTTON') {
      element.setAttribute('role', 'button');
      element.tabIndex = 0;
    }
    element.classList.add('role-color-trigger');
    return element;
  }

  function closeRoleColorMenu() {
    if (roleColorMenu) {
      roleColorMenu.remove();
      roleColorMenu = null;
    }
    for (const anchor of roleColorMenuAnchors) {
      anchor.setAttribute('aria-expanded', 'false');
    }
    roleColorMenuAnchors = [];
  }

  function saveRoleColor(group, color) {
    if (color) roleColorPrefs[group] = color;
    else delete roleColorPrefs[group];
    storeSet(ROLE_COLORS_STORAGE_KEY, roleColorPrefs);
    applyRoleColors();
  }

  function openRoleColorMenu(anchor) {
    closeRoleColorMenu();
    const group = anchor.dataset.colorGroup || 'other';
    const role = anchor.dataset.role || '';
    const current =
      roleColorPrefs[group] ||
      ROLE_COLOR_DEFAULTS[group] ||
      ROLE_COLOR_DEFAULTS.other;
    const menu = document.createElement('div');
    menu.id = 'roleColorMenu';
    menu.className = 'role-color-menu';
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-label', t('Choose color'));

    const label = document.createElement('div');
    label.className = 'role-color-menu-label';
    label.textContent = sentenceRoleLabel(role) || t('Color');

    const swatches = document.createElement('div');
    swatches.className = 'role-color-swatches';
    for (const color of ROLE_COLOR_SWATCHES) {
      const swatch = document.createElement('button');
      swatch.type = 'button';
      swatch.className = 'role-color-swatch';
      if (color.toLowerCase() === String(current).toLowerCase()) {
        swatch.classList.add('is-selected');
      }
      swatch.style.background = color;
      swatch.setAttribute('aria-label', t('Choose color'));
      swatch.title = color;
      swatch.addEventListener('click', () => {
        saveRoleColor(group, color);
        closeRoleColorMenu();
      });
      swatches.append(swatch);
    }

    const footer = document.createElement('div');
    footer.className = 'role-color-menu-footer';
    const customWrap = document.createElement('label');
    customWrap.className = 'role-color-custom';
    customWrap.textContent = t('Custom color');
    const custom = document.createElement('input');
    custom.type = 'color';
    custom.value = /^#[0-9a-f]{6}$/i.test(current) ? current : '#64748b';
    custom.addEventListener('input', () => {
      saveRoleColor(group, custom.value);
    });
    custom.addEventListener('change', () => {
      saveRoleColor(group, custom.value);
      closeRoleColorMenu();
    });
    customWrap.append(custom);
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'role-color-reset';
    reset.textContent = t('Reset');
    reset.addEventListener('click', () => {
      saveRoleColor(group, null);
      closeRoleColorMenu();
    });
    footer.append(customWrap, reset);
    menu.append(label, swatches, footer);

    document.body.append(menu);
    const rect = anchor.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    let left = rect.left;
    let top = rect.bottom + 6;
    if (left + menuRect.width > window.innerWidth - 8) {
      left = Math.max(8, window.innerWidth - menuRect.width - 8);
    }
    if (top + menuRect.height > window.innerHeight - 8) {
      top = Math.max(8, rect.top - menuRect.height - 6);
    }
    menu.style.left = Math.max(8, left) + 'px';
    menu.style.top = top + 'px';
    roleColorMenu = menu;
    roleColorMenuAnchors = [anchor];
    anchor.setAttribute('aria-expanded', 'true');
  }

  function initRoleColors() {
    try {
      const saved = storeGet(ROLE_COLORS_STORAGE_KEY, null);
      roleColorPrefs =
        saved && typeof saved === 'object' && !Array.isArray(saved)
          ? { ...saved }
          : {};
    } catch (err) {
      roleColorPrefs = {};
    }
    applyRoleColors();
    document.addEventListener(
      'click',
      (event) => {
        if (
          event.target &&
          event.target.closest &&
          event.target.closest('#roleColorMenu')
        ) {
          return;
        }
        const trigger =
          event.target && event.target.closest
            ? event.target.closest('[data-color-group]')
            : null;
        if (trigger) {
          event.preventDefault();
          event.stopPropagation();
          openRoleColorMenu(trigger);
          return;
        }
        closeRoleColorMenu();
      },
      true
    );
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape' && roleColorMenu) {
          event.preventDefault();
          closeRoleColorMenu();
          return;
        }
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const trigger =
          event.target && event.target.closest
            ? event.target.closest('[data-color-group]')
            : null;
        if (trigger) {
          event.preventDefault();
          event.stopPropagation();
          openRoleColorMenu(trigger);
        }
      },
      true
    );
    window.addEventListener('resize', closeRoleColorMenu);
  }

  function sentenceTokenPinyin(token) {
    const formatted = formatPinyinProse(token.text);
    if (formatted) {
      return formatted.charAt(0).toLowerCase() + formatted.slice(1);
    }
    return token.pinyin || '';
  }

  function hideDictionarySentence() {
    if (els.dictionarySentencePanel) {
      els.dictionarySentencePanel.classList.add('hidden');
    }
    if (els.dictionarySentenceTokens) {
      els.dictionarySentenceTokens.replaceChildren();
    }
    if (els.dictionarySentenceAudioBtn) {
      els.dictionarySentenceAudioBtn.classList.add('hidden');
    }
  }

  function createSentenceTokenCard(token) {
    const card = document.createElement('div');
    const slug = String(token.role || 'unknown').replace(/\s+/g, '-');
    card.className = 'sentence-token role-' + slug;
    if (!token.known) card.classList.add('is-unknown');
    card.setAttribute('role', 'listitem');

    const head = document.createElement('div');
    head.className = 'sentence-token-head';
    const text = document.createElement('span');
    text.className = 'sentence-token-text';
    text.textContent = token.text;
    const pinyin = document.createElement('span');
    pinyin.className = 'sentence-token-pinyin';
    pinyin.textContent = sentenceTokenPinyin(token);
    head.append(text, pinyin);

    const role = document.createElement('span');
    role.className = 'sentence-token-role';
    role.textContent = sentenceRoleLabel(token.role);
    markRoleColorTrigger(role, token.role);

    const meaning = document.createElement('p');
    meaning.className = 'sentence-token-meaning';
    meaning.textContent = token.meaning || '';

    card.append(head, role, meaning);
    card.title = [token.text, sentenceRoleLabel(token.role), token.meaning]
      .filter(Boolean)
      .join(' · ');
    card.classList.add('is-clickable');
    card.tabIndex = 0;
    const openToken = () => {
      if (state.page === 'dictionary') {
        showDictionaryEntry(token.text);
      } else {
        openFloatingDictionary(token.text, {
          pinyin: token.pinyin,
          definition: token.meaning,
          roles: [token.role],
          contextRole: token.role,
        });
      }
    };
    card.addEventListener('click', (event) => {
      if (event.target.closest('[data-color-group]')) return;
      openToken();
    });
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openToken();
      }
    });
    return card;
  }

  function renderDictionarySentence(query) {
    if (!els.dictionarySentencePanel || !els.dictionarySentenceTokens) return;
    const raw = String(query || '').trim();
    const hanziCount = (raw.match(/\p{Script=Han}/gu) || []).length;
    if (hanziCount < 2) {
      hideDictionarySentence();
      return;
    }
    const lookup = searchDictionary(raw);
    if (lookup.composition) {
      hideDictionarySentence();
      return;
    }
    const api = window.SentenceAnalyzer;
    if (!api) {
      hideDictionarySentence();
      return;
    }
    const result = api.analyze(raw);
    if (!result.tokens.length) {
      hideDictionarySentence();
      return;
    }
    els.dictionarySentencePanel.classList.remove('hidden');
    if (els.dictionarySentenceAudioBtn) {
      els.dictionarySentenceAudioBtn.classList.remove('hidden');
    }
    const fragment = document.createDocumentFragment();
    for (const token of result.tokens) {
      fragment.append(createSentenceTokenCard(token));
    }
    els.dictionarySentenceTokens.replaceChildren(fragment);
  }

  function acceptDictionaryComposition() {
    if (!els.dictionarySearch) return false;
    const query = state.dictionaryQuery;
    const result = searchDictionary(query);
    if (!result.composition || !result.entries.length) return false;
    const guess = result.entries[0].char;
    recordLearningEvent({
      feature: 'component',
      skillId: 'component:' + guess,
      label: guess,
      group: 'components',
      correct: true,
      difficulty: 3,
      responseMs: 0,
      detail: query + ' → ' + guess,
    });
    state.dictionaryQuery = guess;
    els.dictionarySearch.value = guess;
    if (els.dictionaryClearBtn) els.dictionaryClearBtn.classList.remove('hidden');
    renderDictionaryResults(searchDictionary(guess));
    renderDictionarySentence(guess);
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
    renderDictionarySentence(state.dictionaryQuery);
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
    hideDictionarySentence();
  }

  function renderDictionaryPage() {
    if (!els.dictionaryPage) return;
    if (!isDataReady('dictionary')) {
      ensureData('dictionary')
        .then(() => {
          if (state.page === 'dictionary') renderDictionaryPage();
        })
        .catch(() => {});
      return;
    }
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
    renderDictionarySentence(state.dictionaryQuery);
    renderDictionaryDetail();
    renderDictionaryWords();
    renderDictionaryHomophones();
    updateDictionaryHistoryButtons();
  }

  function normalizeAdverbStats(raw) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const total = Math.max(0, Math.floor(Number(source.total) || 0));
    const correct = Math.min(total, Math.max(0, Math.floor(Number(source.correct) || 0)));
    const streak = Math.max(0, Math.floor(Number(source.streak) || 0));
    return {
      correct,
      total,
      streak,
      bestStreak: Math.max(
        streak,
        Math.max(0, Math.floor(Number(source.bestStreak) || 0))
      ),
      updatedAt: Math.max(0, Math.floor(Number(source.updatedAt) || 0)),
    };
  }

  function loadAdverbStats() {
    state.adverbStats = normalizeAdverbStats(storeGet(ADVERB_STORAGE_KEY, null));
  }

  function saveAdverbStats() {
    state.adverbStats.updatedAt = Date.now();
    storeSet(ADVERB_STORAGE_KEY, state.adverbStats);
    if (window.ProgressSync) window.ProgressSync.schedule();
  }

  function normalizeAdverbTranslation(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function adverbVariantsMatch(a, b) {
    if (!a || !b) return false;
    if (a.id === b.id) return true;
    return normalizeAdverbTranslation(a.en) === normalizeAdverbTranslation(b.en);
  }

  function pickAdverbVariant(builder, excludeId) {
    const pool = (builder.variants || []).filter((v) => v.id !== excludeId);
    const list = pool.length ? pool : builder.variants || [];
    return list[Math.floor(Math.random() * list.length)] || null;
  }

  function adverbChoicePool(builder, target) {
    const all = builder.variants || [];
    if (all.length <= 8) return all.slice();
    const accepted = all.filter((v) => adverbVariantsMatch(v, target));
    const rest = all.filter((v) => !adverbVariantsMatch(v, target));
    const chosen = new Set(accepted.map((v) => v.id));
    const targetIndex = Math.max(
      0,
      rest.findIndex((v) => v.id === target.id)
    );
    for (let offset = 0; offset < rest.length && chosen.size < 8; offset++) {
      const left = rest[(targetIndex + offset) % rest.length];
      if (left) chosen.add(left.id);
      if (chosen.size >= 8) break;
      const right = rest[(targetIndex - offset - 1 + rest.length) % rest.length];
      if (right) chosen.add(right.id);
    }
    return all.filter((v) => chosen.has(v.id));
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
      state.adverbAnswered = false;
      state.adverbChoice = null;
      state.adverbQuestionStartedAt = Date.now();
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
    const target = pickAdverbVariant(builder, null) || builder.variants[0];
    state.adverbBuilderId = builder.id;
    state.adverbVariantId = target.id;
    state.adverbAnswered = false;
    state.adverbChoice = null;
    state.adverbQuestionStartedAt = Date.now();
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

  function answerAdverbVariant(id) {
    if (state.adverbAnswered) return;
    const selection = getAdverbSelection();
    if (!selection) return;
    const { builder, variant: target } = selection;
    const chosen = (builder.variants || []).find((v) => v.id === id);
    if (!chosen) return;
    const correct = adverbVariantsMatch(chosen, target);
    const responseMs = Math.max(
      0,
      Date.now() - (state.adverbQuestionStartedAt || Date.now())
    );
    recordLearningEvent({
      feature: 'adverb',
      skillId: 'adverb:' + builder.id,
      label: builder.verb + ' · ' + t(builder.label),
      group: 'adverbs',
      correct,
      difficulty: 2,
      responseMs,
      detail: chosen.id,
    });
    state.adverbChoice = chosen.id;
    state.adverbAnswered = true;
    state.adverbStats.total += 1;
    if (correct) {
      state.adverbStats.correct += 1;
      state.adverbStats.streak += 1;
      if (state.adverbStats.streak > (state.adverbStats.bestStreak || 0)) {
        state.adverbStats.bestStreak = state.adverbStats.streak;
      }
    } else {
      state.adverbStats.streak = 0;
    }
    saveAdverbStats();
    renderAdverbsPage();
  }

  function nextAdverbQuestion() {
    const api = window.AdverbBuilder;
    if (!api) return;
    const builders = api.listBuilders();
    if (!builders.length) return;
    const current = api.getBuilder(state.adverbBuilderId);
    const pool = builders.filter((b) => !current || b.id !== current.id);
    const builder =
      (pool.length ? pool : builders)[
        Math.floor(Math.random() * (pool.length ? pool.length : builders.length))
      ];
    const target = pickAdverbVariant(builder, state.adverbVariantId) || builder.variants[0];
    state.adverbBuilderId = builder.id;
    state.adverbVariantId = target.id;
    state.adverbChoice = null;
    state.adverbAnswered = false;
    state.adverbQuestionStartedAt = Date.now();
    state.adverbCategory = builder.category || 'all';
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
      reference.textContent = stripTerminalChinesePeriod(builder.referenceZh);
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

  function renderAdverbSentence(builder, target) {
    const container = els.adverbsSentence;
    if (!container) return;
    container.replaceChildren();
    const answered = state.adverbAnswered;
    const chosen = answered
      ? (builder.variants || []).find((v) => v.id === state.adverbChoice) || null
      : null;
    const accepted = !!chosen && adverbVariantsMatch(chosen, target);
    const displayVariant =
      answered && accepted && chosen ? chosen : target;

    if (els.adverbsSentenceMeta) {
      const stats = state.adverbStats;
      const meta = [
        builder.verb + ' · ' + t(builder.label) + ' · ' + adverbGroupLabel(builder.category, builder.categoryLabel),
      ];
      if (stats.total) {
        meta.push(
          t('{correct}/{total} correct · {streak} streak', {
            correct: stats.correct,
            total: stats.total,
            streak: stats.streak,
          })
        );
      }
      els.adverbsSentenceMeta.textContent = meta.join(' · ');
    }

    const reference = document.createElement('div');
    reference.className = 'adverbs-reference';
    const referenceLabel = document.createElement('span');
    referenceLabel.className = 'adverbs-reference-label';
    referenceLabel.textContent = t('Reference');
    const referenceText = document.createElement('span');
    appendLookupWords(referenceText, builder.referenceZh);
    reference.append(referenceLabel, referenceText);

    const before = builder.tokens
      .slice(0, displayVariant.insertAt)
      .join('');
    const after = builder.tokens.slice(displayVariant.insertAt).join('');
    const zh = document.createElement('p');
    zh.className = 'adverbs-sentence-zh';
    appendLookupWords(zh, before);
    if (answered) {
      zh.append(
        createLookupWordButton(displayVariant.adverb.zh, 'adverbs-adverb')
      );
    } else {
      const blank = document.createElement('span');
      blank.className = 'adverbs-blank';
      blank.textContent = '＿＿';
      zh.append(blank);
    }
    appendLookupWords(zh, after);

    const pinyin = document.createElement('p');
    pinyin.className = 'adverbs-sentence-pinyin';
    pinyin.textContent = answered
      ? adverbPinyinFor(builder, displayVariant)
      : '';

    const en = document.createElement('p');
    en.className = 'adverbs-sentence-en';
    en.textContent = target.en;

    const sentenceBox = document.createElement('div');
    sentenceBox.className = 'adverbs-sentence-box';
    sentenceBox.append(zh, pinyin, en);
    if (answered) {
      sentenceBox.append(
        createSentenceAudioButton(before + displayVariant.adverb.zh + after)
      );
    }

    container.append(reference, sentenceBox);

    if (answered) {
      const meaning = document.createElement('div');
      meaning.className = 'adverbs-meaning';
      const meaningLabel = document.createElement('span');
      meaningLabel.className = 'adverbs-meaning-label';
      meaningLabel.textContent = t('Adverb');
      const adverb = document.createElement('strong');
      adverb.textContent =
        displayVariant.adverb.zh + ' · ' + displayVariant.adverb.pinyin;
      const gloss = document.createElement('span');
      gloss.textContent = displayVariant.adverb.meaning;
      meaning.append(
        meaningLabel,
        adverb,
        createWordAudioButton(displayVariant.adverb.zh),
        gloss
      );
      container.append(meaning);
    }

    const note = document.createElement('p');
    note.className = 'adverbs-note';
    note.textContent = answered
      ? t('Only the highlighted adverb changes; all other words stay fixed.')
      : t('Choose the adverb that matches the translation.');
    container.append(note);
  }

  function renderAdverbChoices(builder, target) {
    const container = els.adverbsChoices;
    if (!container) return;
    container.replaceChildren();
    const answered = state.adverbAnswered;
    const choices = adverbChoicePool(builder, target);
    if (els.adverbsChoicesMeta) {
      els.adverbsChoicesMeta.textContent = plural(choices.length, 'adverb');
    }
    for (const candidate of choices) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'adverb-choice';
      button.dataset.adverbId = candidate.id;
      button.setAttribute('role', 'option');
      const accepted = adverbVariantsMatch(candidate, target);
      const selected = answered && candidate.id === state.adverbChoice;
      if (answered) {
        if (accepted) button.classList.add('is-correct');
        if (selected) {
          button.classList.add(accepted ? 'is-selected' : 'is-wrong');
        }
        button.disabled = true;
        button.setAttribute('aria-disabled', 'true');
        button.setAttribute('aria-selected', selected ? 'true' : 'false');
      }
      const word = document.createElement('span');
      word.className = 'adverb-choice-word';
      const glyph = document.createElement('b');
      glyph.textContent = candidate.adverb.zh;
      const pinyin = document.createElement('i');
      pinyin.textContent = candidate.adverb.pinyin;
      word.append(glyph, pinyin);
      button.append(word);
      if (answered) {
        if (candidate.id === target.id) {
          const tag = document.createElement('span');
          tag.className = 'adverb-choice-tag';
          tag.textContent = t('Answer');
          button.append(tag);
        } else if (accepted) {
          const tag = document.createElement('span');
          tag.className = 'adverb-choice-tag is-accepted';
          tag.textContent = t('Also correct');
          button.append(tag);
        }
      }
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
      if (!answered) {
        button.addEventListener('click', () =>
          answerAdverbVariant(candidate.id)
        );
      }
      container.append(button);
    }
  }

  function renderAdverbFeedback() {
    if (!els.adverbsFeedback) return;
    els.adverbsFeedback.replaceChildren();
    const selection = getAdverbSelection();
    if (!selection || !state.adverbAnswered) return;
    const { builder, variant: target } = selection;
    const chosen =
      (builder.variants || []).find((v) => v.id === state.adverbChoice) ||
      null;
    if (!chosen) return;
    const correct = adverbVariantsMatch(chosen, target);
    const line = document.createElement('p');
    line.className =
      'adverbs-feedback-line ' + (correct ? 'is-correct' : 'is-wrong');
    if (correct) {
      line.textContent = t(
        'Correct! {word} ({pinyin}) — meaning: {meaning}.',
        {
          word: chosen.adverb.zh,
          pinyin: chosen.adverb.pinyin,
          meaning: chosen.adverb.meaning,
        }
      );
    } else {
      line.textContent = t(
        'Not quite. The correct adverb is {word} ({pinyin}) — meaning: {meaning}.',
        {
          word: target.adverb.zh,
          pinyin: target.adverb.pinyin,
          meaning: target.adverb.meaning,
        }
      );
    }
    els.adverbsFeedback.append(line);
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
      head.append(glyph, pinyin, createWordAudioButton(entry.zh));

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
    if (!isDataReady('adverbs')) {
      ensureData('adverbs')
        .then(() => {
          if (state.page === 'adverbs') renderAdverbsPage();
        })
        .catch(() => {});
      return;
    }
    updateAdverbMobileTabs();
    const selection = getAdverbSelection();
    if (!selection) {
      if (els.adverbsSentence) els.adverbsSentence.replaceChildren();
      if (els.adverbsChoices) els.adverbsChoices.replaceChildren();
      if (els.adverbsFeedback) els.adverbsFeedback.replaceChildren();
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
    renderAdverbFeedback();
    renderAdverbDirectory();
  }


  function normalizeMeasureStats(raw) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const total = Math.max(0, Math.floor(Number(source.total) || 0));
    const correct = Math.min(total, Math.max(0, Math.floor(Number(source.correct) || 0)));
    const streak = Math.max(0, Math.floor(Number(source.streak) || 0));
    return {
      correct,
      total,
      streak,
      bestStreak: Math.max(
        streak,
        Math.max(0, Math.floor(Number(source.bestStreak) || 0))
      ),
      updatedAt: Math.max(0, Math.floor(Number(source.updatedAt) || 0)),
    };
  }

  function loadMeasureStats() {
    state.measureStats = normalizeMeasureStats(storeGet(MEASURE_STORAGE_KEY, null));
  }

  function saveMeasureStats() {
    state.measureStats.updatedAt = Date.now();
    storeSet(MEASURE_STORAGE_KEY, state.measureStats);
    if (window.ProgressSync) window.ProgressSync.schedule();
  }

  const measurePinyinCache = new Map();

  function measureSentencePinyin(text) {
    const source = String(text || '');
    if (!source) return '';
    if (measurePinyinCache.has(source)) return measurePinyinCache.get(source);
    const converted = formatPinyinProse(source);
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
      if (!noun) noun = pickMeasureNoun() || api.randomNoun(null);
      state.measureNounZh = noun.zh;
      state.measureQuestion = api.buildQuestion(noun);
      state.measureChoice = null;
      state.measureAnswered = false;
      state.measureQuestionStartedAt = Date.now();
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
    state.measureQuestionStartedAt = Date.now();
    if (options && options.scroll && isMeasureNarrowLayout()) {
      window.scrollTo({ top: 0, left: 0 });
    }
    renderMeasureQuiz();
    renderMeasureNouns();
  }

  function nextMeasureNoun() {
    const api = window.MeasureWords;
    if (!api) return;
    const noun = pickMeasureNoun(state.measureNounZh) || api.randomNoun(state.measureNounZh);
    startMeasureNoun(noun.zh);
  }

  function answerMeasure(zh) {
    if (state.measureAnswered) return;
    const question = getMeasureQuestion();
    const api = window.MeasureWords;
    if (!question || !api) return;
    const result = api.checkAnswer(question, zh);
    const responseMs = Math.max(0, Date.now() - (state.measureQuestionStartedAt || Date.now()));
    recordLearningEvent({
      feature: 'measure',
      skillId: 'measure:' + question.noun.zh,
      label: question.noun.zh + ' · ' + question.noun.en,
      group: 'classifier',
      correct: result.correct,
      difficulty: question.noun.answers.length > 1 ? 4 : 3,
      responseMs,
      detail: zh + ' → ' + question.formal,
    });
    state.measureChoice = zh;
    state.measureAnswered = true;
    state.measureStats.total += 1;
    if (result.correct) {
      state.measureStats.correct += 1;
      state.measureStats.streak += 1;
      if (state.measureStats.streak > (state.measureStats.bestStreak || 0)) {
        state.measureStats.bestStreak = state.measureStats.streak;
      }
    } else {
      state.measureStats.streak = 0;
    }
    saveMeasureStats();
    renderMeasureQuiz();
  }

  function measureDisplayedAnswer(question) {
    if (!question || !state.measureAnswered) return '';
    const api = window.MeasureWords;
    const choice = String(state.measureChoice || '');
    const result = api ? api.checkAnswer(question, choice) : null;
    if (result && result.correct) return choice;
    return question.formal;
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
    appendLookupWords(els.measureSentence, before);
    const shownAnswer = answered ? measureDisplayedAnswer(question) : '';
    const blank = document.createElement('span');
    blank.className = 'measure-blank';
    if (answered) {
      blank.textContent = shownAnswer;
      blank.classList.add('is-correct');
    } else {
      blank.textContent = '';
      blank.classList.add('is-empty');
    }
    els.measureSentence.append(blank);
    appendLookupWords(els.measureSentence, after);

    if (els.measureSentencePinyin) {
      els.measureSentencePinyin.textContent = answered
        ? measureSentencePinyin(
            String(question.sentence || '').replace('{blank}', shownAnswer)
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
      els.measureNounInfo.append(
        zhEl,
        createWordAudioButton(question.noun.zh),
        pinyinEl,
        enEl
      );
    }

    if (els.measureSentenceAudioBtn) {
      els.measureSentenceAudioBtn.classList.toggle('hidden', !answered);
      const sentenceBox = els.measureSentenceAudioBtn.closest(
        '.measure-sentence-box'
      );
      if (sentenceBox) sentenceBox.classList.toggle('has-audio', answered);
    }

    if (els.measureOptions) {
      els.measureOptions.replaceChildren();
      for (const option of question.options) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'measure-option';
        button.dataset.classifier = option.zh;
        button.title = option.en;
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
            'Correct! {word} ({pinyin}) is the most formal choice — meaning: {meaning}.',
            { word: formal.zh, pinyin: formal.pinyin, meaning: formal.en }
          );
        } else if (result.correct) {
          line.textContent = t(
            'Correct! {word} ({pinyin}) is accepted, but the most formal choice is {formal} ({formalPinyin}) — meaning: {formalMeaning}.',
            {
              word: result.chosen.zh,
              pinyin: result.chosen.pinyin,
              formal: formal.zh,
              formalPinyin: formal.pinyin,
              formalMeaning: formal.en,
            }
          );
        } else {
          const chosen = result.chosen;
          line.textContent = t(
            'Not quite. {chosen} ({chosenPinyin}) does not fit here. The correct choice is {formal} ({formalPinyin}) — meaning: {formalMeaning}.',
            {
              chosen: chosen ? chosen.zh : chosenZh,
              chosenPinyin: chosen ? chosen.pinyin : '',
              formal: formal.zh,
              formalPinyin: formal.pinyin,
              formalMeaning: formal.en,
            }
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
        button.addEventListener('click', () => {
          openFloatingDictionary(classifier.zh, {
            pinyin: classifier.pinyin,
            definition: classifier.en,
            measure: true,
          });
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


  function normalizeRadicalStats(raw) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const total = Math.max(0, Math.floor(Number(source.total) || 0));
    const correct = Math.min(total, Math.max(0, Math.floor(Number(source.correct) || 0)));
    const streak = Math.max(0, Math.floor(Number(source.streak) || 0));
    return {
      correct,
      total,
      streak,
      bestStreak: Math.max(
        streak,
        Math.max(0, Math.floor(Number(source.bestStreak) || 0))
      ),
      updatedAt: Math.max(0, Math.floor(Number(source.updatedAt) || 0)),
    };
  }

  function loadRadicalStats() {
    state.radicalStats = normalizeRadicalStats(storeGet(RADICAL_STORAGE_KEY, null));
  }

  function saveRadicalStats() {
    state.radicalStats.updatedAt = Date.now();
    storeSet(RADICAL_STORAGE_KEY, state.radicalStats);
    if (window.ProgressSync) window.ProgressSync.schedule();
  }

  function pickFreshRadicalQuestion(radical, excludeChar) {
    let question = createRadicalQuestion(radical, excludeChar);
    if (!question) return null;
    const recent = state.recentRadicalChars || [];
    if (!recent.includes(question.char)) return question;
    for (let attempt = 0; attempt < 8; attempt++) {
      const alt = createRadicalQuestion(radical, question.char);
      if (!alt) break;
      if (!recent.includes(alt.char)) return alt;
      question = alt;
    }
    return question;
  }

  function pickRadicalTarget(excludeId) {
    const api = window.Radicals;
    if (!api) return null;
    let all = api.listRadicals();
    const decodable = all.filter((radical) => api.hasDecodeExample(radical));
    if (decodable.length) all = decodable;
    const pool = excludeId
      ? all.filter((radical) => radical.id !== excludeId)
      : all;
    const list = pool.length ? pool : all;
    if (!list.length) return null;
    const profileApi = window.LearningProfile;
    if (!profileApi) return list[Math.floor(Math.random() * list.length)];
    const summary = getLearningSummary();
    const now = Date.now();
    const recentMistakes = new Map();
    const events =
      state.learningState && Array.isArray(state.learningState.events)
        ? state.learningState.events.slice(-80)
        : [];
    for (const event of events) {
      if (event.feature !== 'radical' || event.correct) continue;
      recentMistakes.set(
        event.skillId,
        (recentMistakes.get(event.skillId) || 0) + 1
      );
    }
    const weighted = [];
    let total = 0;
    for (const radical of list) {
      const skillId = 'radical:' + radical.id;
      const skill = summary && summary.skillMap.get(skillId);
      const commonBoost =
        0.7 + Math.min(1.3, Math.log10(Math.max(1, radical.examples.length) + 1));
      let weight = skill
        ? profileApi.weightForSkill(skill, now)
        : 1.4 * commonBoost;
      if ((recentMistakes.get(skillId) || 0) >= 2) weight *= 1.6;
      weighted.push([radical, weight]);
      total += weight;
    }
    let roll = Math.random() * total;
    for (const [radical, weight] of weighted) {
      roll -= weight;
      if (roll <= 0) return radical;
    }
    return weighted[weighted.length - 1][0];
  }

  function createRadicalQuestion(radical, excludeChar) {
    const api = window.Radicals;
    if (!api || !radical) return null;
    return api.buildDecodeBoard(radical, excludeChar || null);
  }

  function resetRadicalExerciseState() {
    state.radicalChoice = null;
    state.radicalStep = 'meaning';
    state.radicalMeaningPlaced = null;
    state.radicalSoundPlaced = null;
    state.radicalMistakes = 0;
    state.radicalWrongGlyph = null;
    state.radicalAnswered = false;
    state.radicalCheck = null;
    state.radicalCheckFor = null;
    state.radicalCheckChoice = '';
    state.radicalCheckAnswered = false;
    state.radicalQuestionStartedAt = Date.now();
  }

  function getRadicalQuestion() {
    const api = window.Radicals;
    if (!api) return null;
    if (!state.radicalQuestion) {
      const radical = pickRadicalTarget(null);
      if (!radical) return null;
      state.radicalQuestion = pickFreshRadicalQuestion(radical, null);
      if (!state.radicalQuestion) return null;
      resetRadicalExerciseState();
    }
    return state.radicalQuestion;
  }

  function startRadicalQuestion(options) {
    const api = window.Radicals;
    if (!api) return;
    const opts = options || {};
    const current = state.radicalQuestion;
    let radical = null;
    if (opts.radicalId) {
      radical =
        api.listRadicals().find((item) => item.id === opts.radicalId) || null;
    }
    if (!radical) {
      const excludeId =
        opts.excludeRadicalId != null
          ? opts.excludeRadicalId
          : current
            ? current.radical.id
            : null;
      radical = pickRadicalTarget(excludeId);
    }
    if (!radical) return;
    let question = pickFreshRadicalQuestion(
      radical,
      opts.excludeChar != null ? opts.excludeChar : null
    );
    if (!question && opts.radicalId) {
      const fallback = pickRadicalTarget(radical.id);
      if (fallback) {
        radical = fallback;
        question = pickFreshRadicalQuestion(radical, null);
      }
    }
    if (!question) return;
    state.radicalQuestion = question;
    resetRadicalExerciseState();
    renderRadicalQuiz();
  }

  function nextRadicalQuestion() {
    const current = state.radicalQuestion;
    startRadicalQuestion({
      excludeRadicalId: current ? current.radical.id : null,
    });
  }

  function focusRadical(radicalId) {
    if (!radicalId) return;
    if (!isDataReady('radicals')) {
      ensureData('radicals')
        .then(() => focusRadical(radicalId))
        .catch(() => {});
      return;
    }
    const api = window.Radicals;
    if (!api) return;
    const radical = api.listRadicals().find((item) => item.id === radicalId);
    if (!radical || !api.hasDecodeExample(radical)) {
      showToast(t('No guided decode is available for this radical yet.'));
      return;
    }
    if (state.page !== 'radicals') setPage('radicals');
    state.radicalQuestion = null;
    resetRadicalExerciseState();
    startRadicalQuestion({ radicalId: radical.id });
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  }

  function completeRadicalDecode(question) {
    const radical = question.radical;
    const firstTry = state.radicalMistakes === 0;
    recordLearningEvent({
      feature: 'radical',
      skillId: 'radical:' + radical.id,
      label: radical.glyph + ' · ' + radical.meaning,
      group: 'radical',
      correct: firstTry,
      difficulty: 3,
      responseMs: Math.max(
        0,
        Date.now() - (state.radicalQuestionStartedAt || Date.now())
      ),
      detail:
        question.char +
        ' = ' +
        question.meaningComponent.glyph +
        ' (meaning) + ' +
        question.soundComponent.glyph +
        ' (sound)',
    });
    state.radicalAnswered = true;
    state.radicalStep = 'done';
    state.recentRadicalChars = (state.recentRadicalChars || [])
      .filter((item) => item !== question.char)
      .concat(question.char)
      .slice(-10);
    state.radicalStats.total += 1;
    if (firstTry) {
      state.radicalStats.correct += 1;
      state.radicalStats.streak += 1;
      if (state.radicalStats.streak > (state.radicalStats.bestStreak || 0)) {
        state.radicalStats.bestStreak = state.radicalStats.streak;
      }
    } else {
      state.radicalStats.streak = 0;
    }
    saveRadicalStats();
    renderRadicalQuiz();
    renderRadicalsDirectory();
  }

  function attemptRadicalComponent(glyph) {
    if (state.radicalAnswered) return;
    const question = getRadicalQuestion();
    if (!question) return;
    const choice = String(glyph == null ? '' : glyph);
    if (state.radicalStep === 'meaning') {
      if (choice === question.meaningComponent.glyph) {
        state.radicalMeaningPlaced = choice;
        state.radicalWrongGlyph = null;
        state.radicalStep = 'sound';
        renderRadicalQuiz();
      } else {
        state.radicalMistakes += 1;
        state.radicalWrongGlyph = choice;
        renderRadicalQuiz();
      }
      return;
    }
    if (state.radicalStep === 'sound') {
      if (choice === question.soundComponent.glyph) {
        state.radicalSoundPlaced = choice;
        state.radicalWrongGlyph = null;
        completeRadicalDecode(question);
      } else {
        state.radicalMistakes += 1;
        state.radicalWrongGlyph = choice;
        renderRadicalQuiz();
      }
    }
  }

  function radicalRoleLabel(role) {
    const keys = {
      meaning: 'Meaning',
      form: 'Form',
      sound: 'Sound',
      simplified: 'Simplified',
      deleted: 'Removed',
      other: 'Other',
    };
    return t(keys[role] || 'Other');
  }

  function componentTileInfo(glyph, question) {
    const api = window.Radicals;
    const structure =
      api && question ? api.getStructure(question.char) : null;
    const component = structure
      ? structure.components.find((item) => item.glyph === glyph)
      : null;
    const details = getCharDetails(glyph);
    let pinyin = '';
    let meaning = '';
    if (component) {
      pinyin =
        component.role === 'sound'
          ? component.pinyin || component.detail
          : component.pinyin;
      if (
        component.role === 'meaning' ||
        component.role === 'form' ||
        component.role === 'other'
      ) {
        meaning = component.detail || '';
      }
    }
    if (!pinyin) pinyin = details.pinyin || '';
    const isSound = component && component.role === 'sound';
    pinyin = isSound ? pinyin.trim() : pinyin.split(';')[0].trim();
    if (!meaning) meaning = (details.definition || '').split(';')[0].trim();
    return { glyph, pinyin, meaning };
  }

  function answerRadicalCheck(choice) {
    if (state.radicalCheckAnswered) return;
    state.radicalCheckChoice = String(choice == null ? '' : choice);
    state.radicalCheckAnswered = true;
    renderRadicalQuiz();
  }

  function appendFamilyCheck(container, question) {
    const check = state.radicalCheck;
    if (!check) return;
    const box = document.createElement('div');
    box.className = 'radical-check';
    const head = document.createElement('div');
    head.className = 'radical-check-head';
    const label = document.createElement('span');
    label.className = 'radical-check-label';
    label.textContent = t('Quick check');
    head.append(label);
    box.append(head);
    const prompt = document.createElement('p');
    prompt.className = 'radical-check-prompt';
    if (check.type === 'unseen') {
      prompt.textContent = t('Which meaning field fits {char} ({pinyin})?', {
        char: check.word.char,
        pinyin: check.word.pinyin || '—',
      });
    } else if (check.type === 'swap') {
      prompt.textContent = t('Which character means “{definition}”?', {
        definition: check.word.definition || '—',
      });
    } else if (check.type === 'blind') {
      prompt.textContent = t('Which character also uses {component}?', {
        component: check.component.glyph,
      });
    } else {
      prompt.textContent = t(
        'Which character also shares the sound clue {component} ({readings})?',
        {
          component: check.component.glyph,
          readings: check.component.detail || '—',
        }
      );
    }
    box.append(prompt);
    const options = document.createElement('div');
    options.className =
      'radical-check-options' +
      (check.type === 'unseen' ? ' is-text' : '');
    for (const option of check.options) {
      const value =
        check.type === 'unseen' ? option.label : option.char;
      const button = document.createElement('button');
      button.type = 'button';
      button.className =
        'radical-check-option' + (check.type === 'unseen' ? ' is-text' : '');
      button.dataset.choice = value;
      if (check.type === 'unseen') {
        const text = document.createElement('span');
        text.className = 'radical-check-text';
        text.textContent = option.label;
        button.append(text);
      } else {
        const glyph = document.createElement('b');
        glyph.textContent = option.char;
        const pinyin = document.createElement('span');
        pinyin.className = 'radical-check-pinyin';
        pinyin.textContent = option.pinyin || '';
        button.append(glyph, pinyin);
        if (check.type === 'sound') {
          const definition = document.createElement('span');
          definition.className = 'radical-check-definition';
          definition.textContent = option.definition || '';
          button.append(definition);
        }
      }
      if (state.radicalCheckAnswered) {
        if (value === check.correct) button.classList.add('is-correct');
        if (value === state.radicalCheckChoice && value !== check.correct) {
          button.classList.add('is-wrong');
        }
        button.disabled = true;
        button.setAttribute('aria-disabled', 'true');
      } else {
        button.addEventListener('click', () => answerRadicalCheck(value));
      }
      options.append(button);
    }
    box.append(options);
    if (state.radicalCheckAnswered) {
      const same = state.radicalCheckChoice === check.correct;
      const feedback = document.createElement('p');
      feedback.className =
        'radical-check-feedback ' + (same ? 'is-correct' : 'is-wrong');
      if (check.type === 'unseen') {
        feedback.textContent = t(
          same
            ? 'Yes — {word} belongs to “{field}”.'
            : 'Not quite. {word} belongs to “{field}”.',
          {
            word:
              check.word.char +
              (check.word.definition ? ' (' + check.word.definition + ')' : ''),
            field: check.correct,
          }
        );
      } else if (check.type === 'swap') {
        feedback.textContent = t(
          same
            ? 'Yes — {answer} means “{definition}”.'
            : 'Not quite. {answer} means “{definition}”.',
          {
            answer:
              check.word.char +
              (check.word.pinyin ? ' (' + check.word.pinyin + ')' : ''),
            definition: check.word.definition || '—',
          }
        );
      } else {
        const correctOption = check.options.find(
          (item) => item.char === check.correct
        );
        feedback.textContent = t(
          same
            ? 'Yes — {answer} also uses {component}.'
            : 'Not quite. {answer} also uses {component}.',
          {
            answer:
              check.correct +
              (correctOption && correctOption.definition
                ? ' (' + correctOption.definition + ')'
                : ''),
            component:
              check.component.glyph +
              ' (' +
              (check.component.detail || '—') +
              ')',
          }
        );
      }
      box.append(feedback);
    }
    container.append(box);
  }

  function splitPinyinReadings(value) {
    return String(value || '')
      .split(/[;,/]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function toneSkeleton(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function bestPinyinRhyme(targetPinyin, soundPinyin) {
    const targets = splitPinyinReadings(targetPinyin);
    const sounds = splitPinyinReadings(soundPinyin);
    let best = null;
    for (const target of targets) {
      for (const sound of sounds) {
        const t = toneSkeleton(target);
        const s = toneSkeleton(sound);
        let length = 0;
        while (
          length < Math.min(t.length, s.length) &&
          t[t.length - 1 - length] === s[s.length - 1 - length]
        ) {
          length += 1;
        }
        if (!length) continue;
        if (!best || length > best.length) {
          best = { length, target, sound };
        }
      }
    }
    if (!best) return null;
    return {
      targetPrefix: best.target.slice(0, -best.length),
      targetSuffix: best.target.slice(-best.length),
      soundPrefix: best.sound.slice(0, -best.length),
      soundSuffix: best.sound.slice(-best.length),
    };
  }

  function appendRhymeSegment(container, prefix, suffix) {
    container.append(document.createTextNode(prefix));
    const mark = document.createElement('mark');
    mark.className = 'radical-rhyme-mark';
    mark.textContent = suffix;
    container.append(mark);
  }

  function appendRhymeCompare(wrapper, structure, char) {
    const sound = structure.soundComponents && structure.soundComponents[0];
    if (!sound) return;
    const rhyme = bestPinyinRhyme(
      structure.pinyin,
      sound.pinyin || sound.detail
    );
    if (!rhyme) return;
    const line = document.createElement('p');
    line.className = 'radical-rhyme-line';
    line.append(document.createTextNode(t('Sound match') + ': '));
    const soundSpan = document.createElement('span');
    soundSpan.className = 'radical-rhyme-item is-sound';
    const soundGlyph = document.createElement('b');
    soundGlyph.textContent = sound.glyph;
    const soundReading = document.createElement('span');
    appendRhymeSegment(soundReading, rhyme.soundPrefix, rhyme.soundSuffix);
    soundSpan.append(soundGlyph, document.createTextNode(' '), soundReading);
    const targetSpan = document.createElement('span');
    targetSpan.className = 'radical-rhyme-item is-meaning';
    const targetGlyph = document.createElement('b');
    targetGlyph.textContent = char;
    const targetReading = document.createElement('span');
    appendRhymeSegment(targetReading, rhyme.targetPrefix, rhyme.targetSuffix);
    targetSpan.append(targetGlyph, document.createTextNode(' '), targetReading);
    const arrow = document.createElement('span');
    arrow.className = 'radical-rhyme-arrow';
    arrow.textContent = '→';
    line.append(soundSpan, arrow, targetSpan);
    wrapper.append(line);
  }

  function populateInstantSplit(panel, item) {
    const api = window.Radicals;
    const exampleStructure = api ? api.getStructure(item.char) : null;
    panel.replaceChildren();
    const line = document.createElement('div');
    line.className = 'radical-split-formula';
    const head = document.createElement('b');
    head.textContent = item.char;
    line.append(head);
    if (exampleStructure) {
      const parts = exampleStructure.components.filter(
        (component) => !component.placeholder && component.role !== 'deleted'
      );
      if (parts.length) {
        const eq = document.createElement('span');
        eq.textContent = '=';
        line.append(eq);
        parts.forEach((component, index) => {
          if (index > 0) {
            const plus = document.createElement('span');
            plus.textContent = '+';
            line.append(plus);
          }
          const part = document.createElement('span');
          part.className = 'radical-split-part is-' + component.role;
          const glyph = document.createElement('b');
          glyph.textContent = component.glyph;
          const detail = document.createElement('small');
          detail.textContent =
            component.role === 'sound'
              ? component.pinyin || component.detail || ''
              : component.meaning || component.detail || '';
          part.append(glyph, detail);
          line.append(part);
        });
      }
    }
    if (item.definition) {
      const gloss = document.createElement('span');
      gloss.className = 'radical-split-gloss';
      gloss.textContent = '— ' + item.definition;
      line.append(gloss);
    }
    panel.append(line);
    panel.classList.remove('hidden');
  }

  function radicalHintFor(glyph) {
    const hints = window.RADICAL_HINTS;
    const hint = hints && hints[glyph];
    if (!hint || !hint.icon) return null;
    return hint;
  }

  function appendSlotHint(container, glyph) {
    const hint = radicalHintFor(glyph);
    if (!hint || !container) return;
    const row = document.createElement('span');
    row.className = 'radical-slot-hint';
    row.title =
      t('Radical form') +
      ' · ' +
      (hint.type || '') +
      (hint.era ? ' · ' + hint.era : '');
    const img = document.createElement('img');
    img.src = hint.icon;
    img.alt = '';
    img.loading = 'lazy';
    const pos = document.createElement('span');
    pos.className = 'radical-hint-position';
    pos.textContent = t(hint.position);
    row.append(img, pos);
    container.append(row);
  }

  function appendGenericStructureLogic(wrapper, structure, char) {
    const api = window.Radicals;
    if (!api || !structure) return;
    const semantic = structure.semanticComponents && structure.semanticComponents[0];
    const sound = structure.soundComponents && structure.soundComponents[0];
    if (!semantic || !sound) return;
    const box = document.createElement('div');
    box.className = 'radical-structure-logic';
    const definition = String(structure.definition || getCharDetails(char).definition || '')
      .split(';')[0]
      .trim();
    const detail = semantic.meaning || semantic.detail || '—';
    const meaningLine = document.createElement('p');
    meaningLine.textContent = t(
      'Meaning field: {component} (“{detail}”) gives {char} (“{definition}”) its semantic direction.',
      {
        component: semantic.glyph,
        detail,
        char,
        definition: definition || '—',
      }
    );
    box.append(meaningLine);
    const readings = String(sound.pinyin || sound.detail || '').trim();
    const soundDetails = getCharDetails(sound.glyph);
    const ownMeaning = String(soundDetails.definition || '')
      .split(';')[0]
      .trim();
    const soundLine = document.createElement('p');
    soundLine.textContent = ownMeaning
      ? t(
          'Sound clue: {component} ({readings}) mainly supplies the pronunciation; its own meaning—“{ownMeaning}”—does not have to fit.',
          {
            component: sound.glyph,
            readings: readings || '—',
            ownMeaning,
          }
        )
      : t(
          'Sound clue: {component} ({readings}) mainly supplies the pronunciation.',
          {
            component: sound.glyph,
            readings: readings || '—',
          }
        );
    box.append(soundLine);
    const examples =
      typeof api.getMeaningExamples === 'function'
        ? api.getMeaningExamples(semantic.glyph, char, 4)
        : [];
    if (examples.length) {
      const family = document.createElement('div');
      family.className = 'radical-meaning-family';
      const familyLabel = document.createElement('span');
      familyLabel.className = 'radical-meaning-family-label';
      familyLabel.textContent = t('More with {component} ({detail})', {
        component: semantic.glyph,
        detail,
      });
      family.append(familyLabel);
      const splitPanel = document.createElement('div');
      splitPanel.className = 'radical-meaning-split hidden';
      const showSplit = (item) => populateInstantSplit(splitPanel, item);
      for (const item of examples) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'radical-meaning-example';
        button.title = [item.char, item.pinyin, item.definition]
          .filter(Boolean)
          .join(' · ');
        const glyph = document.createElement('b');
        glyph.textContent = item.char;
        const pinyin = document.createElement('span');
        pinyin.className = 'radical-meaning-example-pinyin';
        pinyin.textContent = item.pinyin || '';
        const meaning = document.createElement('span');
        meaning.className = 'radical-meaning-example-meaning';
        meaning.textContent = item.definition || '';
        button.append(glyph, pinyin, meaning);
        button.addEventListener('click', () => {
          const wasActive = button.classList.contains('is-active');
          family
            .querySelectorAll('.radical-meaning-example.is-active')
            .forEach((node) => node.classList.remove('is-active'));
          if (wasActive) {
            splitPanel.classList.add('hidden');
            return;
          }
          button.classList.add('is-active');
          showSplit(item);
        });
        family.append(button);
      }
      box.append(family, splitPanel);
    }
    wrapper.append(box);
  }

  function appendStructureAnalysis(container, char, radical) {
    const api = window.Radicals;
    if (!api) return;
    const structure = api.getStructure(char);
    if (!structure) return;
    const visible = structure.components.filter(
      (component) => !component.placeholder && component.role !== 'deleted'
    );
    if (!visible.length) return;

    const wrap = document.createElement('div');
    wrap.className = 'radical-structure';
    const head = document.createElement('div');
    head.className = 'radical-structure-head';
    const label = document.createElement('span');
    label.className = 'radical-structure-label';
    label.textContent = t('Structure');
    head.append(label);

    const radicalEntry =
      radical ||
      (structure.radical ? api.getRadical(structure.radical.glyph) : null);
    if (radicalEntry && radicalEntry.variants && radicalEntry.variants.length > 1) {
      const forms = document.createElement('span');
      forms.className = 'radical-structure-forms';
      forms.textContent = t('Radical forms: {forms}', {
        forms: radicalEntry.variants.join(' · '),
      });
      head.append(forms);
    }
    wrap.append(head);

    const formula = document.createElement('div');
    formula.className = 'radical-structure-formula';
    const charEl = document.createElement('span');
    charEl.className = 'radical-structure-char';
    charEl.textContent = char;
    const equal = document.createElement('span');
    equal.className = 'radical-structure-eq';
    equal.textContent = '=';
    formula.append(charEl, equal);

    visible.forEach((component, index) => {
      if (index > 0) {
        const plus = document.createElement('span');
        plus.className = 'radical-structure-plus';
        plus.textContent = '+';
        formula.append(plus);
      }
      const chip = document.createElement('span');
      chip.className =
        'radical-structure-chip is-' + component.role;
      const glyph = document.createElement('b');
      glyph.textContent = component.glyph;
      const role = document.createElement('span');
      role.className = 'radical-structure-role';
      role.textContent = radicalRoleLabel(component.role);
      chip.append(glyph, role);
      const detailText =
        component.role === 'sound'
          ? component.pinyin || component.detail
          : component.meaning || component.detail;
      if (detailText) {
        const detail = document.createElement('span');
        detail.className = 'radical-structure-detail';
        detail.textContent = detailText;
        chip.append(detail);
      }
      if (component.role === 'meaning' || component.role === 'form') {
        const hint = radicalHintFor(component.glyph);
        if (hint) {
          const icon = document.createElement('img');
          icon.className = 'radical-structure-hint-icon';
          icon.src = hint.icon;
          icon.alt = '';
          icon.loading = 'lazy';
          const position = document.createElement('span');
          position.className = 'radical-structure-position';
          position.textContent = t(hint.position);
          chip.append(icon, position);
        }
      }
      if (component.note) chip.title = component.note;
      formula.append(chip);
    });
    wrap.append(formula);
    appendRhymeCompare(wrap, structure, char);

    if (structure.logic) {
      const logic = document.createElement('p');
      logic.className = 'radical-structure-logic';
      logic.textContent = structure.logic;
      wrap.append(logic);
    } else {
      appendGenericStructureLogic(wrap, structure, char);
    }

    const notes = [];
    for (const component of visible) {
      if (component.note && !notes.includes(component.note)) {
        notes.push(component.note);
      }
    }
    if (notes.length) {
      const list = document.createElement('ul');
      list.className = 'radical-structure-notes';
      for (const text of notes.slice(0, 3)) {
        const item = document.createElement('li');
        item.textContent = text;
        list.append(item);
      }
      wrap.append(list);
    }

    if (structure.explanation) {
      const explanation = document.createElement('p');
      explanation.className = 'radical-structure-explanation';
      explanation.textContent = structure.explanation;
      wrap.append(explanation);
    }

    if (structure.mnemonic) {
      const details = document.createElement('details');
      details.className = 'radical-mnemonic';
      const summary = document.createElement('summary');
      summary.textContent = t('Memory hook');
      const hint = document.createElement('p');
      hint.textContent = structure.mnemonic;
      details.append(summary, hint);
      wrap.append(details);
    }

    container.append(wrap);
  }

  function appendRadicalExamples(container, radical) {
    const row = document.createElement('div');
    row.className = 'radical-examples';
    const label = document.createElement('span');
    label.className = 'radical-examples-label';
    label.textContent = t('Examples') + ':';
    row.append(label);
    for (const example of radical.examples.slice(0, 8)) {
      row.append(createLookupWordButton(example, 'radical-example-link'));
    }
    container.append(row);
  }

  function appendHistoricalForms(container, char) {
    const all =
      window.HANZI_HISTORICAL_IMAGES &&
      window.HANZI_HISTORICAL_IMAGES[char];
    if (!all || !all.length) return;
    const order = ['Oracle', 'Bronze', 'Seal', 'Clerical'];
    const typeKeys = {
      Oracle: 'Oracle bone',
      Bronze: 'Bronze',
      Seal: 'Seal',
      Clerical: 'Clerical',
    };
    const wrap = document.createElement('div');
    wrap.className = 'radical-history';
    const head = document.createElement('div');
    head.className = 'radical-history-head';
    const label = document.createElement('span');
    label.className = 'radical-history-label';
    label.textContent = t('Historical forms');
    head.append(label);
    wrap.append(head);
    const groups = document.createElement('div');
    groups.className = 'radical-history-groups';
    wrap.append(groups);
    for (const type of order) {
      const items = all.filter((item) => item.type === type);
      if (!items.length) continue;
      const group = document.createElement('div');
      group.className = 'radical-history-group';
      const typeLabel = document.createElement('span');
      typeLabel.className = 'radical-history-type';
      typeLabel.textContent = t(typeKeys[type] || type);
      const row = document.createElement('div');
      row.className = 'radical-history-row';
      for (const item of items) {
        const figure = document.createElement('figure');
        figure.className = 'radical-history-item';
        const meta = [item.era, item.description, item.source]
          .filter(Boolean)
          .join(' · ');
        figure.title = meta;
        const link = document.createElement('a');
        link.className = 'radical-history-image';
        link.href = item.src;
        link.target = '_blank';
        link.rel = 'noopener';
        link.title = meta;
        const img = document.createElement('img');
        img.src = item.src;
        img.alt =
          t('Historical form of {char}', { char }) +
          ' — ' +
          item.type +
          (item.era ? ' · ' + item.era : '');
        img.loading = 'lazy';
        link.append(img);
        const caption = document.createElement('figcaption');
        caption.textContent = item.era || item.type;
        figure.append(link, caption);
        row.append(figure);
      }
      group.append(typeLabel, row);
      groups.append(group);
    }
    if (!groups.querySelector('.radical-history-group')) return;
    container.append(wrap);
  }

  function appendSoundFamilyBlock(container, soundComponent, currentChar) {
    const api = window.Radicals;
    if (!api || !soundComponent) return;
    const family = api
      .listSoundFamilies()
      .find((item) => item.glyph === soundComponent.glyph);
    if (!family) return;
    const wrap = document.createElement('div');
    wrap.className = 'radical-sound-family';
    const head = document.createElement('div');
    head.className = 'radical-sound-family-head';
    const label = document.createElement('span');
    label.className = 'radical-sound-family-label';
    label.textContent = t('Sound family: {component}', {
      component:
        soundComponent.glyph +
        (soundComponent.pinyin ? ' (' + soundComponent.pinyin + ')' : ''),
    });
    const note = document.createElement('span');
    note.className = 'radical-sound-family-note';
    note.textContent = t('{count} characters share this sound clue.', {
      count: family.chars.length,
    });
    head.append(label, note);
    const chars = document.createElement('div');
    chars.className = 'radical-sound-family-chars';
    const shown = family.chars.slice(0, 10);
    const splitPanel = document.createElement('div');
    splitPanel.className = 'radical-meaning-split radical-sound-split hidden';
    for (const char of shown) {
      const details = getCharDetails(char);
      const button = document.createElement('button');
      button.type = 'button';
      button.className =
        'radical-sound-family-char' +
        (char === currentChar ? ' is-current' : '');
      button.title = [char, details.pinyin, details.definition]
        .filter(Boolean)
        .join(' · ');
      const glyph = document.createElement('b');
      glyph.textContent = char;
      const pinyin = document.createElement('small');
      pinyin.textContent = (details.pinyin || '').split(';')[0].trim();
      button.append(glyph, pinyin);
      button.addEventListener('click', () => {
        const wasActive = button.classList.contains('is-active');
        chars
          .querySelectorAll('.radical-sound-family-char.is-active')
          .forEach((node) => node.classList.remove('is-active'));
        if (wasActive) {
          splitPanel.classList.add('hidden');
          return;
        }
        button.classList.add('is-active');
        populateInstantSplit(splitPanel, {
          char,
          pinyin: details.pinyin || '',
          definition: String(details.definition || '').split(';')[0].trim(),
        });
      });
      chars.append(button);
    }
    if (family.chars.length > shown.length) {
      const more = document.createElement('span');
      more.className = 'sound-family-more';
      more.textContent = '+' + (family.chars.length - shown.length);
      chars.append(more);
    }
    wrap.append(head, chars, splitPanel);
    container.append(wrap);
  }

  function fillRadicalSlot(
    slot,
    valueEl,
    glyph,
    info,
    active,
    filled
  ) {
    if (!slot || !valueEl) return;
    slot.classList.toggle('is-active', active && !filled);
    slot.classList.toggle('is-filled', filled);
    valueEl.replaceChildren();
    if (filled) {
      const glyphEl = document.createElement('b');
      glyphEl.textContent = glyph;
      const text = document.createElement('span');
      text.className = 'radical-slot-component';
      const pinyin = document.createElement('span');
      pinyin.className = 'radical-slot-pinyin';
      pinyin.textContent = info.pinyin || '';
      const meaning = document.createElement('span');
      meaning.className = 'radical-slot-meaning';
      meaning.textContent = info.meaning || '';
      text.append(pinyin, meaning);
      valueEl.append(glyphEl, text);
    } else {
      const placeholder = document.createElement('span');
      placeholder.className = 'radical-slot-placeholder';
      placeholder.textContent = '?';
      valueEl.append(placeholder);
    }
  }

  function renderRadicalQuiz() {
    if (!els.radicalPrompt) return;
    const api = window.Radicals;
    const question = getRadicalQuestion();
    if (!api || !question) return;
    const structure = api.getStructure(question.char);
    const radical = question.radical;
    const details = getCharDetails(question.char);
    const displayDefinition =
      (structure && structure.definition) || details.definition || '';
    const shortGloss = String(displayDefinition).split(';')[0].trim() || '—';
    const displayPinyin =
      (structure && structure.pinyin) || details.pinyin || '';

    if (els.radicalsStats) {
      els.radicalsStats.textContent = t(
        '{correct}/{total} first try · {streak} streak',
        {
          correct: state.radicalStats.correct,
          total: state.radicalStats.total,
          streak: state.radicalStats.streak,
        }
      );
    }

    els.radicalPrompt.replaceChildren();
    const wrap = document.createElement('div');
    wrap.className = 'radical-prompt-char-wrap';
    const context = api.getContext(question.char);
    const contextText = context && context.text ? context.text : question.char;
    const phraseEl = document.createElement('div');
    phraseEl.className = 'radical-prompt-char radical-context-phrase';
    for (const char of Array.from(contextText)) {
      if (char === question.char) {
        const mark = document.createElement('mark');
        mark.className = 'radical-context-target';
        mark.textContent = char;
        phraseEl.append(mark);
      } else {
        phraseEl.append(document.createTextNode(char));
      }
    }
    wrap.append(phraseEl, createWordAudioButton(contextText));
    const info = document.createElement('div');
    info.className = 'radical-prompt-info';
    const pinyinEl = document.createElement('span');
    pinyinEl.className = 'measure-noun-pinyin';
    pinyinEl.textContent = displayPinyin;
    const enEl = document.createElement('span');
    enEl.className = 'measure-noun-en';
    enEl.textContent = shortGloss;
    if (state.radicalAnswered) {
      info.append(pinyinEl, enEl);
      els.radicalPrompt.append(wrap, info);
      if (context && context.source === 'word' && context.definition) {
        const contextInfo = document.createElement('div');
        contextInfo.className = 'radical-prompt-info radical-context-info';
        contextInfo.textContent =
          context.text +
          ' · ' +
          (context.pinyin ? context.pinyin + ' · ' : '') +
          context.definition;
        els.radicalPrompt.append(contextInfo);
      }
    } else {
      els.radicalPrompt.append(wrap);
    }

    const meaningInfo = componentTileInfo(
      question.meaningComponent.glyph,
      question
    );
    const soundInfo = componentTileInfo(
      question.soundComponent.glyph,
      question
    );
    const meaningPlaced = !!state.radicalMeaningPlaced;
    const soundPlaced = !!state.radicalSoundPlaced;
    fillRadicalSlot(
      els.radicalMeaningSlot,
      els.radicalMeaningValue,
      question.meaningComponent.glyph,
      meaningInfo,
      state.radicalStep === 'meaning',
      meaningPlaced
    );
    if (meaningPlaced && els.radicalMeaningValue) {
      appendSlotHint(els.radicalMeaningValue, question.meaningComponent.glyph);
    }
    fillRadicalSlot(
      els.radicalSoundSlot,
      els.radicalSoundValue,
      question.soundComponent.glyph,
      soundInfo,
      state.radicalStep === 'sound',
      soundPlaced
    );

    if (els.radicalOptions) {
      els.radicalOptions.classList.toggle('hidden', state.radicalAnswered);
      els.radicalOptions.replaceChildren();
      for (const tile of question.tiles) {
        const tileInfo = componentTileInfo(tile.glyph, question);
        const used =
          tile.glyph === state.radicalMeaningPlaced ||
          tile.glyph === state.radicalSoundPlaced;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'radical-option is-component radical-tile';
        if (used) button.classList.add('is-used');
        if (!used && state.radicalWrongGlyph === tile.glyph) {
          button.classList.add('is-wrong');
        }
        button.dataset.choice = tile.glyph;
        const glyphEl = document.createElement('span');
        glyphEl.className = 'radical-option-glyph';
        glyphEl.textContent = tile.glyph;
        const pinyinEl = document.createElement('span');
        pinyinEl.className = 'radical-option-pinyin';
        pinyinEl.textContent = tileInfo.pinyin;
        const meaningEl = document.createElement('span');
        meaningEl.className = 'radical-option-meaning';
        meaningEl.textContent = tileInfo.meaning;
        button.append(glyphEl, pinyinEl, meaningEl);
        if (used || state.radicalAnswered) {
          button.disabled = true;
          button.setAttribute('aria-disabled', 'true');
        } else {
          button.addEventListener('click', () =>
            attemptRadicalComponent(tile.glyph)
          );
        }
        els.radicalOptions.append(button);
      }
    }

    if (els.radicalResult) {
      els.radicalResult.replaceChildren();
      if (state.radicalAnswered) {
        if (state.radicalCheckFor !== question.char) {
          state.radicalCheckFor = question.char;
          const checkTypes = ['blind', 'unseen', 'sound', 'swap'];
          const preferredType =
            checkTypes[state.radicalCheckCount % checkTypes.length];
          state.radicalCheckCount += 1;
          state.radicalCheck =
            typeof api.buildFamilyCheck === 'function'
              ? api.buildFamilyCheck(question.char, null, preferredType)
              : null;
          state.radicalCheckChoice = '';
          state.radicalCheckAnswered = false;
        }
        appendStructureAnalysis(els.radicalResult, question.char, radical);
        appendSoundFamilyBlock(
          els.radicalResult,
          question.soundComponent,
          question.char
        );
        appendFamilyCheck(els.radicalResult, question);
        appendHistoricalForms(els.radicalResult, question.char);
        appendRadicalExamples(els.radicalResult, radical);
      }
    }

    if (els.radicalNextBtn) {
      els.radicalNextBtn.disabled = !state.radicalAnswered;
      els.radicalNextBtn.setAttribute(
        'aria-disabled',
        state.radicalAnswered ? 'false' : 'true'
      );
    }
  }

  function renderRadicalsDirectory() {
    if (!els.radicalsDirectory) return;
    const api = window.Radicals;
    if (!api) return;
    if (els.radicalsClearBtn) {
      els.radicalsClearBtn.classList.toggle('hidden', !state.radicalQuery);
    }
    const query = String(state.radicalQuery || '').trim().toLowerCase();
    const all = api.listRadicals();
    const matched = all.filter((radical) => {
      if (!query) return true;
      const haystack = [
        radical.glyph,
        radical.pinyin,
        radical.meaning,
        radical.examples.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
    const visible = matched.slice(0, state.radicalDirectoryVisible);
    const summary = getLearningSummary();
    els.radicalsDirectory.replaceChildren();
    for (const radical of visible) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'radical-card';
      card.dataset.radicalId = radical.id;
      const practiceLabel = t('Practice radical {radical}', {
        radical: radical.glyph + ' — ' + radical.meaning,
      });
      card.title = practiceLabel;
      card.setAttribute('aria-label', practiceLabel);
      card.addEventListener('click', () => focusRadical(radical.id));
      const glyph = document.createElement('span');
      glyph.className = 'radical-card-glyph';
      glyph.textContent = radical.glyph;
      const body = document.createElement('div');
      body.className = 'radical-card-body';
      const head = document.createElement('div');
      head.className = 'radical-card-head';
      const pinyin = document.createElement('span');
      pinyin.className = 'radical-card-pinyin';
      pinyin.textContent = radical.pinyin || '';
      const meaning = document.createElement('span');
      meaning.className = 'radical-card-meaning';
      meaning.textContent = radical.meaning;
      const skill =
        summary && summary.skillMap.get('radical:' + radical.id);
      const status = document.createElement('span');
      status.className =
        'radical-card-status is-' + (skill ? skill.status : 'new');
      status.textContent = skill
        ? learningStatusLabel(skill.status)
        : t('New');
      head.append(pinyin, meaning, status);
      const examples = document.createElement('div');
      examples.className = 'radical-card-examples';
      examples.textContent = radical.examples.slice(0, 8).join(' ');
      body.append(head, examples);
      card.append(glyph, body);
      els.radicalsDirectory.append(card);
    }
    if (els.radicalsDirectoryMeta) {
      els.radicalsDirectoryMeta.textContent = matched.length
        ? t('{shown} of {total} radicals', {
            shown: visible.length,
            total: matched.length,
          })
        : t('No matches');
    }
    if (els.radicalsMoreBtn) {
      els.radicalsMoreBtn.classList.toggle(
        'hidden',
        visible.length >= matched.length
      );
    }
  }

  function renderSoundFamilies() {
    if (!els.soundFamilies) return;
    const api = window.Radicals;
    if (!api) return;
    if (els.soundFamiliesClearBtn) {
      els.soundFamiliesClearBtn.classList.toggle(
        'hidden',
        !state.soundFamilyQuery
      );
    }
    const query = normalizeDictionaryText(state.soundFamilyQuery || '');
    const all = api.listSoundFamilies();
    const matched = all.filter((family) => {
      if (!query) return true;
      const haystack = normalizeDictionaryText(
        [family.glyph, family.pinyin, ...family.chars].join(' ')
      );
      return haystack.includes(query);
    });
    const visible = matched.slice(0, state.soundFamilyVisible);
    els.soundFamilies.replaceChildren();
    for (const family of visible) {
      const card = document.createElement('article');
      card.className = 'sound-family-card';
      const head = document.createElement('div');
      head.className = 'sound-family-head';
      const glyph = document.createElement('button');
      glyph.type = 'button';
      glyph.className = 'sound-family-glyph';
      glyph.textContent = family.glyph;
      const glyphDetails = getCharDetails(family.glyph);
      glyph.title = [family.glyph, family.pinyin, glyphDetails.definition]
        .filter(Boolean)
        .join(' · ');
      glyph.addEventListener('click', () => openFloatingDictionary(family.glyph));
      const info = document.createElement('div');
      info.className = 'sound-family-info';
      const pinyin = document.createElement('span');
      pinyin.className = 'sound-family-pinyin';
      pinyin.textContent = family.pinyin || '';
      const meaning = document.createElement('span');
      meaning.className = 'sound-family-meaning';
      meaning.textContent = (glyphDetails.definition || '').split(';')[0].trim();
      const count = document.createElement('span');
      count.className = 'sound-family-count';
      count.textContent = t('{count} characters', {
        count: family.chars.length,
      });
      info.append(pinyin, meaning, count);
      head.append(glyph, info);

      const chars = document.createElement('div');
      chars.className = 'sound-family-chars';
      const shown = family.chars.slice(0, 10);
      for (const char of shown) {
        const details = getCharDetails(char);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'sound-family-char';
        button.title = [char, details.pinyin, details.definition]
          .filter(Boolean)
          .join(' · ');
        const charGlyph = document.createElement('b');
        charGlyph.textContent = char;
        const charPinyin = document.createElement('small');
        charPinyin.textContent = (details.pinyin || '').split(';')[0].trim();
        button.append(charGlyph, charPinyin);
        button.addEventListener('click', () => openFloatingDictionary(char));
        chars.append(button);
      }
      if (family.chars.length > shown.length) {
        const more = document.createElement('span');
        more.className = 'sound-family-more';
        more.textContent = '+' + (family.chars.length - shown.length);
        chars.append(more);
      }
      card.append(head, chars);
      els.soundFamilies.append(card);
    }
    if (els.soundFamiliesMeta) {
      els.soundFamiliesMeta.textContent = matched.length
        ? t('{shown} of {total} sound families', {
            shown: visible.length,
            total: matched.length,
          })
        : t('No matches');
    }
    if (els.soundFamiliesMoreBtn) {
      els.soundFamiliesMoreBtn.classList.toggle(
        'hidden',
        visible.length >= matched.length
      );
    }
  }

  function renderRadicalsPage() {
    if (!els.radicalsPage) return;
    if (!isDataReady('radicals')) {
      ensureData('radicals')
        .then(() => {
          if (state.page === 'radicals') renderRadicalsPage();
        })
        .catch(() => {});
      return;
    }
    getRadicalQuestion();
    renderRadicalQuiz();
    renderRadicalsDirectory();
    renderSoundFamilies();
  }

  function wubiRoadmapApi() {
    return window.WubiRoadmap || null;
  }

  function wubiRoadmapIsPt() {
    return !!(window.I18N && window.I18N.lang === 'pt-BR');
  }

  function wubiRoadmapLevelTitle(level) {
    return wubiRoadmapIsPt() && level.titlePt ? level.titlePt : level.title;
  }

  function wubiRoadmapLevelDescription(level) {
    return wubiRoadmapIsPt() && level.descriptionPt
      ? level.descriptionPt
      : level.description;
  }

  function wubiRoadmapSubLevelTitle(subLevel) {
    return wubiRoadmapIsPt() && subLevel.titlePt
      ? subLevel.titlePt
      : subLevel.title;
  }

  function loadWubiRoadmapProgress() {
    const api = wubiRoadmapApi();
    if (!api) {
      state.wubiRoadmapProgress = null;
      return;
    }
    state.wubiRoadmapProgress = api.normalizeProgress(
      storeGet(WUBI_ROADMAP_STORAGE_KEY, null)
    );
  }

  function saveWubiRoadmapProgress() {
    if (!state.wubiRoadmapProgress) return;
    storeSet(WUBI_ROADMAP_STORAGE_KEY, state.wubiRoadmapProgress);
  }

  function createWubiRoadmapView() {
    return {
      subLevelId: '',
      queue: [],
      queueIndex: 0,
      item: null,
      itemSubLevelId: '',
      review: false,
      startedAt: 0,
      mistakes: 0,
      firstTry: true,
      classifierCorrect: true,
      answered: false,
      hintLevel: 0,
      hintTimer: null,
      autoTimer: null,
      keyboardVisible: null,
      codeIndex: 0,
      wrongKey: null,
      wrongStructure: null,
      wrongStroke: null,
      step: 'input',
      guideRevealed: false,
      shortIndex: 0,
      shortBuffer: '',
      shortTokens: [],
      textTokens: [],
      textIndex: 0,
      textBuffer: '',
      textCorrectChars: 0,
      textCommittedChars: 0,
      textCurrentMistake: false,
      wrongKeys: [],
      timedStart: 0,
      timedEnd: 0,
      lastResult: null,
    };
  }

  function clearWubiRoadmapTimers(view) {
    if (!view) return;
    if (view.hintTimer) {
      clearTimeout(view.hintTimer);
      view.hintTimer = null;
    }
    if (view.autoTimer) {
      clearTimeout(view.autoTimer);
      view.autoTimer = null;
    }
  }

  function currentWubiRoadmapActive() {
    const api = wubiRoadmapApi();
    const progress = state.wubiRoadmapProgress;
    if (!api || !progress) return null;
    return api.getSubLevel(progress.activeSubLevelId);
  }

  function wubiRoadmapHintsFaded(active, session) {
    if (!active || !active.subLevel || active.subLevel.hintMode !== 'fade') {
      return false;
    }
    const currentIds = new Set(active.subLevel.items.map((item) => item.id));
    const seen = Object.keys(session.distinctItems || {}).filter((id) =>
      currentIds.has(id)
    ).length;
    return seen >= active.subLevel.items.length;
  }

  function wubiRoadmapHintLevel() {
    const view = state.wubiRoadmapView;
    return view ? view.hintLevel || 0 : 0;
  }

  function wubiRoadmapZoneHintAllowed(active, session) {
    if (!active || !active.subLevel) return false;
    const view = state.wubiRoadmapView;
    const level = wubiRoadmapHintLevel();
    if (level > 0) return true;
    if (!active.subLevel.hintsEnabled) return false;
    if (active.subLevel.mode === 'zone') return true;
    if (wubiRoadmapHintsFaded(active, session)) return false;
    return true;
  }

  function wubiRoadmapPrepareQueue(active) {
    const api = wubiRoadmapApi();
    const view = state.wubiRoadmapView;
    if (!api || !view || !active) return;
    view.queue = api.buildQueue(active.subLevel, state.wubiRoadmapProgress);
    view.queueIndex = 0;
  }

  function beginWubiRoadmapSubLevel(active, options) {
    const view = state.wubiRoadmapView;
    clearWubiRoadmapTimers(view);
    view.subLevelId = active.subLevel.id;
    view.item = null;
    view.answered = false;
    view.hintLevel = 0;
    view.wrongKey = null;
    view.wrongStructure = null;
    view.wrongStroke = null;
    view.lastResult = null;
    if (!options || !options.preserveTimed) view.timedStart = 0;
    if (active.subLevel.timed || active.subLevel.items.some((item) => item.timed)) {
      view.timedStart = Date.now();
    }
    wubiRoadmapPrepareQueue(active);
  }

  function loadNextWubiRoadmapItem() {
    const api = wubiRoadmapApi();
    const progress = state.wubiRoadmapProgress;
    const view = state.wubiRoadmapView;
    const active = currentWubiRoadmapActive();
    if (!api || !progress || !view || !active) return;
    clearWubiRoadmapTimers(view);
    if (active.subLevel.timed || active.subLevel.items.some((entry) => entry.timed)) {
      view.timedStart = Date.now();
      view.timedEnd = 0;
    }
    if (!view.queue.length || view.queueIndex >= view.queue.length) {
      view.queue = api.buildQueue(active.subLevel, progress);
      view.queueIndex = 0;
    }
    const entry = view.queue[view.queueIndex++];
    if (!entry) {
      view.item = null;
      return;
    }
    const item = entry.item;
    const subLevel = active.subLevel;
    view.item = item;
    view.itemSubLevelId = entry.subLevelId;
    view.review = Boolean(entry.review);
    view.startedAt = Date.now();
    view.mistakes = 0;
    view.firstTry = true;
    view.classifierCorrect = true;
    view.answered = false;
    view.hintLevel = 0;
    view.codeIndex = 0;
    view.wrongKey = null;
    view.wrongStructure = null;
    view.wrongStroke = null;
    view.guideRevealed = false;
    view.shortIndex = 0;
    view.shortBuffer = '';
    view.shortTokens = api.shortCodeTokens(item);
    view.textTokens = subLevel.mode === 'text' ? api.textTokens(item.text) : [];
    view.textIndex = 0;
    view.textBuffer = '';
    view.textCorrectChars = 0;
    view.textCommittedChars = 0;
    view.textCurrentMistake = false;
    view.wrongKeys = [];
    view.lastResult = null;
    if (subLevel.mode === 'shibiema') view.step = 'structure';
    else view.step = 'input';
    if (subLevel.mode === 'word') {
      view.hintTimer = setTimeout(() => {
        if (
          state.page === 'wubi' &&
          state.wubiRoadmapView === view &&
          view.item === item &&
          !view.answered &&
          view.hintLevel < 1
        ) {
          view.hintLevel = 1;
          renderWubiRoadmap();
        }
      }, 3000);
    }
  }

  function ensureWubiRoadmap() {
    const api = wubiRoadmapApi();
    if (!api) return null;
    if (!state.wubiRoadmapProgress) loadWubiRoadmapProgress();
    const progress = state.wubiRoadmapProgress;
    if (!progress) return null;
    if (!state.wubiRoadmapView) state.wubiRoadmapView = createWubiRoadmapView();
    const view = state.wubiRoadmapView;
    const active = currentWubiRoadmapActive();
    if (!active) return null;
    if (view.subLevelId !== active.subLevel.id) {
      beginWubiRoadmapSubLevel(active);
    }
    if (!view.item) {
      loadNextWubiRoadmapItem();
    }
    return { api, progress, view, active };
  }

  function startWubiRoadmapSubLevel(levelId, subLevelId, options) {
    const api = wubiRoadmapApi();
    if (!api || !state.wubiRoadmapProgress) return;
    const active = api.setActive(state.wubiRoadmapProgress, levelId, subLevelId);
    if (!active) return;
    if (!state.wubiRoadmapView) state.wubiRoadmapView = createWubiRoadmapView();
    beginWubiRoadmapSubLevel(active, options);
    loadNextWubiRoadmapItem();
    saveWubiRoadmapProgress();
    renderWubiRoadmap();
  }

  function currentWubiRoadmapNextLetter() {
    const view = state.wubiRoadmapView;
    const active = currentWubiRoadmapActive();
    if (!view || !view.item || !active) return '';
    const mode = active.subLevel.mode;
    const item = view.item;
    if (mode === 'key' || mode === 'radical') {
      return String(item.key || '').toLowerCase();
    }
    if (mode === 'decompose' || mode === 'word') {
      const code = String(item.code || '').toLowerCase();
      if (!view.answered) return code[view.codeIndex] || '';
    }
    if (mode === 'shibiema' && view.step === 'code') {
      const code = String(item.code || '').toLowerCase();
      return code[view.codeIndex] || '';
    }
    if (mode === 'short_code') {
      const token = view.shortTokens[view.shortIndex];
      if (!token) return '';
      return token.code[view.shortBuffer.length] || '';
    }
    return '';
  }

  function wubiRoadmapHintText() {
    const view = state.wubiRoadmapView;
    const active = currentWubiRoadmapActive();
    const api = wubiRoadmapApi();
    if (!view || !view.item || !active || !api) return '';
    const level = view.hintLevel || 0;
    if (level <= 0) return '';
    const mode = active.subLevel.mode;
    const item = view.item;
    const keyInfo = item.key ? window.Wubi.getKey(item.key) : null;
    const zone = keyInfo ? keyInfo.zoneInfo : null;
    const zoneName = zone ? wubiZoneName(zone) : '';
    if (mode === 'zone') {
      const targetZone = window.Wubi.getZone(item.zone);
      const letters = window.Wubi.listKeys()
        .filter((key) => key.zone === item.zone)
        .map((key) => key.letter)
        .join(' ');
      return t('Zone {zoneCode} · {zh} ({name}, {stroke}). Any of these keys works: {letters}.', {
        zoneCode: targetZone ? targetZone.code : String(item.zone),
        zh: targetZone ? targetZone.zh : '',
        name: targetZone ? wubiZoneName(targetZone) : '',
        stroke: targetZone && targetZone.stroke ? targetZone.stroke : '',
        letters,
      });
    }
    if (mode === 'key' || mode === 'radical') {
      if (!keyInfo) return '';
      if (level === 1) {
        const letters = window.Wubi.listKeys()
          .filter((key) => key.zone === keyInfo.zone)
          .map((key) => key.letter)
          .join(' ');
        return t(
          'Zone clue: {root} belongs to zone {zoneCode} · {zh} ({name}, {stroke}). Try one of these keys: {letters}.',
          {
            root: item.char || item.glyph,
            zoneCode: zone ? zone.code : '',
            zh: zone ? zone.zh : '',
            name: zoneName,
            stroke: zone && zone.stroke ? zone.stroke : '',
            letters,
          }
        );
      }
      return t('Answer: {root} is on key {letter} ({code}) — “{mnemonic}”.', {
        root: item.char || item.glyph,
        letter: keyInfo.letter,
        code: keyInfo.code,
        mnemonic: keyInfo.mnemonic,
      });
    }
    if (mode === 'short_code') {
      const token = view.shortTokens[view.shortIndex];
      if (!token) return '';
      if (level === 1) {
        return t('Short code for {char}: {count} key(s). Next key: {letter}.', {
          char: token.char,
          count: token.code.length,
          letter: token.code[view.shortBuffer.length] || '',
        });
      }
      return t('Answer: {char} → {code} + Space.', {
        char: token.char,
        code: token.code,
      });
    }
    if (mode === 'decompose') {
      const code = String(item.code || '').toLowerCase();
      const part = (item.parts || [])[view.codeIndex];
      if (level === 1) {
        if (!part) return '';
        if (part.recognition) {
          return t('Identification code → key {letter}.', {
            letter: String(part.key || '').toUpperCase(),
          });
        }
        return t('Next root: {glyph} → key {letter}.', {
          glyph: part.glyph,
          letter: String(part.key || '').toUpperCase(),
        });
      }
      return t('Full code: {code}.', { code });
    }
    if (mode === 'shibiema') {
      const structureLabel = t(
        item.structure === 'lr'
          ? 'Left-right'
          : item.structure === 'tb'
            ? 'Top-bottom'
            : 'Mixed / enclosed'
      );
      const strokeLabel = t(
        ['Horizontal', 'Vertical', 'Left-falling', 'Dot / right-falling', 'Folding'][
          Number(item.lastStroke) - 1
        ] || ''
      );
      if (view.step === 'structure') {
        if (level >= 2) {
          return t('Structure: {structure}.', { structure: structureLabel });
        }
        return t('Look at how {char} is arranged: left-right, top-bottom, or mixed/enclosed.', {
          char: item.char,
        });
      }
      if (view.step === 'stroke') {
        if (level >= 2) {
          return t('Last stroke: {stroke} → recognition key {letter}.', {
            stroke: strokeLabel,
            letter: item.recognition,
          });
        }
        return t('Look at the last stroke of {char}: horizontal, vertical, left-falling, dot, or folding.', {
          char: item.char,
        });
      }
      if (level === 1) {
        return t('Recognition key is {letter}.', { letter: item.recognition });
      }
      return t('Full code: {code}.', { code: item.code });
    }
    if (mode === 'word') {
      if (level === 1) {
        const source = (item.rule || [])[view.codeIndex] || '';
        return t('Next key comes from {source} (position {position}).', {
          source,
          position: view.codeIndex + 1,
        });
      }
      return t('Code: {code}.', { code: String(item.code || '').toLowerCase() });
    }
    if (mode === 'text') {
      const token = view.textTokens[view.textIndex];
      if (!token) return '';
      return t('Codes for {char}: {codes}.', {
        char: token.char,
        codes: token.codes.join(', '),
      });
    }
    return '';
  }

  function scheduleWubiRoadmapNext(delay) {
    const view = state.wubiRoadmapView;
    if (!view) return;
    if (view.autoTimer) clearTimeout(view.autoTimer);
    view.autoTimer = setTimeout(() => {
      if (state.page !== 'wubi') return;
      if (state.wubiRoadmapView !== view || !view.answered) return;
      loadNextWubiRoadmapItem();
      renderWubiRoadmap();
    }, delay);
  }

  function registerWubiRoadmapMistake(options) {
    const view = state.wubiRoadmapView;
    if (!view) return;
    const opts = options || {};
    view.mistakes += 1;
    if (opts.typing !== false) view.firstTry = false;
    if (opts.classifier) view.classifierCorrect = false;
    view.hintLevel = Math.max(view.hintLevel, view.mistakes >= 2 ? 2 : 1);
    if (opts.letter) {
      const letter = String(opts.letter).toUpperCase();
      view.wrongKey = letter;
      view.wrongKeys.push(letter);
    }
  }

  function completeWubiRoadmapItem() {
    const api = wubiRoadmapApi();
    const progress = state.wubiRoadmapProgress;
    const view = state.wubiRoadmapView;
    const active = currentWubiRoadmapActive();
    if (!api || !progress || !view || !view.item || !active) return;
    const item = view.item;
    const subLevel = active.subLevel;
    const mode = subLevel.mode;
    const now = Date.now();
    const elapsed = Math.max(0, now - view.startedAt);
    let responseMs = elapsed;
    if (mode === 'key' && item.presses) {
      responseMs = elapsed / Number(item.presses);
    }
    let chars = 1;
    if (mode === 'short_code' && Array.isArray(item.chars)) {
      chars = item.chars.length || 1;
    } else if (mode === 'word') {
      chars =
        Array.from(String(item.text || '')).filter((ch) => api.isHanzi(ch)).length ||
        1;
    } else if (mode === 'text') {
      chars = view.textTokens.length || 1;
    }
    const textCorrectChars =
      mode === 'text'
        ? Math.min(view.textTokens.length, view.textCorrectChars)
        : undefined;
    const outcome = api.recordAttempt(progress, subLevel, {
      itemId: item.id,
      correct: view.firstTry,
      mastered: mode === 'text' ? true : undefined,
      gradedAttempts: mode === 'text' ? view.textTokens.length || 1 : undefined,
      gradedCorrect: mode === 'text' ? textCorrectChars : undefined,
      responseMs,
      chars,
      classifierAttempted: mode === 'shibiema',
      classifierCorrect: mode === 'shibiema' ? view.classifierCorrect : undefined,
      wrongKeys: view.wrongKeys.slice(),
      now,
    });
    view.answered = true;
    view.lastResult = outcome;
    if (mode === 'text' && view.timedStart) {
      view.timedEnd = now;
    }
    clearWubiRoadmapTimers(view);
    saveWubiRoadmapProgress();
    renderWubiRoadmap();
    if (mode !== 'text') {
      scheduleWubiRoadmapNext(outcome.newlyCompleted ? 1600 : 900);
    }
  }

  function registerWubiRoadmapClassify(value) {
    const view = state.wubiRoadmapView;
    const active = currentWubiRoadmapActive();
    if (!view || !view.item || !active || view.answered) return;
    if (active.subLevel.mode !== 'shibiema') return;
    if (view.step === 'structure') {
      if (value === view.item.structure) {
        view.wrongStructure = null;
        view.step = active.subLevel.classifyLastStroke ? 'stroke' : 'code';
        view.codeIndex = 0;
        view.wrongKey = null;
        renderWubiRoadmap();
      } else {
        registerWubiRoadmapMistake({ classifier: true, typing: false });
        view.wrongStructure = value;
        renderWubiRoadmap();
      }
      return;
    }
    if (view.step === 'stroke') {
      if (Number(value) === Number(view.item.lastStroke)) {
        view.wrongStroke = null;
        view.step = 'code';
        view.codeIndex = 0;
        view.wrongKey = null;
        renderWubiRoadmap();
      } else {
        registerWubiRoadmapMistake({ classifier: true, typing: false });
        view.wrongStroke = Number(value);
        renderWubiRoadmap();
      }
    }
  }

  function commitWubiRoadmapTextToken() {
    const view = state.wubiRoadmapView;
    if (!view) return;
    if (!view.textCurrentMistake) view.textCorrectChars += 1;
    view.textCommittedChars += 1;
    view.textCurrentMistake = false;
    view.textBuffer = '';
    view.wrongKey = null;
    view.textIndex += 1;
    if (view.textIndex >= view.textTokens.length) {
      completeWubiRoadmapItem();
    } else {
      renderWubiRoadmap();
    }
  }

  function inputWubiRoadmapLetter(rawLetter) {
    const api = wubiRoadmapApi();
    const view = state.wubiRoadmapView;
    const active = currentWubiRoadmapActive();
    if (!api || !view || !view.item || !active || view.answered) return;
    const letter = String(rawLetter || '').toUpperCase();
    if (!/^[A-Z]$/.test(letter)) return;
    const mode = active.subLevel.mode;
    const item = view.item;
    if (mode === 'zone') {
      const key = window.Wubi && window.Wubi.getKey(letter);
      if (key && Number(key.zone) === Number(item.zone)) {
        view.wrongKey = null;
        completeWubiRoadmapItem();
      } else {
        registerWubiRoadmapMistake({ letter });
        renderWubiRoadmap();
      }
      return;
    }
    if (mode === 'key' || mode === 'radical') {
      const expected = String(item.key || '').toUpperCase();
      if (letter === expected) {
        view.wrongKey = null;
        view.codeIndex += 1;
        const total =
          mode === 'key' && item.presses ? Number(item.presses) : 1;
        if (view.codeIndex >= total) {
          completeWubiRoadmapItem();
        } else {
          renderWubiRoadmap();
        }
      } else {
        registerWubiRoadmapMistake({ letter });
        renderWubiRoadmap();
      }
      return;
    }
    if (mode === 'decompose' || (mode === 'shibiema' && view.step === 'code')) {
      if (mode === 'shibiema' && view.step !== 'code') return;
      const code = String(item.code || '').toLowerCase();
      const expected = code[view.codeIndex] || '';
      if (letter.toLowerCase() === expected) {
        view.wrongKey = null;
        view.codeIndex += 1;
        if (view.codeIndex >= code.length) {
          completeWubiRoadmapItem();
        } else {
          renderWubiRoadmap();
        }
      } else {
        registerWubiRoadmapMistake({ letter });
        if (mode === 'decompose' && view.mistakes >= 2) {
          view.guideRevealed = true;
        }
        renderWubiRoadmap();
      }
      return;
    }
    if (mode === 'short_code') {
      const token = view.shortTokens[view.shortIndex];
      if (!token) return;
      const next = view.shortBuffer + letter.toLowerCase();
      if (token.code.startsWith(next) && next.length <= token.code.length) {
        view.wrongKey = null;
        view.shortBuffer = next;
        renderWubiRoadmap();
      } else {
        registerWubiRoadmapMistake({ letter });
        view.shortBuffer = '';
        renderWubiRoadmap();
      }
      return;
    }
    if (mode === 'word') {
      const code = String(item.code || '').toLowerCase();
      const expected = code[view.codeIndex] || '';
      if (letter.toLowerCase() === expected) {
        view.wrongKey = null;
        view.codeIndex += 1;
        if (view.codeIndex >= code.length) {
          completeWubiRoadmapItem();
        } else {
          renderWubiRoadmap();
        }
      } else {
        registerWubiRoadmapMistake({ letter });
        renderWubiRoadmap();
      }
      return;
    }
    if (mode === 'text') {
      const token = view.textTokens[view.textIndex];
      if (!token) return;
      const next = view.textBuffer + letter.toLowerCase();
      if (token.codes.some((code) => code.startsWith(next))) {
        view.wrongKey = null;
        view.textBuffer = next;
        const exact = token.codes.includes(next);
        const longer = token.codes.some(
          (code) => code.length > next.length && code.startsWith(next)
        );
        if (exact && next.length >= 3 && !longer) {
          commitWubiRoadmapTextToken();
        } else {
          renderWubiRoadmap();
        }
      } else {
        registerWubiRoadmapMistake({ letter });
        view.textCurrentMistake = true;
        view.textBuffer = '';
        renderWubiRoadmap();
      }
    }
  }

  function submitWubiRoadmapSpace() {
    const view = state.wubiRoadmapView;
    const active = currentWubiRoadmapActive();
    if (!view || !view.item || !active || view.answered) return;
    const mode = active.subLevel.mode;
    if (mode === 'short_code') {
      const token = view.shortTokens[view.shortIndex];
      if (!token) return;
      if (view.shortBuffer === token.code) {
        view.shortBuffer = '';
        view.wrongKey = null;
        view.shortIndex += 1;
        if (view.shortIndex >= view.shortTokens.length) {
          completeWubiRoadmapItem();
        } else {
          renderWubiRoadmap();
        }
      } else {
        registerWubiRoadmapMistake();
        view.shortBuffer = '';
        renderWubiRoadmap();
      }
      return;
    }
    if (mode === 'text') {
      const token = view.textTokens[view.textIndex];
      if (!token) return;
      if (token.codes.includes(view.textBuffer)) {
        commitWubiRoadmapTextToken();
      } else {
        registerWubiRoadmapMistake();
        view.textCurrentMistake = true;
        view.textBuffer = '';
        renderWubiRoadmap();
      }
    }
  }

  function nextWubiRoadmapItem() {
    const view = state.wubiRoadmapView;
    if (!view || !view.answered) return;
    loadNextWubiRoadmapItem();
    renderWubiRoadmap();
  }

  function restartWubiRoadmapRound() {
    const api = wubiRoadmapApi();
    const progress = state.wubiRoadmapProgress;
    const active = currentWubiRoadmapActive();
    if (!api || !progress || !active) return;
    api.resetSubLevelSession(progress, active.subLevel.id);
    saveWubiRoadmapProgress();
    if (!state.wubiRoadmapView) state.wubiRoadmapView = createWubiRoadmapView();
    beginWubiRoadmapSubLevel(active);
    loadNextWubiRoadmapItem();
    renderWubiRoadmap();
  }

  function increaseWubiRoadmapHint() {
    const view = state.wubiRoadmapView;
    if (!view || view.answered) return;
    view.hintLevel = Math.min(2, (view.hintLevel || 0) + 1);
    renderWubiRoadmap();
  }

  function toggleWubiRoadmapKeyboard() {
    const view = state.wubiRoadmapView;
    const active = currentWubiRoadmapActive();
    if (!view || !active) return;
    const current =
      view.keyboardVisible != null
        ? view.keyboardVisible
        : active.subLevel.hintsEnabled !== false;
    view.keyboardVisible = !current;
    renderWubiRoadmap();
  }

  function wubiRoadmapStructureLabel(structure) {
    if (structure === 'lr') return t('Left-right');
    if (structure === 'tb') return t('Top-bottom');
    return t('Mixed / enclosed');
  }

  function wubiRoadmapStrokeLabel(stroke) {
    return t(
      ['Horizontal', 'Vertical', 'Left-falling', 'Dot / right-falling', 'Folding'][
        Number(stroke) - 1
      ] || ''
    );
  }

  function wubiRoadmapMasteryLabel(key) {
    if (key === 'accuracy') return t('Accuracy');
    if (key === 'streakOrRounds') return t('Streak or rounds');
    if (key === 'avgResponseMs') return t('Avg response');
    if (key === 'cpm') return t('Speed');
    if (key === 'classifierAccuracy') return t('Classifier');
    if (key === 'requiredItems') return t('Items mastered');
    return key;
  }

  function wubiRoadmapMasteryValue(check) {
    const value = Number(check.value) || 0;
    const target = Number(check.target) || 0;
    if (check.key === 'accuracy' || check.key === 'classifierAccuracy') {
      return Math.round(value * 100) + '% / ' + Math.round(target * 100) + '%';
    }
    if (check.key === 'avgResponseMs') {
      return (value / 1000).toFixed(1) + 's / ' + (target / 1000).toFixed(1) + 's';
    }
    if (check.key === 'cpm') {
      return Math.round(value) + ' / ' + Math.round(target) + ' CPM';
    }
    if (check.key === 'requiredItems') {
      return Math.round(value) + ' / ' + Math.round(target);
    }
    if (check.key === 'streakOrRounds') {
      const parts = [];
      if (check.requiredStreak) {
        parts.push(
          Math.min(check.streak, check.requiredStreak) +
            '/' +
            check.requiredStreak
        );
      }
      if (check.requiredRounds) {
        parts.push(
          Math.min(check.rounds, check.requiredRounds) +
            '/' +
            check.requiredRounds
        );
      }
      return parts.join(' · ') || Math.round(value) + ' / ' + Math.round(target);
    }
    return String(value) + ' / ' + String(target);
  }

  function renderWubiRoadmapLevels(progress, activeLevelId) {
    const api = wubiRoadmapApi();
    if (!els.wubiRoadmapLevels || !api) return;
    els.wubiRoadmapLevels.replaceChildren();
    for (const level of api.listLevels()) {
      const unlocked = api.isLevelUnlocked(progress, level.id);
      const complete = api.isLevelComplete(progress, level.id);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'wubi-roadmap-level';
      button.dataset.wubiRoadmapLevel = String(level.id);
      button.dataset.i18nAriaLabel = '';
      button.setAttribute('role', 'tab');
      const active = Number(level.id) === Number(activeLevelId);
      button.classList.toggle('is-active', active);
      button.classList.toggle('is-locked', !unlocked);
      button.classList.toggle('is-complete', complete);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      button.disabled = !unlocked;
      const number = document.createElement('span');
      number.className = 'wubi-roadmap-level-number';
      number.textContent = t('Level {number}', { number: level.id });
      const title = document.createElement('span');
      title.className = 'wubi-roadmap-level-title';
      title.textContent = wubiRoadmapLevelTitle(level);
      const stateLabel = document.createElement('span');
      stateLabel.className = 'wubi-roadmap-level-state';
      stateLabel.textContent = complete
        ? t('Mastered')
        : unlocked
          ? t('Open')
          : t('Locked');
      button.append(number, title, stateLabel);
      els.wubiRoadmapLevels.append(button);
    }
  }

  function renderWubiRoadmapSubLevels(progress, level) {
    const api = wubiRoadmapApi();
    if (!els.wubiRoadmapSubLevels || !api || !level) return;
    els.wubiRoadmapSubLevels.replaceChildren();
    const activeId = progress.activeSubLevelId;
    for (const subLevel of level.subLevels) {
      const complete = api.isSubLevelComplete(progress, subLevel.id);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'wubi-roadmap-sublevel';
      button.dataset.wubiRoadmapSublevel = subLevel.id;
      button.setAttribute('role', 'tab');
      const active = subLevel.id === activeId;
      button.classList.toggle('is-active', active);
      button.classList.toggle('is-complete', complete);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      const idEl = document.createElement('span');
      idEl.className = 'wubi-roadmap-sublevel-id';
      idEl.textContent = subLevel.id;
      const titleEl = document.createElement('span');
      titleEl.className = 'wubi-roadmap-sublevel-title';
      titleEl.textContent = wubiRoadmapSubLevelTitle(subLevel);
      const mark = document.createElement('span');
      mark.className = 'wubi-roadmap-sublevel-state';
      mark.textContent = complete ? t('Mastered') : active ? t('Practising') : '';
      button.append(idEl, titleEl, mark);
      els.wubiRoadmapSubLevels.append(button);
    }
  }

  function renderWubiRoadmapMastery(active, progress) {
    const api = wubiRoadmapApi();
    if (!els.wubiRoadmapMastery || !api || !active) return;
    const session = api.peekSessionStats(progress, active.subLevel.id);
    const evaluation = api.evaluateMastery(active.subLevel, session);
    els.wubiRoadmapMastery.replaceChildren();
    const summary = document.createElement('div');
    summary.className = 'wubi-roadmap-mastery-stats';
    const accuracy = Math.round(evaluation.metrics.accuracy * 100);
    const cpm = Math.round(evaluation.metrics.cpm);
    const avg = (evaluation.metrics.avgResponseMs / 1000).toFixed(1);
    summary.textContent = t(
      'Session: {correct}/{attempts} correct · {accuracy}% accuracy · {avg}s avg · {cpm} CPM',
      {
        correct: evaluation.metrics.correct,
        attempts: evaluation.metrics.attempts,
        accuracy,
        avg,
        cpm,
      }
    );
    const list = document.createElement('ul');
    list.className = 'wubi-roadmap-checks';
    for (const check of evaluation.checks) {
      const item = document.createElement('li');
      item.className = 'wubi-roadmap-check';
      item.classList.toggle('is-passed', check.passed);
      const label = document.createElement('span');
      label.className = 'wubi-roadmap-check-label';
      label.textContent = wubiRoadmapMasteryLabel(check.key);
      const value = document.createElement('span');
      value.className = 'wubi-roadmap-check-value';
      value.textContent = wubiRoadmapMasteryValue(check);
      item.append(label, value);
      list.append(item);
    }
    const status = document.createElement('p');
    status.className = 'wubi-roadmap-mastery-status';
    const complete = api.isSubLevelComplete(progress, active.subLevel.id);
    status.textContent = complete
      ? t('Sublevel mastered')
      : evaluation.passed
        ? t('Mastery reached')
        : t('Keep practising this sublevel');
    els.wubiRoadmapMastery.append(summary, list, status);
  }

  function renderWubiRoadmapInfo(active) {
    if (!els.wubiRoadmapInfo || !active) return;
    els.wubiRoadmapInfo.replaceChildren();
    const title = document.createElement('h3');
    title.className = 'wubi-roadmap-info-title';
    title.textContent = wubiRoadmapLevelTitle(active.level);
    const description = document.createElement('p');
    description.className = 'wubi-roadmap-info-description';
    description.textContent = wubiRoadmapLevelDescription(active.level);
    const sub = document.createElement('p');
    sub.className = 'wubi-roadmap-info-sublevel';
    sub.textContent =
      active.subLevel.id + ' · ' + wubiRoadmapSubLevelTitle(active.subLevel);
    els.wubiRoadmapInfo.append(title, description, sub);
  }

  function appendWubiRoadmapSlots(container, code, filled, options) {
    const opts = options || {};
    const wrap = document.createElement('div');
    wrap.className = 'wubi-roadmap-slots';
    const length = opts.length != null ? opts.length : code.length;
    for (let i = 0; i < length; i++) {
      const slot = document.createElement('span');
      slot.className = 'wubi-roadmap-slot';
      if (i < filled) {
        slot.classList.add('is-filled');
        slot.textContent = String(code[i] || '').toUpperCase();
      }
      wrap.append(slot);
    }
    if (opts.space) {
      const space = document.createElement('span');
      space.className = 'wubi-roadmap-slot wubi-roadmap-space-slot';
      space.textContent = t('Space');
      wrap.append(space);
    }
    container.append(wrap);
  }

  function renderWubiRoadmapPrompt(api, progress, active, view) {
    if (!els.wubiRoadmapPrompt) return;
    els.wubiRoadmapPrompt.replaceChildren();
    const subLevel = active.subLevel;
    const mode = subLevel.mode;
    const item = view.item;
    if (!item) return;
    const session = api.peekSessionStats(progress, subLevel.id);
    const hintLevel = view.hintLevel || 0;
    const label = document.createElement('span');
    label.className = 'wubi-prompt-label';
    const glyph = document.createElement('span');
    glyph.className = 'wubi-prompt-glyph';
    const meta = document.createElement('div');
    meta.className = 'wubi-roadmap-prompt-meta';

    if (mode === 'zone') {
      label.textContent = t('Click or press any key in the zone of this stroke.');
      glyph.textContent = item.glyph;
      els.wubiRoadmapPrompt.append(label, glyph);
    } else if (mode === 'key') {
      label.textContent =
        item.phase === 'name'
          ? t('Type the key-name code four times.')
          : t('Press the key that holds this key-name character.');
      glyph.textContent = item.char;
      els.wubiRoadmapPrompt.append(label, glyph);
      const code = Array(item.presses || 1).fill(String(item.key || '')).join('');
      appendWubiRoadmapSlots(els.wubiRoadmapPrompt, code, view.codeIndex, {
        length: item.presses || 1,
      });
    } else if (mode === 'radical') {
      label.textContent = t('Press the key that holds this root.');
      glyph.textContent = item.glyph;
      els.wubiRoadmapPrompt.append(label, glyph);
      if (view.review) {
        const review = document.createElement('span');
        review.className = 'wubi-roadmap-review-tag';
        review.textContent = t('Spaced review');
        meta.append(review);
      }
    } else if (mode === 'short_code') {
      if (item.chars && item.chars.length > 1) {
        label.textContent = t('Type each character with its short code, then Space.');
        const phrase = document.createElement('div');
        phrase.className = 'wubi-roadmap-phrase';
        item.chars.forEach((char, index) => {
          const span = document.createElement('span');
          span.className = 'wubi-roadmap-phrase-char';
          if (index === view.shortIndex) span.classList.add('is-current');
          if (index < view.shortIndex) span.classList.add('is-done');
          span.textContent = char;
          phrase.append(span);
        });
        els.wubiRoadmapPrompt.append(label, phrase);
        const token = view.shortTokens[view.shortIndex];
        if (token) {
          const tokenMeta = document.createElement('span');
          tokenMeta.className = 'wubi-roadmap-token-meta';
          tokenMeta.textContent = t('Character {current} of {total}', {
            current: view.shortIndex + 1,
            total: item.chars.length,
          });
          els.wubiRoadmapPrompt.append(tokenMeta);
          appendWubiRoadmapSlots(
            els.wubiRoadmapPrompt,
            token.code,
            view.shortBuffer.length,
            { length: token.code.length, space: true }
          );
        }
      } else {
        label.textContent = t('Type the short code, then Space.');
        glyph.textContent = item.char || (item.chars && item.chars[0]) || '';
        els.wubiRoadmapPrompt.append(label, glyph);
        const token = view.shortTokens[view.shortIndex];
        if (token) {
          appendWubiRoadmapSlots(
            els.wubiRoadmapPrompt,
            token.code,
            view.shortBuffer.length,
            { length: token.code.length, space: true }
          );
          if (item.fullCodes && item.fullCodes[0]) {
            const fullMeta = document.createElement('span');
            fullMeta.className = 'wubi-roadmap-token-meta';
            fullMeta.textContent =
              view.hintLevel >= 2
                ? t('Full code: {code}', {
                    code: String(item.fullCodes[0]).toUpperCase(),
                  })
                : '';
            if (fullMeta.textContent) els.wubiRoadmapPrompt.append(fullMeta);
          }
        }
      }
      if (view.review) {
        const review = document.createElement('span');
        review.className = 'wubi-roadmap-review-tag';
        review.textContent = t('Spaced review');
        meta.append(review);
      }
    } else if (mode === 'decompose') {
      const guided =
        subLevel.guided ||
        view.guideRevealed ||
        view.hintLevel >= 2;
      label.textContent = guided
        ? t('Follow the highlighted root and type its key.')
        : t('Type the Wubi code using the first, second, third and last root rule.');
      glyph.textContent = item.char;
      els.wubiRoadmapPrompt.append(label, glyph);
      const parts = document.createElement('div');
      parts.className = 'wubi-roadmap-parts';
      const code = String(item.code || '').toLowerCase();
      (item.parts || []).forEach((part, index) => {
        const chip = document.createElement('span');
        chip.className = 'wubi-roadmap-part';
        if (guided) {
          if (index < view.codeIndex) chip.classList.add('is-done');
          if (index === view.codeIndex) chip.classList.add('is-current');
          chip.textContent = part.recognition
            ? t('Identification code')
            : part.glyph;
          if (part.recognition) chip.classList.add('is-recognition');
          const keyTag = document.createElement('small');
          keyTag.textContent = String(part.key || '').toUpperCase();
          chip.append(keyTag);
        } else {
          chip.textContent = index < view.codeIndex ? '·' : '?';
          if (index < view.codeIndex) chip.classList.add('is-done');
        }
        parts.append(chip);
      });
      els.wubiRoadmapPrompt.append(parts);
      appendWubiRoadmapSlots(
        els.wubiRoadmapPrompt,
        code,
        view.codeIndex,
        { length: code.length }
      );
    } else if (mode === 'shibiema') {
      label.textContent =
        view.step === 'structure'
          ? t('Classify the structure of {char}.', { char: item.char })
          : view.step === 'stroke'
            ? t('Choose the last stroke of {char}.', { char: item.char })
            : t('Type the full Wubi code for {char}.', { char: item.char });
      glyph.textContent = item.char;
      els.wubiRoadmapPrompt.append(label, glyph);
      if (view.step === 'code') {
        if (!subLevel.classifyLastStroke) {
          const structureLine = document.createElement('span');
          structureLine.className = 'wubi-roadmap-token-meta';
          structureLine.textContent = t('Structure: {structure}', {
            structure: wubiRoadmapStructureLabel(item.structure),
          });
          els.wubiRoadmapPrompt.append(structureLine);
        } else {
          const summaryLine = document.createElement('span');
          summaryLine.className = 'wubi-roadmap-token-meta';
          summaryLine.textContent =
            t('Structure: {structure}', {
              structure: wubiRoadmapStructureLabel(item.structure),
            }) +
            ' · ' +
            t('Last stroke: {stroke}', {
              stroke: wubiRoadmapStrokeLabel(item.lastStroke),
            });
          els.wubiRoadmapPrompt.append(summaryLine);
        }
        const code = String(item.code || '').toLowerCase();
        appendWubiRoadmapSlots(els.wubiRoadmapPrompt, code, view.codeIndex, {
          length: code.length,
        });
      }
    } else if (mode === 'word') {
      label.textContent = t(
        'Type the four-key phrase code. A hint appears if you pause.'
      );
      const word = document.createElement('div');
      word.className = 'wubi-roadmap-word';
      word.textContent = item.text;
      els.wubiRoadmapPrompt.append(label, word);
      const code = String(item.code || '').toLowerCase();
      appendWubiRoadmapSlots(els.wubiRoadmapPrompt, code, view.codeIndex, {
        length: code.length,
      });
      if (view.hintLevel >= 1) {
        const rule = (item.rule || [])[view.codeIndex] || '';
        const ruleLine = document.createElement('span');
        ruleLine.className = 'wubi-roadmap-token-meta';
        ruleLine.textContent = t('Next key comes from {source} (position {position}).', {
          source: rule,
          position: view.codeIndex + 1,
        });
        els.wubiRoadmapPrompt.append(ruleLine);
      }
    } else if (mode === 'text') {
      label.textContent = t(
        'Type the code for the highlighted character, then Space.'
      );
      const passage = document.createElement('div');
      passage.className = 'wubi-roadmap-passage';
      const chars = Array.from(String(item.text || ''));
      let tokenCursor = 0;
      chars.forEach((char) => {
        const span = document.createElement('span');
        span.className = 'wubi-roadmap-passage-char';
        span.textContent = char;
        if (api.isHanzi(char)) {
          const index = tokenCursor++;
          if (index < view.textIndex) span.classList.add('is-done');
          else if (index === view.textIndex) span.classList.add('is-current');
        } else {
          span.classList.add('is-punctuation');
        }
        passage.append(span);
      });
      els.wubiRoadmapPrompt.append(label, passage);
      if (item.timed) {
        const timer = document.createElement('span');
        timer.id = 'wubiRoadmapTimer';
        timer.className = 'wubi-roadmap-timer';
        timer.textContent = '00:00';
        els.wubiRoadmapPrompt.append(timer);
      }
      const token = view.textTokens[view.textIndex];
      if (token) {
        const buffer = document.createElement('div');
        buffer.className = 'wubi-roadmap-text-buffer';
        buffer.textContent = view.textBuffer.toUpperCase();
        els.wubiRoadmapPrompt.append(buffer);
      }
    }

    if (meta.childNodes.length) els.wubiRoadmapPrompt.append(meta);
  }

  function renderWubiRoadmapChoices(active, view) {
    if (!els.wubiRoadmapChoices) return;
    els.wubiRoadmapChoices.replaceChildren();
    const show =
      active.subLevel.mode === 'shibiema' &&
      !view.answered &&
      (view.step === 'structure' || view.step === 'stroke');
    els.wubiRoadmapChoices.classList.toggle('hidden', !show);
    if (!show || !view.item) return;
    const reveal = (view.hintLevel || 0) >= 2;
    if (view.step === 'structure') {
      const options = [
        ['lr', t('Left-right')],
        ['tb', t('Top-bottom')],
        ['mixed', t('Mixed / enclosed')],
      ];
      options.forEach(([value, text], index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'wubi-option wubi-roadmap-choice';
        button.dataset.wubiRoadmapStructure = value;
        button.textContent = text;
        if (view.wrongStructure === value) button.classList.add('is-wrong');
        if (reveal && value === view.item.structure) {
          button.classList.add('is-answer-hinted');
        }
        button.addEventListener('click', () =>
          registerWubiRoadmapClassify(value)
        );
        els.wubiRoadmapChoices.append(button);
        if (index === 0) button.dataset.index = '1';
        else button.dataset.index = String(index + 1);
      });
    } else {
      [1, 2, 3, 4, 5].forEach((value) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'wubi-option wubi-roadmap-choice';
        button.dataset.wubiRoadmapStroke = String(value);
        button.dataset.index = String(value);
        button.textContent = wubiRoadmapStrokeLabel(value);
        if (Number(view.wrongStroke) === value) {
          button.classList.add('is-wrong');
        }
        if (reveal && Number(view.item.lastStroke) === value) {
          button.classList.add('is-answer-hinted');
        }
        button.addEventListener('click', () =>
          registerWubiRoadmapClassify(value)
        );
        els.wubiRoadmapChoices.append(button);
      });
    }
  }

  function renderWubiRoadmapKeyboard(active, view, progress) {
    if (!els.wubiRoadmapKeyboard) return;
    const api = wubiRoadmapApi();
    if (!api) return;
    const subLevel = active.subLevel;
    const visible =
      view.keyboardVisible != null
        ? view.keyboardVisible
        : subLevel.hintsEnabled !== false;
    if (els.wubiRoadmapKeyboardWrap) {
      els.wubiRoadmapKeyboardWrap.classList.toggle('hidden', !visible);
    }
    if (!visible) return;
    const mode = subLevel.mode;
    const session = api.peekSessionStats(progress, subLevel.id);
    const hintsAllowed = wubiRoadmapZoneHintAllowed(active, session);
    const hintLevel = view.hintLevel || 0;
    const nextLetter = currentWubiRoadmapNextLetter();
    const expectedZone =
      view.item && view.item.zone != null
        ? Number(view.item.zone)
        : view.item && view.item.key
          ? (window.Wubi.getKey(view.item.key) || {}).zone
          : null;
    els.wubiRoadmapKeyboard.replaceChildren();
    els.wubiRoadmapKeyboard.classList.toggle(
      'is-zone-colored',
      !view.answered &&
        (mode === 'zone' ||
          ((mode === 'key' || mode === 'radical') && hintsAllowed))
    );
    for (const rowLetters of window.Wubi.rows()) {
      const rowEl = document.createElement('div');
      rowEl.className = 'wubi-keyboard-row';
      for (const letter of rowLetters) {
        if (letter === 'Z') {
          const universal = document.createElement('button');
          universal.type = 'button';
          universal.className = 'wubi-key is-universal';
          universal.disabled = true;
          universal.setAttribute('aria-disabled', 'true');
          universal.setAttribute('aria-label', t('Universal learning key'));
          const letterEl = document.createElement('span');
          letterEl.className = 'wubi-key-letter';
          letterEl.textContent = 'Z';
          const subEl = document.createElement('span');
          subEl.className = 'wubi-key-code';
          subEl.textContent = t('Universal');
          universal.append(letterEl, subEl);
          rowEl.append(universal);
          continue;
        }
        const key = window.Wubi.getKey(letter);
        if (!key) continue;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'wubi-key wubi-zone-' + key.zone;
        button.dataset.letter = letter;
        if (
          !view.answered &&
          hintsAllowed &&
          expectedZone != null &&
          Number(expectedZone) === Number(key.zone)
        ) {
          button.classList.add('is-zone-hinted');
        }
        if (
          !view.answered &&
          ((mode === 'key' || mode === 'radical') &&
            letter.toLowerCase() === String(view.item.key || '').toLowerCase() ||
            mode === 'zone' &&
              Number(key.zone) === Number(view.item.zone))
        ) {
          if (hintLevel >= 2) button.classList.add('is-answer-hinted');
        } else if (
          !view.answered &&
          hintLevel >= 2 &&
          nextLetter &&
          letter.toLowerCase() === nextLetter
        ) {
          button.classList.add('is-answer-hinted');
        }
        if (
          view.answered &&
          ((mode === 'key' || mode === 'radical') &&
            letter.toLowerCase() === String(view.item.key || '').toLowerCase() ||
            mode === 'zone' && Number(key.zone) === Number(view.item.zone))
        ) {
          button.classList.add('is-correct');
        }
        if (view.wrongKey === letter) button.classList.add('is-wrong');
        const letterEl = document.createElement('span');
        letterEl.className = 'wubi-key-letter';
        letterEl.textContent = letter;
        const codeEl = document.createElement('span');
        codeEl.className = 'wubi-key-code';
        codeEl.textContent = key.code;
        button.append(letterEl, codeEl);
        button.setAttribute(
          'aria-label',
          key.letter + ' · ' + key.code
        );
        if (view.answered) {
          button.disabled = true;
          button.setAttribute('aria-disabled', 'true');
        } else {
          button.addEventListener('click', () =>
            inputWubiRoadmapLetter(letter)
          );
        }
        rowEl.append(button);
      }
      els.wubiRoadmapKeyboard.append(rowEl);
    }
    if (mode === 'short_code' || mode === 'text') {
      const rowEl = document.createElement('div');
      rowEl.className = 'wubi-keyboard-row wubi-roadmap-space-row';
      const space = document.createElement('button');
      space.type = 'button';
      space.className = 'wubi-key wubi-roadmap-space-key';
      space.textContent = t('Space');
      if (view.answered) {
        space.disabled = true;
      } else {
        space.addEventListener('click', submitWubiRoadmapSpace);
      }
      rowEl.append(space);
      els.wubiRoadmapKeyboard.append(rowEl);
    }
  }

  function renderWubiRoadmapFeedback(api, progress, active, view) {
    if (!els.wubiRoadmapResult) return;
    els.wubiRoadmapResult.replaceChildren();
    const subLevel = active.subLevel;
    const item = view.item;
    if (!item) return;
    if (view.answered) {
      const session = api.peekSessionStats(progress, subLevel.id);
      const evaluation = api.evaluateMastery(subLevel, session);
      const card = document.createElement('div');
      card.className = 'wubi-result-card';
      const title = document.createElement('p');
      title.className = 'wubi-result-title';
      const mode = subLevel.mode;
      if (mode === 'zone') {
        title.textContent = t('Correct — {glyph} belongs to zone {zone}.', {
          glyph: item.glyph,
          zone: item.zone,
        });
      } else if (mode === 'key' || mode === 'radical') {
        title.textContent = t('Correct — {char} is on key {letter}.', {
          char: item.char || item.glyph,
          letter: item.key,
        });
      } else if (mode === 'short_code') {
        const label = item.text || item.char || '';
        const code = (item.codes || (item.code ? [item.code] : [])).join(' ');
        title.textContent = t('Correct — {text} = {code}.', {
          text: label,
          code: code.toUpperCase(),
        });
      } else if (mode === 'decompose') {
        title.textContent = t('Correct — {char} = {code}.', {
          char: item.char,
          code: String(item.code || '').toUpperCase(),
        });
      } else if (mode === 'shibiema') {
        title.textContent = t('Correct — {char} = {code}.', {
          char: item.char,
          code: String(item.code || '').toUpperCase(),
        });
      } else if (mode === 'word') {
        title.textContent = t('Correct — {word} = {code}.', {
          word: item.text,
          code: String(item.code || '').toUpperCase(),
        });
      } else if (mode === 'text') {
        title.textContent = t('Passage complete — {chars} characters.', {
          chars: view.textTokens.length,
        });
      }
      card.append(title);
      if (mode === 'shibiema') {
        const detail = document.createElement('p');
        detail.className = 'wubi-result-zone';
        detail.textContent =
          t('Structure: {structure}', {
            structure: wubiRoadmapStructureLabel(item.structure),
          }) +
          ' · ' +
          t('Last stroke: {stroke}', {
            stroke: wubiRoadmapStrokeLabel(item.lastStroke),
          }) +
          ' · ' +
          t('Recognition key: {letter}', { letter: item.recognition });
        card.append(detail);
      }
      if (mode === 'decompose' && item.parts) {
        const parts = document.createElement('p');
        parts.className = 'wubi-result-roots';
        parts.textContent = item.parts
          .map((part) => (part.recognition ? t('Identification code') : part.glyph))
          .join(' · ');
        card.append(parts);
      }
      if (subLevel.mode === 'text') {
        const stats = document.createElement('p');
        stats.className = 'wubi-result-zone';
        stats.textContent = t(
          'Accuracy {accuracy}% · {cpm} CPM · top error keys: {errors}',
          {
            accuracy: Math.round(evaluation.metrics.accuracy * 100),
            cpm: Math.round(evaluation.metrics.cpm),
            errors:
              api
                .topErrorKeys(progress, subLevel.id, 5)
                .map((entry) => entry.key + ' (' + entry.count + ')')
                .join(', ') || t('none'),
          }
        );
        card.append(stats);
      }
      if (view.lastResult && view.lastResult.newlyCompleted) {
        const complete = document.createElement('p');
        complete.className = 'wubi-result-mnemonic';
        complete.textContent = t('Sublevel mastered');
        card.append(complete);
      }
      els.wubiRoadmapResult.append(card);
      return;
    }
    if (view.mistakes > 0) {
      const wrong = document.createElement('p');
      wrong.className = 'wubi-result-wrong';
      if (active.subLevel.mode === 'shibiema' && view.step === 'structure') {
        wrong.textContent = t('Not quite. Classify {char} again.', {
          char: item.char,
        });
      } else if (active.subLevel.mode === 'shibiema' && view.step === 'stroke') {
        wrong.textContent = t('Not quite. Choose the last stroke of {char} again.', {
          char: item.char,
        });
      } else if (active.subLevel.mode === 'short_code') {
        const token = view.shortTokens[view.shortIndex];
        wrong.textContent = t('Not quite. Retype the short code for {char}.', {
          char: token ? token.char : item.char || '',
        });
      } else if (active.subLevel.mode === 'text') {
        const token = view.textTokens[view.textIndex];
        wrong.textContent = t('Not quite. Retype a valid code for {char}.', {
          char: token ? token.char : '',
        });
      } else {
        wrong.textContent = t('Not quite. Try the correct key again.');
      }
      els.wubiRoadmapResult.append(wrong);
    }
  }

  function renderWubiRoadmap() {
    const api = wubiRoadmapApi();
    if (!api || !els.wubiRoadmapPrompt) return;
    const context = ensureWubiRoadmap();
    if (!context) return;
    const { progress, view, active } = context;
    if (els.wubiRoadmapSummary) {
      const total = api.listItems().length;
      const completed = api
        .listLevels()
        .reduce(
          (count, level) =>
            count +
            level.subLevels.filter((sub) =>
              api.isSubLevelComplete(progress, sub.id)
            ).length,
          0
        );
      els.wubiRoadmapSummary.textContent = t(
        '{completed} sublevels mastered · {items} practice items',
        { completed, items: total }
      );
    }
    renderWubiRoadmapLevels(progress, active.level.id);
    renderWubiRoadmapSubLevels(progress, active.level);
    renderWubiRoadmapInfo(active);
    renderWubiRoadmapMastery(active, progress);
    renderWubiRoadmapPrompt(api, progress, active, view);
    renderWubiRoadmapChoices(active, view);
    renderWubiRoadmapKeyboard(active, view, progress);
    renderWubiRoadmapFeedback(api, progress, active, view);
    if (els.wubiRoadmapHint) {
      const text = view.answered ? '' : wubiRoadmapHintText();
      els.wubiRoadmapHint.classList.toggle('hidden', !text);
      els.wubiRoadmapHint.replaceChildren();
      if (text) {
        const p = document.createElement('p');
        p.textContent = text;
        els.wubiRoadmapHint.append(p);
      }
    }
    if (els.wubiRoadmapNextBtn) {
      els.wubiRoadmapNextBtn.disabled = !view.answered;
    }
    if (els.wubiRoadmapHintBtn) {
      els.wubiRoadmapHintBtn.disabled =
        view.answered || (view.hintLevel || 0) >= 2;
    }
    if (els.wubiRoadmapKeyboardBtn) {
      const visible =
        view.keyboardVisible != null
          ? view.keyboardVisible
          : active.subLevel.hintsEnabled !== false;
      els.wubiRoadmapKeyboardBtn.textContent = visible
        ? t('Hide keyboard')
        : t('Show keyboard');
      els.wubiRoadmapKeyboardBtn.setAttribute(
        'aria-pressed',
        visible ? 'true' : 'false'
      );
    }
    updateWubiRoadmapTimer();
  }

  function updateWubiRoadmapTimer() {
    const view = state.wubiRoadmapView;
    const timer = document.getElementById('wubiRoadmapTimer');
    if (!timer || !view) return;
    if (!view.timedStart) {
      timer.textContent = '00:00';
      return;
    }
    const end = view.timedEnd || Date.now();
    const elapsed = Math.max(0, end - view.timedStart);
    const seconds = Math.floor(elapsed / 1000);
    const minutes = Math.floor(seconds / 60);
    timer.textContent =
      String(minutes).padStart(2, '0') +
      ':' +
      String(seconds % 60).padStart(2, '0');
  }

  function handleWubiRoadmapKey(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return false;
    const view = state.wubiRoadmapView;
    const active = currentWubiRoadmapActive();
    if (!view || !active) return false;
    if (view.answered) {
      if (event.key === 'Enter') {
        event.preventDefault();
        nextWubiRoadmapItem();
        return true;
      }
      return false;
    }
    if (active.subLevel.mode === 'shibiema' && view.step !== 'code') {
      if (/^[1-5]$/.test(event.key)) {
        const index = Number(event.key) - 1;
        const buttons = Array.from(
          els.wubiRoadmapChoices
            ? els.wubiRoadmapChoices.querySelectorAll('.wubi-roadmap-choice')
            : []
        );
        const button = buttons[index];
        if (button) {
          event.preventDefault();
          button.click();
          return true;
        }
      }
    }
    if (event.key === ' ' || event.key === 'Enter') {
      if (
        active.subLevel.mode === 'short_code' ||
        active.subLevel.mode === 'text'
      ) {
        event.preventDefault();
        if (view.answered) nextWubiRoadmapItem();
        else submitWubiRoadmapSpace();
        return true;
      }
      return false;
    }
    if (event.key === 'Backspace') {
      if (
        (active.subLevel.mode === 'short_code' ||
          active.subLevel.mode === 'text') &&
        (view.shortBuffer || view.textBuffer)
      ) {
        event.preventDefault();
        if (active.subLevel.mode === 'short_code') {
          view.shortBuffer = view.shortBuffer.slice(0, -1);
        } else {
          view.textBuffer = view.textBuffer.slice(0, -1);
        }
        renderWubiRoadmap();
        return true;
      }
      return false;
    }
    if (/^[a-zA-Z]$/.test(event.key)) {
      event.preventDefault();
      inputWubiRoadmapLetter(event.key.toUpperCase());
      return true;
    }
    return false;
  }


  function normalizeWubiStats(raw) {
    const source =
      raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const total = Math.max(0, Math.floor(Number(source.total) || 0));
    const correct = Math.min(
      total,
      Math.max(0, Math.floor(Number(source.correct) || 0))
    );
    const streak = Math.max(0, Math.floor(Number(source.streak) || 0));
    return {
      correct,
      total,
      streak,
      bestStreak: Math.max(
        streak,
        Math.max(0, Math.floor(Number(source.bestStreak) || 0))
      ),
      updatedAt: Math.max(0, Math.floor(Number(source.updatedAt) || 0)),
    };
  }

  function loadWubiStats() {
    state.wubiStats = normalizeWubiStats(storeGet(WUBI_STORAGE_KEY, null));
  }

  function saveWubiStats() {
    state.wubiStats.updatedAt = Date.now();
    storeSet(WUBI_STORAGE_KEY, state.wubiStats);
  }

  function resetWubiExerciseState() {
    state.wubiWrongLetter = null;
    state.wubiWrongRoot = null;
    state.wubiAnswered = false;
    state.wubiMistakes = 0;
    state.wubiHintLevel = 0;
    state.wubiQuestionStartedAt = Date.now();
  }

  function createWubiQuestion(exclude) {
    const api = window.Wubi;
    if (!api) return null;
    const opts = exclude || {};
    return api.buildQuestion(state.wubiMode, {
      excludeGlyph: opts.glyph || null,
      excludeKey: opts.keyLetter || null,
    });
  }

  function getWubiQuestion() {
    if (!state.wubiQuestion) {
      state.wubiQuestion = createWubiQuestion(null);
      resetWubiExerciseState();
    }
    return state.wubiQuestion;
  }

  function startWubiQuestion(options) {
    const current = state.wubiQuestion;
    let exclude = null;
    if (options && options.exclude) exclude = options.exclude;
    else if (!options || !options.fresh) {
      if (current) {
        exclude = {
          glyph: current.root,
          keyLetter: current.key.letter,
        };
      }
    }
    state.wubiQuestion = createWubiQuestion(exclude);
    resetWubiExerciseState();
    renderWubiQuiz();
  }

  function nextWubiQuestion() {
    startWubiQuestion();
  }

  function completeWubiQuestion() {
    const question = state.wubiQuestion;
    if (!question) return;
    const firstTry = state.wubiMistakes === 0;
    state.wubiAnswered = true;
    state.wubiStats.total += 1;
    if (firstTry) {
      state.wubiStats.correct += 1;
      state.wubiStats.streak += 1;
      if (state.wubiStats.streak > (state.wubiStats.bestStreak || 0)) {
        state.wubiStats.bestStreak = state.wubiStats.streak;
      }
    } else {
      state.wubiStats.streak = 0;
    }
    saveWubiStats();
    renderWubiQuiz();
  }

  function attemptWubiKey(letter) {
    const question = state.wubiQuestion;
    if (
      !question ||
      question.mode !== 'rootToKey' ||
      state.wubiAnswered
    ) {
      return;
    }
    const guess = String(letter || '').toUpperCase();
    if (guess === question.key.letter) {
      state.wubiWrongLetter = null;
      completeWubiQuestion();
      return;
    }
    state.wubiMistakes += 1;
    state.wubiWrongLetter = guess;
    state.wubiHintLevel = Math.min(
      2,
      Math.max(state.wubiHintLevel || 0, state.wubiMistakes >= 2 ? 2 : 1)
    );
    renderWubiQuiz();
  }

  function attemptWubiRoot(glyph) {
    const question = state.wubiQuestion;
    if (
      !question ||
      question.mode !== 'keyToRoot' ||
      state.wubiAnswered
    ) {
      return;
    }
    if (String(glyph || '') === question.root) {
      state.wubiWrongRoot = null;
      completeWubiQuestion();
      return;
    }
    state.wubiMistakes += 1;
    state.wubiWrongRoot = String(glyph || '');
    state.wubiHintLevel = Math.min(
      2,
      Math.max(state.wubiHintLevel || 0, state.wubiMistakes >= 2 ? 2 : 1)
    );
    renderWubiQuiz();
  }

  function wubiZoneName(zone) {
    if (!zone) return '';
    return t(zone.en || String(zone.id));
  }

  function renderWubiZoneLegend(container) {
    if (!container) return;
    const api = window.Wubi;
    if (!api) return;
    container.replaceChildren();
    for (const zone of api.listZones()) {
      const chip = document.createElement('span');
      chip.className = 'wubi-zone-chip wubi-zone-' + zone.id;
      chip.textContent =
        zone.code +
        ' · ' +
        zone.zh +
        ' ' +
        (zone.stroke || '') +
        ' (' +
        wubiZoneName(zone) +
        ')';
      container.append(chip);
    }
  }

  function renderWubiQuiz() {
    if (!els.wubiPrompt) return;
    const api = window.Wubi;
    const question = getWubiQuestion();
    if (!api || !question) return;

    if (els.wubiStats) {
      els.wubiStats.textContent = t(
        '{correct}/{total} first try · {streak} streak',
        {
          correct: state.wubiStats.correct,
          total: state.wubiStats.total,
          streak: state.wubiStats.streak,
        }
      );
    }
    if (els.wubiModeTabs) {
      Array.from(
        els.wubiModeTabs.querySelectorAll('[data-wubi-mode]')
      ).forEach((btn) => {
        const active = btn.dataset.wubiMode === state.wubiMode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }
    if (els.wubiHintBtn) {
      const level = state.wubiHintLevel || 0;
      els.wubiHintBtn.disabled = state.wubiAnswered || level >= 2;
      els.wubiHintBtn.textContent =
        level >= 2
          ? t('Answer shown')
          : level === 1
            ? t('More hint')
            : t('Hint');
    }

    els.wubiPrompt.replaceChildren();
    const label = document.createElement('span');
    label.className = 'wubi-prompt-label';
    if (question.mode === 'rootToKey') {
      label.textContent = t('Which key holds this root?');
      const glyph = document.createElement('span');
      glyph.className = 'wubi-prompt-glyph';
      glyph.textContent = question.root;
      els.wubiPrompt.append(label, glyph);
    } else {
      label.textContent = t('Which root belongs to this key?');
      const keyInfo = document.createElement('div');
      keyInfo.className = 'wubi-prompt-key';
      const letterEl = document.createElement('span');
      letterEl.className = 'wubi-prompt-key-letter';
      letterEl.textContent = question.key.letter;
      const zone = question.key.zoneInfo;
      const meta = document.createElement('span');
      meta.className = 'wubi-prompt-key-meta';
      meta.textContent =
        question.key.code +
        ' · ' +
        (zone ? zone.zh + ' ' + (zone.stroke || '') + ' · ' : '') +
        wubiZoneName(zone);
      keyInfo.append(letterEl, meta);
      els.wubiPrompt.append(label, keyInfo);
    }

    if (els.wubiHint) {
      const level = state.wubiHintLevel || 0;
      const showHint = !state.wubiAnswered && level > 0;
      els.wubiHint.classList.toggle('hidden', !showHint);
      els.wubiHint.replaceChildren();
      if (showHint) {
        const zone = question.key.zoneInfo;
        const text = document.createElement('p');
        if (question.mode === 'rootToKey') {
          if (level === 1) {
            const letters = api
              .listKeys()
              .filter((key) => key.zone === question.key.zone)
              .map((key) => key.letter)
              .join(' ');
            text.textContent = t(
              'Zone clue: {root} belongs to zone {zoneCode} · {zh} ({name}, {stroke}). Try one of these keys: {letters}.',
              {
                root: question.root,
                zoneCode: zone ? zone.code : '',
                zh: zone ? zone.zh : '',
                name: wubiZoneName(zone),
                stroke: zone && zone.stroke ? zone.stroke : '',
                letters,
              }
            );
          } else {
            text.textContent = t(
              'Answer: {root} is on key {letter} ({code}) — “{mnemonic}”.',
              {
                root: question.root,
                letter: question.key.letter,
                code: question.key.code,
                mnemonic: question.key.mnemonic,
              }
            );
          }
        } else if (level === 1) {
          text.textContent = t(
            'Key clue: {letter} ({code}) is in zone {zoneCode} · {zh} ({name}, {stroke}). Its rhyme is “{mnemonic}”.',
            {
              letter: question.key.letter,
              code: question.key.code,
              zoneCode: zone ? zone.code : '',
              zh: zone ? zone.zh : '',
              name: wubiZoneName(zone),
              stroke: zone && zone.stroke ? zone.stroke : '',
              mnemonic: question.key.mnemonic,
            }
          );
        } else {
          text.textContent = t(
            'Answer: key {letter} holds these roots: {roots}.',
            {
              letter: question.key.letter,
              roots: question.key.roots.join(' '),
            }
          );
        }
        els.wubiHint.append(text);
      }
    }

    if (els.wubiOptions) {
      const showOptions = question.mode === 'keyToRoot';
      els.wubiOptions.classList.toggle('hidden', !showOptions);
      els.wubiOptions.replaceChildren();
      if (showOptions) {
        question.options.forEach((glyph) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'wubi-option';
          button.textContent = glyph;
          if (state.wubiWrongRoot === glyph) {
            button.classList.add('is-wrong');
          }
          if (
            !state.wubiAnswered &&
            state.wubiHintLevel >= 2 &&
            glyph === question.root
          ) {
            button.classList.add('is-answer-hinted');
          }
          if (state.wubiAnswered && glyph === question.root) {
            button.classList.add('is-correct');
          }
          if (state.wubiAnswered) {
            button.disabled = true;
            button.setAttribute('aria-disabled', 'true');
          } else {
            button.addEventListener('click', () => attemptWubiRoot(glyph));
          }
          els.wubiOptions.append(button);
        });
      }
    }

    if (els.wubiKeyboard) {
      const showKeyboard = question.mode === 'rootToKey';
      els.wubiKeyboard.classList.toggle('hidden', !showKeyboard);
      els.wubiKeyboard.replaceChildren();
      if (showKeyboard) {
        const hintedZone =
          !state.wubiAnswered && state.wubiHintLevel >= 1
            ? question.key.zone
            : null;
        const hintedAnswer =
          !state.wubiAnswered && state.wubiHintLevel >= 2;
        for (const rowLetters of api.rows()) {
          const rowEl = document.createElement('div');
          rowEl.className = 'wubi-keyboard-row';
          for (const letter of rowLetters) {
            if (letter === 'Z') {
              const universal = document.createElement('button');
              universal.type = 'button';
              universal.className = 'wubi-key is-universal';
              universal.disabled = true;
              universal.setAttribute('aria-disabled', 'true');
              universal.setAttribute('aria-label', t('Universal learning key'));
              const letterEl = document.createElement('span');
              letterEl.className = 'wubi-key-letter';
              letterEl.textContent = 'Z';
              const subEl = document.createElement('span');
              subEl.className = 'wubi-key-code';
              subEl.textContent = t('Universal');
              universal.append(letterEl, subEl);
              rowEl.append(universal);
              continue;
            }
            const key = api.getKey(letter);
            if (!key) continue;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'wubi-key wubi-zone-' + key.zone;
            button.dataset.letter = letter;
            if (hintedZone === key.zone) {
              button.classList.add('is-zone-hinted');
            }
            if (hintedAnswer && letter === question.key.letter) {
              button.classList.add('is-answer-hinted');
            }
            if (state.wubiAnswered && letter === question.key.letter) {
              button.classList.add('is-correct');
            }
            if (state.wubiWrongLetter === letter) {
              button.classList.add('is-wrong');
            }
            const letterEl = document.createElement('span');
            letterEl.className = 'wubi-key-letter';
            letterEl.textContent = letter;
            const codeEl = document.createElement('span');
            codeEl.className = 'wubi-key-code';
            codeEl.textContent = key.code;
            button.append(letterEl, codeEl);
            button.setAttribute(
              'aria-label',
              key.letter + ' · ' + key.code
            );
            if (state.wubiAnswered) {
              button.disabled = true;
              button.setAttribute('aria-disabled', 'true');
            } else {
              button.addEventListener('click', () => attemptWubiKey(letter));
            }
            rowEl.append(button);
          }
          els.wubiKeyboard.append(rowEl);
        }
      }
    }

    if (els.wubiResult) {
      els.wubiResult.replaceChildren();
      if (state.wubiAnswered) {
        const card = document.createElement('div');
        card.className = 'wubi-result-card';
        const title = document.createElement('p');
        title.className = 'wubi-result-title';
        if (question.mode === 'rootToKey') {
          title.textContent = t(
            'Correct — {root} is on key {letter} ({code}).',
            {
              root: question.root,
              letter: question.key.letter,
              code: question.key.code,
            }
          );
        } else {
          title.textContent = t(
            'Correct — root {root} belongs to key {letter} ({code}).',
            {
              root: question.root,
              letter: question.key.letter,
              code: question.key.code,
            }
          );
        }
        const zone = question.key.zoneInfo;
        const zoneLine = document.createElement('p');
        zoneLine.className = 'wubi-result-zone';
        zoneLine.textContent = t(
          'Zone: {zoneCode} · {zh} ({name}, {stroke}) · position {position}.',
          {
            zoneCode: zone ? zone.code : '',
            zh: zone ? zone.zh : '',
            name: wubiZoneName(zone),
            stroke: zone && zone.stroke ? zone.stroke : '',
            position: String(question.key.code || '').slice(1),
          }
        );
        const roots = document.createElement('p');
        roots.className = 'wubi-result-roots';
        roots.textContent = t('Roots: {roots}', {
          roots: question.key.roots.join(' '),
        });
        const mnemonic = document.createElement('p');
        mnemonic.className = 'wubi-result-mnemonic';
        mnemonic.textContent = t('Mnemonic: {mnemonic}', {
          mnemonic: question.key.mnemonic,
        });
        card.append(title, zoneLine, roots, mnemonic);
        els.wubiResult.append(card);
      } else if (
        question.mode === 'rootToKey' &&
        state.wubiWrongLetter
      ) {
        const wrong = document.createElement('p');
        wrong.className = 'wubi-result-wrong';
        wrong.textContent = t(
          'Not quite. {root} is not on key {letter}. Try again.',
          {
            root: question.root,
            letter: state.wubiWrongLetter,
          }
        );
        els.wubiResult.append(wrong);
      } else if (
        question.mode === 'keyToRoot' &&
        state.wubiWrongRoot
      ) {
        const wrong = document.createElement('p');
        wrong.className = 'wubi-result-wrong';
        wrong.textContent = t(
          'Not quite. {root} does not belong to key {letter}. Try again.',
          {
            root: state.wubiWrongRoot,
            letter: question.key.letter,
          }
        );
        els.wubiResult.append(wrong);
      }
    }
  }

  function renderWubiReference() {
    const api = window.Wubi;
    if (!api) return;
    if (els.wubiReferenceMeta) {
      els.wubiReferenceMeta.textContent = t('{keys} keys · {roots} roots', {
        keys: api.keyCount,
        roots: api.rootCount,
      });
    }
    renderWubiZoneLegend(els.wubiZones);
    if (!els.wubiReference) return;
    els.wubiReference.replaceChildren();
    for (const rowLetters of api.rows()) {
      const rowEl = document.createElement('div');
      rowEl.className = 'wubi-reference-row';
      for (const letter of rowLetters) {
        const card = document.createElement('div');
        card.className = 'wubi-ref-key';
        if (letter === 'Z') {
          card.classList.add('is-universal');
          const head = document.createElement('div');
          head.className = 'wubi-ref-head';
          const letterEl = document.createElement('b');
          letterEl.textContent = 'Z';
          const codeEl = document.createElement('span');
          codeEl.textContent = t('Universal');
          head.append(letterEl, codeEl);
          const note = document.createElement('p');
          note.className = 'wubi-ref-mnemonic';
          note.textContent = t('Learning key');
          card.append(head, note);
          rowEl.append(card);
          continue;
        }
        const key = api.getKey(letter);
        if (!key) continue;
        card.classList.add('wubi-zone-' + key.zone);
        const head = document.createElement('div');
        head.className = 'wubi-ref-head';
        const letterEl = document.createElement('b');
        letterEl.textContent = key.letter;
        const codeEl = document.createElement('span');
        codeEl.textContent = key.code;
        head.append(letterEl, codeEl);
        const roots = document.createElement('p');
        roots.className = 'wubi-ref-roots';
        roots.textContent = key.roots.join(' ');
        const mnemonic = document.createElement('p');
        mnemonic.className = 'wubi-ref-mnemonic';
        mnemonic.textContent = key.mnemonic;
        card.append(head, roots, mnemonic);
        rowEl.append(card);
      }
      els.wubiReference.append(rowEl);
    }
  }

  function renderWubiPage() {
    if (!els.wubiPage) return;
    renderWubiZoneLegend(els.wubiPracticeZones);
    getWubiQuestion();
    renderWubiRoadmap();
    renderWubiQuiz();
    renderWubiReference();
  }

  function updateSoundFamilyQuery(value) {
    state.soundFamilyQuery = String(value || '');
    state.soundFamilyVisible = SOUND_FAMILY_LIMIT;
    renderSoundFamilies();
  }

  function clearSoundFamilySearch() {
    state.soundFamilyQuery = '';
    state.soundFamilyVisible = SOUND_FAMILY_LIMIT;
    if (els.soundFamiliesSearch) {
      els.soundFamiliesSearch.value = '';
      els.soundFamiliesSearch.focus();
    }
    renderSoundFamilies();
  }

  function updateRadicalsQuery(value) {
    state.radicalQuery = String(value || '');
    state.radicalDirectoryVisible = RADICAL_DIRECTORY_LIMIT;
    renderRadicalsDirectory();
  }

  function clearRadicalsSearch() {
    state.radicalQuery = '';
    state.radicalDirectoryVisible = RADICAL_DIRECTORY_LIMIT;
    if (els.radicalsSearch) {
      els.radicalsSearch.value = '';
      els.radicalsSearch.focus();
    }
    renderRadicalsDirectory();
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
    const converted = formatPinyinProse(source);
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
    if (window.ProgressSync) window.ProgressSync.schedule();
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
    const responseMs = Math.max(0, Date.now() - state.moodQuestionStartedAt);
    const result = api.recordAttempt(
      state.moodState,
      frame.id,
      slotId,
      responseMs,
      now.toISOString(),
      api.localDateKeyFromDate(now)
    );
    if (!result) return;
    state.moodSelection = slotId;
    state.moodAnswered = true;
    state.moodSessionScore.total += 1;
    if (result.correct) state.moodSessionScore.correct += 1;
    const targetSlot = api.getSlot(frame, frame.targetSlotId);
    const selectedSlot = api.getSlot(frame, slotId);
    const targetPattern = api.getPattern(targetSlot.patternId);
    recordLearningEvent({
      feature: 'mood',
      skillId: 'mood:' + targetSlot.patternId,
      label: targetPattern ? targetPattern.label : targetSlot.patternId,
      group: targetSlot.dimension,
      correct: result.correct,
      difficulty: targetPattern && targetPattern.registerWarning ? 4 : 3,
      responseMs,
      detail:
        (selectedSlot ? selectedSlot.particle : '—') +
        ' → ' +
        targetSlot.particle,
    });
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
    const responseMs = Math.max(0, Date.now() - state.moodQuestionStartedAt);
    const result = api.recordAttempt(
      state.moodState,
      frame.id,
      selectedSlotId,
      responseMs,
      now.toISOString(),
      api.localDateKeyFromDate(now)
    );
    if (!result) return;
    state.moodSelection = shift;
    state.moodAnswered = true;
    state.moodSessionScore.total += 1;
    if (result.correct) state.moodSessionScore.correct += 1;
    const targetSlot = api.getSlot(frame, frame.targetSlotId);
    const targetPattern = api.getPattern(targetSlot.patternId);
    const baseSlot = api.getSlot(frame, contrast.contrastSlotId);
    recordLearningEvent({
      feature: 'mood',
      skillId: 'mood:' + targetSlot.patternId,
      label: targetPattern ? targetPattern.label : targetSlot.patternId,
      group: targetSlot.dimension,
      correct: result.correct,
      difficulty: targetPattern && targetPattern.registerWarning ? 4 : 3,
      responseMs,
      detail:
        (baseSlot ? baseSlot.particle : '—') +
        ' → ' +
        (result.correct
          ? t(MOOD_SHIFT_KEYS[shift] || shift)
          : t(MOOD_SHIFT_KEYS[shift] || shift) +
            ' ≠ ' +
            t(MOOD_SHIFT_KEYS[contrast.correctShift] || contrast.correctShift)),
    });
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
    const responseMs = Math.max(0, Date.now() - state.moodQuestionStartedAt);
    const attemptResult = api.recordAttempt(
      state.moodState,
      frame.id,
      selectedSlotId,
      responseMs,
      now.toISOString(),
      api.localDateKeyFromDate(now)
    );
    state.moodAnswered = true;
    state.moodSessionScore.total += 1;
    if (allCorrect) state.moodSessionScore.correct += 1;
    const steps = ladder.steps;
    const targetSlot = api.getSlot(frame, frame.targetSlotId);
    const targetPattern = targetSlot
      ? api.getPattern(targetSlot.patternId)
      : null;
    if (attemptResult && targetSlot) {
      recordLearningEvent({
        feature: 'mood',
        skillId: 'mood:' + targetSlot.patternId,
        label: targetPattern ? targetPattern.label : targetSlot.patternId,
        group: targetSlot.dimension,
        correct: allCorrect,
        difficulty: targetPattern && targetPattern.registerWarning ? 5 : 4,
        responseMs,
        detail:
          allCorrect
            ? t('All three match!')
            : t('Not quite. Check the highlighted endings.'),
      });
    }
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
      appendLookupWords(zh, frame.baseProposition);
      const pinyin = document.createElement('span');
      pinyin.className = 'mood-prompt-pinyin-inline';
      pinyin.textContent = moodPinyin(frame.baseProposition) || frame.basePinyin;
      prompt.append(zh, pinyin);
      const instruction = document.createElement('p');
      instruction.className = 'mood-instruction';
      instruction.textContent = t('Build three versions of the same sentence.');
      prompt.append(
        createSentenceAudioButton(frame.baseProposition, {
          onPlay: moodPlayAudio,
        })
      );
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
          const wrap = document.createElement('div');
          wrap.className = 'mood-ladder-option-wrap';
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
          wrap.append(
            button,
            createWordAudioButton(slot.particle, {
              onPlay: moodPlayAudio,
              className: 'mood-ladder-option-audio',
            })
          );
          optionsWrap.append(wrap);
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
    appendLookupWords(zh, frame.baseProposition);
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
      pinyin.textContent = moodPinyin(frame.baseProposition) || frame.basePinyin;
    }
    const gloss = document.createElement('div');
    gloss.className = 'mood-gloss';
    gloss.textContent = frame.baseGloss;
    const instruction = document.createElement('p');
    instruction.className = 'mood-instruction';
    instruction.textContent = t('Choose the ending that matches the context.');
    const spokenText = state.moodAnswered
      ? api.utteranceFor(
          frame,
          api.getSlot(frame, state.moodSelection) || targetSlot
        )
      : frame.baseProposition;
    prompt.append(
      createSentenceAudioButton(spokenText, { onPlay: moodPlayAudio })
    );
    els.moodCard.append(prompt, pinyin, gloss, instruction);

    const options = moodShuffle(
      frame.slots,
      session.date + ':cloze:' + state.moodIndex + ':' + frame.id
    );
    const list = document.createElement('div');
    list.className = 'mood-options';
    options.forEach((slot, index) => {
      const wrap = document.createElement('div');
      wrap.className = 'mood-option-wrap';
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
      wrap.append(
        button,
        createWordAudioButton(slot.particle, {
          onPlay: moodPlayAudio,
          className: 'mood-option-audio',
        })
      );
      list.append(wrap);
    });
    els.moodCard.append(list);
  }

  function createAudioButton(text, label, options) {
    const opts = options || {};
    const button = document.createElement('button');
    button.type = 'button';
    button.className =
      'listen-icon word-audio-btn' +
      (opts.className ? ' ' + opts.className : '');
    button.title = label;
    button.setAttribute('aria-label', label);
    button.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.2l4.3 3.7V5.8L7.2 9.5H4z" fill="currentColor"/><path d="M14.8 8.4a5 5 0 0 1 0 7.2M17.3 6a8.4 8.4 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (opts.onPlay) opts.onPlay(text);
      else speak(text);
    });
    return button;
  }

  function createWordAudioButton(text, options) {
    return createAudioButton(text, t('Play word audio'), options);
  }

  function createSentenceAudioButton(text, options) {
    return createAudioButton(
      text,
      t('Play sentence audio'),
      Object.assign({ className: 'sentence-audio-btn' }, options || {})
    );
  }

  function createMoodAudioButton(text) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'listen-icon mood-audio-btn';
    const label = t('Play');
    button.title = label;
    button.setAttribute('aria-label', label);
    button.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.2l4.3 3.7V5.8L7.2 9.5H4z" fill="currentColor"/><path d="M14.8 8.4a5 5 0 0 1 0 7.2M17.3 6a8.4 8.4 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    button.addEventListener('click', () => moodPlayAudio(text));
    return button;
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
    appendLookupWords(zh, api.sentenceFor(frame, slot));
    const pinyin = document.createElement('div');
    pinyin.className = 'mood-utterance-pinyin';
    pinyin.textContent = moodPinyin(api.utteranceFor(frame, slot));
    const controls = document.createElement('div');
    controls.className = 'mood-utterance-controls';
    controls.append(
      createMoodAudioButton(api.sentenceFor(frame, slot))
    );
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
    appendLookupWords(zh, api.sentenceFor(frame, slot));
    const pinyin = document.createElement('span');
    pinyin.className = 'mood-detail-pinyin';
    pinyin.textContent = moodPinyin(api.utteranceFor(frame, slot));
    sentenceRow.append(zh, pinyin);

    const controls = document.createElement('div');
    controls.className = 'mood-detail-controls';
    controls.append(
      createMoodAudioButton(api.sentenceFor(frame, slot))
    );

    const meta = document.createElement('div');
    meta.className = 'mood-detail-meta';
    const patternChip = document.createElement('span');
    patternChip.className = 'mood-chip';
    patternChip.textContent = slot.particle + ' · ' + pattern.label;
    const dimChip = document.createElement('span');
    dimChip.className = 'mood-chip is-dim';
    dimChip.textContent = t(MOOD_DIMENSION_KEYS[pattern.dimension]);
    meta.append(
      patternChip,
      createWordAudioButton(slot.particle, { onPlay: moodPlayAudio }),
      dimChip
    );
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

    if (state.moodMode === 'contrast') {
      const contrast = state.moodContrast || getMoodContrast(frame);
      if (!contrast) return;
      const headline = document.createElement('p');
      headline.className = 'mood-compare';
      headline.textContent = t('Main shift: {shift}.', {
        shift: t(MOOD_SHIFT_KEYS[contrast.correctShift]),
      });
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
        sentence.textContent = stripTerminalChinesePeriod(api.sentenceFor(frame, slot));
        const pinyin = document.createElement('span');
        pinyin.className = 'mood-ladder-feedback-pinyin';
        pinyin.textContent = moodPinyin(api.utteranceFor(frame, slot));
        const patternLabel = document.createElement('span');
        patternLabel.className = 'mood-ladder-feedback-pattern';
        patternLabel.textContent = pattern.label;
        row.append(
          label,
          sentence,
          pinyin,
          patternLabel,
          createMoodAudioButton(api.sentenceFor(frame, slot))
        );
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
    if (!isDataReady('mood')) {
      ensureData('mood')
        .then(() => {
          if (state.page === 'mood') renderMoodPage();
        })
        .catch(() => {});
      return;
    }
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
    const previousGeneration =
      state.moodState && Number.isFinite(Number(state.moodState.generation))
        ? Math.max(0, Math.floor(Number(state.moodState.generation)))
        : 0;
    state.moodState = api.createState();
    state.moodState.generation = previousGeneration + 1;
    state.moodState.daily = null;
    state.moodSession = null;
    state.moodIndex = 0;
    state.moodSessionScore = { correct: 0, total: 0 };
    state.moodLastAudio = null;
    resetMoodQuestionState();
    persistMoodState();
    renderMoodPage();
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

  const LEARNING_FEATURE_KEYS = {
    practice: 'Practice',
    measure: 'Measure words',
    radical: 'Radicals',
    mood: 'Mood words',
    adverb: 'Adverbs',
    component: 'Components',
  };

  const LEARNING_STATUS_KEYS = {
    needs_work: 'Needs work',
    developing: 'Developing',
    proficient: 'Proficient',
    mastered: 'Mastered',
  };

  function learningFeatureLabel(feature) {
    return t(LEARNING_FEATURE_KEYS[feature] || feature);
  }

  function learningStatusLabel(status) {
    return t(LEARNING_STATUS_KEYS[status] || status);
  }

  function learningDateLabel(ms) {
    const lang = window.I18N && window.I18N.lang === 'pt-BR' ? 'pt-BR' : 'en-US';
    try {
      return new Date(ms).toLocaleString(lang, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (err) {
      return '';
    }
  }

  function currentDeckLearningTask() {
    if (!state.currentDeck || !state.cards.length) return null;
    const today = dateKey();
    const learnedToday =
      state.history && Array.isArray(state.history[today])
        ? state.history[today].length
        : 0;
    return {
      feature: 'practice',
      target: Math.max(1, prefs.wordsPerDay),
      progress: learnedToday,
      label: state.currentDeck.name || '',
      skillId: 'practice:' + state.currentDeck.id,
    };
  }

  const LEARNING_TASK_TITLE_KEYS = {
    practice: 'Practice deck',
    measure: 'Measure words',
    radical: 'Radicals',
    mood: 'Mood words',
    component: 'Component typing',
    adverb: 'Adverb builders',
  };

  function runLearningTask(task) {
    if (!task) return;
    if (task.feature === 'measure') {
      setPage('measure');
      if (task.focusSkillId && task.focusSkillId.indexOf('measure:') === 0) {
        startMeasureNoun(task.focusSkillId.slice('measure:'.length));
      }
    } else if (task.feature === 'radical') {
      setPage('radicals');
      if (task.focusSkillId && task.focusSkillId.indexOf('radical:') === 0) {
        focusRadical(task.focusSkillId.slice('radical:'.length));
      }
    } else if (task.feature === 'mood') {
      setPage('mood');
    } else if (task.feature === 'component') {
      setPage('dictionary');
      if (els.dictionarySearch) {
        try {
          els.dictionarySearch.focus();
        } catch (err) {}
      }
    } else if (task.feature === 'adverb') {
      setPage('adverbs');
    } else {
      setPage('study');
    }
  }

  function renderLearningPath() {
    if (!els.learningPathTasks) return;
    const api = window.LearningProfile;
    if (!api) return;
    if (!state.learningState) loadLearningState();
    const plan = api.buildDailyPlan(state.learningState, {
      now: Date.now(),
      dailyPointsGoal: clampLearningPointsGoal(prefs.learningPointsGoal),
      deckTask: currentDeckLearningTask(),
    });
    if (els.learningGoalInput) {
      els.learningGoalInput.value = String(plan.dailyPointsGoal);
    }
    if (els.learningPathMeta) {
      els.learningPathMeta.textContent =
        t('{points} / {goal} points', {
          points: numberLabel(plan.pointsToday),
          goal: numberLabel(plan.dailyPointsGoal),
        }) +
        ' · ' +
        t('{done} of {total} tasks done', {
          done: plan.tasksDone,
          total: plan.tasksTotal,
        });
    }
    if (els.learningPathBar) {
      els.learningPathBar.style.width =
        Math.round(plan.goalProgress * 100) + '%';
      els.learningPathBar.classList.toggle('is-complete', plan.goalReached);
    }
    els.learningPathTasks.replaceChildren();
    let order = 0;
    for (const task of plan.tasks) {
      order += 1;
      const row = document.createElement('div');
      row.className = 'learning-task';
      if (task.done) row.classList.add('is-done');
      if (task.hasWeakFocus) row.classList.add('has-focus');
      row.setAttribute('role', 'listitem');
      const marker = document.createElement('span');
      marker.className = 'learning-task-marker';
      marker.textContent = task.done ? '✓' : String(order);
      const body = document.createElement('div');
      body.className = 'learning-task-body';
      const head = document.createElement('div');
      head.className = 'learning-task-head';
      const title = document.createElement('strong');
      title.textContent = t(
        LEARNING_TASK_TITLE_KEYS[task.feature] || task.feature
      );
      const count = document.createElement('span');
      count.className = 'learning-task-count';
      count.textContent = task.progress + ' / ' + task.target;
      head.append(title, count);
      const track = document.createElement('div');
      track.className = 'learning-task-track';
      const fill = document.createElement('span');
      fill.className = 'learning-task-fill';
      fill.style.width =
        Math.min(100, Math.round((task.progress / task.target) * 100)) + '%';
      track.append(fill);
      body.append(head, track);
      if (task.focusLabel) {
        const focus = document.createElement('span');
        focus.className = 'learning-task-focus';
        focus.textContent = t('Focus: {skill}', { skill: task.focusLabel });
        body.append(focus);
      }
      const action = document.createElement('button');
      action.type = 'button';
      action.className = 'btn btn-small learning-task-btn';
      action.textContent = task.done
        ? t('Done')
        : task.progress > 0
          ? t('Continue')
          : t('Start');
      action.disabled = task.done;
      if (!task.done) {
        action.addEventListener('click', () => runLearningTask(task));
      }
      row.append(marker, body, action);
      els.learningPathTasks.append(row);
    }
  }

  function renderLearningProfile() {
    const container = els.learningSummaryCards;
    if (!container) return;
    const api = window.LearningProfile;
    if (!api) return;
    const summary = getLearningSummary();
    if (!summary) return;

    if (els.learningProfileMeta) {
      els.learningProfileMeta.textContent = t(
        '{points} points · {correct}/{total} correct · {streak}-day streak',
        {
          points: numberLabel(summary.points),
          correct: summary.correct,
          total: summary.totalAttempts,
          streak: summary.currentDayStreak,
        }
      );
    }

    container.replaceChildren();
    const cards = [
      {
        label: t('Points'),
        value: numberLabel(summary.points),
        sub: summary.totalAttempts
          ? t('{attempts} attempts', { attempts: summary.totalAttempts })
          : t('No learning activity yet.'),
      },
      {
        label: t('Mastery'),
        value: summary.totalAttempts ? summary.overallMastery + '%' : '—',
        sub: summary.totalAttempts
          ? t('Weighted by recency and mistakes')
          : t('No learning activity yet.'),
      },
      {
        label: t('Accuracy'),
        value: summary.totalAttempts
          ? Math.round(summary.accuracy * 100) + '%'
          : '—',
        sub: summary.totalAttempts
          ? t('{correct}/{total} correct', {
              correct: summary.correct,
              total: summary.totalAttempts,
            })
          : '',
      },
      {
        label: t('Day streak'),
        value: String(summary.currentDayStreak),
        sub: summary.currentDayStreak
          ? t('Days in a row')
          : t('Practice a little today'),
      },
    ];
    for (const card of cards) {
      const node = document.createElement('div');
      node.className = 'learning-summary-card';
      const label = document.createElement('span');
      label.className = 'learning-summary-label';
      label.textContent = card.label;
      const value = document.createElement('strong');
      value.textContent = card.value;
      const sub = document.createElement('small');
      sub.textContent = card.sub;
      node.append(label, value, sub);
      container.append(node);
    }

    if (els.learningFeatureStats) {
      els.learningFeatureStats.replaceChildren();
      for (const feature of api.featureOrder()) {
        const stats = summary.features[feature];
        const row = document.createElement('div');
        row.className = 'learning-feature-row';
        const label = document.createElement('span');
        label.className = 'learning-feature-label';
        label.textContent = learningFeatureLabel(feature);
        const track = document.createElement('div');
        track.className = 'learning-feature-track';
        const fill = document.createElement('span');
        fill.className = 'learning-feature-fill';
        const mastery = stats ? stats.mastery : 0;
        fill.style.width = mastery + '%';
        if (stats) {
          if (stats.status === 'mastered') fill.classList.add('is-high');
          else if (stats.status === 'needs_work') fill.classList.add('is-low');
        }
        track.append(fill);
        const value = document.createElement('span');
        value.className = 'learning-feature-value';
        value.textContent = stats
          ? stats.mastery + '% · ' + stats.correct + '/' + stats.attempts
          : '—';
        row.append(label, track, value);
        els.learningFeatureStats.append(row);
      }
    }

    function renderSkillList(target, skills, emptyKey) {
      if (!target) return;
      target.replaceChildren();
      if (!skills.length) {
        const empty = document.createElement('p');
        empty.className = 'learning-empty';
        empty.textContent = t(emptyKey);
        target.append(empty);
        return;
      }
      for (const skill of skills.slice(0, 5)) {
        const row = document.createElement('div');
        row.className = 'learning-skill-row';
        const head = document.createElement('div');
        head.className = 'learning-skill-head';
        const label = document.createElement('span');
        label.className = 'learning-skill-label';
        label.textContent = skill.label;
        const status = document.createElement('span');
        status.className = 'learning-skill-status is-' + skill.status;
        status.textContent = learningStatusLabel(skill.status);
        head.append(label, status);
        const meta = document.createElement('div');
        meta.className = 'learning-skill-meta';
        const feature = document.createElement('span');
        feature.textContent = learningFeatureLabel(skill.feature);
        const attempts = document.createElement('span');
        attempts.textContent = t('{attempts} attempts', {
          attempts: skill.attempts,
        });
        const accuracy = document.createElement('span');
        accuracy.textContent = Math.round(skill.accuracy * 100) + '%';
        meta.append(feature, attempts, accuracy);
        const bar = document.createElement('div');
        bar.className = 'learning-skill-track';
        const fill = document.createElement('span');
        fill.className = 'learning-skill-fill is-' + skill.status;
        fill.style.width = Math.min(100, skill.mastery) + '%';
        bar.append(fill);
        row.append(head, meta, bar);
        if (skill.feature === 'measure') {
          const practice = document.createElement('button');
          practice.type = 'button';
          practice.className = 'btn btn-small learning-practice-btn';
          practice.textContent = t('Practice');
          practice.addEventListener('click', () => {
            const noun = skill.skillId.slice('measure:'.length);
            setPage('measure');
            startMeasureNoun(noun);
          });
          row.append(practice);
        } else if (
          ['mood', 'adverb', 'component', 'practice'].includes(skill.feature)
        ) {
          const practice = document.createElement('button');
          practice.type = 'button';
          practice.className = 'btn btn-small learning-practice-btn';
          practice.textContent = t('Practice');
          practice.addEventListener('click', () => {
            if (skill.feature === 'mood') setPage('mood');
            else if (skill.feature === 'adverb') setPage('adverbs');
            else if (skill.feature === 'component') setPage('dictionary');
            else setPage('study');
          });
          row.append(practice);
        }
        target.append(row);
      }
    }

    renderSkillList(
      els.learningStrengths,
      summary.strengths.slice().sort((a, b) => b.mastery - a.mastery),
      'No strengths yet.'
    );
    renderSkillList(
      els.learningDifficulties,
      summary.difficulties,
      'No weak skills yet.'
    );

    if (els.learningMistakes) {
      els.learningMistakes.replaceChildren();
      if (!summary.mistakes.length) {
        const empty = document.createElement('p');
        empty.className = 'learning-empty';
        empty.textContent = t('No mistakes recorded yet.');
        els.learningMistakes.append(empty);
      } else {
        for (const mistake of summary.mistakes.slice(0, 8)) {
          const row = document.createElement('div');
          row.className = 'learning-mistake-row';
          const main = document.createElement('div');
          main.className = 'learning-mistake-main';
          const label = document.createElement('strong');
          label.textContent = mistake.label;
          const feature = document.createElement('span');
          feature.className = 'learning-mistake-feature';
          feature.textContent = learningFeatureLabel(mistake.feature);
          main.append(label, feature);
          const detail = document.createElement('span');
          detail.className = 'learning-mistake-detail';
          detail.textContent = mistake.detail || '—';
          const when = document.createElement('span');
          when.className = 'learning-mistake-time';
          when.textContent = learningDateLabel(mistake.at);
          row.append(main, detail, when);
          els.learningMistakes.append(row);
        }
      }
    }
  }

  function renderCard() {
    ensureDailyForToday();
    updateModeUI();
    updateNavUI();
    const card = currentCard();

    if (els.radicalsPage) els.radicalsPage.classList.add('hidden');
    if (els.wubiPage) els.wubiPage.classList.add('hidden');

    if (state.page === 'dictionary') {
      els.studyPage.classList.add('hidden');
      els.progressPage.classList.add('hidden');
      els.adverbsPage.classList.add('hidden');
      els.measurePage.classList.add('hidden');
      els.moodPage.classList.add('hidden');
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
      els.measurePage.classList.remove('hidden');
      els.actionDock.classList.add('hidden');
      document.title = t('写字 · Measure words');
      renderMeasurePage();
      return;
    }

    if (state.page === 'radicals') {
      els.studyPage.classList.add('hidden');
      els.progressPage.classList.add('hidden');
      els.dictionaryPage.classList.add('hidden');
      els.adverbsPage.classList.add('hidden');
      els.measurePage.classList.add('hidden');
      els.moodPage.classList.add('hidden');
      els.radicalsPage.classList.remove('hidden');
      els.actionDock.classList.add('hidden');
      document.title = t('写字 · Radicals');
      renderRadicalsPage();
      return;
    }

    if (state.page === 'wubi') {
      els.studyPage.classList.add('hidden');
      els.progressPage.classList.add('hidden');
      els.dictionaryPage.classList.add('hidden');
      els.adverbsPage.classList.add('hidden');
      els.measurePage.classList.add('hidden');
      els.radicalsPage.classList.add('hidden');
      els.moodPage.classList.add('hidden');
      els.wubiPage.classList.remove('hidden');
      els.actionDock.classList.add('hidden');
      document.title = t('写字 · Wubi layout');
      renderWubiPage();
      return;
    }

    if (state.page === 'mood') {
      els.studyPage.classList.add('hidden');
      els.progressPage.classList.add('hidden');
      els.dictionaryPage.classList.add('hidden');
      els.adverbsPage.classList.add('hidden');
      els.measurePage.classList.add('hidden');
      els.moodPage.classList.remove('hidden');
      els.actionDock.classList.add('hidden');
      document.title = t('写字 · Mood words');
      renderMoodPage();
      return;
    }

    if (state.page === 'progress') {
      els.studyPage.classList.add('hidden');
      els.dictionaryPage.classList.add('hidden');
      els.adverbsPage.classList.add('hidden');
      els.measurePage.classList.add('hidden');
      els.moodPage.classList.add('hidden');
      els.progressPage.classList.remove('hidden');
      els.actionDock.classList.add('hidden');
      els.typingPanel.classList.add('hidden');
      els.originPanel.classList.add('hidden');
      const hasDeck = !!(state.currentDeck && state.cards.length);
      if (els.progressSummaryPanel) {
        els.progressSummaryPanel.classList.toggle('hidden', !hasDeck);
      }
      if (els.progressArea) {
        els.progressArea.classList.toggle('hidden', !hasDeck);
      }
      if (hasDeck) {
        updateDailyProgress();
        document.title = t('写字 · Progress · {deck}', {
          deck: state.currentDeck.name,
        });
        renderMonthlyProgress();
      } else {
        document.title = t('写字 · Progress');
      }
      renderLearningPath();
      renderLearningProfile();
      return;
    }
    els.progressPage.classList.add('hidden');
    els.dictionaryPage.classList.add('hidden');
    els.adverbsPage.classList.add('hidden');
    els.measurePage.classList.add('hidden');
    els.moodPage.classList.add('hidden');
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
    renderWordLink(els.hanziMain, hanziText, 'hanzi-main-link', {
      definition: card.meaning || '',
      roles: card.pos ? [card.pos] : [],
    });
    els.hanziMain.style.fontSize = hanziFontSize(hanziText);

    const trad =
      card.traditional && card.traditional !== card.simplified ? card.traditional : '';
    renderWordLink(els.hanziTrad, trad, 'hanzi-trad-link');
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
    const sentenceApi = window.SentenceAnalyzer;
    const sentenceTokens =
      sentenceApi && card.sentence
        ? sentenceApi.analyze(card.sentence).tokens
        : [];
    renderPracticeTranslation(els.sentenceEn, card.sentenceMeaning || '', sentenceTokens);
    renderPracticeTokenLegend(sentenceTokens);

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
    if (state.currentDeck) {
      recordLearningEvent({
        feature: 'practice',
        skillId: 'practice:' + state.currentDeck.id,
        label: state.currentDeck.name || 'Deck',
        group: 'vocabulary',
        correct: true,
        difficulty: 2,
        responseMs: 0,
        detail: card.simplified || card.meaning || id,
      });
    }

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
    prefs.learningPointsGoal = clampLearningPointsGoal(prefs.learningPointsGoal);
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
    if (els.learningGoalInput) {
      els.learningGoalInput.value = String(prefs.learningPointsGoal);
    }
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

  function reloadExercisesFromSync(detail) {
    if (!detail) return;
    if (detail.measureChanged) {
      loadMeasureStats();
    loadAdverbStats();
      if (state.page === 'measure') renderMeasureQuiz();
    }
    if (detail.moodChanged) {
      state.moodState = null;
      if (state.page === 'mood') renderMoodPage();
    }
    if (detail.learningChanged) {
      loadLearningState();
      if (state.page === 'progress') {
        renderLearningPath();
        renderLearningProfile();
      }
    }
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
    if (state.page === 'wubi') {
      renderWubiPage();
    }
    if (
      els.floatingDictionary &&
      !els.floatingDictionary.classList.contains('hidden') &&
      state.floatingHistoryIndex >= 0
    ) {
      renderFloatingDictionary();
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
    els.dictionarySentencePanel = $('dictionarySentencePanel');
    els.dictionarySentenceAudioBtn = $('dictionarySentenceAudioBtn');
    els.dictionarySentenceTokens = $('dictionarySentenceTokens');
    els.dictionaryResultsTitle = $('dictionaryResultsTitle');
    els.dictionaryResultsMeta = $('dictionaryResultsMeta');
    els.dictionaryResults = $('dictionaryResults');
    els.floatingDictionary = $('floatingDictionary');
    els.floatingDictionaryBody = $('floatingDictionaryBody');
    els.floatingDictionaryBackBtn = $('floatingDictionaryBackBtn');
    els.floatingDictionaryForwardBtn = $('floatingDictionaryForwardBtn');
    els.floatingDictionaryCloseBtn = $('floatingDictionaryCloseBtn');
    els.floatingDictionaryAudioSlot = $('floatingDictionaryAudioSlot');
    els.dictionaryDetailPanel = $('dictionaryDetailPanel');
    els.dictionaryDetail = $('dictionaryDetail');
    els.dictionaryBackBtn = $('dictionaryBackBtn');
    els.dictionaryForwardBtn = $('dictionaryForwardBtn');
    els.dictionaryWordsPanel = $('dictionaryWordsPanel');
    els.dictionaryWordsTitle = $('dictionaryWordsTitle');
    els.dictionaryWordsMeta = $('dictionaryWordsMeta');
    els.dictionaryWords = $('dictionaryWords');
    els.dictionaryWordsMoreBtn = $('dictionaryWordsMoreBtn');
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
    els.adverbsFeedback = $('adverbsFeedback');
    els.adverbsNextBtn = $('adverbsNextBtn');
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
    els.measureSentenceAudioBtn = $('measureSentenceAudioBtn');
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
    els.wubiPage = $('wubiPage');
    els.wubiStats = $('wubiStats');
    els.wubiModeTabs = $('wubiModeTabs');
    els.wubiPracticeZones = $('wubiPracticeZones');
    els.wubiPrompt = $('wubiPrompt');
    els.wubiHint = $('wubiHint');
    els.wubiOptions = $('wubiOptions');
    els.wubiKeyboard = $('wubiKeyboard');
    els.wubiResult = $('wubiResult');
    els.wubiNextBtn = $('wubiNextBtn');
    els.wubiHintBtn = $('wubiHintBtn');
    els.wubiSkipBtn = $('wubiSkipBtn');
    els.wubiReferenceMeta = $('wubiReferenceMeta');
    els.wubiZones = $('wubiZones');
    els.wubiReference = $('wubiReference');
    els.wubiRoadmapPanel = $('wubiRoadmapPanel');
    els.wubiRoadmapSummary = $('wubiRoadmapSummary');
    els.wubiRoadmapLevels = $('wubiRoadmapLevels');
    els.wubiRoadmapSubLevels = $('wubiRoadmapSubLevels');
    els.wubiRoadmapInfo = $('wubiRoadmapInfo');
    els.wubiRoadmapMastery = $('wubiRoadmapMastery');
    els.wubiRoadmapPrompt = $('wubiRoadmapPrompt');
    els.wubiRoadmapHint = $('wubiRoadmapHint');
    els.wubiRoadmapChoices = $('wubiRoadmapChoices');
    els.wubiRoadmapKeyboardWrap = $('wubiRoadmapKeyboardWrap');
    els.wubiRoadmapKeyboard = $('wubiRoadmapKeyboard');
    els.wubiRoadmapResult = $('wubiRoadmapResult');
    els.wubiRoadmapNextBtn = $('wubiRoadmapNextBtn');
    els.wubiRoadmapHintBtn = $('wubiRoadmapHintBtn');
    els.wubiRoadmapRestartBtn = $('wubiRoadmapRestartBtn');
    els.wubiRoadmapKeyboardBtn = $('wubiRoadmapKeyboardBtn');
    els.radicalsPage = $('radicalsPage');
    els.radicalsStats = $('radicalsStats');
    els.radicalPrompt = $('radicalPrompt');
    els.radicalMeaningSlot = $('radicalMeaningSlot');
    els.radicalMeaningValue = $('radicalMeaningValue');
    els.radicalSoundSlot = $('radicalSoundSlot');
    els.radicalSoundValue = $('radicalSoundValue');
    els.radicalOptions = $('radicalOptions');
    els.radicalResult = $('radicalResult');
    els.radicalNextBtn = $('radicalNextBtn');
    els.radicalSkipBtn = $('radicalSkipBtn');
    els.radicalsDirectoryMeta = $('radicalsDirectoryMeta');
    els.radicalsSearch = $('radicalsSearch');
    els.radicalsClearBtn = $('radicalsClearBtn');
    els.radicalsDirectory = $('radicalsDirectory');
    els.radicalsMoreBtn = $('radicalsMoreBtn');
    els.soundFamiliesMeta = $('soundFamiliesMeta');
    els.soundFamiliesSearch = $('soundFamiliesSearch');
    els.soundFamiliesClearBtn = $('soundFamiliesClearBtn');
    els.soundFamilies = $('soundFamilies');
    els.soundFamiliesMoreBtn = $('soundFamiliesMoreBtn');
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
    els.progressPage = $('progressPage');
    els.progressSummaryPanel = $('progressSummaryPanel');
    els.learningPathMeta = $('learningPathMeta');
    els.learningPathBar = $('learningPathBar');
    els.learningGoalInput = $('learningGoalInput');
    els.learningPathTasks = $('learningPathTasks');
    els.learningProfileMeta = $('learningProfileMeta');
    els.learningSummaryCards = $('learningSummaryCards');
    els.learningFeatureStats = $('learningFeatureStats');
    els.learningStrengths = $('learningStrengths');
    els.learningDifficulties = $('learningDifficulties');
    els.learningMistakes = $('learningMistakes');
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
    els.practiceTokenLegend = $('practiceTokenLegend');
    els.typePreview = $('typePreview');
    els.pad = $('pad');
    els.dropOverlay = $('dropOverlay');
    els.fileInput = $('fileInput');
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
      if (els.dictionaryWordsMoreBtn) {
      els.dictionaryWordsMoreBtn.addEventListener('click', () => {
        state.dictionaryWordsVisible += DICTIONARY_WORDS_LIMIT;
        renderDictionaryWords();
      });
    }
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
    if (els.floatingDictionaryBackBtn) {
      els.floatingDictionaryBackBtn.addEventListener('click', () =>
        navigateFloatingDictionary(-1)
      );
    }
    if (els.floatingDictionaryForwardBtn) {
      els.floatingDictionaryForwardBtn.addEventListener('click', () =>
        navigateFloatingDictionary(1)
      );
    }
    if (els.floatingDictionaryCloseBtn) {
      els.floatingDictionaryCloseBtn.addEventListener('click', () => {
        closeFloatingDictionary();
        state.selectedChar = null;
        for (const btn of document.querySelectorAll('.hanzi-link.is-active')) {
          btn.classList.remove('is-active');
        }
      });
    }
    document.addEventListener('keydown', (event) => {
      if (
        event.key === 'Escape' &&
        els.floatingDictionary &&
        !els.floatingDictionary.classList.contains('hidden')
      ) {
        event.preventDefault();
        closeFloatingDictionary();
        state.selectedChar = null;
        for (const btn of document.querySelectorAll('.hanzi-link.is-active')) {
          btn.classList.remove('is-active');
        }
      }
    });
    if (els.adverbsNextBtn) {
      els.adverbsNextBtn.addEventListener('click', nextAdverbQuestion);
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
    if (els.measureSentenceAudioBtn) {
      els.measureSentenceAudioBtn.addEventListener('click', () => {
        if (!state.measureAnswered) return;
        const question = getMeasureQuestion();
        if (!question) return;
        const sentence = String(question.sentence || '').replace(
          '{blank}',
          measureDisplayedAnswer(question)
        );
        speak(sentence);
      });
    }
    if (els.radicalNextBtn) {
      els.radicalNextBtn.addEventListener('click', nextRadicalQuestion);
    }
    if (els.radicalSkipBtn) {
      els.radicalSkipBtn.addEventListener('click', nextRadicalQuestion);
    }
    if (els.radicalsSearch) {
      els.radicalsSearch.addEventListener('input', () => {
        updateRadicalsQuery(els.radicalsSearch.value);
      });
      els.radicalsSearch.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && state.radicalQuery) {
          event.preventDefault();
          clearRadicalsSearch();
        }
      });
    }
    if (els.radicalsClearBtn) {
      els.radicalsClearBtn.addEventListener('click', clearRadicalsSearch);
    }
    if (els.radicalsMoreBtn) {
      els.radicalsMoreBtn.addEventListener('click', () => {
        state.radicalDirectoryVisible =
          Math.max(
            RADICAL_DIRECTORY_LIMIT,
            Number(state.radicalDirectoryVisible) || RADICAL_DIRECTORY_LIMIT
          ) + RADICAL_DIRECTORY_LIMIT;
        renderRadicalsDirectory();
      });
    }
    if (els.soundFamiliesSearch) {
      els.soundFamiliesSearch.addEventListener('input', () => {
        updateSoundFamilyQuery(els.soundFamiliesSearch.value);
      });
      els.soundFamiliesSearch.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && state.soundFamilyQuery) {
          event.preventDefault();
          clearSoundFamilySearch();
        }
      });
    }
    if (els.soundFamiliesClearBtn) {
      els.soundFamiliesClearBtn.addEventListener('click', clearSoundFamilySearch);
    }
    if (els.soundFamiliesMoreBtn) {
      els.soundFamiliesMoreBtn.addEventListener('click', () => {
        state.soundFamilyVisible =
          Math.max(
            SOUND_FAMILY_LIMIT,
            Number(state.soundFamilyVisible) || SOUND_FAMILY_LIMIT
          ) + SOUND_FAMILY_LIMIT;
        renderSoundFamilies();
      });
    }
    if (els.wubiPage) {
      els.wubiPage.addEventListener('click', (event) => {
        const target = event.target;
        if (!target || !target.closest) return;
        if (target.closest('#wubiRoadmapPanel')) {
          state.wubiFocus = 'roadmap';
        } else if (target.closest('.wubi-quiz-panel')) {
          state.wubiFocus = 'quiz';
        }
      });
    }
    if (els.wubiRoadmapLevels) {
      els.wubiRoadmapLevels.addEventListener('click', (event) => {
        const button =
          event.target && event.target.closest
            ? event.target.closest('[data-wubi-roadmap-level]')
            : null;
        if (!button || button.disabled) return;
        const api = wubiRoadmapApi();
        if (!api || !state.wubiRoadmapProgress) return;
        const levelId = Number(button.dataset.wubiRoadmapLevel);
        if (!api.isLevelUnlocked(state.wubiRoadmapProgress, levelId)) return;
        const level = api.getLevel(levelId);
        if (!level) return;
        const preferred =
          level.subLevels.find(
            (sub) => !api.isSubLevelComplete(state.wubiRoadmapProgress, sub.id)
          ) || level.subLevels[0];
        startWubiRoadmapSubLevel(levelId, preferred ? preferred.id : null);
      });
    }
    if (els.wubiRoadmapSubLevels) {
      els.wubiRoadmapSubLevels.addEventListener('click', (event) => {
        const button =
          event.target && event.target.closest
            ? event.target.closest('[data-wubi-roadmap-sublevel]')
            : null;
        if (!button) return;
        const active = currentWubiRoadmapActive();
        if (!active) return;
        startWubiRoadmapSubLevel(
          active.level.id,
          button.dataset.wubiRoadmapSublevel
        );
      });
    }
    if (els.wubiRoadmapNextBtn) {
      els.wubiRoadmapNextBtn.addEventListener('click', nextWubiRoadmapItem);
    }
    if (els.wubiRoadmapHintBtn) {
      els.wubiRoadmapHintBtn.addEventListener('click', () => {
        if (state.page !== 'wubi') return;
        increaseWubiRoadmapHint();
      });
    }
    if (els.wubiRoadmapRestartBtn) {
      els.wubiRoadmapRestartBtn.addEventListener(
        'click',
        restartWubiRoadmapRound
      );
    }
    if (els.wubiRoadmapKeyboardBtn) {
      els.wubiRoadmapKeyboardBtn.addEventListener(
        'click',
        toggleWubiRoadmapKeyboard
      );
    }
    if (els.wubiModeTabs) {
      els.wubiModeTabs.addEventListener('click', (event) => {
        const button =
          event.target && event.target.closest
            ? event.target.closest('[data-wubi-mode]')
            : null;
        if (!button) return;
        const mode = button.dataset.wubiMode;
        if (!mode || mode === state.wubiMode) return;
        state.wubiMode = mode;
        startWubiQuestion({ fresh: true });
      });
    }
    if (els.wubiNextBtn) {
      els.wubiNextBtn.addEventListener('click', nextWubiQuestion);
    }
    if (els.wubiHintBtn) {
      els.wubiHintBtn.addEventListener('click', () => {
        if (state.page !== 'wubi' || state.wubiAnswered) return;
        state.wubiHintLevel = Math.min(2, (state.wubiHintLevel || 0) + 1);
        renderWubiQuiz();
      });
    }
    if (els.wubiSkipBtn) {
      els.wubiSkipBtn.addEventListener('click', nextWubiQuestion);
    }
    document.addEventListener('keydown', (event) => {
      if (state.page !== 'wubi') return;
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
      if (state.wubiFocus !== 'quiz') {
        if (handleWubiRoadmapKey(event)) return;
        if (
          /^[a-zA-Z]$/.test(event.key) ||
          event.key === ' ' ||
          event.key === 'Enter' ||
          event.key === 'Backspace' ||
          /^[1-5]$/.test(event.key)
        ) {
          return;
        }
      }
      if (state.wubiAnswered) {
        if (event.key === 'Enter') {
          event.preventDefault();
          nextWubiQuestion();
        }
        return;
      }
      if (state.wubiMode === 'rootToKey') {
        if (/^[a-zA-Z]$/.test(event.key)) {
          const letter = event.key.toUpperCase();
          if (letter !== 'Z' && window.Wubi && window.Wubi.getKey(letter)) {
            event.preventDefault();
            attemptWubiKey(letter);
          }
        }
        return;
      }
      if (/^[1-4]$/.test(event.key) && els.wubiOptions) {
        const buttons = Array.from(
          els.wubiOptions.querySelectorAll('.wubi-option')
        );
        const button = buttons[Number(event.key) - 1];
        if (button && !button.disabled) {
          event.preventDefault();
          button.click();
        }
      }
    });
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
    if (els.learningGoalInput) {
      els.learningGoalInput.addEventListener('change', () => {
        prefs.learningPointsGoal = clampLearningPointsGoal(
          els.learningGoalInput.value
        );
        els.learningGoalInput.value = String(prefs.learningPointsGoal);
        savePrefs();
        if (state.page === 'progress') renderLearningPath();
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
    els.monthPrevBtn.addEventListener('click', () => changeProgressMonth(-1));
    els.monthNextBtn.addEventListener('click', () => changeProgressMonth(1));

    els.revealBtn.addEventListener('click', () => toggleReveal());
    els.playWordBtn.addEventListener('click', playWord);
    els.playFrontBtn.addEventListener('click', playWord);
    els.playFrontSentenceBtn.addEventListener('click', playSentence);
    if (els.dictionarySentenceAudioBtn) {
      els.dictionarySentenceAudioBtn.addEventListener('click', () => {
        if (state.page === 'dictionary' && state.dictionaryQuery) {
          speak(state.dictionaryQuery);
        }
      });
    }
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
      reloadExercisesFromSync(event.detail);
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
    if (state.page === 'wubi') {
      updateWubiRoadmapTimer();
    }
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
    loadMeasureStats();
    loadRadicalStats();
    loadWubiStats();
    loadWubiRoadmapProgress();
    loadLearningState();
    initPad();
    bindEvents();
    initRoleColors();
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

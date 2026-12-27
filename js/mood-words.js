(function (root) {
  'use strict';

  const DIMENSIONS = [
    'force',
    'epistemic',
    'aspect_state',
    'discourse_redirect',
    'affect',
  ];
  const DIMENSION_SET = new Set(DIMENSIONS);
  const STATE_PATTERNS = new Set([
    'P04_status_switch',
    'P07_status_emotion_fusion',
    'P11_completive_check',
    'P13_lively_announcement',
  ]);
  const AFFECT_PATTERNS = new Set([
    'P05_emotion_pump',
    'P08_casual_shrug',
    'P12_friendly_ha',
    'P14_coaxing_ma',
    'P15_playful_yo',
  ]);
  const TRUTH_PATTERNS = new Set([
    'P01_question_flip',
    'P10_certainty_stamp',
  ]);
  const DAY_MS = 86400000;
  const MAX_ATTEMPTS = 500;

  let built = null;

  function fail(message) {
    throw new Error('Mood data: ' + message);
  }

  function ensureBuilt() {
    if (built) return built;
    const data = root.MOOD_FRAMES_DATA;
    if (!data || !Array.isArray(data.patterns) || !Array.isArray(data.frames)) {
      fail('MOOD_FRAMES_DATA is not loaded.');
    }

    const patterns = [];
    const patternMap = new Map();
    for (const raw of data.patterns) {
      if (!raw || !raw.id) fail('pattern missing id');
      if (patternMap.has(raw.id)) fail('duplicate pattern ' + raw.id);
      if (!DIMENSION_SET.has(raw.dimension)) {
        fail('invalid dimension for ' + raw.id + ': ' + raw.dimension);
      }
      if (!raw.label || !raw.particle || !raw.pinyin || !raw.pragmaticTag) {
        fail('incomplete pattern ' + raw.id);
      }
      if (
        typeof raw.stanceValue !== 'number' ||
        raw.stanceValue < -1 ||
        raw.stanceValue > 1
      ) {
        fail('invalid stanceValue for ' + raw.id);
      }
      if (
        ['P06_obvious_reminder', 'P07_status_emotion_fusion', 'P08_casual_shrug',
          'P12_friendly_ha', 'P13_lively_announcement', 'P14_coaxing_ma',
          'P15_playful_yo'].includes(raw.id) &&
        !raw.registerWarning
      ) {
        fail('missing register warning for ' + raw.id);
      }
      const pattern = {
        id: raw.id,
        label: raw.label,
        dimension: raw.dimension,
        particle: raw.particle,
        pinyin: raw.pinyin,
        pragmaticTag: raw.pragmaticTag,
        registerWarning: raw.registerWarning || '',
        stanceValue: raw.stanceValue,
        summary: raw.summary || '',
      };
      patterns.push(pattern);
      patternMap.set(pattern.id, pattern);
    }

    if (patterns.length !== 15) {
      fail('expected 15 patterns, found ' + patterns.length);
    }

    const frames = [];
    const frameMap = new Map();
    const slotsByFrame = new Map();
    const targetsByPattern = new Map(patterns.map((p) => [p.id, []]));

    for (const raw of data.frames) {
      if (!raw || !raw.id) fail('frame missing id');
      if (frameMap.has(raw.id)) fail('duplicate frame ' + raw.id);
      if (!raw.baseProposition || !raw.contextPrompt) {
        fail('incomplete frame ' + raw.id);
      }
      if (!Array.isArray(raw.slots) || raw.slots.length < 3 || raw.slots.length > 4) {
        fail('frame must have 3–4 slots: ' + raw.id);
      }
      const slotIds = new Set();
      const slotPatterns = new Set();
      const slots = [];
      for (const rawSlot of raw.slots) {
        if (!rawSlot.id) fail('slot missing id in ' + raw.id);
        if (slotIds.has(rawSlot.id)) fail('duplicate slot id in ' + raw.id);
        slotIds.add(rawSlot.id);
        const pattern = patternMap.get(rawSlot.patternId);
        if (!pattern) {
          fail('unknown patternId in ' + raw.id + ': ' + rawSlot.patternId);
        }
        if (slotPatterns.has(rawSlot.patternId)) {
          fail('duplicate pattern in frame ' + raw.id + ': ' + rawSlot.patternId);
        }
        slotPatterns.add(rawSlot.patternId);
        if (rawSlot.dimension !== pattern.dimension) {
          fail('dimension mismatch in ' + raw.id + ' slot ' + rawSlot.id);
        }
        if (!rawSlot.particle) {
          fail('missing particle in ' + raw.id + ' slot ' + rawSlot.id);
        }
        if (!(rawSlot.pinyin || pattern.pinyin)) {
          fail('missing pinyin in ' + raw.id + ' slot ' + rawSlot.id);
        }
        if (
          typeof rawSlot.stanceValue !== 'number' ||
          rawSlot.stanceValue < -1 ||
          rawSlot.stanceValue > 1
        ) {
          fail('invalid stanceValue in ' + raw.id + ' slot ' + rawSlot.id);
        }
        const slot = {
          id: rawSlot.id,
          frameId: raw.id,
          patternId: pattern.id,
          dimension: rawSlot.dimension,
          particle: rawSlot.particle,
          pinyin: rawSlot.pinyin || pattern.pinyin,
          pragmaticTag: rawSlot.pragmaticTag || pattern.pragmaticTag,
          registerWarning: rawSlot.registerWarning || pattern.registerWarning || '',
          stanceValue: rawSlot.stanceValue,
          isTarget: !!rawSlot.isTarget || rawSlot.id === raw.targetSlotId,
        };
        slots.push(slot);
      }
      if (!slotIds.has(raw.targetSlotId)) {
        fail('targetSlotId missing from slots in ' + raw.id);
      }
      const targetSlot = slots.find((s) => s.id === raw.targetSlotId);
      if (!targetSlot) fail('target slot not found in ' + raw.id);
      const frame = {
        id: raw.id,
        targetSlotId: raw.targetSlotId,
        targetPatternId: targetSlot.patternId,
        dimension: targetSlot.dimension,
        baseProposition: raw.baseProposition,
        basePinyin: raw.basePinyin || '',
        baseGloss: raw.baseGloss || '',
        contextPrompt: raw.contextPrompt,
        slots,
      };
      frames.push(frame);
      frameMap.set(frame.id, frame);
      slotsByFrame.set(frame.id, new Map(slots.map((s) => [s.id, s])));
      targetsByPattern.get(targetSlot.patternId).push(frame);
    }

    for (const pattern of patterns) {
      const list = targetsByPattern.get(pattern.id) || [];
      if (list.length < 3 || list.length > 5) {
        fail('pattern ' + pattern.id + ' needs 3–5 target frames, got ' + list.length);
      }
    }

    const ladderFrames = frames.filter((frame) => {
      const ids = new Set(frame.slots.map((s) => s.patternId));
      return (
        (ids.has('P01_question_flip') || ids.has('P11_completive_check')) &&
        ids.has('P02_soft_suggestion_guess') &&
        ids.has('P07_status_emotion_fusion')
      );
    });
    if (ladderFrames.length < 3) {
      fail('expected at least 3 frames usable for the escalation ladder');
    }

    built = {
      data,
      patterns,
      patternMap,
      frames,
      frameMap,
      slotsByFrame,
      targetsByPattern,
      ladderFrames,
    };
    return built;
  }

  function hashString(value) {
    let hash = 2166136261;
    const text = String(value == null ? '' : value);
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function patternPunctuation(patternId) {
    if (
      patternId === 'P01_question_flip' ||
      patternId === 'P03_open_thread' ||
      patternId === 'P11_completive_check'
    ) {
      return '？';
    }
    if (
      patternId === 'P05_emotion_pump' ||
      patternId === 'P07_status_emotion_fusion' ||
      patternId === 'P13_lively_announcement'
    ) {
      return '！';
    }
    return '。';
  }

  function sentenceFor(frame, slot) {
    if (!frame || !slot) return '';
    return frame.baseProposition + slot.particle + patternPunctuation(slot.patternId);
  }

  function utteranceFor(frame, slot) {
    if (!frame || !slot) return '';
    return frame.baseProposition + slot.particle;
  }

  function contrastShift(targetSlot, baseSlot) {
    if (!targetSlot || !baseSlot) return 'interpersonal_pressure';
    const a = targetSlot.patternId;
    const b = baseSlot.patternId;
    const aState = STATE_PATTERNS.has(a);
    const bState = STATE_PATTERNS.has(b);
    if (aState !== bState) return 'change_of_state';
    if (aState && bState && a !== b) return 'speaker_affect';
    if (a === 'P03_open_thread' || b === 'P03_open_thread') {
      return 'discourse_redirect';
    }
    if (AFFECT_PATTERNS.has(a) || AFFECT_PATTERNS.has(b)) {
      return 'speaker_affect';
    }
    if (TRUTH_PATTERNS.has(a) || TRUTH_PATTERNS.has(b)) {
      return 'truth_value';
    }
    return 'interpersonal_pressure';
  }

  function newPatternState(pattern) {
    return {
      patternId: pattern.id,
      dimension: pattern.dimension,
      ease: 2.5,
      intervalDays: 0,
      reps: 0,
      lapses: 0,
      nextDueIso: new Date(0).toISOString(),
      introduced: false,
      introducedOn: null,
      confusedWith: {},
      updatedAt: 0,
    };
  }

  function createState() {
    ensureBuilt();
    const state = {
      version: 1,
      generation: 0,
      patterns: {},
      attempts: [],
      daily: null,
      updatedAt: 0,
    };
    for (const pattern of built.patterns) {
      state.patterns[pattern.id] = newPatternState(pattern);
    }
    return state;
  }

  function normalizeState(raw) {
    const state = createState();
    if (!raw || typeof raw !== 'object') return state;
    if (raw.patterns && typeof raw.patterns === 'object') {
      for (const pattern of built.patterns) {
        const incoming = raw.patterns[pattern.id];
        if (!incoming || typeof incoming !== 'object') continue;
        const target = state.patterns[pattern.id];
        target.ease =
          typeof incoming.ease === 'number' && incoming.ease >= 1
            ? incoming.ease
            : target.ease;
        target.intervalDays =
          typeof incoming.intervalDays === 'number' && incoming.intervalDays >= 0
            ? incoming.intervalDays
            : 0;
        target.reps =
          typeof incoming.reps === 'number' && incoming.reps >= 0
            ? Math.floor(incoming.reps)
            : 0;
        target.lapses =
          typeof incoming.lapses === 'number' && incoming.lapses >= 0
            ? Math.floor(incoming.lapses)
            : 0;
        target.nextDueIso =
          typeof incoming.nextDueIso === 'string'
            ? incoming.nextDueIso
            : target.nextDueIso;
        target.introduced = !!incoming.introduced;
        target.introducedOn =
          typeof incoming.introducedOn === 'string'
            ? incoming.introducedOn
            : null;
        target.updatedAt = Math.max(0, Math.floor(Number(incoming.updatedAt) || 0));
        if (incoming.confusedWith && typeof incoming.confusedWith === 'object') {
          for (const [key, value] of Object.entries(incoming.confusedWith)) {
            const count = Math.floor(Number(value) || 0);
            if (count > 0 && built.patternMap.has(key)) {
              target.confusedWith[key] = count;
            }
          }
        }
      }
    }
    state.generation = Math.max(0, Math.floor(Number(raw.generation) || 0));
    state.updatedAt = Math.max(0, Math.floor(Number(raw.updatedAt) || 0));
    if (Array.isArray(raw.attempts)) {
      state.attempts = raw.attempts
        .filter((row) => row && typeof row === 'object')
        .slice(-MAX_ATTEMPTS)
        .map((row) => ({
          frameId: String(row.frameId || ''),
          targetPatternId: String(row.targetPatternId || ''),
          dimension: DIMENSION_SET.has(row.dimension) ? row.dimension : 'force',
          selectedSlotId: String(row.selectedSlotId || ''),
          selectedPatternId: row.selectedPatternId
            ? String(row.selectedPatternId)
            : null,
          correct: !!row.correct,
          responseMs: Math.max(0, Number(row.responseMs) || 0),
          at: typeof row.at === 'string' ? row.at : '',
        }));
    }
    if (
      raw.daily &&
      typeof raw.daily === 'object' &&
      typeof raw.daily.date === 'string' &&
      Array.isArray(raw.daily.frameIds)
    ) {
      const newPatternIds = Array.isArray(raw.daily.newPatternIds)
        ? raw.daily.newPatternIds
            .map((id) => String(id))
            .filter((id) => built.patternMap.has(id))
        : raw.daily.newPatternId && built.patternMap.has(String(raw.daily.newPatternId))
          ? [String(raw.daily.newPatternId)]
          : [];
      state.daily = {
        version: typeof raw.daily.version === 'number' ? raw.daily.version : 1,
        date: raw.daily.date,
        frameIds: raw.daily.frameIds
          .map((id) => String(id))
          .filter((id) => built.frameMap.has(id)),
        newPatternIds,
        newPatternId: newPatternIds[0] || null,
      };
    }
    return state;
  }

  function localDateKeyFromDate(date) {
    const d = date || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function getDailySession(state, dateKey, nowIso) {
    const data = ensureBuilt();
    const now = nowIso ? new Date(nowIso) : new Date();
    const nowMs = now.getTime();
    const date = String(dateKey || localDateKeyFromDate(now));
    const SESSION_SIZE = 6;
    const MAX_FRAMES_PER_PATTERN = 2;

    const isActive = (patternId) =>
      !!(state.patterns[patternId] && state.patterns[patternId].introduced);
    const dueMsFor = (patternId) => {
      const ps = state.patterns[patternId];
      const value = ps ? new Date(ps.nextDueIso).getTime() : NaN;
      return Number.isFinite(value) ? value : Infinity;
    };
    const introducedToday = data.patterns.some(
      (p) => state.patterns[p.id] && state.patterns[p.id].introducedOn === date
    );

    let newPatternIds = [];
    if (!introducedToday) {
      const activeCount = data.patterns.filter((p) => isActive(p.id)).length;
      const quota = activeCount === 0 ? 3 : activeCount < 3 ? 3 - activeCount : 1;
      newPatternIds = data.patterns
        .filter((p) => !isActive(p.id))
        .slice(0, quota)
        .map((p) => p.id);
    }

    const boostedWeights = new Map();
    for (const pattern of data.patterns) {
      if (!isActive(pattern.id)) continue;
      const ps = state.patterns[pattern.id];
      for (const [otherId, count] of Object.entries(ps.confusedWith || {})) {
        if (!count || !isActive(otherId)) continue;
        for (const frame of data.frames) {
          if (frame.targetPatternId !== pattern.id) continue;
          const ids = new Set(frame.slots.map((slot) => slot.patternId));
          if (!ids.has(otherId)) continue;
          boostedWeights.set(
            frame.id,
            (boostedWeights.get(frame.id) || 0) + count
          );
        }
      }
    }

    const playPatternIds = new Set([
      ...data.patterns.filter((p) => isActive(p.id)).map((p) => p.id),
      ...newPatternIds,
    ]);
    const queues = new Map();
    for (const patternId of playPatternIds) {
      const frames = (data.targetsByPattern.get(patternId) || []).slice();
      frames.sort((a, b) => {
        const boostDiff =
          (boostedWeights.get(b.id) || 0) - (boostedWeights.get(a.id) || 0);
        if (boostDiff !== 0) return boostDiff;
        return (
          hashString(date + ':' + a.id) - hashString(date + ':' + b.id)
        );
      });
      queues.set(patternId, frames);
    }

    const activePatternIds = data.patterns
      .filter((p) => isActive(p.id))
      .map((p) => p.id);
    const duePatternIds = activePatternIds
      .filter((id) => dueMsFor(id) <= nowMs)
      .sort((a, b) => {
        const delta = dueMsFor(a) - dueMsFor(b);
        if (delta !== 0) return delta;
        return hashString(date + ':' + a) - hashString(date + ':' + b);
      });
    const otherPatternIds = activePatternIds
      .filter((id) => !duePatternIds.includes(id))
      .sort(
        (a, b) =>
          hashString(date + ':' + a) - hashString(date + ':' + b)
      );
    const orderedPatternIds = Array.from(
      new Set([...newPatternIds, ...duePatternIds, ...otherPatternIds])
    );

    const selected = [];
    const seen = new Set();
    const counts = new Map();
    const addFrame = (frame) => {
      if (!frame || seen.has(frame.id) || selected.length >= SESSION_SIZE) {
        return false;
      }
      const current = counts.get(frame.targetPatternId) || 0;
      if (current >= MAX_FRAMES_PER_PATTERN) return false;
      seen.add(frame.id);
      counts.set(frame.targetPatternId, current + 1);
      selected.push(frame);
      return true;
    };

    const nextIndex = new Map();
    let progress = true;
    while (selected.length < SESSION_SIZE && progress) {
      progress = false;
      for (const patternId of orderedPatternIds) {
        if (selected.length >= SESSION_SIZE) break;
        if ((counts.get(patternId) || 0) >= MAX_FRAMES_PER_PATTERN) continue;
        const queue = queues.get(patternId) || [];
        let startIndex = nextIndex.get(patternId) || 0;
        let frame = null;
        for (let i = startIndex; i < queue.length; i++) {
          if (!seen.has(queue[i].id)) {
            frame = queue[i];
            nextIndex.set(patternId, i + 1);
            break;
          }
        }
        if (frame && addFrame(frame)) progress = true;
      }
    }

    // Interleave target patterns so the same mood does not appear back-to-back.
    const remaining = selected.slice();
    const ordered = [];
    let previousPattern = null;
    while (remaining.length) {
      const countsLeft = new Map();
      for (const frame of remaining) {
        countsLeft.set(
          frame.targetPatternId,
          (countsLeft.get(frame.targetPatternId) || 0) + 1
        );
      }
      let candidates = remaining.filter(
        (frame) => frame.targetPatternId !== previousPattern
      );
      if (!candidates.length) candidates = remaining;
      candidates.sort((a, b) => {
        const countDiff =
          (countsLeft.get(b.targetPatternId) || 0) -
          (countsLeft.get(a.targetPatternId) || 0);
        if (countDiff !== 0) return countDiff;
        return (
          hashString(date + ':order:' + a.id) -
          hashString(date + ':order:' + b.id)
        );
      });
      const pick = candidates[0];
      const index = remaining.indexOf(pick);
      remaining.splice(index, 1);
      ordered.push(pick);
      previousPattern = pick.targetPatternId;
    }

    return {
      version: 2,
      date,
      frameIds: ordered.map((frame) => frame.id),
      newPatternIds,
      newPatternId: newPatternIds[0] || null,
    };
  }

  function markSessionIntroduced(state, session, nowIso) {
    if (!session) return false;
    const ids = Array.isArray(session.newPatternIds)
      ? session.newPatternIds.slice()
      : session.newPatternId
        ? [session.newPatternId]
        : [];
    let changed = false;
    for (const id of ids) {
      const ps = state.patterns[id];
      if (!ps || ps.introduced) continue;
      ps.introduced = true;
      ps.introducedOn = session.date;
      ps.nextDueIso = nowIso || new Date().toISOString();
      const stamp = Math.max(0, Math.floor(Date.parse(nowIso || '') || Date.now()));
      ps.updatedAt = Math.max(Number(ps.updatedAt) || 0, stamp);
      state.updatedAt = Math.max(Number(state.updatedAt) || 0, stamp);
      changed = true;
    }
    return changed;
  }

  function recordAttempt(
    state,
    frameId,
    selectedSlotId,
    responseMs,
    nowIso,
    dateKey
  ) {
    const data = ensureBuilt();
    const frame = data.frameMap.get(String(frameId || ''));
    if (!frame) return null;
    const slotMap = data.slotsByFrame.get(frame.id);
    const targetSlot = slotMap.get(frame.targetSlotId);
    const selectedSlot = slotMap.get(String(selectedSlotId || '')) || null;
    const correct = !!selectedSlot && selectedSlot.id === targetSlot.id;
    const now = nowIso ? new Date(nowIso) : new Date();
    const ps = state.patterns[targetSlot.patternId];
    if (!ps) return null;
    ps.introduced = true;
    if (!ps.introducedOn) {
      ps.introducedOn = dateKey || localDateKeyFromDate(now);
    }
    if (correct) {
      ps.reps = (Number(ps.reps) || 0) + 1;
      ps.ease = Math.min(2.8, (Number(ps.ease) || 2.5) + 0.1);
      const ladder = [0, 1, 3, 7, 14, 30];
      ps.intervalDays =
        ps.reps < ladder.length
          ? ladder[ps.reps]
          : Math.min(60, Math.max(1, Math.round((ps.intervalDays || 1) * ps.ease)));
      ps.nextDueIso = new Date(
        now.getTime() + ps.intervalDays * DAY_MS
      ).toISOString();
    } else {
      ps.lapses = (Number(ps.lapses) || 0) + 1;
      ps.reps = 0;
      ps.ease = Math.max(1.3, (Number(ps.ease) || 2.5) - 0.2);
      ps.intervalDays = 1;
      ps.nextDueIso = new Date(now.getTime() + DAY_MS).toISOString();
      const selectedPatternId = selectedSlot
        ? selectedSlot.patternId
        : 'unknown';
      if (selectedPatternId && selectedPatternId !== ps.patternId) {
        ps.confusedWith[selectedPatternId] =
          (Number(ps.confusedWith[selectedPatternId]) || 0) + 1;
      }
    }
    const stamp = Math.max(0, Math.floor(now.getTime()));
    ps.updatedAt = Math.max(Number(ps.updatedAt) || 0, stamp);
    state.updatedAt = Math.max(Number(state.updatedAt) || 0, stamp);
    const attempt = {
      frameId: frame.id,
      targetPatternId: targetSlot.patternId,
      dimension: targetSlot.dimension,
      selectedSlotId: selectedSlot ? selectedSlot.id : '',
      selectedPatternId: selectedSlot ? selectedSlot.patternId : null,
      correct,
      responseMs: Math.max(0, Number(responseMs) || 0),
      at: now.toISOString(),
    };
    state.attempts.push(attempt);
    if (state.attempts.length > MAX_ATTEMPTS) {
      state.attempts = state.attempts.slice(-MAX_ATTEMPTS);
    }
    return {
      correct,
      targetSlot,
      selectedSlot,
      patternState: { ...ps, confusedWith: { ...ps.confusedWith } },
    };
  }

  function computeStats(state, nowIso) {
    const data = ensureBuilt();
    const now = nowIso ? new Date(nowIso) : new Date();
    const attempts = Array.isArray(state && state.attempts) ? state.attempts : [];
    const dimensions = {};
    for (const dim of DIMENSIONS) {
      dimensions[dim] = { correct: 0, total: 0, accuracy: null };
    }
    let correct = 0;
    let bestStreak = 0;
    let running = 0;
    for (const attempt of attempts) {
      const dim = dimensions[attempt.dimension] || dimensions.force;
      dim.total += 1;
      if (attempt.correct) {
        correct += 1;
        dim.correct += 1;
        running += 1;
        if (running > bestStreak) bestStreak = running;
      } else {
        running = 0;
      }
    }
    let currentStreak = 0;
    for (let i = attempts.length - 1; i >= 0; i--) {
      if (!attempts[i].correct) break;
      currentStreak += 1;
    }
    for (const dim of Object.values(dimensions)) {
      dim.accuracy = dim.total ? dim.correct / dim.total : null;
    }

    const patterns = data.patterns.map((pattern) => {
      const ps = state.patterns[pattern.id] || newPatternState(pattern);
      let status = 'learning';
      if (!ps.introduced) status = 'new';
      else if (new Date(ps.nextDueIso).getTime() <= now.getTime()) status = 'due';
      else if (ps.reps >= 4) status = 'mastered';
      return {
        ...pattern,
        ease: ps.ease,
        intervalDays: ps.intervalDays,
        reps: ps.reps,
        lapses: ps.lapses,
        nextDueIso: ps.nextDueIso,
        introduced: ps.introduced,
        introducedOn: ps.introducedOn,
        confusedWith: { ...ps.confusedWith },
        status,
      };
    });

    const confusionMap = new Map();
    for (const pattern of data.patterns) {
      const ps = state.patterns[pattern.id];
      if (!ps) continue;
      for (const [otherId, count] of Object.entries(ps.confusedWith || {})) {
        if (!count || !data.patternMap.has(otherId)) continue;
        const key = pattern.id + '>' + otherId;
        confusionMap.set(key, {
          fromPatternId: pattern.id,
          toPatternId: otherId,
          count,
        });
      }
    }
    const confusions = Array.from(confusionMap.values()).sort(
      (a, b) => b.count - a.count
    );

    return {
      total: attempts.length,
      correct,
      accuracy: attempts.length ? correct / attempts.length : null,
      streak: currentStreak,
      bestStreak,
      dimensions,
      patterns,
      confusions,
    };
  }

  function listPatterns() {
    return ensureBuilt().patterns.map((p) => ({ ...p }));
  }

  function listFrames() {
    return ensureBuilt().frames.slice();
  }

  function getPattern(id) {
    return ensureBuilt().patternMap.get(String(id || '')) || null;
  }

  function getFrame(id) {
    return ensureBuilt().frameMap.get(String(id || '')) || null;
  }

  function getSlot(frameOrId, slotId) {
    const data = ensureBuilt();
    const frame = typeof frameOrId === 'string' ? getFrame(frameOrId) : frameOrId;
    if (!frame) return null;
    const map = data.slotsByFrame.get(frame.id);
    return map ? map.get(String(slotId || '')) || null : null;
  }

  function listLadderFrames() {
    return ensureBuilt().ladderFrames.slice();
  }


  root.MoodWords = {
    get dimensions() {
      return DIMENSIONS.slice();
    },
    get patternCount() {
      return ensureBuilt().patterns.length;
    },
    get frameCount() {
      return ensureBuilt().frames.length;
    },
    validate() {
      ensureBuilt();
      return true;
    },
    listPatterns,
    listFrames,
    listLadderFrames,
    getPattern,
    getFrame,
    getSlot,
    sentenceFor,
    utteranceFor,
    patternPunctuation,
    contrastShift,
    createState,
    normalizeState,
    getDailySession,
    markSessionIntroduced,
    recordAttempt,
    computeStats,
    localDateKeyFromDate,
  };
})(typeof window !== 'undefined' ? window : globalThis);

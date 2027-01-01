(function (root) {
  'use strict';

  let catalogCache = null;
  let catalogByData = null;

  function getData() {
    const data = root.WUBI_ROADMAP_DATA;
    if (!data || !Array.isArray(data.levels) || !data.levels.length) {
      throw new Error('Wubi roadmap data is not loaded.');
    }
    return data;
  }

  function listLevels() {
    return getData().levels.slice();
  }

  function getLevel(id) {
    const wanted = Number(id);
    return getData().levels.find((level) => Number(level.id) === wanted) || null;
  }

  function listSubLevels(levelId) {
    const level = getLevel(levelId);
    return level ? level.subLevels.slice() : [];
  }

  function getSubLevel(id) {
    const wanted = String(id || '');
    for (const level of getData().levels) {
      for (const subLevel of level.subLevels) {
        if (subLevel.id === wanted) return { level, subLevel };
      }
    }
    return null;
  }

  function catalog() {
    const data = getData();
    if (catalogCache && catalogByData === data) return catalogCache;
    const entries = [];
    const subOrder = new Map();
    let order = 0;
    let subIndex = 0;
    for (const level of data.levels) {
      for (const subLevel of level.subLevels) {
        subOrder.set(subLevel.id, subIndex++);
        for (const item of subLevel.items) {
          entries.push({
            item,
            itemId: item.id,
            subLevel,
            subLevelId: subLevel.id,
            level,
            levelId: Number(level.id),
            order: order++,
          });
        }
      }
    }
    catalogCache = { entries, subOrder, byId: new Map(entries.map((e) => [e.itemId, e])) };
    catalogByData = data;
    return catalogCache;
  }

  function listItems() {
    return catalog().entries.map((entry) => entry.item);
  }

  function getItem(itemId) {
    const entry = catalog().byId.get(String(itemId || ''));
    return entry ? entry.item : null;
  }

  function getItemEntry(itemId) {
    return catalog().byId.get(String(itemId || '')) || null;
  }

  function clampNumber(value, min, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(min, num);
  }

  function createSessionStats() {
    return {
      attempts: 0,
      correct: 0,
      totalResponseMs: 0,
      currentStreak: 0,
      bestStreak: 0,
      distinctItems: {},
      classifierAttempts: 0,
      classifierCorrect: 0,
      roundAttempts: 0,
      roundCorrect: 0,
      roundResults: [],
      chars: 0,
      keyErrors: {},
      updatedAt: 0,
    };
  }

  function normalizeSessionStats(raw) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const attempts = Math.max(0, Math.floor(Number(source.attempts) || 0));
    const correct = Math.min(attempts, Math.max(0, Math.floor(Number(source.correct) || 0)));
    const distinctItems = {};
    if (source.distinctItems && typeof source.distinctItems === 'object' && !Array.isArray(source.distinctItems)) {
      for (const [id, stats] of Object.entries(source.distinctItems)) {
        if (!id || !stats || typeof stats !== 'object') continue;
        const itemAttempts = Math.max(0, Math.floor(Number(stats.attempts) || 0));
        distinctItems[id] = {
          attempts: itemAttempts,
          correct: Math.min(itemAttempts, Math.max(0, Math.floor(Number(stats.correct) || 0))),
        };
      }
    }
    const keyErrors = {};
    if (source.keyErrors && typeof source.keyErrors === 'object' && !Array.isArray(source.keyErrors)) {
      for (const [key, count] of Object.entries(source.keyErrors)) {
        const amount = Math.max(0, Math.floor(Number(count) || 0));
        if (key && amount) keyErrors[String(key).toUpperCase()] = amount;
      }
    }
    const roundResults = Array.isArray(source.roundResults)
      ? source.roundResults
          .map((value) => Number(value))
          .filter((value) => Number.isFinite(value) && value >= 0 && value <= 1)
          .slice(-20)
      : [];
    return {
      attempts,
      correct,
      totalResponseMs: Math.max(0, Number(source.totalResponseMs) || 0),
      currentStreak: Math.max(0, Math.floor(Number(source.currentStreak) || 0)),
      bestStreak: Math.max(
        Math.floor(Number(source.currentStreak) || 0),
        Math.max(0, Math.floor(Number(source.bestStreak) || 0))
      ),
      distinctItems,
      classifierAttempts: Math.max(0, Math.floor(Number(source.classifierAttempts) || 0)),
      classifierCorrect: Math.min(
        Math.max(0, Math.floor(Number(source.classifierAttempts) || 0)),
        Math.max(0, Math.floor(Number(source.classifierCorrect) || 0))
      ),
      roundAttempts: Math.max(0, Math.floor(Number(source.roundAttempts) || 0)),
      roundCorrect: Math.min(
        Math.max(0, Math.floor(Number(source.roundAttempts) || 0)),
        Math.max(0, Math.floor(Number(source.roundCorrect) || 0))
      ),
      roundResults,
      chars: Math.max(0, Math.floor(Number(source.chars) || 0)),
      keyErrors,
      updatedAt: Math.max(0, Math.floor(Number(source.updatedAt) || 0)),
    };
  }

  function normalizeItemStats(raw) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const attempts = Math.max(0, Math.floor(Number(source.attempts) || 0));
    const correct = Math.min(attempts, Math.max(0, Math.floor(Number(source.correct) || 0)));
    return {
      attempts,
      correct,
      avgResponseMs: Math.max(0, Number(source.avgResponseMs) || 0),
      lastReviewedAt: typeof source.lastReviewedAt === 'string' ? source.lastReviewedAt : '',
      easeFactor: Math.min(3, Math.max(1.3, Number(source.easeFactor) || 2.5)),
    };
  }

  function refreshUnlocks(progress) {
    const levels = listLevels().sort((a, b) => Number(a.id) - Number(b.id));
    const completed = new Set(progress.completedSubLevelIds);
    const unlocked = new Set();
    if (levels.length) unlocked.add(Number(levels[0].id));
    for (let i = 1; i < levels.length; i++) {
      const previous = levels[i - 1];
      const previousComplete =
        previous.subLevels.length > 0 &&
        previous.subLevels.every((sub) => completed.has(sub.id));
      if (!previousComplete) break;
      unlocked.add(Number(levels[i].id));
    }
    progress.unlockedLevelIds = Array.from(unlocked).sort((a, b) => a - b);
    return progress;
  }

  function normalizeProgress(raw) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const validSubIds = new Set(catalog().entries.map((entry) => entry.subLevelId));
    const validLevelIds = new Set(listLevels().map((level) => Number(level.id)));
    const completedSubLevelIds = Array.isArray(source.completedSubLevelIds)
      ? Array.from(new Set(source.completedSubLevelIds.map(String).filter((id) => validSubIds.has(id))))
      : [];
    const itemStats = {};
    if (source.itemStats && typeof source.itemStats === 'object' && !Array.isArray(source.itemStats)) {
      for (const [id, stats] of Object.entries(source.itemStats)) {
        if (!id) continue;
        itemStats[id] = normalizeItemStats(stats);
      }
    }
    const subLevelStats = {};
    if (source.subLevelStats && typeof source.subLevelStats === 'object' && !Array.isArray(source.subLevelStats)) {
      for (const [id, stats] of Object.entries(source.subLevelStats)) {
        if (!validSubIds.has(id)) continue;
        subLevelStats[id] = normalizeSessionStats(stats);
      }
    }
    const progress = {
      version: 1,
      unlockedLevelIds: Array.isArray(source.unlockedLevelIds)
        ? source.unlockedLevelIds.map(Number).filter((id) => validLevelIds.has(id))
        : [],
      completedSubLevelIds,
      itemStats,
      subLevelStats,
      activeLevelId: validLevelIds.has(Number(source.activeLevelId))
        ? Number(source.activeLevelId)
        : 0,
      activeSubLevelId: typeof source.activeSubLevelId === 'string' ? source.activeSubLevelId : '',
      updatedAt: Math.max(0, Math.floor(Number(source.updatedAt) || 0)),
    };
    refreshUnlocks(progress);
    if (!progress.unlockedLevelIds.includes(progress.activeLevelId)) {
      progress.activeLevelId = progress.unlockedLevelIds[0] || 0;
    }
    const activeLevel = getLevel(progress.activeLevelId);
    if (!activeLevel) {
      progress.activeLevelId = progress.unlockedLevelIds[0] || 0;
    }
    const levelNow = getLevel(progress.activeLevelId);
    const subIds = levelNow ? levelNow.subLevels.map((sub) => sub.id) : [];
    if (!subIds.includes(progress.activeSubLevelId)) {
      progress.activeSubLevelId = subIds[0] || '';
    }
    return progress;
  }

  function createProgress() {
    return normalizeProgress({});
  }

  function getSessionStats(progress, subLevelId) {
    if (!progress.subLevelStats[subLevelId]) {
      progress.subLevelStats[subLevelId] = createSessionStats();
    }
    return progress.subLevelStats[subLevelId];
  }

  function peekSessionStats(progress, subLevelId) {
    return normalizeSessionStats(progress.subLevelStats[subLevelId]);
  }

  function isLevelUnlocked(progress, levelId) {
    return progress.unlockedLevelIds.includes(Number(levelId));
  }

  function isSubLevelComplete(progress, subLevelId) {
    return progress.completedSubLevelIds.includes(String(subLevelId));
  }

  function isLevelComplete(progress, levelId) {
    const level = getLevel(levelId);
    if (!level) return false;
    return level.subLevels.every((sub) => isSubLevelComplete(progress, sub.id));
  }

  function evaluateMastery(subLevel, session) {
    const mastery = subLevel.mastery || {};
    const stats = normalizeSessionStats(session);
    const checks = [];
    const attempts = stats.attempts;
    const accuracy = attempts ? stats.correct / attempts : 0;
    if (mastery.minAccuracy != null) {
      const target = Number(mastery.minAccuracy);
      checks.push({
        key: 'accuracy',
        value: accuracy,
        target,
        passed: attempts > 0 && accuracy >= target,
      });
    }
    if (mastery.requiredStreak != null || mastery.rounds != null) {
      const requiredStreak = Number(mastery.requiredStreak) || 0;
      const requiredRounds = Number(mastery.rounds) || 0;
      const minRound = mastery.minRoundAccuracy != null
        ? Number(mastery.minRoundAccuracy)
        : mastery.minAccuracy != null
          ? Number(mastery.minAccuracy)
          : 1;
      const goodRounds = stats.roundResults.filter((value) => value >= minRound).length;
      const streakDone = requiredStreak > 0 && stats.bestStreak >= requiredStreak;
      const roundsDone = requiredRounds > 0 && goodRounds >= requiredRounds;
      checks.push({
        key: 'streakOrRounds',
        value: streakDone ? stats.bestStreak : goodRounds,
        target: requiredStreak > 0 ? requiredStreak : requiredRounds,
        streak: stats.bestStreak,
        rounds: goodRounds,
        requiredStreak,
        requiredRounds,
        passed: streakDone || roundsDone,
      });
    }
    if (mastery.maxAvgResponseMs != null) {
      const target = Number(mastery.maxAvgResponseMs);
      const avg = attempts ? stats.totalResponseMs / attempts : 0;
      checks.push({
        key: 'avgResponseMs',
        value: avg,
        target,
        passed: attempts > 0 && avg <= target,
      });
    }
    if (mastery.minCpm != null) {
      const target = Number(mastery.minCpm);
      const cpm = stats.totalResponseMs > 0 ? stats.chars / (stats.totalResponseMs / 60000) : 0;
      checks.push({
        key: 'cpm',
        value: cpm,
        target,
        passed: attempts > 0 && cpm >= target,
      });
    }
    if (mastery.minClassifierAccuracy != null) {
      const target = Number(mastery.minClassifierAccuracy);
      const classifierAccuracy = stats.classifierAttempts
        ? stats.classifierCorrect / stats.classifierAttempts
        : 0;
      checks.push({
        key: 'classifierAccuracy',
        value: classifierAccuracy,
        target,
        passed: stats.classifierAttempts > 0 && classifierAccuracy >= target,
      });
    }
    if (mastery.requiredItems != null) {
      const target = Math.max(0, Math.floor(Number(mastery.requiredItems) || 0));
      const itemIds = new Set(subLevel.items.map((item) => item.id));
      const mastered = Object.entries(stats.distinctItems).filter(
        ([id, entry]) => itemIds.has(id) && entry.correct > 0
      ).length;
      checks.push({
        key: 'requiredItems',
        value: mastered,
        target,
        passed: target === 0 || mastered >= target,
      });
    }
    const metrics = {
      attempts,
      correct: stats.correct,
      accuracy,
      avgResponseMs: attempts ? stats.totalResponseMs / attempts : 0,
      cpm: stats.totalResponseMs > 0 ? stats.chars / (stats.totalResponseMs / 60000) : 0,
      classifierAccuracy: stats.classifierAttempts
        ? stats.classifierCorrect / stats.classifierAttempts
        : 0,
      distinctMastered: Object.keys(stats.distinctItems).length,
      bestStreak: stats.bestStreak,
      rounds: stats.roundResults,
      chars: stats.chars,
      totalResponseMs: stats.totalResponseMs,
    };
    return {
      passed: checks.length > 0 && checks.every((check) => check.passed),
      checks,
      metrics,
    };
  }

  function recordAttempt(progress, subLevel, result) {
    const outcome = result || {};
    const session = getSessionStats(progress, subLevel.id);
    const correct = Boolean(outcome.correct);
    const mastered = outcome.mastered != null ? Boolean(outcome.mastered) : correct;
    const gradedAttempts = Math.max(
      1,
      Math.floor(Number(outcome.gradedAttempts) || 1)
    );
    const gradedCorrect = Math.min(
      gradedAttempts,
      Math.max(
        0,
        Math.floor(
          outcome.gradedCorrect != null
            ? Number(outcome.gradedCorrect) || 0
            : correct
              ? 1
              : 0
        )
      )
    );
    const responseMs = Math.max(0, Number(outcome.responseMs) || 0);
    const chars = Math.max(0, Number(outcome.chars) || 1);
    const itemId = String(outcome.itemId || '');
    const nowMs = outcome.now != null ? Number(outcome.now) || Date.now() : Date.now();

    session.attempts += gradedAttempts;
    session.correct += gradedCorrect;
    if (correct) {
      session.currentStreak += 1;
      session.bestStreak = Math.max(session.bestStreak, session.currentStreak);
    } else {
      session.currentStreak = 0;
    }
    session.totalResponseMs += responseMs;
    session.chars += chars;

    if (itemId) {
      if (!session.distinctItems[itemId]) {
        session.distinctItems[itemId] = { attempts: 0, correct: 0 };
      }
      session.distinctItems[itemId].attempts += 1;
      if (mastered) session.distinctItems[itemId].correct += 1;

      const previous = progress.itemStats[itemId]
        ? normalizeItemStats(progress.itemStats[itemId])
        : { attempts: 0, correct: 0, avgResponseMs: 0, lastReviewedAt: '', easeFactor: 2.5 };
      const nextAttempts = previous.attempts + 1;
      progress.itemStats[itemId] = {
        attempts: nextAttempts,
        correct: previous.correct + (correct ? 1 : 0),
        avgResponseMs: Math.round(
          (previous.avgResponseMs * previous.attempts + responseMs) / nextAttempts
        ),
        lastReviewedAt: new Date(nowMs).toISOString(),
        easeFactor: correct
          ? Math.min(2.8, previous.easeFactor + 0.05)
          : Math.max(1.3, previous.easeFactor - 0.2),
      };
    }

    if (outcome.classifierAttempted) {
      session.classifierAttempts += 1;
      if (outcome.classifierCorrect) session.classifierCorrect += 1;
    }

    if (Array.isArray(outcome.wrongKeys)) {
      for (const rawKey of outcome.wrongKeys) {
        const key = String(rawKey || '').toUpperCase();
        if (!key) continue;
        session.keyErrors[key] = (session.keyErrors[key] || 0) + 1;
      }
    }

    const roundSize = Math.max(1, Math.floor(Number(subLevel.mastery && subLevel.mastery.roundSize) || 20));
    session.roundAttempts += gradedAttempts;
    session.roundCorrect += gradedCorrect;
    if (session.roundAttempts >= roundSize) {
      session.roundResults.push(session.roundCorrect / session.roundAttempts);
      if (session.roundResults.length > 20) session.roundResults.shift();
      session.roundAttempts = 0;
      session.roundCorrect = 0;
    }

    session.updatedAt = nowMs;
    progress.updatedAt = nowMs;

    const evaluation = evaluateMastery(subLevel, session);
    const wasComplete = isSubLevelComplete(progress, subLevel.id);
    if (evaluation.passed && !wasComplete) {
      progress.completedSubLevelIds.push(subLevel.id);
      progress.completedSubLevelIds = Array.from(new Set(progress.completedSubLevelIds));
    }
    refreshUnlocks(progress);
    return {
      mastery: evaluation,
      completed: evaluation.passed || wasComplete,
      newlyCompleted: evaluation.passed && !wasComplete,
      unlockedLevelIds: progress.unlockedLevelIds.slice(),
    };
  }

  function resetSubLevelSession(progress, subLevelId) {
    progress.subLevelStats[subLevelId] = createSessionStats();
    progress.updatedAt = Date.now();
    return progress;
  }

  function setActive(progress, levelId, subLevelId) {
    const level = getLevel(levelId);
    if (!level || !isLevelUnlocked(progress, level.id)) return null;
    const targetId = subLevelId && level.subLevels.some((sub) => sub.id === subLevelId)
      ? subLevelId
      : level.subLevels[0] && level.subLevels[0].id;
    if (!targetId) return null;
    progress.activeLevelId = Number(level.id);
    progress.activeSubLevelId = targetId;
    progress.updatedAt = Date.now();
    return getSubLevel(targetId);
  }

  function shuffle(list, rng) {
    const out = list.slice();
    const random = typeof rng === 'function' ? rng : Math.random;
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function buildQueue(subLevel, progress, rng) {
    const cat = catalog();
    const items = subLevel.items.slice();
    let ordered;
    if (items.some((item) => item.phase)) {
      const grouped = new Map();
      const phases = [];
      for (const item of items) {
        const phase = item.phase || '';
        if (!grouped.has(phase)) {
          grouped.set(phase, []);
          phases.push(phase);
        }
        grouped.get(phase).push(item);
      }
      ordered = [];
      for (const phase of phases) {
        ordered.push(...shuffle(grouped.get(phase), rng));
      }
    } else {
      ordered = shuffle(items, rng);
    }
    const queue = ordered.map((item) => ({
      itemId: item.id,
      item,
      subLevelId: subLevel.id,
      review: false,
    }));
    if (subLevel.spacedReview && progress && progress.itemStats) {
      const currentOrder = cat.subOrder.get(subLevel.id);
      const currentIds = new Set(items.map((item) => item.id));
      const pool = [];
      for (const entry of cat.entries) {
        if (entry.subLevelId === subLevel.id) continue;
        if (entry.subLevel.mode !== subLevel.mode) continue;
        if (cat.subOrder.get(entry.subLevelId) >= currentOrder) continue;
        if (currentIds.has(entry.itemId)) continue;
        const stat = progress.itemStats[entry.itemId];
        if (!stat || !stat.attempts) continue;
        const accuracy = stat.correct / stat.attempts;
        pool.push({ entry, stat, accuracy });
      }
      pool.sort((a, b) => {
        if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
        if (a.stat.easeFactor !== b.stat.easeFactor) return a.stat.easeFactor - b.stat.easeFactor;
        return String(a.stat.lastReviewedAt).localeCompare(String(b.stat.lastReviewedAt));
      });
      const reviewCount = Math.min(pool.length, Math.max(1, Math.round(items.length * 0.2)));
      const reviewEntries = pool.slice(0, reviewCount).map(({ entry }) => ({
        itemId: entry.itemId,
        item: entry.item,
        subLevelId: entry.subLevelId,
        review: true,
      }));
      const random = typeof rng === 'function' ? rng : Math.random;
      for (const reviewEntry of reviewEntries) {
        const position = Math.floor(random() * (queue.length + 1));
        queue.splice(position, 0, reviewEntry);
      }
    }
    return queue;
  }

  function shortCodeTokens(item) {
    if (!item) return [];
    if (Array.isArray(item.chars) && Array.isArray(item.codes)) {
      return item.chars.map((char, index) => ({
        char,
        code: String(item.codes[index] || '').toLowerCase(),
      }));
    }
    if (item.char && item.code) {
      return [{ char: item.char, code: String(item.code).toLowerCase() }];
    }
    return [];
  }

  function isHanzi(char) {
    return /\p{Script=Han}/u.test(String(char || ''));
  }

  function codesForChar(char) {
    const map = getData().charCodes || {};
    const list = map[char];
    return Array.isArray(list) ? list.slice() : [];
  }

  function textTokens(text) {
    const chars = Array.from(String(text || ''));
    const tokens = [];
    chars.forEach((char, index) => {
      if (!isHanzi(char)) return;
      tokens.push({ char, index, codes: codesForChar(char) });
    });
    return tokens;
  }

  function topErrorKeys(progress, subLevelId, limit) {
    const stats = progress && progress.subLevelStats
      ? normalizeSessionStats(progress.subLevelStats[subLevelId])
      : createSessionStats();
    return Object.entries(stats.keyErrors)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, Math.max(0, Number(limit) || 5))
      .map(([key, count]) => ({ key, count }));
  }

  root.WubiRoadmap = {
    get version() {
      return getData().version || 1;
    },
    listLevels,
    getLevel,
    listSubLevels,
    getSubLevel,
    listItems,
    getItem,
    getItemEntry,
    normalizeProgress,
    createProgress,
    refreshUnlocks,
    getSessionStats,
    peekSessionStats,
    isLevelUnlocked,
    isSubLevelComplete,
    isLevelComplete,
    evaluateMastery,
    recordAttempt,
    resetSubLevelSession,
    setActive,
    buildQueue,
    shortCodeTokens,
    isHanzi,
    codesForChar,
    textTokens,
    topErrorKeys,
  };
})(typeof window !== 'undefined' ? window : globalThis);

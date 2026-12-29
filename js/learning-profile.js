(function (root) {
  'use strict';

  const VERSION = 1;
  const MAX_EVENTS = 1000;
  const RECENT_WINDOW = 20;
  const RECENCY_HALF_LIFE_DAYS = 30;
  const WRONG_WEIGHT = 1.3;
  const CORRECT_WEIGHT = 1.0;
  const MIN_MASTERY_ATTEMPTS = 5;
  const SPEED_BONUS_MS = 3500;
  const SPEED_BONUS_POINTS = 2;

  // Research-backed difficulty weights: harder items count more.
  const DIFFICULTY_WEIGHTS = {
    1: 0.6,
    2: 0.8,
    3: 1.0,
    4: 1.3,
    5: 1.6,
  };
  const MASTERY_THRESHOLDS = {
    needs_work: 0,
    developing: 50,
    proficient: 70,
    mastered: 85,
  };
  const BASE_POINTS = {
    practice: { correct: 8, wrong: 2 },
    measure: { correct: 10, wrong: 2 },
    radical: { correct: 10, wrong: 2 },
    mood: { correct: 10, wrong: 2 },
    adverb: { correct: 4, wrong: 1 },
    component: { correct: 4, wrong: 1 },
  };
  const FEATURE_ORDER = ['practice', 'measure', 'radical', 'mood', 'adverb', 'component'];
  const TASK_ORDER = ['measure', 'radical', 'mood', 'practice', 'component', 'adverb'];
  const DEFAULT_TASK_TARGETS = {
    measure: 5,
    radical: 3,
    mood: 3,
    practice: 1,
    component: 2,
    adverb: 1,
  };
  const DEFAULT_DAILY_POINTS_GOAL = 50;
  const DAY_MS = 86400000;

  function clampDifficulty(value) {
    const n = Math.round(Number(value));
    if (!Number.isFinite(n)) return 3;
    return Math.min(5, Math.max(1, n));
  }

  function difficultyWeight(value) {
    return DIFFICULTY_WEIGHTS[clampDifficulty(value)] || 1;
  }

  function localDateKey(ms) {
    const d = new Date(ms);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function makeEventId(at) {
    const random = Math.random().toString(36).slice(2, 8);
    return String(at) + '-' + random;
  }

  function cleanString(value, max) {
    return String(value == null ? '' : value).trim().slice(0, max);
  }

  function cleanEvent(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const atValue = Number(raw.at);
    const at = Number.isFinite(atValue) && atValue >= 0
      ? Math.min(Math.floor(atValue), 9007199254740991)
      : 0;
    const feature = cleanString(raw.feature, 32);
    const skillId = cleanString(raw.skillId, 120);
    if (!feature || !skillId) return null;
    const difficulty = clampDifficulty(raw.difficulty);
    const correct = !!raw.correct;
    const weightRaw = Number(raw.weight);
    const weight =
      Number.isFinite(weightRaw) && weightRaw >= 0 && weightRaw <= 20
        ? Math.round(weightRaw * 1000) / 1000
        : Math.round(difficultyWeight(difficulty) * (correct ? CORRECT_WEIGHT : WRONG_WEIGHT) * 1000) / 1000;
    const pointsValue = Number(raw.points);
    const points =
      Number.isFinite(pointsValue) && pointsValue >= 0 && pointsValue <= 1000
        ? Math.floor(pointsValue)
        : computePoints(feature, correct, difficulty, Number(raw.responseMs) || 0);
    const responseValue = Number(raw.responseMs);
    const responseMs =
      Number.isFinite(responseValue) && responseValue >= 0
        ? Math.min(Math.floor(responseValue), 3600000)
        : 0;
    return {
      id: cleanString(raw.id, 120) || makeEventId(at),
      at,
      feature,
      skillId,
      label: cleanString(raw.label, 160) || skillId,
      group: cleanString(raw.group, 64) || feature,
      correct,
      difficulty,
      weight,
      points,
      responseMs,
      detail: cleanString(raw.detail, 240),
    };
  }

  function computePoints(feature, correct, difficulty, responseMs) {
    const base = BASE_POINTS[feature] || BASE_POINTS.measure;
    let points = correct ? base.correct : base.wrong;
    points *= difficultyWeight(difficulty);
    if (
      correct &&
      responseMs > 0 &&
      responseMs <= SPEED_BONUS_MS &&
      feature !== 'practice'
    ) {
      points += SPEED_BONUS_POINTS;
    }
    return Math.max(0, Math.round(points));
  }

  function createState() {
    return {
      version: VERSION,
      generation: 0,
      points: 0,
      events: [],
      updatedAt: 0,
    };
  }

  function normalizeState(raw) {
    const state = createState();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state;
    state.generation = Math.max(0, Math.floor(Number(raw.generation) || 0));
    const source = Array.isArray(raw.events) ? raw.events.slice(-2000) : [];
    const byId = new Map();
    for (const row of source) {
      const event = cleanEvent(row);
      if (!event) continue;
      const existing = byId.get(event.id);
      if (!existing || JSON.stringify(event) >= JSON.stringify(existing)) {
        byId.set(event.id, event);
      }
    }
    const events = Array.from(byId.values())
      .sort((a, b) => (a.at !== b.at ? a.at - b.at : a.id.localeCompare(b.id)))
      .slice(-MAX_EVENTS);
    state.events = events;
    state.points = events.reduce((sum, event) => sum + event.points, 0);
    state.updatedAt = Math.max(
      Number(raw.updatedAt) || 0,
      events.reduce((max, event) => Math.max(max, event.at), 0)
    );
    return state;
  }

  function recordEvent(state, input, nowMs) {
    const target = state && typeof state === 'object' ? state : createState();
    const now = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
    const at = Number.isFinite(Number(input && input.at))
      ? Math.floor(Number(input.at))
      : now;
    const feature = cleanString(input && input.feature, 32) || 'measure';
    const difficulty = clampDifficulty(input && input.difficulty);
    const correct = !!(input && input.correct);
    const responseMs = Math.max(0, Math.floor(Number(input && input.responseMs) || 0));
    const event = cleanEvent({
      id: (input && input.id) || makeEventId(at),
      at,
      feature,
      skillId: cleanString(input && input.skillId, 120) || feature,
      label: cleanString(input && input.label, 160),
      group: cleanString(input && input.group, 64) || feature,
      correct,
      difficulty,
      weight:
        Math.round(
          difficultyWeight(difficulty) *
            (correct ? CORRECT_WEIGHT : WRONG_WEIGHT) *
            1000
        ) / 1000,
      points:
        input && Number.isFinite(Number(input.points))
          ? Number(input.points)
          : computePoints(feature, correct, difficulty, responseMs),
      responseMs,
      detail: cleanString(input && input.detail, 240),
    });
    if (!event) return null;
    target.events = Array.isArray(target.events) ? target.events : [];
    target.events.push(event);
    if (target.events.length > MAX_EVENTS) {
      target.events = target.events.slice(-MAX_EVENTS);
    }
    target.points = target.events.reduce((sum, row) => sum + row.points, 0);
    target.updatedAt = Math.max(Number(target.updatedAt) || 0, event.at);
    return event;
  }

  function recencyWeight(at, now) {
    const ageDays = Math.max(0, now - at) / DAY_MS;
    return Math.pow(0.5, ageDays / RECENCY_HALF_LIFE_DAYS);
  }

  function statusForMastery(mastery) {
    if (mastery >= MASTERY_THRESHOLDS.mastered) return 'mastered';
    if (mastery >= MASTERY_THRESHOLDS.proficient) return 'proficient';
    if (mastery >= MASTERY_THRESHOLDS.developing) return 'developing';
    return 'needs_work';
  }

  function aggregateStats(events, now) {
    const recent = events.slice(-RECENT_WINDOW);
    let attempts = 0;
    let correct = 0;
    let points = 0;
    let numerator = 0;
    let denominator = 0;
    let lastAt = 0;
    let wrongCount = 0;
    let lastMistake = null;
    for (const event of events) {
      attempts += 1;
      if (event.correct) correct += 1;
      else wrongCount += 1;
      points += event.points;
      if (event.at > lastAt) lastAt = event.at;
    }
    for (const event of recent) {
      const recency = recencyWeight(event.at, now);
      const weighted = recency * event.weight;
      denominator += weighted;
      if (event.correct) numerator += weighted;
      else {
        const detail = event.detail || '';
        if (!lastMistake || event.at >= lastMistake.at) {
          lastMistake = {
            at: event.at,
            detail,
            chosen: detail ? detail.split('→')[0].trim() : '',
            expected: detail && detail.includes('→')
              ? detail.split('→').slice(1).join('→').trim()
              : '',
          };
        }
      }
    }
    const weightedAccuracy = denominator > 0 ? numerator / denominator : 0;
    const confidence = Math.min(1, attempts / (MIN_MASTERY_ATTEMPTS + 1));
    const daysSinceLast = lastAt ? Math.max(0, now - lastAt) / DAY_MS : 0;
    const retention = Math.pow(0.5, daysSinceLast / RECENCY_HALF_LIFE_DAYS);
    const mastery = Math.round(
      weightedAccuracy * (0.5 + 0.5 * confidence) * retention * 100
    );
    return {
      attempts,
      correct,
      accuracy: attempts ? correct / attempts : 0,
      weightedAccuracy,
      confidence,
      mastery,
      status: statusForMastery(mastery),
      points,
      wrongCount,
      lastAt,
      lastMistake,
    };
  }

  function summarize(stateInput, options) {
    const state = normalizeState(stateInput);
    const now = options && Number.isFinite(Number(options.now))
      ? Number(options.now)
      : Date.now();
    const events = state.events;
    const skillEvents = new Map();
    const groupEvents = new Map();
    const featureEvents = new Map();
    for (const event of events) {
      if (!skillEvents.has(event.skillId)) skillEvents.set(event.skillId, []);
      skillEvents.get(event.skillId).push(event);
      if (!groupEvents.has(event.group)) groupEvents.set(event.group, []);
      groupEvents.get(event.group).push(event);
      if (!featureEvents.has(event.feature)) featureEvents.set(event.feature, []);
      featureEvents.get(event.feature).push(event);
    }

    const skills = [];
    const skillMap = new Map();
    for (const [skillId, list] of skillEvents.entries()) {
      const last = list[list.length - 1];
      const stats = aggregateStats(list, now);
      const skill = {
        skillId,
        label: last.label || skillId,
        feature: last.feature,
        group: last.group,
        ...stats,
      };
      skills.push(skill);
      skillMap.set(skillId, skill);
    }
    skills.sort((a, b) => b.mastery - a.mastery || b.attempts - a.attempts);

    const groups = {};
    for (const [group, list] of groupEvents.entries()) {
      groups[group] = aggregateStats(list, now);
    }
    const features = {};
    for (const [feature, list] of featureEvents.entries()) {
      features[feature] = aggregateStats(list, now);
    }

    let overallNumerator = 0;
    let overallDenominator = 0;
    let weightedMasteryNumerator = 0;
    let weightedMasteryDenominator = 0;
    for (const skill of skills) {
      const weight = Math.max(1, skill.attempts);
      weightedMasteryNumerator += skill.mastery * weight;
      weightedMasteryDenominator += weight;
      for (const event of skillEvents.get(skill.skillId).slice(-RECENT_WINDOW)) {
        const recency = recencyWeight(event.at, now);
        const w = recency * event.weight;
        overallDenominator += w;
        if (event.correct) overallNumerator += w;
      }
    }
    const points = events.reduce((sum, event) => sum + event.points, 0);
    const correct = events.filter((event) => event.correct).length;
    let bestCorrectStreak = 0;
    let running = 0;
    for (const event of events) {
      if (event.correct) {
        running += 1;
        if (running > bestCorrectStreak) bestCorrectStreak = running;
      } else {
        running = 0;
      }
    }
    let currentCorrectStreak = 0;
    for (let i = events.length - 1; i >= 0; i--) {
      if (!events[i].correct) break;
      currentCorrectStreak += 1;
    }

    const dayPoints = new Map();
    for (const event of events) {
      const day = localDateKey(event.at);
      dayPoints.set(day, (dayPoints.get(day) || 0) + event.points);
    }
    const days = Array.from(dayPoints.keys()).sort();
    let currentDayStreak = 0;
    let cursor = new Date(now);
    for (;;) {
      const key = localDateKey(cursor.getTime());
      if (!dayPoints.has(key)) {
        if (currentDayStreak === 0) {
          cursor = new Date(cursor.getTime() - DAY_MS);
          if (dayPoints.has(localDateKey(cursor.getTime()))) continue;
        }
        break;
      }
      currentDayStreak += 1;
      cursor = new Date(cursor.getTime() - DAY_MS);
    }

    const mistakes = events
      .filter((event) => !event.correct)
      .sort((a, b) => b.at - a.at || b.id.localeCompare(a.id))
      .slice(0, 12)
      .map((event) => ({
        ...event,
        skill: skillMap.get(event.skillId) || null,
      }));

    const strengths = skills
      .filter(
        (skill) =>
          skill.status === 'proficient' || skill.status === 'mastered'
      )
      .slice()
      .sort(
        (a, b) =>
          b.mastery - a.mastery ||
          b.weightedAccuracy - a.weightedAccuracy ||
          b.attempts - a.attempts
      )
      .slice(0, 5);
    const difficulties = skills
      .filter((skill) => skill.status === 'needs_work' || skill.status === 'developing')
      .sort(
        (a, b) =>
          a.mastery - b.mastery ||
          b.wrongCount - a.wrongCount ||
          a.attempts - b.attempts
      );
    const fallbackDifficulties = skills
      .slice()
      .sort(
        (a, b) =>
          a.mastery - b.mastery ||
          b.wrongCount - a.wrongCount ||
          a.attempts - b.attempts
      );
    const topDifficulties = (difficulties.length ? difficulties : fallbackDifficulties)
      .slice(0, 5);

    return {
      version: VERSION,
      now,
      points,
      events,
      totalAttempts: events.length,
      correct,
      accuracy: events.length ? correct / events.length : 0,
      weightedAccuracy:
        overallDenominator > 0 ? overallNumerator / overallDenominator : 0,
      overallMastery: weightedMasteryDenominator
        ? Math.round(weightedMasteryNumerator / weightedMasteryDenominator)
        : 0,
      currentCorrectStreak,
      bestCorrectStreak,
      currentDayStreak,
      activeDays: days.length,
      dayPoints,
      skills,
      skillMap,
      groups,
      features,
      strengths,
      difficulties: topDifficulties,
      mistakes,
    };
  }

  function buildDailyPlan(stateInput, options) {
    const settings = options || {};
    const now = Number.isFinite(Number(settings.now))
      ? Number(settings.now)
      : Date.now();
    const summary = summarize(stateInput, { now });
    const dateKey = localDateKey(now);
    const goalRaw = Number(settings.dailyPointsGoal);
    const dailyPointsGoal = Number.isFinite(goalRaw) && goalRaw >= 10
      ? Math.min(500, Math.round(goalRaw))
      : DEFAULT_DAILY_POINTS_GOAL;
    const pointsToday = summary.dayPoints.get(dateKey) || 0;
    const todayEvents = summary.events.filter(
      (event) => localDateKey(event.at) === dateKey
    );
    const progressByFeature = {};
    for (const event of todayEvents) {
      progressByFeature[event.feature] =
        (progressByFeature[event.feature] || 0) + 1;
    }

    function topWeakSkill(feature) {
      return (
        summary.skills
          .filter(
            (skill) =>
              skill.feature === feature &&
              (skill.status === 'needs_work' ||
                skill.status === 'developing')
          )
          .sort(
            (a, b) =>
              a.mastery - b.mastery ||
              b.wrongCount - a.wrongCount ||
              b.attempts - a.attempts
          )[0] || null
      );
    }

    const tasks = [];
    for (const feature of ['measure', 'radical', 'mood', 'component', 'adverb']) {
      const weak = topWeakSkill(feature);
      const target = DEFAULT_TASK_TARGETS[feature] || 3;
      const progress = progressByFeature[feature] || 0;
      tasks.push({
        id: 'task:' + feature,
        feature,
        target,
        progress,
        done: progress >= target,
        focusLabel: weak ? weak.label : '',
        focusSkillId: weak ? weak.skillId : '',
        hasWeakFocus: !!weak,
        priority: weak ? 0 : 1,
      });
    }

    if (settings.deckTask) {
      const deckTargetRaw = Number(settings.deckTask.target);
      const deckProgressRaw = Number(settings.deckTask.progress);
      const target = Number.isFinite(deckTargetRaw) && deckTargetRaw >= 1
        ? Math.max(1, Math.round(deckTargetRaw))
        : Math.max(1, progressByFeature.practice || 1);
      const progress = Number.isFinite(deckProgressRaw) && deckProgressRaw >= 0
        ? Math.floor(deckProgressRaw)
        : progressByFeature.practice || 0;
      const weak = topWeakSkill('practice');
      tasks.push({
        id: 'task:practice',
        feature: 'practice',
        target,
        progress,
        done: progress >= target,
        focusLabel:
          settings.deckTask.label || (weak ? weak.label : ''),
        focusSkillId:
          settings.deckTask.skillId || (weak ? weak.skillId : ''),
        hasWeakFocus: !!weak,
        priority: weak ? 0 : 1,
      });
    }

    tasks.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      return (
        TASK_ORDER.indexOf(a.feature) - TASK_ORDER.indexOf(b.feature)
      );
    });

    const doneTasks = tasks.filter((task) => task.done).length;
    return {
      date: dateKey,
      pointsToday,
      dailyPointsGoal,
      goalProgress: Math.min(1, pointsToday / dailyPointsGoal),
      goalReached: pointsToday >= dailyPointsGoal,
      tasks,
      tasksDone: doneTasks,
      tasksTotal: tasks.length,
      nextTask: tasks.find((task) => !task.done) || null,
      summary,
    };
  }

  function weightForSkill(skill, now) {
    if (!skill) return 1.4;
    const nowMs = Number.isFinite(Number(now)) ? Number(now) : Date.now();
    let weight = 1;
    if (skill.status === 'needs_work') weight = 4;
    else if (skill.status === 'developing') weight = 2.5;
    else if (skill.status === 'proficient') weight = 1;
    else if (skill.status === 'mastered') weight = 0.35;
    if (skill.lastMistake) {
      const ageDays = Math.max(0, nowMs - skill.lastMistake.at) / DAY_MS;
      if (ageDays <= 1) weight += 2;
      else if (ageDays <= 3) weight += 1;
      else if (ageDays <= 7) weight += 0.4;
    }
    return Math.max(0.2, Math.round(weight * 100) / 100);
  }

  function featureOrder() {
    return FEATURE_ORDER.slice();
  }

  root.LearningProfile = {
    VERSION,
    MAX_EVENTS,
    RECENT_WINDOW,
    RECENCY_HALF_LIFE_DAYS,
    WRONG_WEIGHT,
    CORRECT_WEIGHT,
    MIN_MASTERY_ATTEMPTS,
    DIFFICULTY_WEIGHTS,
    MASTERY_THRESHOLDS,
    FEATURE_ORDER,
    difficultyWeight,
    computePoints,
    createState,
    normalizeState,
    recordEvent,
    summarize,
    buildDailyPlan,
    weightForSkill,
    statusForMastery,
    featureOrder,
  };
})(typeof window !== 'undefined' ? window : globalThis);

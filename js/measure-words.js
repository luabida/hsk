(function (root) {
  'use strict';

  const TOP_LIMIT = 10;
  let built = null;

  function ensureBuilt() {
    if (built) return built;
    const data = root.MEASURE_WORDS_DATA;
    if (
      !data ||
      !Array.isArray(data.classifiers) ||
      !Array.isArray(data.nouns)
    ) {
      throw new Error('Measure word data is not loaded.');
    }

    const rawClassifiers = data.classifiers.slice().sort((a, b) => {
      const ra = Number(a.rank) || 0;
      const rb = Number(b.rank) || 0;
      return ra - rb;
    });
    const classifierList = rawClassifiers.map((raw, index) => ({
      zh: raw.zh,
      pinyin: raw.pinyin || '',
      en: raw.en || '',
      rank: index + 1,
      top: index < TOP_LIMIT,
    }));
    const classifierMap = new Map();
    for (const classifier of classifierList) {
      if (classifierMap.has(classifier.zh)) {
        throw new Error('Duplicate classifier: ' + classifier.zh);
      }
      classifierMap.set(classifier.zh, classifier);
    }
    const topSet = new Set(
      classifierList.slice(0, TOP_LIMIT).map((c) => c.zh)
    );

    const nounMap = new Map();
    const nouns = data.nouns.map((raw, index) => {
      if (nounMap.has(raw.zh)) {
        throw new Error('Duplicate noun: ' + raw.zh);
      }
      const answers = (raw.answers || []).map((a) => {
        const zh = typeof a === 'string' ? a : a.zh;
        return {
          zh,
          formal: typeof a === 'object' && a ? !!a.formal : false,
          note: typeof a === 'object' && a && a.note ? a.note : '',
        };
      });
      if (!answers.length) {
        throw new Error('Noun has no answers: ' + raw.zh);
      }
      for (const answer of answers) {
        if (!classifierMap.has(answer.zh)) {
          throw new Error(
            'Unknown classifier "' + answer.zh + '" for noun ' + raw.zh
          );
        }
      }
      const formalEntry = answers.find((a) => a.formal);
      const formal = formalEntry ? formalEntry.zh : answers[0].zh;
      for (const answer of answers) answer.formal = answer.zh === formal;
      const noun = {
        zh: raw.zh,
        pinyin: raw.pinyin || '',
        en: raw.en || '',
        category: raw.category || 'general',
        sentence: raw.sentence || '',
        answers,
        formal,
        index,
      };
      nounMap.set(noun.zh, noun);
      return noun;
    });

    const classifierNouns = new Map();
    for (const noun of nouns) {
      for (const answer of noun.answers) {
        if (!classifierNouns.has(answer.zh)) classifierNouns.set(answer.zh, []);
        classifierNouns.get(answer.zh).push(noun);
      }
    }

    built = {
      classifierList,
      classifierMap,
      topList: classifierList.slice(0, TOP_LIMIT),
      topSet,
      nouns,
      nounMap,
      classifierNouns,
    };
    return built;
  }

  function normalize(value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ü/g, 'v')
      .trim();
  }

  function matches(query, fields) {
    const q = normalize(query);
    if (!q) return true;
    return fields.some((field) => normalize(field).includes(q));
  }

  function searchClassifiers(query) {
    const state = ensureBuilt();
    if (!normalize(query)) return state.classifierList.slice();
    return state.classifierList.filter((classifier) =>
      matches(query, [classifier.zh, classifier.pinyin, classifier.en])
    );
  }

  function listClassifiers(query) {
    return searchClassifiers(query);
  }

  function listTopClassifiers() {
    return ensureBuilt().topList.slice();
  }

  function listNouns(query, options) {
    const state = ensureBuilt();
    const category = options && options.category;
    return state.nouns.filter(
      (noun) =>
        (!category || noun.category === category) &&
        matches(query, [
          noun.zh,
          noun.pinyin,
          noun.en,
          noun.category,
          ...noun.answers.map((a) => a.zh),
        ])
    );
  }

  function getClassifier(zh) {
    return ensureBuilt().classifierMap.get(String(zh == null ? '' : zh)) || null;
  }

  function getNoun(zh) {
    return ensureBuilt().nounMap.get(String(zh == null ? '' : zh)) || null;
  }

  function getNounsForClassifier(zh) {
    return (ensureBuilt().classifierNouns.get(String(zh == null ? '' : zh)) || []).slice();
  }

  function shuffle(list, rng) {
    const out = list.slice();
    const random = rng || Math.random;
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function randomNoun(excludeZh, rng) {
    const state = ensureBuilt();
    const pool = excludeZh
      ? state.nouns.filter((noun) => noun.zh !== excludeZh)
      : state.nouns;
    const list = pool.length ? pool : state.nouns;
    const random = rng || Math.random;
    return list[Math.floor(random() * list.length)];
  }

  function buildQuestion(nounOrZh, rng) {
    const state = ensureBuilt();
    const noun =
      typeof nounOrZh === 'string' ? getNoun(nounOrZh) : nounOrZh;
    if (!noun) return null;
    const answerSet = new Set(noun.answers.map((a) => a.zh));
    const desired = 8;
    const formalAnswer = noun.answers.find((a) => a.formal) || noun.answers[0];
    const alternatives = noun.answers.filter((a) => a.zh !== formalAnswer.zh);
    // Show the most formal choice plus one accepted colloquial alternative.
    const activeAnswers = [formalAnswer];
    if (alternatives.length) activeAnswers.push(alternatives[alternatives.length - 1]);
    const activeSet = new Set(activeAnswers.map((a) => a.zh));
    const excluded = new Set([...answerSet, ...activeSet]);

    const topPool = shuffle(
      state.topList.filter((c) => !excluded.has(c.zh)),
      rng
    );
    const topSlots = Math.min(2, Math.max(0, desired - activeAnswers.length));
    const topPicks = topPool.slice(0, topSlots);

    const otherPool = shuffle(
      state.classifierList.filter(
        (c) => !excluded.has(c.zh) && !state.topSet.has(c.zh)
      ),
      rng
    );
    const need = Math.max(0, desired - activeAnswers.length - topPicks.length);
    const otherPicks = otherPool.slice(0, need);

    const optionIds = new Set([
      ...activeAnswers.map((a) => a.zh),
      ...topPicks.map((c) => c.zh),
      ...otherPicks.map((c) => c.zh),
    ]);
    const options = Array.from(optionIds)
      .map((zh) => state.classifierMap.get(zh))
      .filter(Boolean)
      .sort((a, b) => a.rank - b.rank);

    return {
      noun,
      sentence: noun.sentence,
      answers: noun.answers.map((a) => ({ ...a })),
      formal: noun.formal,
      options,
    };
  }

  function checkAnswer(question, zh) {
    const state = ensureBuilt();
    if (!question) {
      return {
        correct: false,
        chosen: null,
        formal: null,
        isFormal: false,
        accepted: [],
      };
    }
    const chosenZh = String(zh == null ? '' : zh);
    const accepted = question.answers.find((a) => a.zh === chosenZh) || null;
    return {
      correct: !!accepted,
      chosen: state.classifierMap.get(chosenZh) || null,
      formal: state.classifierMap.get(question.formal) || null,
      isFormal: chosenZh === question.formal,
      accepted: question.answers
        .filter((a) => a.zh !== question.formal)
        .map((a) => ({ ...a, classifier: state.classifierMap.get(a.zh) || null })),
    };
  }

  root.MeasureWords = {
    get topCount() {
      return TOP_LIMIT;
    },
    get classifierCount() {
      return ensureBuilt().classifierList.length;
    },
    get nounCount() {
      return ensureBuilt().nouns.length;
    },
    listClassifiers,
    listTopClassifiers,
    searchClassifiers,
    listNouns,
    getClassifier,
    getNoun,
    getNounsForClassifier,
    randomNoun,
    buildQuestion,
    checkAnswer,
  };
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';

  let built = null;

  function radicalPinyin(glyph) {
    const meanings = root.HANZI_MEANINGS || {};
    const rows = meanings[glyph];
    if (Array.isArray(rows) && rows[0] && rows[0][0]) {
      return String(rows[0][0]).split(/[;,]/)[0].trim();
    }
    return '';
  }

  function normalizeMeaning(value) {
    return String(value || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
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

  function pick(list, rng) {
    if (!list || !list.length) return null;
    const random = rng || Math.random;
    return list[Math.floor(random() * list.length)];
  }

  function ensureBuilt() {
    if (built) return built;
    const raw =
      root.HANZI_DECOMPOSITION_DATA && root.HANZI_DECOMPOSITION_DATA.entries
        ? root.HANZI_DECOMPOSITION_DATA.entries
        : {};
    const graph = root.HanziGraph || null;
    const lexicon = root.WORD_LEXICON || {};
    const commonChars = new Set(
      Object.keys(lexicon).filter(
        (word) => Array.from(word).length === 1 && /\p{Script=Han}/u.test(word)
      )
    );

    const radicalsByGlyph = new Map();
    const charMap = new Map();

    for (const [char, row] of Object.entries(raw)) {
      if (!commonChars.has(char)) continue;
      const info = Array.isArray(row) ? row[2] : null;
      if (!Array.isArray(info)) continue;
      const number = info[0];
      const glyph = String(info[1] || '');
      const meaning = String(info[2] || '').trim();
      if (!glyph || !meaning) continue;
      if (char === glyph) continue;
      if (graph && graph.has && graph.has(char) && graph.rankOf(char) == null) {
        continue;
      }
      let radical = radicalsByGlyph.get(glyph);
      if (!radical) {
        radical = {
          id: number + ':' + glyph,
          number,
          glyph,
          meaning,
          pinyin: radicalPinyin(glyph),
          examples: [],
        };
        radicalsByGlyph.set(glyph, radical);
      }
      if (!radical.examples.includes(char)) radical.examples.push(char);
      charMap.set(char, {
        char,
        radical,
        rank: graph && graph.has && graph.has(char) ? graph.rankOf(char) : null,
        order: charMap.size,
      });
    }

    for (const radical of radicalsByGlyph.values()) {
      radical.examples.sort((a, b) => {
        const ca = charMap.get(a);
        const cb = charMap.get(b);
        const ra = ca && ca.rank != null ? ca.rank : Infinity;
        const rb = cb && cb.rank != null ? cb.rank : Infinity;
        if (ra !== rb) return ra - rb;
        return (ca ? ca.order : 0) - (cb ? cb.order : 0);
      });
    }

    const radicalList = Array.from(radicalsByGlyph.values())
      .filter((radical) => radical.examples.length)
      .sort((a, b) => b.examples.length - a.examples.length);
    const quizChars = Array.from(charMap.values()).sort((a, b) => {
      const ra = a.rank != null ? a.rank : Infinity;
      const rb = b.rank != null ? b.rank : Infinity;
      return ra - rb || a.order - b.order;
    });

    built = {
      radicalList,
      radicalsByGlyph,
      charMap,
      quizChars,
      distractorRadicals: radicalList.slice(0, 80),
    };
    return built;
  }

  function listRadicals() {
    return ensureBuilt().radicalList.slice();
  }

  function getRadical(glyph) {
    return ensureBuilt().radicalsByGlyph.get(String(glyph == null ? '' : glyph)) || null;
  }

  function getRadicalForCharacter(char) {
    const item = ensureBuilt().charMap.get(String(char == null ? '' : char));
    return item ? item.radical : null;
  }

  function examplePool(radical, excludeChar, limit) {
    const max = limit || 12;
    const source = radical.examples.slice(0, max).filter((char) => char !== excludeChar);
    if (source.length) return source;
    return radical.examples.filter((char) => char !== excludeChar);
  }

  function pickDistractorRadicals(correct, rng) {
    const state = ensureBuilt();
    const correctMeaning = normalizeMeaning(correct.meaning);
    const isUsable = (radical) =>
      radical &&
      radical.glyph !== correct.glyph &&
      normalizeMeaning(radical.meaning) !== correctMeaning;

    const pools = [
      state.distractorRadicals.filter(isUsable),
      state.radicalList.filter(isUsable),
    ];
    const seen = new Set([correct.glyph]);
    const chosen = [];
    for (const pool of pools) {
      for (const radical of shuffle(pool, rng)) {
        if (seen.has(radical.glyph)) continue;
        seen.add(radical.glyph);
        chosen.push(radical);
        if (chosen.length === 3) return chosen;
      }
    }
    return chosen;
  }

  function buildCharacterQuestion(radical, excludeChar, rng) {
    const state = ensureBuilt();
    const target =
      typeof radical === 'string'
        ? state.radicalsByGlyph.get(radical)
        : radical;
    if (!target) return null;
    const char = pick(examplePool(target, excludeChar, 12), rng);
    if (!char) return null;
    const distractors = pickDistractorRadicals(target, rng);
    const options = shuffle([target, ...distractors], rng);
    return {
      mode: 'character',
      char,
      radical: target,
      options,
    };
  }

  function buildRadicalQuestion(radical, excludeChar, rng) {
    const state = ensureBuilt();
    const target =
      typeof radical === 'string'
        ? state.radicalsByGlyph.get(radical)
        : radical;
    if (!target) return null;
    const correctChar = pick(examplePool(target, excludeChar, 12), rng);
    if (!correctChar) return null;

    const distractors = pickDistractorRadicals(target, rng);
    const optionChars = [];
    const seenChars = new Set([correctChar]);
    for (const distractor of distractors) {
      const candidate = pick(examplePool(distractor, null, 12), rng);
      if (!candidate || seenChars.has(candidate)) continue;
      seenChars.add(candidate);
      optionChars.push(candidate);
    }
    for (const radicalEntry of shuffle(state.radicalList, rng)) {
      if (optionChars.length >= 3) break;
      if (radicalEntry.glyph === target.glyph) continue;
      if (normalizeMeaning(radicalEntry.meaning) === normalizeMeaning(target.meaning)) {
        continue;
      }
      const candidate = pick(examplePool(radicalEntry, null, 12), rng);
      if (!candidate || seenChars.has(candidate)) continue;
      seenChars.add(candidate);
      optionChars.push(candidate);
    }
    if (optionChars.length < 3) return null;

    return {
      mode: 'radical',
      char: correctChar,
      radical: target,
      options: shuffle([correctChar, ...optionChars.slice(0, 3)], rng),
    };
  }

  function buildQuestion(excludeChar, rng) {
    const state = ensureBuilt();
    if (!state.radicalList.length) return null;
    const radical = pick(state.radicalList, rng);
    return buildCharacterQuestion(radical, excludeChar, rng);
  }

  function checkAnswer(question, answer) {
    if (!question) {
      return { correct: false, chosen: null, radical: null };
    }
    if (question.mode === 'radical') {
      const chosen = String(answer == null ? '' : answer);
      return {
        correct: chosen === question.char,
        chosen,
        radical: question.radical,
      };
    }
    const chosen = getRadical(answer);
    return {
      correct: !!chosen && chosen.glyph === question.radical.glyph,
      chosen,
      radical: question.radical,
    };
  }

  root.Radicals = {
    get radicalCount() {
      return ensureBuilt().radicalList.length;
    },
    get characterCount() {
      return ensureBuilt().quizChars.length;
    },
    listRadicals,
    getRadical,
    getRadicalForCharacter,
    buildCharacterQuestion,
    buildRadicalQuestion,
    buildQuestion,
    checkAnswer,
  };
})(typeof window !== 'undefined' ? window : globalThis);

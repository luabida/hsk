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

  function buildQuestion(excludeChar, rng) {
    const state = ensureBuilt();
    const random = rng || Math.random;
    if (!state.quizChars.length) return null;
    const pool = excludeChar
      ? state.quizChars.filter((item) => item.char !== excludeChar)
      : state.quizChars;
    const list = pool.length ? pool : state.quizChars;
    const pick = list[Math.floor(random() * list.length)];
    const correct = pick.radical;
    const distractorPool = state.radicalList.filter(
      (radical) =>
        radical.glyph !== correct.glyph &&
        radical.meaning &&
        radical.pinyin
    );
    const distractors = shuffle(distractorPool, rng).slice(0, 3);
    if (distractors.length < 3) {
      for (const radical of shuffle(state.radicalList, rng)) {
        if (radical.glyph === correct.glyph) continue;
        if (distractors.some((item) => item.glyph === radical.glyph)) continue;
        distractors.push(radical);
        if (distractors.length === 3) break;
      }
    }
    const options = shuffle([correct, ...distractors], rng);
    return {
      char: pick.char,
      rank: pick.rank,
      radical: correct,
      options,
    };
  }

  function checkAnswer(question, glyph) {
    const chosen = getRadical(glyph);
    const correct =
      !!question &&
      !!chosen &&
      chosen.glyph === question.radical.glyph;
    return {
      correct,
      chosen,
      radical: question ? question.radical : null,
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
    buildQuestion,
    checkAnswer,
  };
})(typeof window !== 'undefined' ? window : globalThis);

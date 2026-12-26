(function (root) {
  'use strict';

  const COMPONENT_PINYIN_ALIASES = {
    '䒑': 'cao',
    '⺙': 'pu',
    'コ': 'kou',
    '⺊': 'bu',
    '⺌': 'xiao',
    '⺧': 'niu',
    '⻊': 'zu',
    '龵': 'shou',
    '癶': 'bo',
    '⺀': 'bing',
  };

  let built = null;
  const searchCache = new Map();

  function normalizePinyin(value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .replace(/u:/g, 'v')
      .replace(/[üǖǘǚǜ]/g, 'v')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[0-5]/g, '')
      .replace(/[^a-zv]/g, '');
  }

  function ensureBuilt() {
    if (built) return built;
    const graphData = root.HANZI_GRAPH_DATA;
    const meanings = root.HANZI_MEANINGS || {};
    const etymology = root.HANZI_ETYMOLOGY || {};
    const decomposition = root.HANZI_DECOMPOSITION_DATA || null;

    const pinyinToSet = new Map();
    const addReading = (char, rawReading) => {
      const key = normalizePinyin(rawReading);
      if (!key) return;
      let set = pinyinToSet.get(key);
      if (!set) {
        set = new Set();
        pinyinToSet.set(key, set);
      }
      set.add(char);
    };

    for (const [char, rows] of Object.entries(meanings)) {
      if (Array.from(char).length !== 1 || !Array.isArray(rows)) continue;
      for (const row of rows) {
        if (!Array.isArray(row)) continue;
        for (const part of String(row[0] || '').split(/[;,/、\s]+/)) {
          addReading(char, part);
        }
      }
    }
    for (const [char, etym] of Object.entries(etymology)) {
      if (Array.from(char).length !== 1 || !Array.isArray(etym) || !etym[3]) {
        continue;
      }
      for (const part of String(etym[3]).split(/[;,/、\s]+/)) {
        addReading(char, part);
      }
    }
    if (decomposition && decomposition.entries) {
      for (const raw of Object.values(decomposition.entries)) {
        if (!raw || !raw[3] || typeof raw[3] !== 'object') continue;
        for (const [char, info] of Object.entries(raw[3])) {
          if (Array.isArray(info) && info[0]) addReading(char, info[0]);
        }
      }
    }
    for (const [char, keys] of Object.entries(COMPONENT_PINYIN_ALIASES)) {
      for (const key of String(keys).split(/\s+/)) {
        if (key) addReading(char, key);
      }
    }

    const records = [];
    if (graphData && Array.isArray(graphData.characters)) {
      for (const row of graphData.characters) {
        const char = String(row[0]);
        const rank = row[1] == null ? null : Number(row[1]);
        const direct = Array.from(String(row[2] || ''));
        const primitive = Array.from(String(row[3] || ''));
        if (direct.length >= 2 || primitive.length >= 2) {
          records.push({ char, rank, direct, primitive });
        }
      }
    }

    const syllables = new Set(pinyinToSet.keys());
    syllables.delete('xx');

    built = { pinyinToSet, records, syllables };
    return built;
  }

  function segmentSyllables(text, syllables) {
    const results = [];
    function dfs(pos, parts) {
      if (results.length >= 24) return;
      if (pos === text.length) {
        if (parts.length) results.push(parts.slice());
        return;
      }
      for (let end = pos + 1; end <= text.length && end - pos <= 6; end++) {
        const syllable = text.slice(pos, end);
        if (!syllables.has(syllable)) continue;
        parts.push(syllable);
        dfs(end, parts);
        parts.pop();
        if (results.length >= 24) return;
      }
    }
    dfs(0, []);
    results.sort((a, b) => {
      if (a.length !== b.length) return a.length - b.length;
      return a.join('').localeCompare(b.join(''));
    });
    return results.slice(0, 16);
  }

  function isLatinPinyinChar(char) {
    return /[a-zA-Z0-9:üÜǖǘǚǜáàāǎéèēěíìīǐóòōǒúùūǔńňǹ]/.test(char);
  }

  function parseChunk(chunk, onlyChunk, syllables) {
    const chars = Array.from(chunk);
    const allLatin = chars.every((char) => isLatinPinyinChar(char));
    if (onlyChunk && allLatin) {
      const whole = normalizePinyin(chunk);
      if (syllables.has(whole)) return [];
    }
    const parts = [];
    let latinRun = '';
    const pushLatin = () => {
      if (!latinRun) return;
      const normalized = normalizePinyin(latinRun);
      latinRun = '';
      if (!normalized) {
        parts.push([]);
        return;
      }
      const segmentations = segmentSyllables(normalized, syllables);
      parts.push(
        segmentations.map((syllablesList) =>
          syllablesList.map((syllable) => ({ type: 'pinyin', key: syllable }))
        )
      );
    };

    for (const char of chars) {
      if (isLatinPinyinChar(char)) {
        latinRun += char;
      } else {
        pushLatin();
        parts.push([[{ type: 'hanzi', char }]]);
      }
    }
    pushLatin();

    if (!parts.length) return [];
    if (parts.some((part) => !part.length)) return [];

    let combinations = [[]];
    for (const part of parts) {
      const next = [];
      for (const base of combinations) {
        for (const alt of part) {
          if (base.length + alt.length > 12) continue;
          next.push(base.concat(alt));
          if (next.length >= 32) break;
        }
        if (next.length >= 32) break;
      }
      combinations = next;
      if (!combinations.length) return [];
    }
    return combinations;
  }

  function parseInput(raw) {
    const normalizedRaw = String(raw == null ? '' : raw)
      .replace(/[+＋,，、/|·'’]/g, ' ')
      .trim();
    if (!normalizedRaw) return [];
    const chunks = normalizedRaw.split(/\s+/).filter(Boolean);
    const chunkChoices = [];
    for (const chunk of chunks) {
      const choices = parseChunk(chunk, chunks.length === 1, built.syllables);
      if (!choices.length) return [];
      chunkChoices.push(choices);
    }
    let combos = [[]];
    for (const choices of chunkChoices) {
      const next = [];
      for (const base of combos) {
        for (const choice of choices) {
          if (base.length + choice.length > 12) continue;
          next.push(base.concat(choice));
          if (next.length >= 48) break;
        }
        if (next.length >= 48) break;
      }
      combos = next;
      if (!combos.length) return [];
    }
    return combos.filter((tokens) => tokens.length >= 2);
  }

  function matchComponents(components, tokenSets) {
    if (components.length !== tokenSets.length) return false;
    const used = new Array(tokenSets.length).fill(false);
    function assign(index) {
      if (index === components.length) return true;
      const component = components[index];
      for (let i = 0; i < tokenSets.length; i++) {
        if (used[i] || !tokenSets[i].has(component)) continue;
        used[i] = true;
        if (assign(index + 1)) return true;
        used[i] = false;
      }
      return false;
    }
    return assign(0);
  }

  function search(raw) {
    const state = ensureBuilt();
    const cacheKey = String(raw == null ? '' : raw).trim();
    if (searchCache.has(cacheKey)) return searchCache.get(cacheKey);
    const combos = parseInput(raw);
    if (!combos.length) {
      searchCache.set(cacheKey, []);
      return [];
    }

    const bestByChar = new Map();
    for (const tokens of combos) {
      const tokenSets = [];
      let valid = true;
      for (const token of tokens) {
        if (token.type === 'hanzi') {
          tokenSets.push(new Set([token.char]));
        } else {
          const set = state.pinyinToSet.get(token.key);
          if (!set || !set.size) {
            valid = false;
            break;
          }
          tokenSets.push(set);
        }
      }
      if (!valid) continue;

      const length = tokens.length;
      for (const record of state.records) {
        let matched = null;
        let mode = null;
        if (record.direct.length === length && matchComponents(record.direct, tokenSets)) {
          matched = record.direct;
          mode = 'direct';
        } else if (
          record.primitive.length === length &&
          matchComponents(record.primitive, tokenSets)
        ) {
          matched = record.primitive;
          mode = 'primitive';
        }
        if (!matched) continue;
        const ordered = matched.every((component, index) =>
          tokenSets[index].has(component)
        );
        const score = (mode === 'direct' ? 200 : 180) + (ordered ? 5 : 0);
        const rank = record.rank == null ? Infinity : record.rank;
        const previous = bestByChar.get(record.char);
        if (
          !previous ||
          score > previous.score ||
          (score === previous.score && rank < previous.rank)
        ) {
          bestByChar.set(record.char, {
            char: record.char,
            rank,
            score,
            mode,
            components: matched.slice(),
          });
        }
      }
    }

    const results = Array.from(bestByChar.values())
      .sort((a, b) => {
        if (a.score !== b.score) return b.score - a.score;
        if (a.rank !== b.rank) return a.rank - b.rank;
        return a.char < b.char ? -1 : a.char > b.char ? 1 : 0;
      })
      .map((row) => ({
        char: row.char,
        components: row.components,
        mode: row.mode,
        score: row.score,
      }));
    if (searchCache.size >= 100) searchCache.clear();
    searchCache.set(cacheKey, results);
    return results;
  }

  root.ComponentInput = {
    search,
    normalizePinyin,
    get pinyinCount() {
      return ensureBuilt().pinyinToSet.size;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';

  let built = null;

  function addToIndex(map, key, character) {
    let list = map.get(key);
    if (!list) {
      list = [];
      map.set(key, list);
    }
    list.push(character);
  }

  function keyForComponents(components) {
    return components.slice().sort().join('');
  }

  function ensureBuilt() {
    if (built) return built;
    const data = root.HANZI_GRAPH_DATA;
    if (!data || !Array.isArray(data.characters)) {
      throw new Error('Hanzi graph data is not loaded.');
    }

    const records = [];
    const byChar = new Map();
    const componentToChars = new Map();
    const directComponentToChars = new Map();
    const directComposition = new Map();
    const primitiveComposition = new Map();

    for (let i = 0; i < data.characters.length; i++) {
      const row = data.characters[i];
      const character = String(row[0]);
      const rank = row[1] == null ? null : Number(row[1]);
      const direct = Array.from(row[2] || '');
      const primitive = Array.from(row[3] || '');
      const all = Array.from(row[4] || '');
      const record = {
        character,
        rank,
        order: i,
        direct,
        primitive,
        all,
      };

      records.push(record);
      byChar.set(character, record);

      for (const component of new Set(direct)) {
        addToIndex(directComponentToChars, component, character);
      }
      for (const component of new Set(all)) {
        addToIndex(componentToChars, component, character);
      }
      if (direct.length > 1) {
        addToIndex(directComposition, keyForComponents(direct), character);
      }
      if (primitive.length > 1) {
        addToIndex(primitiveComposition, keyForComponents(primitive), character);
      }
    }

    built = {
      data,
      records,
      byChar,
      componentToChars,
      directComponentToChars,
      directComposition,
      primitiveComposition,
    };
    return built;
  }

  function normalizeComponents(input, rest) {
    const raw =
      rest && rest.length ? [input, ...rest] : Array.isArray(input) ? input : [input];
    const components = [];
    for (const value of raw) {
      if (value == null) continue;
      if (typeof value === 'string') {
        components.push(...Array.from(value.replace(/\s+/g, '')));
      } else if (Array.isArray(value)) {
        components.push(...normalizeComponents(value));
      } else {
        components.push(String(value));
      }
    }
    return components;
  }

  function parseCombineArgs(args) {
    const list = Array.from(args);
    let options = {};
    const last = list[list.length - 1];
    if (last && typeof last === 'object' && !Array.isArray(last)) {
      options = list.pop();
    }
    let components = [];
    if (list.length === 1) components = normalizeComponents(list[0]);
    else if (list.length > 1) components = normalizeComponents(list);
    return { components, options };
  }

  function componentKey(component) {
    return String(component == null ? '' : component).trim();
  }

  function compareByFrequency(state, a, b) {
    const aRecord = state.byChar.get(a);
    const bRecord = state.byChar.get(b);
    const aRank = aRecord.rank == null ? Infinity : aRecord.rank;
    const bRank = bRecord.rank == null ? Infinity : bRecord.rank;
    return aRank - bRank || aRecord.order - bRecord.order;
  }

  function has(char) {
    return ensureBuilt().byChar.has(String(char).trim());
  }

  function rankOf(char) {
    const record = ensureBuilt().byChar.get(String(char).trim());
    return record ? record.rank : null;
  }

  function getCharacter(char) {
    const record = ensureBuilt().byChar.get(String(char).trim());
    if (!record) return null;
    return {
      character: record.character,
      rank: record.rank,
      direct: record.direct.slice(),
      primitive: record.primitive.slice(),
      all: record.all.slice(),
    };
  }

  function componentsOf(char, mode) {
    const selected = mode || 'primitive';
    if (selected !== 'direct' && selected !== 'primitive' && selected !== 'all') {
      throw new TypeError('Unknown components mode: ' + selected);
    }
    const record = ensureBuilt().byChar.get(String(char).trim());
    return record ? record[selected].slice() : null;
  }

  function combine(...args) {
    const { components, options } = parseCombineArgs(args);
    if (components.length < 2) return [];
    const mode = options.mode || 'all';
    if (mode !== 'all' && mode !== 'direct' && mode !== 'primitive') {
      throw new TypeError('Unknown composition mode: ' + mode);
    }
    const state = ensureBuilt();
    const key = keyForComponents(components);
    const matches = new Set();
    if (mode !== 'direct') {
      for (const char of state.primitiveComposition.get(key) || []) matches.add(char);
    }
    if (mode !== 'primitive') {
      for (const char of state.directComposition.get(key) || []) matches.add(char);
    }
    return Array.from(matches).sort((a, b) => compareByFrequency(state, a, b));
  }

  function charactersWithComponent(component, options) {
    const state = ensureBuilt();
    const settings = options || {};
    const key = componentKey(component);
    const source =
      settings.recursive === false
        ? state.directComponentToChars
        : state.componentToChars;
    const list = (source.get(key) || []).slice();
    if (settings.includeSelf === true && state.byChar.has(key) && !list.includes(key)) {
      list.push(key);
      list.sort((a, b) => compareByFrequency(state, a, b));
    }
    return list;
  }

  function componentCount(component, options) {
    return charactersWithComponent(component, options).length;
  }

  function componentStats(component, options) {
    const characters = charactersWithComponent(component, options);
    return {
      component: componentKey(component),
      count: characters.length,
      characters,
    };
  }

  function topComponents(limit, options) {
    const state = ensureBuilt();
    const settings = options || {};
    const source =
      settings.recursive === false
        ? state.directComponentToChars
        : state.componentToChars;
    const includeSelf = settings.includeSelf === true;
    const rows = [];

    for (const [component, chars] of source.entries()) {
      let count = chars.length;
      if (includeSelf && state.byChar.has(component) && !chars.includes(component)) {
        count++;
      }
      rows.push({ component, count });
    }

    rows.sort((a, b) => {
      const countDiff = b.count - a.count;
      if (countDiff) return countDiff;
      const aRecord = state.byChar.get(a.component);
      const bRecord = state.byChar.get(b.component);
      const aRank = aRecord && aRecord.rank != null ? aRecord.rank : Infinity;
      const bRank = bRecord && bRecord.rank != null ? bRecord.rank : Infinity;
      if (aRank !== bRank) return aRank - bRank;
      const aOrder = aRecord ? aRecord.order : Infinity;
      const bOrder = bRecord ? bRecord.order : Infinity;
      if (aOrder !== bOrder) return aOrder - bOrder;
      return a.component.localeCompare(b.component);
    });

    return Number.isFinite(limit) && limit >= 0 ? rows.slice(0, limit) : rows;
  }

  root.HanziGraph = {
    get version() {
      return ensureBuilt().data.version;
    },
    get size() {
      return ensureBuilt().records.length;
    },
    get source() {
      return ensureBuilt().data.source;
    },
    get frequencyCount() {
      return ensureBuilt().data.frequencyCount;
    },
    get traditionalCount() {
      return ensureBuilt().data.traditionalCount;
    },
    get supplementCount() {
      return ensureBuilt().data.supplementCount || 0;
    },
    get characters() {
      return ensureBuilt().records.map((record) => record.character);
    },
    has,
    rankOf,
    get: getCharacter,
    componentsOf,
    combineKey(...args) {
      return keyForComponents(parseCombineArgs(args).components);
    },
    combine,
    charactersWithComponent,
    componentCount,
    componentStats,
    topComponents,
  };
})(typeof window !== 'undefined' ? window : globalThis);

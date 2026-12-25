(function (root) {
  'use strict';

  const cache = new Map();

  function rawEntry(char) {
    const data = root.HANZI_DECOMPOSITION_DATA;
    if (!data || !data.entries) return null;
    return data.entries[String(char).trim()] || null;
  }

  function get(char) {
    const key = String(char == null ? '' : char).trim();
    if (!key) return null;
    if (cache.has(key)) return cache.get(key);
    const raw = rawEntry(key);
    if (!raw) {
      cache.set(key, null);
      return null;
    }
    const radicalRaw = Array.isArray(raw[2]) ? raw[2] : null;
    const entry = {
      character: key,
      tree: raw[0],
      graphical: raw[1] ? Array.from(raw[1]) : [],
      radical: radicalRaw
        ? { number: radicalRaw[0], glyph: radicalRaw[1], meaning: radicalRaw[2] }
        : null,
      phonetics: raw[3] || null,
    };
    cache.set(key, entry);
    return entry;
  }

  function treeOf(char) {
    const entry = get(char);
    return entry ? entry.tree : null;
  }

  function graphicalOf(char) {
    const entry = get(char);
    return entry ? entry.graphical.slice() : null;
  }

  function radicalOf(char) {
    const entry = get(char);
    return entry ? entry.radical : null;
  }

  function phoneticsOf(char) {
    const entry = get(char);
    return entry ? entry.phonetics : null;
  }

  root.HanziDecomposition = {
    get version() {
      return root.HANZI_DECOMPOSITION_DATA
        ? root.HANZI_DECOMPOSITION_DATA.version
        : null;
    },
    get size() {
      return root.HANZI_DECOMPOSITION_DATA
        ? root.HANZI_DECOMPOSITION_DATA.count
        : 0;
    },
    get source() {
      return root.HANZI_DECOMPOSITION_DATA
        ? root.HANZI_DECOMPOSITION_DATA.source
        : '';
    },
    has(char) {
      return !!rawEntry(char);
    },
    get,
    treeOf,
    graphicalOf,
    radicalOf,
    phoneticsOf,
  };
})(typeof window !== 'undefined' ? window : globalThis);

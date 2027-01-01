(function (root) {
  'use strict';

  let built = null;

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
    const data = root.WUBI_LAYOUT_DATA;
    if (!data || !Array.isArray(data.keys) || !data.keys.length) {
      throw new Error('Wubi layout data is not loaded.');
    }
    const zones = Array.isArray(data.zones) ? data.zones : [];
    const zoneMap = new Map(zones.map((zone) => [zone.id, zone]));
    const keys = data.keys.map((raw) => {
      const letter = String(raw.letter || '').toUpperCase();
      if (!/^[A-Z]$/.test(letter)) {
        throw new Error('Invalid Wubi key letter: ' + raw.letter);
      }
      const zone = Number(raw.zone);
      if (!zoneMap.has(zone)) {
        throw new Error('Unknown Wubi zone for key ' + letter);
      }
      const roots = Array.from(
        new Set(
          (raw.roots || [])
            .map((glyph) => String(glyph || '').trim())
            .filter(Boolean)
        )
      );
      if (!roots.length) {
        throw new Error('Wubi key has no roots: ' + letter);
      }
      return {
        letter,
        code: String(raw.code || ''),
        zone,
        zoneInfo: zoneMap.get(zone),
        mnemonic: String(raw.mnemonic || ''),
        roots,
      };
    });
    const keyMap = new Map();
    const roots = [];
    const rootMap = new Map();
    for (const key of keys) {
      if (keyMap.has(key.letter)) {
        throw new Error('Duplicate Wubi key: ' + key.letter);
      }
      keyMap.set(key.letter, key);
      for (const glyph of key.roots) {
        if (rootMap.has(glyph)) {
          throw new Error(
            'Duplicate Wubi root "' + glyph + '" on ' + rootMap.get(glyph).key.letter + ' and ' + key.letter
          );
        }
        const entry = { glyph, key };
        rootMap.set(glyph, entry);
        roots.push(entry);
      }
    }
    const rows = (Array.isArray(data.rows) ? data.rows : ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'])
      .map((row) => String(row || '').toUpperCase().split(''));
    built = {
      version: data.version || 86,
      zones,
      zoneMap,
      keys,
      keyMap,
      roots,
      rootMap,
      rows,
    };
    return built;
  }

  function listKeys() {
    return ensureBuilt().keys.slice();
  }

  function listRoots() {
    return ensureBuilt().roots.slice();
  }

  function listZones() {
    return ensureBuilt().zones.slice();
  }

  function getKey(letter) {
    return ensureBuilt().keyMap.get(String(letter || '').toUpperCase()) || null;
  }

  function getKeyForRoot(glyph) {
    const entry = ensureBuilt().rootMap.get(String(glyph || '').trim());
    return entry ? entry.key : null;
  }

  function getZone(id) {
    return ensureBuilt().zoneMap.get(Number(id)) || null;
  }

  function rows() {
    return ensureBuilt().rows.map((row) => row.slice());
  }

  function buildQuestion(mode, options, rng) {
    const opts = options || {};
    const random = rng || Math.random;
    const kb = ensureBuilt();
    if (mode === 'keyToRoot') {
      const pool = kb.keys.filter((key) => key.letter !== opts.excludeKey);
      const key = pick(pool.length ? pool : kb.keys, random);
      const root = pick(key.roots, random);
      const wrong = shuffle(
        kb.roots
          .filter((entry) => entry.key.letter !== key.letter)
          .map((entry) => entry.glyph),
        random
      ).slice(0, 3);
      return {
        mode: 'keyToRoot',
        key,
        root,
        options: shuffle([root].concat(wrong), random),
      };
    }
    const rootPool = kb.roots.filter(
      (entry) => entry.glyph !== opts.excludeGlyph
    );
    const entry = pick(rootPool.length ? rootPool : kb.roots, random);
    return {
      mode: 'rootToKey',
      root: entry.glyph,
      key: entry.key,
      options: kb.keys.map((key) => key.letter),
    };
  }

  function checkAnswer(question, answer) {
    if (!question) return { correct: false, expected: '' };
    if (question.mode === 'keyToRoot') {
      const expected = question.root;
      return {
        correct: String(answer || '').trim() === expected,
        expected,
      };
    }
    const expected = question.key.letter;
    return {
      correct: String(answer || '').trim().toUpperCase() === expected,
      expected,
    };
  }

  function describeKey(letter) {
    const key = getKey(letter);
    if (!key) return '';
    return key.letter + ' ' + key.code + ' · ' + key.roots.join(' ');
  }

  root.Wubi = {
    get version() {
      return ensureBuilt().version;
    },
    get keyCount() {
      return ensureBuilt().keys.length;
    },
    get rootCount() {
      return ensureBuilt().roots.length;
    },
    listKeys,
    listRoots,
    listZones,
    getKey,
    getKeyForRoot,
    getZone,
    rows,
    buildQuestion,
    checkAnswer,
    describeKey,
  };
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';

  const GROUPS = {
    dictionaryWords: ['data/dictionary-words.js'],
    etymology: [
      'data/etymology.js',
      'data/hanzi-decomposition.js',
      'data/historical-images.js',
    ],
    dictionary: [
      'data/dictionary-words.js',
      'data/etymology.js',
      'data/hanzi-decomposition.js',
      'data/historical-images.js',
    ],
    radicals: [
      'data/etymology.js',
      'data/hanzi-decomposition.js',
      'data/historical-images.js',
    ],
    adverbs: ['data/adverb-registry.js'],
    mood: ['data/mood-frames.js'],
  };

  const CHECKS = {
    dictionaryWords: () => !!root.DICTIONARY_WORDS,
    etymology: () =>
      !!root.HANZI_ETYMOLOGY &&
      !!root.HANZI_DECOMPOSITION_DATA &&
      !!root.HANZI_HISTORICAL_IMAGES,
    dictionary: () =>
      !!root.DICTIONARY_WORDS &&
      !!root.HANZI_ETYMOLOGY &&
      !!root.HANZI_DECOMPOSITION_DATA &&
      !!root.HANZI_HISTORICAL_IMAGES,
    radicals: () =>
      !!root.HANZI_ETYMOLOGY &&
      !!root.HANZI_DECOMPOSITION_DATA &&
      !!root.HANZI_HISTORICAL_IMAGES,
    adverbs: () => !!root.ADVERB_REGISTRY,
    mood: () => !!root.MOOD_FRAMES_DATA,
  };

  const loadedScripts = new Set();
  const pendingScripts = new Map();

  function normaliseGroups(groups) {
    if (Array.isArray(groups)) return groups;
    return groups == null ? [] : [groups];
  }

  function isGroupReady(name) {
    const check = CHECKS[name];
    return check ? !!check() : true;
  }

  function isReady(groups) {
    return normaliseGroups(groups).every(isGroupReady);
  }

  function loadScript(src) {
    if (loadedScripts.has(src)) return Promise.resolve(src);
    if (pendingScripts.has(src)) return pendingScripts.get(src);
    if (typeof document === 'undefined') {
      return Promise.reject(new Error('Cannot load script without a document.'));
    }
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      script.dataset.lazySrc = src;
      script.onload = () => {
        loadedScripts.add(src);
        pendingScripts.delete(src);
        resolve(src);
      };
      script.onerror = () => {
        pendingScripts.delete(src);
        reject(new Error('Failed to load ' + src));
      };
      (document.head || document.body || document.documentElement).appendChild(
        script
      );
    });
    pendingScripts.set(src, promise);
    return promise;
  }

  function ensure(groups) {
    const list = normaliseGroups(groups);
    const tasks = [];
    for (const name of list) {
      if (isGroupReady(name)) continue;
      const scripts = GROUPS[name];
      if (!scripts) continue;
      tasks.push(
        Promise.all(scripts.map((src) => loadScript(src))).then(() => {
          if (!isGroupReady(name)) {
            throw new Error('Data group did not initialise: ' + name);
          }
        })
      );
    }
    return Promise.all(tasks).then(() => true);
  }

  root.DataLoader = {
    groups: Object.keys(GROUPS).slice(),
    sources: GROUPS,
    isReady,
    ensure,
  };
})(typeof window !== 'undefined' ? window : globalThis);

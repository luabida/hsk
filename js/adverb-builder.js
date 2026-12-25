(function (root) {
  'use strict';

  let built = null;

  const DEFAULT_POSITIONS = {
    time: ['sentence-initial', 'after-subject', 'after-time', 'before-verb'],
    degree: ['before-adjective', 'before-state-verb'],
    scope: ['after-subject', 'before-verb'],
    negation: ['after-subject', 'before-verb', 'imperative'],
    possibility: ['sentence-initial', 'after-subject', 'before-verb'],
    attitude: ['sentence-initial', 'after-subject', 'before-verb'],
    manner: ['after-subject', 'before-verb'],
    construction: ['construction'],
    other: ['after-subject', 'before-verb'],
  };

  function ensureBuilt() {
    if (built) return built;
    const data = root.ADVERB_DATA;
    if (!data || !Array.isArray(data.adverbs) || !Array.isArray(data.builders)) {
      throw new Error('Adverb builder data is not loaded.');
    }
    const registry = root.ADVERB_REGISTRY || null;

    const groupMap = new Map();
    for (const group of (registry && registry.groups) || []) {
      groupMap.set(group.id, group);
    }
    for (const group of data.groups || []) {
      if (!groupMap.has(group.id)) groupMap.set(group.id, group);
    }
    const groups = Array.from(groupMap.values());
    const groupLabels = new Map(groups.map((g) => [g.id, g.label]));

    const adverbsByZh = new Map();
    for (const raw of (registry && registry.adverbs) || []) {
      const group = raw.group || 'other';
      adverbsByZh.set(raw.zh, {
        ...raw,
        group,
        groupLabel: raw.groupLabel || groupLabels.get(group) || group,
        categories: Array.isArray(raw.categories) && raw.categories.length
          ? raw.categories.slice()
          : [group + '.general'],
        positions: Array.isArray(raw.positions) && raw.positions.length
          ? raw.positions.slice()
          : (DEFAULT_POSITIONS[group] || DEFAULT_POSITIONS.other).slice(),
        register: raw.register || 'extended',
        sources: Array.isArray(raw.sources) ? raw.sources.slice() : [],
        hskLevels: Array.isArray(raw.hskLevels) ? raw.hskLevels.slice() : [],
      });
    }

    for (const raw of data.adverbs) {
      const existing = adverbsByZh.get(raw.zh) || {};
      const group = raw.group || existing.group || 'other';
      const sources = Array.from(
        new Set([...(existing.sources || []), 'curated'])
      );
      adverbsByZh.set(raw.zh, {
        ...existing,
        ...raw,
        id: raw.id,
        zh: raw.zh,
        pinyin: raw.pinyin || existing.pinyin || '',
        meaning: raw.meaning || existing.meaning || '',
        group,
        groupLabel: raw.groupLabel || existing.groupLabel || groupLabels.get(group) || group,
        categories:
          existing.categories && existing.categories.length
            ? existing.categories
            : [group + '.curated'],
        positions:
          existing.positions && existing.positions.length
            ? existing.positions
            : (DEFAULT_POSITIONS[group] || DEFAULT_POSITIONS.other).slice(),
        register: 'core',
        sources,
        hskLevels: existing.hskLevels || [],
        curated: true,
        builderCovered: false,
      });
    }

    const adverbs = new Map();
    for (const adverb of adverbsByZh.values()) {
      if (adverbs.has(adverb.id)) {
        throw new Error('Duplicate adverb id: ' + adverb.id);
      }
      adverbs.set(adverb.id, adverb);
    }

    const builders = [];
    const builderMap = new Map();
    const variantMap = new Map();
    const usedAdverbs = new Set();
    let variantCount = 0;

    for (const raw of data.builders) {
      if (builderMap.has(raw.id)) {
        throw new Error('Duplicate builder id: ' + raw.id);
      }
      if (!Array.isArray(raw.tokens) || !raw.tokens.length) {
        throw new Error('Builder has no tokens: ' + raw.id);
      }
      const tokens = raw.tokens.map(String);
      const referenceZh = tokens.join('');
      const variants = [];
      const seenAdverbs = new Set();

      for (const rawVariant of raw.variants || []) {
        const adverb = adverbs.get(rawVariant.advId);
        if (!adverb) {
          throw new Error(
            'Unknown adverb "' + rawVariant.advId + '" in builder ' + raw.id
          );
        }
        if (seenAdverbs.has(adverb.id)) {
          throw new Error(
            'Duplicate adverb "' + adverb.id + '" in builder ' + raw.id
          );
        }
        seenAdverbs.add(adverb.id);
        usedAdverbs.add(adverb.id);
        const insertAt = Number(rawVariant.insertAt);
        if (
          !Number.isInteger(insertAt) ||
          insertAt < 0 ||
          insertAt > tokens.length
        ) {
          throw new Error(
            'Invalid insertAt for "' +
              rawVariant.advId +
              '" in builder ' +
              raw.id
          );
        }
        const zh =
          tokens.slice(0, insertAt).join('') +
          adverb.zh +
          tokens.slice(insertAt).join('');
        const variant = {
          id: raw.id + ':' + adverb.id,
          builderId: raw.id,
          advId: adverb.id,
          adverb,
          insertAt,
          zh,
          referenceZh,
          en: String(rawVariant.en || ''),
          note: String(rawVariant.note || ''),
        };
        variants.push(variant);
        variantMap.set(variant.id, variant);
        variantCount++;
      }

      if (!variants.length) {
        throw new Error('Builder has no variants: ' + raw.id);
      }

      const builder = {
        id: raw.id,
        verb: String(raw.verb || ''),
        label: String(raw.label || ''),
        category: String(raw.category || 'other'),
        categoryLabel:
          groupLabels.get(raw.category) ||
          String(raw.category || 'other'),
        tokens: tokens.slice(),
        referenceZh,
        variants,
      };
      builders.push(builder);
      builderMap.set(builder.id, builder);
    }

    for (const adverb of adverbs.values()) {
      adverb.builderCovered = usedAdverbs.has(adverb.id);
    }

    built = {
      data,
      registry,
      groups,
      adverbs,
      builders,
      builderMap,
      variantMap,
      variantCount,
    };
    return built;
  }

  function listGroups() {
    return ensureBuilt()
      .groups.map((group) => ({ ...group }));
  }

  function listAdverbs(groupId) {
    const state = ensureBuilt();
    const list = Array.from(state.adverbs.values());
    return groupId ? list.filter((a) => a.group === groupId) : list;
  }

  function listBuilders() {
    return ensureBuilt().builders.slice();
  }

  function getBuilder(id) {
    return ensureBuilt().builderMap.get(String(id == null ? '' : id)) || null;
  }

  function getVariant(id) {
    return ensureBuilt().variantMap.get(String(id == null ? '' : id)) || null;
  }

  function getAdverb(id) {
    return ensureBuilt().adverbs.get(String(id == null ? '' : id)) || null;
  }

  root.AdverbBuilder = {
    get version() {
      return ensureBuilt().data.version;
    },
    get adverbCount() {
      return ensureBuilt().adverbs.size;
    },
    get builderCount() {
      return ensureBuilt().builders.length;
    },
    get variantCount() {
      return ensureBuilt().variantCount;
    },
    get registryVersion() {
      const registry = ensureBuilt().registry;
      return registry ? registry.version : null;
    },
    listGroups,
    listAdverbs,
    listBuilders,
    getBuilder,
    getVariant,
    getAdverb,
  };
})(typeof window !== 'undefined' ? window : globalThis);

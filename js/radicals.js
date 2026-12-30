(function (root) {
  'use strict';

  let built = null;
  let structureCache = null;
  let componentPoolCache = null;
  let soundFamiliesCache = null;
  let contextCache = null;
  let meaningExamplesCache = null;
  let checkableCharsCache = null;

  function radicalPinyin(glyph) {
    const meanings = root.HANZI_MEANINGS || {};
    const rows = meanings[glyph];
    if (Array.isArray(rows) && rows[0] && rows[0][0]) {
      const value = String(rows[0][0])
        .replace(/[\u200b-\u200d\ufeff]/g, '')
        .split(/[;,]/)[0]
        .trim();
      return value ? value.charAt(0).toLowerCase() + value.slice(1) : '';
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
    const lexiconChars = Array.from(commonChars).filter(
      (char) => !graph || !graph.has || !graph.has(char) || graph.rankOf(char) != null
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
          variants: [],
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

    const variantsByNumber = new Map();
    for (const row of Object.values(raw)) {
      const info = Array.isArray(row) ? row[2] : null;
      if (!Array.isArray(info)) continue;
      const number = info[0];
      const glyph = String(info[1] || '');
      if (!glyph) continue;
      if (!variantsByNumber.has(number)) variantsByNumber.set(number, new Set());
      variantsByNumber.get(number).add(glyph);
    }
    for (const radical of radicalsByGlyph.values()) {
      const forms = variantsByNumber.get(radical.number);
      radical.variants = forms ? Array.from(forms) : [radical.glyph];
      if (!radical.variants.includes(radical.glyph)) {
        radical.variants.unshift(radical.glyph);
      }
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
      lexiconChars,
      commonChars,
      variantsByNumber,
      distractorRadicals: radicalList.slice(0, 80),
    };
    return built;
  }

  function normalizeRole(rawRole) {
    const value = String(rawRole || '').trim();
    if (value === 'iconic') return 'form';
    if (value === 'meaning' || value === 'sound' || value === 'simplified') {
      return value;
    }
    if (value === 'deleted') return 'deleted';
    return 'other';
  }

  function normalizeComponent(raw, index) {
    const glyph = String(raw && raw[1] != null ? raw[1] : '').trim();
    const detail = String(raw && raw[2] != null ? raw[2] : '').trim();
    const note = String(raw && raw[3] != null ? raw[3] : '').trim();
    const role = normalizeRole(raw && raw[0]);
    const isSound = role === 'sound';
    return {
      index,
      glyph,
      rawRole: String(raw && raw[0] ? raw[0] : ''),
      role,
      detail,
      note,
      pinyin: isSound ? detail : radicalPinyin(glyph),
      meaning:
        role === 'meaning' || role === 'form' || role === 'other'
          ? detail
          : '',
      placeholder: !glyph || glyph === '◎',
    };
  }

  function pinyinReadingSet(component) {
    const set = new Set();
    const normalize = (value) =>
      String(value || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, '');
    for (const part of String(component.detail || '').split(/[;,]/)) {
      const value = normalize(part);
      if (value) set.add(value);
    }
    for (const part of String(component.pinyin || '').split(/[;,]/)) {
      const value = normalize(part);
      if (value) set.add(value);
    }
    const meanings = root.HANZI_MEANINGS && root.HANZI_MEANINGS[component.glyph];
    if (Array.isArray(meanings)) {
      for (const row of meanings) {
        if (!Array.isArray(row) || !row[0]) continue;
        for (const part of String(row[0]).split(/[;,]/)) {
          const value = normalize(part);
          if (value) set.add(value);
        }
      }
    }
    return set;
  }

  function soundsEquivalent(current, traditional) {
    if (!current.length || !traditional.length) return false;
    const currentSet = new Set();
    for (const component of current) {
      pinyinReadingSet(component).forEach((value) => currentSet.add(value));
    }
    for (const component of traditional) {
      for (const value of pinyinReadingSet(component)) {
        if (currentSet.has(value)) return true;
      }
    }
    return false;
  }

  function getStructure(char) {
    const value = String(char == null ? '' : char).trim();
    if (!value) return null;
    const state = ensureBuilt();
    if (!structureCache) structureCache = new Map();
    if (structureCache.has(value)) return structureCache.get(value);
    const raw = root.HANZI_ETYMOLOGY && root.HANZI_ETYMOLOGY[value];
    if (!Array.isArray(raw)) {
      structureCache.set(value, null);
      return null;
    }
    let explanation = String(raw[0] || '');
    const rawComponents = Array.isArray(raw[1]) ? raw[1] : [];
    const definition = String(raw[2] || '');
    const pinyin = String(raw[3] || '');
    let components = rawComponents
      .map((component, index) => normalizeComponent(component, index))
      .filter((component) => !!component.glyph);

    if (!components.length) {
      structureCache.set(value, null);
      return null;
    }

    const radicalInfo =
      root.HANZI_DECOMPOSITION_DATA &&
      root.HANZI_DECOMPOSITION_DATA.entries &&
      root.HANZI_DECOMPOSITION_DATA.entries[value]
        ? root.HANZI_DECOMPOSITION_DATA.entries[value][2]
        : null;
    const radical = Array.isArray(radicalInfo)
      ? {
          number: radicalInfo[0],
          glyph: String(radicalInfo[1] || ''),
          meaning: String(radicalInfo[2] || ''),
        }
      : null;

    if (radical && radical.meaning === 'jade') {
      for (const component of components) {
        if (component.glyph === '王' && component.role === 'meaning') {
          component.detail = 'jade';
          component.meaning = 'jade';
        }
      }
    }

    let soundShortcut = false;
    const simplifiedMatch = explanation.match(
      /Simplified form of\s+([\u3400-\u9fff]+)/
    );
    const traditionalChar = simplifiedMatch
      ? Array.from(simplifiedMatch[1])[0]
      : '';
    if (
      traditionalChar &&
      traditionalChar !== value &&
      root.HANZI_ETYMOLOGY &&
      root.HANZI_ETYMOLOGY[traditionalChar]
    ) {
      const traditionalRaw = root.HANZI_ETYMOLOGY[traditionalChar];
      const traditionalComponents = (
        Array.isArray(traditionalRaw[1]) ? traditionalRaw[1] : []
      )
        .map((component, index) =>
          normalizeComponent(component, components.length + index)
        )
        .filter((component) => !!component.glyph);
      const currentSounds = components.filter(
        (component) => component.role === 'sound' && !component.placeholder
      );
      const traditionalSounds = traditionalComponents.filter(
        (component) => component.role === 'sound' && !component.placeholder
      );
      const glyphKey = (list) =>
        list
          .map((component) => component.glyph)
          .sort()
          .join('|');
      if (
        traditionalSounds.length &&
        glyphKey(traditionalSounds) !== glyphKey(currentSounds) &&
        !soundsEquivalent(currentSounds, traditionalSounds)
      ) {
        components = components
          .filter((component) => component.role !== 'sound')
          .concat(traditionalSounds);
        soundShortcut = true;
        explanation =
          String(traditionalRaw[0] || explanation) +
          ' Simplified form of ' +
          traditionalChar +
          '.';
      }
    }

    let radicalRole = null;
    if (radical) {
      let matched = components.find(
        (component) =>
          !component.placeholder && component.glyph === radical.glyph
      );
      if (!matched) {
        matched = components.find(
          (component) =>
            !component.placeholder &&
            component.note &&
            component.note.includes(radical.glyph)
        );
      }
      if (matched) radicalRole = matched.role;
    }

    const meaningComponents = components.filter(
      (component) => component.role === 'meaning' && !component.placeholder
    );
    const formComponents = components.filter(
      (component) => component.role === 'form' && !component.placeholder
    );
    const semanticComponents = components.filter(
      (component) =>
        (component.role === 'meaning' || component.role === 'form') &&
        !component.placeholder
    );
    const soundComponents = components.filter(
      (component) => component.role === 'sound' && !component.placeholder
    );
    const simplifiedComponents = components.filter(
      (component) => component.role === 'simplified' && !component.placeholder
    );

    const recognizable = (component) =>
      state.commonChars.has(component.glyph) ||
      state.radicalsByGlyph.has(component.glyph);
    const surface = new Set();
    const collectSurface = (node) => {
      if (Array.isArray(node)) {
        const head = typeof node[0] === 'string' ? node[0] : '';
        if (
          head &&
          head !== value &&
          Array.from(head).length === 1 &&
          /\p{Script=Han}/u.test(head)
        ) {
          surface.add(head);
        }
        for (let i = 1; i < node.length; i++) collectSurface(node[i]);
      } else if (
        typeof node === 'string' &&
        node !== value &&
        Array.from(node).length === 1 &&
        /\p{Script=Han}/u.test(node)
      ) {
        surface.add(node);
      }
    };
    const rawEntry =
      root.HANZI_DECOMPOSITION_DATA &&
      root.HANZI_DECOMPOSITION_DATA.entries
        ? root.HANZI_DECOMPOSITION_DATA.entries[value]
        : null;
    if (rawEntry) collectSurface(rawEntry[0]);
    if (radical) {
      const forms = state.variantsByNumber.get(radical.number);
      if (forms) forms.forEach((glyph) => surface.add(glyph));
      surface.add(radical.glyph);
    }
    const hasSurfaceForm = (component) =>
      !!(
        surface.has(component.glyph) ||
        component.glyph === value ||
        (component.note && component.note.includes('component form'))
      );

    const context = getContext(value);
    const decodable =
      semanticComponents.length === 1 &&
      soundComponents.length === 1 &&
      semanticComponents[0].glyph !== soundComponents[0].glyph &&
      semanticComponents[0].glyph !== value &&
      soundComponents[0].glyph !== value &&
      recognizable(semanticComponents[0]) &&
      recognizable(soundComponents[0]) &&
      hasSurfaceForm(semanticComponents[0]) &&
      hasSurfaceForm(soundComponents[0]) &&
      !soundShortcut &&
      !!context;

    const logic =
      root.HANZI_LOGIC_NOTES && root.HANZI_LOGIC_NOTES[value]
        ? String(root.HANZI_LOGIC_NOTES[value])
        : '';
    const mnemonic =
      root.HANZI_MNEMONICS && root.HANZI_MNEMONICS[value]
        ? String(root.HANZI_MNEMONICS[value])
        : '';
    const structure = {
      char: value,
      context,
      logic,
      mnemonic,
      explanation,
      definition,
      pinyin,
      components,
      meaningComponents,
      formComponents,
      semanticComponents,
      soundComponents,
      simplifiedComponents,
      radical,
      radicalRole,
      soundShortcut,
      decodable,
    };
    structureCache.set(value, structure);
    return structure;
  }

  function glossTokens(text) {
    const stop = new Set([
      'the', 'and', 'for', 'with', 'from', 'that', 'this', 'are', 'was',
      'were', 'have', 'has', 'had', 'not', 'but', 'you', 'your', 'can',
      'may', 'into', 'out', 'off', 'over', 'under', 'one', 'two', 'to',
      'of', 'in', 'on', 'at', 'by', 'or', 'as', 'is', 'be', 'it', 'its',
      'a', 'an', 'something', 'someone', 'used', 'use',
    ]);
    return String(text || '')
      .toLowerCase()
      .split(/[^a-z]+/)
      .map((token) => token.trim())
      .filter((token) => token.length >= 3 && !stop.has(token));
  }

  function getContext(char) {
    const value = String(char == null ? '' : char).trim();
    if (!value) return null;
    if (!contextCache) contextCache = new Map();
    if (contextCache.has(value)) return contextCache.get(value);
    const measureApi = root.MeasureWords;
    const noun =
      measureApi && typeof measureApi.getNoun === 'function'
        ? measureApi.getNoun(value)
        : null;
    if (noun && noun.formal) {
      const result = {
        text: '一' + noun.formal + value,
        source: 'measure',
        measure: noun.formal,
      };
      contextCache.set(value, result);
      return result;
    }
    const lexicon = root.WORD_LEXICON || {};
    const targetRow = lexicon[value];
    const targetTokens = glossTokens(
      Array.isArray(targetRow) ? targetRow[2] : ''
    );
    let best = null;
    let bestScore = -1;
    let bestLength = Infinity;
    for (const word of Object.keys(lexicon)) {
      if (word === value || !word.includes(value)) continue;
      const length = Array.from(word).length;
      if (length < 2) continue;
      if (best && length > bestLength) continue;
      const row = lexicon[word];
      const wordTokens = glossTokens(Array.isArray(row) ? row[2] : '');
      let score = 0;
      for (const targetToken of targetTokens) {
        if (
          wordTokens.some(
            (wordToken) =>
              wordToken === targetToken ||
              (targetToken.length >= 4 && wordToken.startsWith(targetToken))
          )
        ) {
          score += 1;
        }
      }
      if (!best || score > bestScore || (score === bestScore && length < bestLength)) {
        best = word;
        bestScore = score;
        bestLength = length;
      }
    }
    let result = null;
    if (best) {
      const row = lexicon[best];
      result = {
        text: best,
        source: 'word',
        pinyin: Array.isArray(row) ? String(row[0] || '') : '',
        definition: Array.isArray(row)
          ? String(row[2] || '').split(';')[0].trim()
          : '',
      };
    }
    contextCache.set(value, result);
    return result;
  }

  function componentPool() {
    if (componentPoolCache) return componentPoolCache;
    const state = ensureBuilt();
    const counts = new Map();
    for (const char of state.lexiconChars) {
      const structure = getStructure(char);
      if (!structure) continue;
      for (const component of structure.components) {
        if (component.placeholder) continue;
        if (Array.from(component.glyph).length !== 1) continue;
        if (!/\p{Script=Han}/u.test(component.glyph)) continue;
        if (!state.commonChars.has(component.glyph)) continue;
        counts.set(component.glyph, (counts.get(component.glyph) || 0) + 1);
      }
    }
    componentPoolCache = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([glyph]) => glyph);
    return componentPoolCache;
  }

  function getMeaningExamples(glyph, excludeChar, limit) {
    const key = String(glyph == null ? '' : glyph);
    if (!key) return [];
    if (!meaningExamplesCache) {
      meaningExamplesCache = new Map();
      const state = ensureBuilt();
      for (const char of state.lexiconChars) {
        const structure = getStructure(char);
        if (!structure || !structure.decodable) continue;
        const row = root.WORD_LEXICON && root.WORD_LEXICON[char];
        const pinyin = Array.isArray(row)
          ? String(row[0] || '').split(/[;,]/)[0].trim()
          : '';
        const definition = Array.isArray(row)
          ? String(row[2] || '').split(';')[0].trim()
          : String(structure.definition || '').split(';')[0].trim();
        for (const component of structure.semanticComponents || []) {
          if (!meaningExamplesCache.has(component.glyph)) {
            meaningExamplesCache.set(component.glyph, []);
          }
          meaningExamplesCache.get(component.glyph).push({
            char,
            pinyin,
            definition,
          });
        }
      }
    }
    const list = meaningExamplesCache.get(key) || [];
    return list
      .filter((item) => item.char !== glyph && item.char !== excludeChar)
      .slice(0, limit || 4);
  }

  function summaryForChar(char) {
    const row = root.WORD_LEXICON && root.WORD_LEXICON[char];
    const structure = getStructure(char);
    return {
      char,
      pinyin: Array.isArray(row)
        ? String(row[0] || '').split(/[;,]/)[0].trim()
        : '',
      definition: Array.isArray(row)
        ? String(row[2] || '').split(';')[0].trim()
        : String((structure && structure.definition) || '')
            .split(';')[0]
            .trim(),
    };
  }

  function checkableChars() {
    if (checkableCharsCache) return checkableCharsCache;
    const state = ensureBuilt();
    const list = [];
    for (const char of state.lexiconChars) {
      const structure = getStructure(char);
      if (!structure || !structure.decodable) continue;
      const summary = summaryForChar(char);
      const semanticComponent = structure.semanticComponents[0];
      const soundComponent = structure.soundComponents[0];
      list.push({
        ...summary,
        semantic: semanticComponent.glyph,
        semanticDetail: semanticComponent.meaning || semanticComponent.detail || '',
        sound: soundComponent.glyph,
        soundReadings: soundComponent.pinyin || soundComponent.detail || '',
      });
    }
    checkableCharsCache = list;
    return list;
  }

  function buildFamilyCheck(char, rng, preferredType) {
    const structure = getStructure(char);
    if (!structure || !structure.decodable) return null;
    const random = rng || Math.random;
    const semantic = structure.semanticComponents[0];
    const sound = structure.soundComponents[0];
    const all = checkableChars();
    const meaningExamples = getMeaningExamples(semantic.glyph, char, 20);
    const semanticDetail = semantic.meaning || semantic.detail || '';
    const soundReadings = sound.pinyin || sound.detail || '';
    const checks = {};

    if (meaningExamples.length) {
      const correct = pick(meaningExamples, rng);
      const distractorPool = all.filter(
        (item) =>
          item.char !== char &&
          item.char !== correct.char &&
          item.semantic !== semantic.glyph
      );
      const distractors = shuffle(distractorPool, rng).slice(0, 2);
      if (distractors.length === 2) {
        checks.blind = {
          type: 'blind',
          target: char,
          component: { glyph: semantic.glyph, detail: semanticDetail },
          correct: correct.char,
          options: shuffle([correct, ...distractors], rng),
        };
      }
      if (semanticDetail) {
        const fieldPool = Array.from(
          new Set(
            all
              .filter((item) => item.semantic !== semantic.glyph)
              .map((item) => item.semanticDetail)
              .filter(Boolean)
          )
        );
        const fieldDistractors = shuffle(fieldPool, rng).slice(0, 2);
        if (fieldDistractors.length === 2) {
          checks.unseen = {
            type: 'unseen',
            target: char,
            component: { glyph: semantic.glyph, detail: semanticDetail },
            word: {
              char: correct.char,
              pinyin: correct.pinyin,
              definition: correct.definition,
            },
            correct: semanticDetail,
            options: shuffle(
              [semanticDetail, ...fieldDistractors].map((label) => ({ label })),
              rng
            ),
          };
        }
      }
    }

    const family = listSoundFamilies().find(
      (item) => item.glyph === sound.glyph
    );
    if (family) {
      const candidates = family.chars.filter(
        (item) => item !== char && item !== sound.glyph
      );
      if (candidates.length) {
        const correctChar = pick(candidates, rng);
        const correct = summaryForChar(correctChar);
        const distractorPool = all.filter(
          (item) =>
            item.char !== char &&
            item.char !== correctChar &&
            item.sound !== sound.glyph
        );
        const distractors = shuffle(distractorPool, rng).slice(0, 2);
        if (distractors.length === 2) {
          checks.sound = {
            type: 'sound',
            target: char,
            component: { glyph: sound.glyph, detail: soundReadings },
            correct: correctChar,
            options: shuffle([correct, ...distractors], rng),
          };
        }
      }
    }

    const sameSound = all.filter(
      (item) =>
        item.char !== char &&
        item.char !== sound.glyph &&
        item.sound === sound.glyph &&
        item.definition
    );
    if (sameSound.length) {
      const correct = pick(sameSound, rng);
      const distractors = sameSound.filter(
        (item) =>
          item.char !== correct.char && item.semantic !== correct.semantic
      );
      if (distractors.length) {
        const picked = shuffle(distractors, rng).slice(0, 2);
        checks.swap = {
          type: 'swap',
          target: char,
          component: { glyph: sound.glyph, detail: soundReadings },
          word: {
            char: correct.char,
            pinyin: correct.pinyin,
            definition: correct.definition,
          },
          correct: correct.char,
          options: shuffle(
            [correct, ...picked].map((item) => ({
              char: item.char,
              pinyin: item.pinyin,
              definition: item.definition,
            })),
            rng
          ),
        };
      }
    }

    const order = ['blind', 'unseen', 'sound', 'swap'];
    const chosenType = order.includes(preferredType) ? preferredType : null;
    if (chosenType && checks[chosenType]) return checks[chosenType];
    const available = order.filter((type) => checks[type]);
    if (!available.length) return null;
    const fallback = available[Math.floor(random() * available.length)];
    return checks[fallback];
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

  function hasDecodeExample(radical) {
    const state = ensureBuilt();
    const target =
      typeof radical === 'string'
        ? state.radicalsByGlyph.get(radical)
        : radical;
    if (!target) return false;
    return target.examples.some((char) => {
      const structure = getStructure(char);
      return structure && structure.decodable;
    });
  }

  function buildDecodeQuestion(radical, excludeChar, rng) {
    const state = ensureBuilt();
    const target =
      typeof radical === 'string'
        ? state.radicalsByGlyph.get(radical)
        : radical;
    if (!target) return null;
    const history = root.HANZI_HISTORICAL_IMAGES || null;
    const withHistory = (list) =>
      history
        ? list.filter(
            (char) =>
              Array.isArray(history[char]) && history[char].length > 0
          )
        : list;
    let pool = target.examples.filter((char) => {
      if (char === excludeChar) return false;
      const structure = getStructure(char);
      return structure && structure.decodable;
    });
    if (!pool.length) {
      pool = target.examples.filter((char) => {
        const structure = getStructure(char);
        return structure && structure.decodable;
      });
    }
    const historicalPool = withHistory(pool);
    if (historicalPool.length) pool = historicalPool;
    if (!pool.length) return null;
    const char = pick(pool, rng);
    const structure = getStructure(char);
    if (!structure) return null;
    const decodeType = (rng || Math.random)() < 0.5 ? 'meaning' : 'sound';
    const semantic = structure.semanticComponents[0];
    const sound = structure.soundComponents[0];
    const correct = decodeType === 'meaning' ? semantic.glyph : sound.glyph;

    const actual = [];
    const seen = new Set();
    for (const component of structure.components) {
      if (component.placeholder || component.role === 'deleted') continue;
      if (Array.from(component.glyph).length !== 1) continue;
      if (seen.has(component.glyph)) continue;
      seen.add(component.glyph);
      actual.push(component.glyph);
    }
    let options = actual.slice(0, 4);
    if (options.length < 4) {
      for (const glyph of shuffle(componentPool(), rng)) {
        if (options.length >= 4) break;
        if (seen.has(glyph)) continue;
        seen.add(glyph);
        options.push(glyph);
      }
    }
    if (options.length > 4) {
      const others = shuffle(
        actual.filter((glyph) => glyph !== correct),
        rng
      ).slice(0, 3);
      options = [correct, ...others];
    }
    if (!options.includes(correct)) options[0] = correct;
    return {
      mode: 'decode',
      char,
      radical: target,
      decodeType,
      correct,
      options: shuffle(options, rng),
    };
  }

  function buildDecodeBoard(radical, excludeChar, rng) {
    const state = ensureBuilt();
    const target =
      typeof radical === 'string'
        ? state.radicalsByGlyph.get(radical)
        : radical;
    if (!target) return null;
    let pool = target.examples.filter((char) => {
      if (char === excludeChar) return false;
      const structure = getStructure(char);
      return structure && structure.decodable;
    });
    if (!pool.length) {
      pool = target.examples.filter((char) => {
        const structure = getStructure(char);
        return structure && structure.decodable;
      });
    }
    if (!pool.length) return null;
    const char = pick(pool, rng);
    const structure = getStructure(char);
    if (!structure) return null;
    const meaningComponent = structure.semanticComponents[0];
    const soundComponent = structure.soundComponents[0];
    const tiles = [];
    const seen = new Set();
    for (const component of [meaningComponent, soundComponent]) {
      if (!component || seen.has(component.glyph)) continue;
      seen.add(component.glyph);
      tiles.push({
        glyph: component.glyph,
        role: component.role,
        isActual: true,
      });
    }
    for (const component of structure.components) {
      if (tiles.length >= 4) break;
      if (component.placeholder || component.role === 'deleted') continue;
      if (Array.from(component.glyph).length !== 1) continue;
      if (seen.has(component.glyph)) continue;
      seen.add(component.glyph);
      tiles.push({
        glyph: component.glyph,
        role: component.role,
        isActual: true,
      });
    }
    if (tiles.length < 4) {
      for (const glyph of shuffle(componentPool(), rng)) {
        if (tiles.length >= 4) break;
        if (seen.has(glyph) || glyph === char) continue;
        seen.add(glyph);
        tiles.push({ glyph, role: 'distractor', isActual: false });
      }
    }
    return {
      char,
      radical: target,
      meaningComponent,
      soundComponent,
      tiles: shuffle(tiles, rng),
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
    if (question.mode === 'decode') {
      const chosen = String(answer == null ? '' : answer);
      return {
        correct: chosen === question.correct,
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

  function listSoundFamilies() {
    if (soundFamiliesCache) return soundFamiliesCache.slice();
    const state = ensureBuilt();
    const graph = root.HanziGraph || null;
    const rankOf = (char) => {
      const item = state.charMap.get(char);
      if (item && item.rank != null) return item.rank;
      if (graph && graph.has && graph.has(char) && graph.rankOf(char) != null) {
        return graph.rankOf(char);
      }
      return Infinity;
    };
    const families = new Map();
    for (const char of state.lexiconChars) {
      const structure = getStructure(char);
      if (!structure) continue;
      const seen = new Set();
      for (const component of structure.soundComponents) {
        if (component.placeholder) continue;
        const glyph = component.glyph;
        if (!glyph || seen.has(glyph)) continue;
        if (Array.from(glyph).length !== 1) continue;
        seen.add(glyph);
        let family = families.get(glyph);
        if (!family) {
          family = {
            glyph,
            pinyin: radicalPinyin(glyph) || component.pinyin || '',
            chars: [],
          };
          families.set(glyph, family);
        }
        if (!family.chars.includes(char)) family.chars.push(char);
      }
    }
    soundFamiliesCache = Array.from(families.values())
      .filter((family) => family.chars.length >= 2)
      .map((family) => {
        family.chars.sort((a, b) => {
          const ra = rankOf(a);
          const rb = rankOf(b);
          if (ra !== rb) return ra - rb;
          return a.localeCompare(b);
        });
        return family;
      })
      .sort((a, b) => b.chars.length - a.chars.length || a.glyph.localeCompare(b.glyph));
    return soundFamiliesCache.slice();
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
    getStructure,
    getContext,
    getMeaningExamples,
    buildFamilyCheck,
    hasDecodeExample,
    buildCharacterQuestion,
    buildRadicalQuestion,
    buildDecodeQuestion,
    buildDecodeBoard,
    buildQuestion,
    checkAnswer,
    listSoundFamilies,
  };
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';

  const HAN_RE = /\p{Script=Han}/u;
  const CODE_ROLES = {
    n: 'noun',
    nr: 'proper noun',
    ns: 'proper noun',
    nt: 'proper noun',
    nz: 'proper noun',
    s: 'place word',
    v: 'verb',
    vd: 'verb',
    vn: 'verb',
    a: 'adjective',
    ad: 'adjective',
    an: 'adjective',
    b: 'adjective',
    z: 'adjective',
    d: 'adverb',
    r: 'pronoun',
    m: 'numeral',
    mq: 'numeral',
    q: 'classifier',
    qv: 'classifier',
    qt: 'classifier',
    p: 'preposition',
    c: 'conjunction',
    cc: 'conjunction',
    u: 'particle',
    y: 'particle',
    e: 'interjection',
    o: 'onomatopoeia',
    t: 'time word',
    tg: 'time word',
    f: 'locative',
    l: 'expression',
    i: 'expression',
    k: 'suffix',
    h: 'prefix',
    g: 'morpheme',
    mg: 'numeral',
    rg: 'pronoun',
  };
  const PARTICLE_WORDS = new Set([
    '的', '地', '了', '着', '吗', '呢', '吧', '啊', '呀',
    '嘛', '啦', '哦', '呗', '么', '而已', '罢了', '似的',
  ]);
  const AUXILIARY_WORDS = new Set([
    '会', '能', '可以', '要', '想', '应该', '必须', '可能', '愿意',
    '敢', '肯', '需要',
  ]);
  const DETERMINER_WORDS = new Set([
    '这', '那', '哪', '每', '某', '各', '另', '几', '多少', '什么',
    '谁', '哪里', '哪儿', '这个', '那个', '哪个', '这些', '那些',
    '一些', '每个', '各种', '这种', '那种', '哪种', '别的', '某个',
  ]);
  const PREPOSITION_WORDS = new Set([
    '把', '被', '比', '从', '向', '往', '朝', '离', '对', '对于',
    '关于', '为了', '跟', '给', '在',
  ]);
  const TIME_WORDS = new Set([
    '今天', '明天', '昨天', '现在', '刚才', '以前', '以后', '早上',
    '上午', '中午', '下午', '晚上', '今年', '明年', '去年', '周末',
    '星期', '周', '小时', '分钟', '时候', '早', '晚', '夜', '秒',
  ]);
  const DEGREE_WORDS = new Set([
    '很', '非常', '太', '真', '最', '更', '比较', '有点', '好', '十分',
    '特别', '相当',
  ]);
  const FIXED_GLOSSES = {
    话: { noun: 'words / speech / talk' },
    会: {
      noun: 'meeting / gathering',
      auxiliary: 'can / will',
      verb: 'to know how to; to be able to',
    },
    名: { classifier: 'measure word for people (also ranks/places)' },
    座: { classifier: 'classifier for large immovable objects (mountains, buildings, bridges, cities)' },
    没: {
      adverb: 'not / haven’t',
      verb: 'not to have; there is no',
    },
    没有: {
      adverb: 'did not / haven’t',
      verb: 'not to have; there is no',
    },
    点: { adverb: 'a little / a bit', 'time word': "o'clock (hour)" },
    钟: {
      noun: 'clock; bell; time',
      suffix: 'suffix after 点 in clock time (几点钟 = what time)',
    },
    几: { numeral: 'how many / how much; several' },
    本: {
      pronoun: 'this / current',
      classifier: 'classifier for books / volumes',
      noun: 'root / origin',
    },
    的: { particle: 'possessive / modifying particle' },
    地: { particle: 'adverbial particle (-ly)' },
    得: { particle: 'complement particle (result / degree)' },
    了: { particle: 'completed action / change of state' },
    着: { particle: 'ongoing action / continuing state' },
    过: { particle: 'have done before (experience)' },
    吗: { particle: 'yes/no question particle' },
    呢: { particle: 'follow-up / ongoing question particle' },
    吧: { particle: 'suggestion / soft assumption particle' },
    啊: { particle: 'exclamation / softening particle' },
    在: {
      adverb: 'in the middle of (doing something)',
      preposition: 'at / in / on',
      verb: 'to be at / in',
    },
    是: { verb: 'to be' },
    有: { verb: 'to have / there is' },
    不: { adverb: 'not / no' },
    没: { adverb: 'not / haven’t' },
    很: { adverb: 'very' },
    也: { adverb: 'also / too' },
    都: { adverb: 'all / both' },
    就: { adverb: 'then / just / at once' },
    还: { adverb: 'still / also' },
    再: { adverb: 'again / more' },
    又: { adverb: 'again' },
    只: { adverb: 'only', classifier: 'classifier for animals / one of a pair' },
    和: { conjunction: 'and / with', preposition: 'with' },
    跟: { preposition: 'with / following', conjunction: 'and' },
    给: { preposition: 'for / to', verb: 'to give' },
    对: {
      preposition: 'toward / for / to',
      adjective: 'right / correct',
      verb: 'to treat / face',
      classifier: 'pair / matched set',
    },
    把: { preposition: 'disposal marker (把 construction)', classifier: 'classifier for objects with a handle; a handful' },
    被: { preposition: 'passive marker (被 construction)' },
    个: { classifier: 'general classifier for people and things' },
    出: { verb: 'to go out; to produce; to happen', classifier: 'classifier for dramas, plays, operas' },
    张: { classifier: 'classifier for flat things / sheets' },
    件: { classifier: 'classifier for clothes / matters' },
    位: { classifier: 'polite classifier for people' },
    条: { classifier: 'classifier for long things, fish, and news' },
    这: { pronoun: 'this' },
    那: { pronoun: 'that' },
    我: { pronoun: 'I / me' },
    你: { pronoun: 'you' },
    他: { pronoun: 'he / him' },
    她: { pronoun: 'she / her' },
    它: { pronoun: 'it' },
    我们: { pronoun: 'we / us' },
    你们: { pronoun: 'you (plural)' },
    他们: { pronoun: 'they / them' },
    喜欢: { verb: 'to like' },
    吃: { verb: 'to eat' },
    喝: { verb: 'to drink' },
    看: { verb: 'to look / watch / read' },
    听: { verb: 'to listen / hear' },
    说: { verb: 'to say / speak' },
    想: { verb: 'to want / think' },
    要: { verb: 'to want / need', auxiliary: 'will / must' },
    会: { auxiliary: 'can / will', verb: 'to know how to' },
    能: { auxiliary: 'can / be able to' },
    可以: { auxiliary: 'can / may' },
    去: { verb: 'to go' },
    来: { verb: 'to come' },
    买: { verb: 'to buy' },
    做: { verb: 'to do / make' },
    学习: { verb: 'to study' },
    工作: { verb: 'to work', noun: 'job / work' },
    作业: { noun: 'homework / school assignment' },
    猫: { noun: 'cat' },
    狗: { noun: 'dog' },
    帮助: { noun: 'help / assistance', verb: 'to help' },
    叫: { verb: 'to be called / to call', preposition: 'by (passive)' },
    请: { verb: 'please / to invite / to ask' },
    正在: { adverb: 'in the middle of (doing something)' },
    骑: { verb: 'to ride' },
    辣: { adjective: 'spicy / hot' },
    上: { locative: 'on / above / on top of' },
    下: { locative: 'under / below' },
    里: { locative: 'inside / in' },
    外: { locative: 'outside' },
    前: { locative: 'in front / before' },
    后: { locative: 'behind / after' },
    中: { locative: 'in / among / middle' },
    内: { locative: 'inside / within' },
    每天: { 'time word': 'every day' },
    每年: { 'time word': 'every year' },
    每月: { 'time word': 'every month' },
    每周: { 'time word': 'every week' },
    每次: { adverb: 'every time' },
    那天: { 'time word': 'that day' },
    这天: { 'time word': 'this day' },
  };

  const SUPPLEMENTAL_ENTRIES = {
    每天: ['měi tiān', 't', 'every day'],
    日出: ['rì chū', 'n', 'sunrise'],
    每年: ['měi nián', 't', 'every year'],
    每月: ['měi yuè', 't', 'every month'],
    每周: ['měi zhōu', 't', 'every week'],
    每次: ['měi cì', 'd', 'every time'],
    那天: ['nà tiān', 't', 'that day'],
    这天: ['zhè tiān', 't', 'this day'],
  };

  let built = null;

  function ensureBuilt() {
    if (built) return built;
    const raw = Object.assign({}, root.WORD_LEXICON || {}, SUPPLEMENTAL_ENTRIES);
    const entries = new Map();
    let maxLength = 1;
    for (const [word, row] of Object.entries(raw)) {
      if (!word || !Array.isArray(row)) continue;
      const pinyin = String(row[0] || '');
      const codes = String(row[1] || '')
        .split(',')
        .map((code) => code.trim().toLowerCase())
        .filter(Boolean);
      const definition = String(row[2] || '');
      entries.set(word, { word, pinyin, codes, definition });
      const length = Array.from(word).length;
      if (length > maxLength) maxLength = length;
    }
    const classifiers = new Set();
    const measureData = root.MEASURE_WORDS_DATA;
    if (measureData && Array.isArray(measureData.classifiers)) {
      for (const classifier of measureData.classifiers) {
        if (classifier && classifier.zh) classifiers.add(classifier.zh);
      }
    }
    built = { entries, maxLength, classifiers };
    return built;
  }

  function hasCode(entry, codes) {
    return entry && entry.codes.some((code) => codes.includes(code));
  }

  function directRole(entry) {
    if (!entry) return 'unknown';
    for (const code of entry.codes) {
      if (Object.prototype.hasOwnProperty.call(CODE_ROLES, code)) {
        return CODE_ROLES[code];
      }
    }
    return 'unknown';
  }

  function isHanzi(char) {
    return HAN_RE.test(char);
  }

  function isContentCodes(codes) {
    return codes.some((code) =>
      ['n', 'nr', 'ns', 'nt', 'nz', 's', 'v', 'vn', 'vd', 'a', 'ad', 'an', 'b', 'z'].includes(code)
    );
  }

  function tokenize(sentence) {
    const data = ensureBuilt();
    const chars = Array.from(String(sentence || ''));
    const n = chars.length;
    const memo = new Array(n + 1);
    memo[n] = { score: 0, parts: [] };

    function fallbackToken(char, startIndex) {
      let fallback = null;
      const meanings = root.HANZI_MEANINGS && root.HANZI_MEANINGS[char];
      if (Array.isArray(meanings) && meanings[0]) {
        fallback = {
          pinyin: String(meanings[0][0] || ''),
          definition: String(meanings[0][1] || ''),
        };
      }
      return {
        text: char,
        pinyin: fallback ? fallback.pinyin : '',
        codes: [],
        definition: fallback ? fallback.definition : '',
        known: false,
        startIndex,
      };
    }

    for (let i = n - 1; i >= 0; i--) {
      if (!isHanzi(chars[i])) {
        memo[i] = memo[i + 1];
        continue;
      }
      let best = null;
      const max = Math.min(data.maxLength, n - i);
      for (let len = max; len >= 1; len--) {
        const candidate = chars.slice(i, i + len).join('');
        const matched = data.entries.get(candidate);
        if (!matched) continue;
        if (len > 1 && Array.from(candidate).some((ch) => !isHanzi(ch))) continue;
        const rest = memo[i + len];
        if (!rest) continue;
        const contentPenalty =
          len !== 1
            ? 0
            : hasNounCode(matched) || hasCode(matched, ['a', 'ad', 'an', 'b', 'z', 's'])
              ? 14
              : hasVerbCode(matched)
                ? 6
                : 0;
        const optionScore =
          len * 100 +
          (len > 1 ? 0 : 0) -
          4 -
          contentPenalty +
          rest.score;
        if (
          !best ||
          optionScore > best.score ||
          (optionScore === best.score &&
            len > best.token === true && false)
        ) {
          best = {
            score: optionScore,
            parts: [
              {
                text: matched.word,
                pinyin: matched.pinyin,
                codes: matched.codes.slice(),
                definition: matched.definition,
                known: true,
                startIndex: i,
              },
              ...rest.parts,
            ],
          };
        }
      }
      const restAfterChar = memo[i + 1];
      if (restAfterChar) {
        const unknownOption = {
          score: -1000 + restAfterChar.score,
          parts: [fallbackToken(chars[i], i), ...restAfterChar.parts],
        };
        if (!best || unknownOption.score > best.score) best = unknownOption;
      }
      memo[i] = best || { score: 0, parts: [] };
    }
    function tokenForWord(word, startIndex) {
      const matched = data.entries.get(word);
      if (!matched) return fallbackToken(word, startIndex);
      return {
        text: matched.word,
        pinyin: matched.pinyin,
        codes: matched.codes.slice(),
        definition: matched.definition,
        known: true,
      };
    }

    let parts = memo[0].parts.map(({ startIndex, ...token }) => token);
    const adjusted = [];
    for (let k = 0; k < parts.length; k++) {
      const token = parts[k];
      const prev = adjusted[adjusted.length - 1] || null;
      const next = parts[k + 1] || null;
      if (token.text === '十分' && prev && prev.text === '点') {
        adjusted.push(tokenForWord('十', token.startIndex));
        adjusted.push(tokenForWord('分', token.startIndex + 1));
        continue;
      }
      if (
        token.text === '都会' &&
        prev &&
        (prev.codes.includes('r') || hasNounCode(prev)) &&
        next &&
        hasVerbCode(next)
      ) {
        adjusted.push(tokenForWord('都', token.startIndex));
        adjusted.push(tokenForWord('会', token.startIndex + 1));
        continue;
      }
      if (
        token.text === '个人' &&
        prev &&
        (isNumeralToken(prev) ||
          prev.text === '两' ||
          prev.text === '每' ||
          isDeterminerToken(prev))
      ) {
        adjusted.push(tokenForWord('个', token.startIndex));
        adjusted.push(tokenForWord('人', token.startIndex + 1));
        continue;
      }
      if (
        token.text === '的话' &&
        prev &&
        (prev.codes.includes('r') || hasNounCode(prev)) &&
        next &&
        !next.codes.includes('u')
      ) {
        adjusted.push(tokenForWord('的', token.startIndex));
        adjusted.push(tokenForWord('话', token.startIndex + 1));
        continue;
      }
      if (
        token.text === '上车' &&
        prev &&
        hasNounCode(prev) &&
        next &&
        (next.codes.includes('d') || next.codes.includes('a') || next.codes.includes('n'))
      ) {
        adjusted.push(tokenForWord('上', token.startIndex));
        adjusted.push(tokenForWord('车', token.startIndex + 1));
        continue;
      }
      if (
        token.text === '得了' &&
        next &&
        (next.text === '第' ||
          isNumeralToken(next) ||
          hasNounCode(next) && !next.codes.includes('u'))
      ) {
        adjusted.push(tokenForWord('得', token.startIndex));
        adjusted.push(tokenForWord('了', token.startIndex + 1));
        continue;
      }
      adjusted.push(token);
    }
    return adjusted;
  }

  function isNumeralToken(token) {
    if (!token) return false;
    return (
      token.codes.includes('m') ||
      token.codes.includes('mq') ||
      /^\d+$/.test(token.text)
    );
  }

  function isDeterminerToken(token) {
    return !!token && DETERMINER_WORDS.has(token.text);
  }

  function hasVerbCode(token) {
    return (
      !!token &&
      token.codes.some((code) =>
        ['v', 'vn', 'vd', 'vshi', 'vyou'].includes(code)
      )
    );
  }

  function hasNounCode(token) {
    return (
      !!token &&
      token.codes.some((code) =>
        ['n', 'nr', 'ns', 'nt', 'nz', 's'].includes(code)
      )
    );
  }

  function hasAdjectiveCode(token) {
    return (
      !!token &&
      token.codes.some((code) =>
        ['a', 'ad', 'an', 'b', 'z'].includes(code)
      )
    );
  }

  function hasAdverbCode(token) {
    return !!token && token.codes.includes('d');
  }

  function laterHasVerb(tokens, index) {
    for (let i = index + 1; i < tokens.length; i++) {
      if (hasVerbCode(tokens[i]) && !['能', '会', '可以'].includes(tokens[i].text)) {
        return true;
      }
      if (hasNounCode(tokens[i]) || tokens[i].codes.includes('p')) continue;
    }
    return false;
  }

  function resolveRole(tokens, index) {
    const token = tokens[index];
    const text = token.text;
    const prev = index > 0 ? tokens[index - 1] : null;
    const next = index + 1 < tokens.length ? tokens[index + 1] : null;
    const codes = token.codes;

    if (text === '在') {
      if (next && hasVerbCode(next) && !hasNounCode(next) && !next.codes.includes('d')) {
        return 'adverb';
      }
      if (
        next &&
        (hasNounCode(next) ||
          next.codes.includes('f') ||
          next.codes.includes('t') ||
          next.codes.includes('d'))
      ) {
        if (next.codes.includes('d') && !hasNounCode(next)) return 'adverb';
        return laterHasVerb(tokens, index) ? 'preposition' : 'verb';
      }
      return 'verb';
    }
    if (text === '钟' && prev && prev.text === '点') return 'suffix';
    if (PARTICLE_WORDS.has(text)) return 'particle';
    if (text === '过' && prev && hasVerbCode(prev)) return 'particle';
    if (text === '得') {
      if (
        prev &&
        hasVerbCode(prev) &&
        next &&
        (hasAdjectiveCode(next) || hasAdverbCode(next))
      ) {
        return 'particle';
      }
      if (hasVerbCode(token) && !(prev && hasVerbCode(prev) && !next)) {
        return 'verb';
      }
      return !hasVerbCode(token) ? 'particle' : directRole(token);
    }
    if (text === '没有' || text === '没') {
      if (next && (hasNounCode(next) || next.codes.includes('r') || next.codes.includes('m'))) {
        return 'verb';
      }
      if (next && (hasVerbCode(next) || hasAdjectiveCode(next) || next.codes.includes('d'))) {
        return 'adverb';
      }
      if (hasVerbCode(token) && !next) return 'verb';
    }
    if (text === '过') {
      if (prev && hasVerbCode(prev)) return 'particle';
      return hasVerbCode(token) ? 'verb' : 'particle';
    }
    if (
      (text === '把' || text === '被') &&
      !(prev && (isNumeralToken(prev) || isDeterminerToken(prev) || prev.codes.includes('q'))) &&
      next &&
      laterHasVerb(tokens, index)
    ) {
      return 'preposition';
    }
    if (hasCode(token, ['f'])) {
      if (
        directRole(token) === 'locative' ||
        (prev &&
          (hasNounCode(prev) ||
            prev.codes.includes('f') ||
            ['在', '到', '从', '往', '向'].includes(prev.text)))
      ) {
        return 'locative';
      }
    }
    if (
      text === '点' &&
      prev &&
      ['早', '晚', '快', '慢', '好', '多', '少', '轻'].includes(prev.text) &&
      next &&
      (hasVerbCode(next) || hasAdjectiveCode(next))
    ) {
      return 'adverb';
    }
    if (TIME_WORDS.has(text) || hasCode(token, ['t'])) {
      if (!hasCode(token, ['m']) || TIME_WORDS.has(text)) {
        return 'time word';
      }
    }
    if (text === '天' && prev && prev.text === '每') return 'time word';
    if (AUXILIARY_WORDS.has(text)) {
      if (text === '想' || text === '要') {
        if (next && hasVerbCode(next)) return 'auxiliary';
        if (text === '要' && hasNounCode(token)) return 'verb';
      }
      if (hasVerbCode(token) || codes.length === 0 || ['会', '能', '可以', '应该', '必须', '可能', '愿意', '敢', '肯', '需要'].includes(text)) {
        return 'auxiliary';
      }
    }
    if (text === '和') {
      if (
        prev &&
        next &&
        !hasVerbCode(next) &&
        !hasAdverbCode(next) &&
        (hasNounCode(prev) ||
          prev.codes.includes('r') ||
          hasNounCode(next) ||
          next.codes.includes('r') ||
          isNumeralToken(next))
      ) {
        return 'conjunction';
      }
      return directRole(token) === 'preposition'
        ? 'preposition'
        : 'conjunction';
    }
    if (text === '跟' || text === '给') {
      if (prev && (hasVerbCode(prev) || hasCode(prev, ['r', 'n'])) && next && hasNounCode(next)) {
        return 'preposition';
      }
      return text === '给' ? 'verb' : 'preposition';
    }
    const classifierContext =
      isNumeralToken(prev) ||
      isDeterminerToken(prev) ||
      (prev && prev.codes.includes('q') && !prev.codes.includes('p')) ||
      text === '个';
    const weakCodes = ['q', 'qv', 'qt', 'g', 'k', 'u', 'y', 'h'];
    const strongNonClassifier = codes.some((code) => !weakCodes.includes(code));
    const primaryClassifier =
      hasCode(token, ['q', 'qv', 'qt']) &&
      directRole(token) === 'classifier' &&
      !strongNonClassifier;
    if (
      hasCode(token, ['q', 'qv', 'qt']) &&
      (classifierContext ||
        primaryClassifier ||
        (next &&
          hasNounCode(next) &&
          !strongNonClassifier &&
          !hasVerbCode(token) &&
          !hasAdverbCode(token)))
    ) {
      if (!(text === '只' && !classifierContext)) return 'classifier';
    }
    if (text === '多') {
      if (prev && (DEGREE_WORDS.has(prev.text) || prev.text === '的')) {
        return 'adjective';
      }
      if (
        next &&
        (hasVerbCode(next) || hasAdjectiveCode(next)) &&
        !hasNounCode(next)
      ) {
        return 'adverb';
      }
      return 'adjective';
    }
    if (hasCode(token, ['r'])) {
      if (next && next.codes.includes('q') && (text === '这' || text === '那' || text === '哪')) {
        return 'pronoun';
      }
      return 'pronoun';
    }
    if (hasCode(token, ['p'])) {
      const comesBeforeVerb =
        next &&
        (hasNounCode(next) || hasCode(next, ['r', 'f', 't']) || text === '在') &&
        laterHasVerb(tokens, index);
      if (comesBeforeVerb || PREPOSITION_WORDS.has(text)) {
        if (text === '对') {
          if (next && hasNounCode(next) && laterHasVerb(tokens, index)) {
            return 'preposition';
          }
          if (hasAdjectiveCode(token)) return 'adjective';
          if (hasVerbCode(token)) return 'verb';
        }
        if (!(text === '对' && hasAdjectiveCode(token) && !next)) {
          return 'preposition';
        }
      }
    }
    if (hasCode(token, ['m', 'mq']) || /^\d+$/.test(text)) {
      return 'numeral';
    }
    if (
      hasCode(token, ['q', 'qv', 'qt']) &&
      directRole(token) === 'classifier' &&
      !strongNonClassifier &&
      !hasVerbCode(token) &&
      !hasNounCode(token)
    ) {
      return 'classifier';
    }
    if (hasCode(token, ['d'])) {
      if (
        hasAdjectiveCode(token) &&
        ((prev && prev.text === '的') ||
          (!(next && (hasVerbCode(next) || hasAdjectiveCode(next))) &&
            ((next && hasNounCode(next)) ||
              (prev && DEGREE_WORDS.has(prev.text)))))
      ) {
        return 'adjective';
      }
      return 'adverb';
    }
    if (hasAdjectiveCode(token)) {
      if (
        hasVerbCode(token) &&
        ((prev && (prev.text === '把' || prev.text === '被')) ||
          (next &&
            hasVerbCode(next) &&
            !(prev && (DEGREE_WORDS.has(prev.text) || prev.codes.includes('d')))))
      ) {
        return 'verb';
      }
      if (
        hasCode(token, ['ad']) &&
        next &&
        (hasVerbCode(next) || hasAdverbCode(next)) &&
        !(prev && DEGREE_WORDS.has(prev.text))
      ) {
        return 'adverb';
      }
      return 'adjective';
    }
    if (hasNounCode(token) && hasVerbCode(token)) {
      if (
        prev &&
        (AUXILIARY_WORDS.has(prev.text) ||
          (prev.codes.includes('d') &&
            !prev.codes.includes('p') &&
            !prev.codes.includes('v')))
      ) {
        return 'verb';
      }
      const nounContext =
        (prev &&
          (isNumeralToken(prev) ||
            isDeterminerToken(prev) ||
            prev.codes.includes('q') ||
            prev.text === '的' ||
            hasVerbCode(prev) ||
            AUXILIARY_WORDS.has(prev.text))) ||
        (next && next.text === '的' && prev && hasCode(prev, ['r', 'n']));
      if (
        !prev &&
        next &&
        (next.text === '把' ||
          next.text === '被' ||
          next.text === '的' ||
          next.codes.includes('d'))
      ) {
        return hasCode(token, ['nr', 'ns', 'nt', 'nz']) ? 'proper noun' : 'noun';
      }
      if (nounContext) {
        if (hasCode(token, ['nr', 'ns', 'nt', 'nz'])) return 'proper noun';
        if (hasCode(token, ['s'])) return 'place word';
        return 'noun';
      }
      return 'verb';
    }
    if (hasCode(token, ['v', 'vn', 'vd'])) {
      if (
        hasCode(token, ['vn']) &&
        ((prev && prev.text === '的') ||
          (prev && prev.codes.includes('q')) ||
          (next && next.text === '的' && prev && hasVerbCode(prev)))
      ) {
        return 'noun';
      }
      return 'verb';
    }
    if (hasCode(token, ['n', 'nr', 'ns', 'nt', 'nz', 's'])) {
      if (hasCode(token, ['nr', 'ns', 'nt', 'nz'])) return 'proper noun';
      if (hasCode(token, ['s'])) return 'place word';
      return 'noun';
    }
    if (hasCode(token, ['f'])) return 'locative';
    if (hasCode(token, ['e'])) return 'interjection';
    if (hasCode(token, ['o'])) return 'onomatopoeia';
    if (hasCode(token, ['l', 'i'])) return 'expression';
    if (hasCode(token, ['c', 'cc'])) return 'conjunction';
    if (hasCode(token, ['u', 'y'])) return 'particle';
    if (hasCode(token, ['k'])) return 'suffix';
    if (hasCode(token, ['h'])) return 'prefix';
    if (hasCode(token, ['g'])) return 'morpheme';
    if (!token.known) return 'unknown';
    return directRole(token);
  }

  function cleanSense(sense) {
    return String(sense || '')
      .replace(/^\s+|\s+$/g, '')
      .replace(/^erhua (?:variant|form) of\s+[^;]+;?\s*/i, '')
      .replace(/^\((?:adverb|joining two nouns|classifier used before a noun that has no specific classifier)\)\s*/i, '')
      .replace(/\s*\[[^\]]*\]\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function chooseGloss(token, role) {
    const fixed = FIXED_GLOSSES[token.text];
    if (fixed && fixed[role]) return fixed[role];
    const senses = String(token.definition || '')
      .split(/;\s*/)
      .map(cleanSense)
      .filter(Boolean);
    if (!senses.length) {
      return token.known ? token.definition || token.text : token.text;
    }
    const usable = (sense) => !/^\(/.test(sense) && !/^to\b/i.test(sense);
    const ROLE_HINTS = {
      'time word':
        /\b(now|today|tomorrow|yesterday|day|days|date|month|year|week|weekend|hour|minute|second|time|morning|afternoon|evening|night|noon|midnight|spring|summer|autumn|fall|winter|festival|holiday|vacation|century|period|era|moment|o'clock|season|past|future|recently|ago|later|early|late|sunday|monday|tuesday|wednesday|thursday|friday|saturday|childhood|puberty|ancient|dawn|dusk|twilight|former|previously|usual|ordinary|peacetime|interim|midterm|instant|flash)\b/i,
      locative:
        /\b(above|below|under|over|inside|outside|front|back|behind|left|right|east|west|south|north|middle|center|centre|between|among|beside|around|near|across|opposite|side|top|bottom|end|before|after|within|beyond|along|toward|towards|against|direction|corner|edge|surface|area|part)\b/i,
      'place word':
        /\b(home|house|road|street|city|country|abroad|door|doorway|ground|floor|body|side|heart|mind|online|upstairs|downstairs|stage|scene|coast|seaside|shore|beach|district|area|place|frontier|border|sky|space|outdoor|indoor|overseas|underground|basement|air|sea|room|station|market|park|garden|mountain|river|lake|forest|field|village|town|region|zone|environment|world|location|site|spot)\b/i,
    };
    let selected = null;
    if (role === 'classifier') {
      selected =
        senses.find((sense) => /classifier|measure\b/i.test(sense)) ||
        senses[0];
    } else if (role === 'particle') {
      selected =
        senses.find((sense) => /particle|marker|aspect|modal/i.test(sense)) ||
        senses[0];
    } else if (role === 'auxiliary') {
      selected =
        senses.find((sense) => /^(should|ought|must|can|may|will|would|shall|be able|be going|need|want|dare|be willing|be expected)\b/i.test(sense)) ||
        senses.find((sense) => /\b(should|ought|must|can|may|will|would|shall)\b/i.test(sense)) ||
        senses.find((sense) => /^to\b/i.test(sense)) ||
        senses[0];
    } else if (role === 'verb') {
      selected =
        senses.find((sense) => /^to\b/i.test(sense)) ||
        senses.find((sense) => /\bto\b/i.test(sense) && !/^\(/.test(sense)) ||
        senses[0];
    } else if (role === 'time word' || role === 'locative' || role === 'place word') {
      selected =
        senses.find((sense) => ROLE_HINTS[role].test(sense) && usable(sense)) ||
        senses.find((sense) => ROLE_HINTS[role].test(sense)) ||
        senses.find(usable) ||
        senses[0];
    } else if (role === 'adjective') {
      selected = senses.find(usable) || senses[0];
    } else if (role === 'noun' || role === 'proper noun') {
      selected = senses.find(usable) || senses[0];
    } else if (role === 'adverb') {
      selected =
        senses.find((sense) => /^\(adverb\)/i.test(sense)) ||
        senses.find(usable) ||
        senses[0];
    } else if (role === 'preposition') {
      selected =
        senses.find((sense) => /^(at|in|on|from|to|for|with|toward|towards|by|about|into|through|against|between)\b/i.test(sense)) ||
        senses.find(usable) ||
        senses[0];
    } else if (role === 'conjunction') {
      selected =
        senses.find((sense) => /^(and|but|or|because|if|although|so|while|when)\b/i.test(sense)) ||
        senses.find(usable) ||
        senses[0];
    } else if (role === 'numeral') {
      selected = senses[0];
    } else {
      selected = senses.find(usable) || senses[0];
    }
    selected = cleanSense(selected);
    if (selected.length > 120) selected = selected.slice(0, 117).trim() + '…';
    return selected || token.text;
  }

  function analyze(sentence) {
    const source = String(sentence || '').trim();
    if (!source) return { sentence: source, tokens: [] };
    const rawTokens = tokenize(source);
    const roles = rawTokens.map((token, index) =>
      resolveRole(rawTokens, index)
    );
    const tokens = rawTokens.map((token, index) => {
      const role = roles[index];
      return {
        text: token.text,
        pinyin: token.pinyin || '',
        role,
        meaning: chooseGloss(token, role),
        known: token.known,
      };
    });
    return { sentence: source, tokens };
  }

  function posTags(text) {
    const key = String(text == null ? '' : text).trim();
    const lexicon = root.WORD_LEXICON;
    if (!key || !lexicon || !Object.prototype.hasOwnProperty.call(lexicon, key)) {
      return [];
    }
    const entry = lexicon[key];
    const codeText = Array.isArray(entry) ? entry[1] : '';
    const roles = [];
    for (const rawCode of String(codeText || '').split(',')) {
      const code = rawCode.trim().toLowerCase();
      const role = CODE_ROLES[code];
      if (role && !roles.includes(role)) roles.push(role);
    }
    return roles;
  }

  root.SentenceAnalyzer = {
    analyze,
    tokenize,
    posTags,
  };
})(typeof window !== 'undefined' ? window : globalThis);

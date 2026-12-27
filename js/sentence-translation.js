(function (root) {
  'use strict';

  const SKIP_ROLES = new Set([
    'classifier',
    'particle',
    'particle',
    'suffix',
    'prefix',
    'morpheme',
    'expression',
    'interjection',
    'onomatopoeia',
    'unknown',
  ]);

  const STOP_WORDS = new Set([
    'a', 'an', 'the', 'to', 'of', 'and', 'or', 'but', 'so', 'if', 'as',
  ]);

  const IRREGULAR = {
    is: 'be', are: 'be', am: 'be', was: 'be', were: 'be', been: 'be',
    being: 'be', has: 'have', had: 'have', does: 'do', did: 'do', done: 'do',
    went: 'go', gone: 'go', saw: 'see', seen: 'see', took: 'take',
    taken: 'take', made: 'make', came: 'come', ate: 'eat', eaten: 'eat',
    said: 'say', knew: 'know', known: 'know', got: 'get', gotten: 'get',
    gave: 'give', given: 'give', thought: 'think', found: 'find',
    told: 'tell', became: 'become', left: 'leave', felt: 'feel',
    brought: 'bring', began: 'begin', begun: 'begin', wrote: 'write',
    written: 'write', spoke: 'speak', spoken: 'speak', ran: 'run',
    bought: 'buy', slept: 'sleep', taught: 'teach', caught: 'catch',
    drank: 'drink', drunk: 'drink', sang: 'sing', sung: 'sing', swam: 'swim',
    swum: 'swim', flew: 'fly', flown: 'fly', drew: 'draw', drawn: 'draw',
    wore: 'wear', worn: 'wear', won: 'win', lost: 'lose', sat: 'sit',
    stood: 'stand', met: 'meet', paid: 'pay', sent: 'send', built: 'build',
    kept: 'keep', held: 'hold', heard: 'hear', chose: 'choose',
    chosen: 'choose', fell: 'fall', fallen: 'fall', sold: 'sell',
    drove: 'drive', driven: 'drive', rode: 'ride', ridden: 'ride',
    rose: 'rise', risen: 'rise', woke: 'wake', woken: 'wake', hid: 'hide',
    hidden: 'hide', broke: 'break', broken: 'break', threw: 'throw',
    thrown: 'throw', grew: 'grow', grown: 'grow', knew: 'know', drew: 'draw',
    people: 'person', children: 'child', men: 'man', women: 'woman',
    feet: 'foot', teeth: 'tooth', mice: 'mouse', geese: 'goose', oxen: 'ox',
    lives: 'life', leaves: 'leaf', knives: 'knife', wives: 'wife',
    my: 'i', me: 'i', mine: 'i', your: 'you', yours: 'you', his: 'he',
    him: 'he', her: 'she', hers: 'she', its: 'it', our: 'we', ours: 'we',
    us: 'we', their: 'they', them: 'they', myself: 'i', yourself: 'you',
    himself: 'he', herself: 'she', itself: 'it', ourselves: 'we',
    themselves: 'they',
  };

  const CONTRACTIONS = {
    dont: 'do', doesnt: 'do', didnt: 'do',
    cant: 'can', cannot: 'can', wont: 'will', wouldnt: 'would',
    couldnt: 'could', shouldnt: 'should',
    isnt: 'be', arent: 'be', wasnt: 'be', werent: 'be',
    hasnt: 'have', havent: 'have', hadnt: 'have',
    im: 'i', ive: 'have', ill: 'will', id: 'would',
    youre: 'you', youve: 'have', youll: 'will',
    hes: 'he', shes: 'she', its: 'it', were: 'we', theyre: 'they',
    theres: 'there', thats: 'that', whats: 'what', whos: 'who',
    lets: 'let',
  };

  const SYNONYM_GROUPS = [
    ['time', 'moment'],
    ['fix', 'repair', 'mend'],
    ['car', 'vehicle', 'automobile', 'bus', 'truck'],
    ['bike', 'bicycle'],
    ['phone', 'telephone'],
    ['exam', 'examination', 'test'],
    ['like', 'love', 'enjoy'],
    ['coast', 'seaside', 'seashore', 'shore', 'beach'],
    ['child', 'kid'],
    ['mother', 'mom', 'mum', 'mommy'],
    ['father', 'dad', 'daddy'],
    ['store', 'shop'],
    ['night', 'midnight', 'evening'],
    ['begin', 'start'],
    ['end', 'finish'],
    ['say', 'speak', 'talk', 'tell'],
    ['large', 'big', 'huge', 'old'],
    ['little', 'small', 'tiny'],
    ['fast', 'quick', 'rapid', 'quickly'],
    ['beautiful', 'lovely', 'pretty', 'gorgeous'],
    ['happy', 'glad', 'pleased', 'joyful'],
    ['ill', 'sick', 'unwell'],
    ['clever', 'smart', 'wise'],
    ['buy', 'purchase'],
    ['help', 'aid', 'assist', 'assistance'],
    ['answer', 'reply', 'response'],
    ['choose', 'select', 'pick'],
    ['look', 'watch', 'see', 'view', 'meet'],
    ['study', 'learn'],
    ['question', 'problem'],
    ['place', 'somewhere', 'location', 'spot'],
    ['work', 'job', 'task'],
    ['road', 'street', 'way', 'path'],
    ['think', 'believe', 'suppose'],
    ['worker', 'mechanic', 'laborer'],
    ['publish', 'issue', 'release'],
    ['delicious', 'tasty'],
    ['clean', 'tidy', 'neat'],
    ['dirty', 'messy'],
    ['easy', 'simple'],
    ['difficult', 'hard'],
    ['important', 'significant'],
    ['same', 'equal', 'similar'],
    ['quiet', 'silent', 'calm'],
    ['loud', 'noisy'],
    ['injection', 'shot', 'vaccine'],
    ['little', 'bit'],
    ['line', 'queue'],
    ['ignore', 'neglect', 'overlook'],
    ['healthy', 'health', 'fit'],
    ['sport', 'exercise', 'workout'],
    ['many', 'much', 'more', 'most'],
    ['good', 'well', 'better', 'best', 'fine'],
    ['every', 'everyone', 'everybody', 'each'],
    ['scale', 'standard'],
    ['compete', 'match', 'competition', 'contest'],
    ['travel', 'tourism', 'tour'],
    ['economy', 'economic', 'economics'],
    ['rule', 'verdict', 'judgment', 'judgement'],
    ['participate', 'attend', 'join'],
    ['sore', 'hurt', 'ache', 'pain', 'painful'],
    ['serve', 'service'],
    ['react', 'reaction', 'reacts'],
    ['some', 'somewhat'],
    ['grandfather', 'grandpa', 'granddad'],
  ];

  const ROLE_PRIORITY = {
    noun: 70,
    'proper noun': 70,
    'place word': 65,
    verb: 65,
    auxiliary: 60,
    adjective: 60,
    adverb: 55,
    pronoun: 55,
    numeral: 45,
    'time word': 60,
    locative: 55,
    preposition: 40,
    conjunction: 40,
    classifier: 30,
    particle: 20,
  };

  function baseStem(word) {
    let value = String(word || '').toLowerCase().replace(/[^a-z']/g, '');
    if (!value) return '';
    if (value.endsWith("'s")) value = value.slice(0, -2);
    value = value.replace(/'/g, '');
    if (CONTRACTIONS[value]) value = CONTRACTIONS[value];
    if (IRREGULAR[value]) value = IRREGULAR[value];
    if (value.length > 4 && value.endsWith('ies')) value = value.slice(0, -3) + 'y';
    else if (value.length > 4 && value.endsWith('ied')) value = value.slice(0, -3) + 'y';
    else if (value.length > 3 && value.endsWith('es') && /(s|x|z|ch|sh|o)$/.test(value.slice(0, -2))) value = value.slice(0, -2);
    else if (value.length > 3 && value.endsWith('s') && !value.endsWith('ss')) value = value.slice(0, -1);
    if (value.length > 5 && value.endsWith('ing')) {
      value = value.slice(0, -3);
      if (/([b-df-hj-np-tv-z])\1$/.test(value)) value = value.slice(0, -1);
    } else if (value.length > 4 && value.endsWith('eed')) {
      value = value.slice(0, -1);
    } else if (value.length > 4 && value.endsWith('ed')) {
      value = value.slice(0, -2);
      if (/([b-df-hj-np-tv-z])\1$/.test(value)) value = value.slice(0, -1);
    }
    if (value.length > 6 && value.endsWith('ment')) value = value.slice(0, -4);
    if (value.length > 3 && value.endsWith('e')) value = value.slice(0, -1);
    return value;
  }

  const SYNONYM_MAP = (() => {
    const map = new Map();
    for (const group of SYNONYM_GROUPS) {
      const canonical = baseStem(group[0]);
      for (const member of group) {
        map.set(baseStem(member), canonical);
      }
    }
    return map;
  })();

  function normalizeWord(word) {
    const stem = baseStem(word);
    if (!stem || STOP_WORDS.has(stem)) return '';
    return SYNONYM_MAP.get(stem) || stem;
  }

  function glossKeys(meaning) {
    const keys = new Set();
    const text = String(meaning || '').replace(/\([^)]*\)/g, ' ');
    for (const raw of text.split(/[^A-Za-z']+/)) {
      const key = normalizeWord(raw);
      if (key) keys.add(key);
    }
    return keys;
  }

  function buildRoleMap(tokens) {
    const roleByKey = new Map();
    for (const token of tokens || []) {
      if (!token || SKIP_ROLES.has(token.role)) continue;
      const role = token.role || 'unknown';
      const priority = ROLE_PRIORITY[role] || 10;
      for (const key of glossKeys(token.meaning)) {
        const existing = roleByKey.get(key);
        if (!existing || priority > existing.priority) {
          roleByKey.set(key, { role, priority });
        }
      }
    }
    return roleByKey;
  }

  function phraseSpans(tokens, source) {
    const spans = [];
    const list = tokens || [];
    const hasPhrase = (words) => {
      for (let i = 0; i <= list.length - words.length; i++) {
        let ok = true;
        for (let j = 0; j < words.length; j++) {
          if (list[i + j].text !== words[j]) {
            ok = false;
            break;
          }
        }
        if (ok) return true;
      }
      return false;
    };
    if (hasPhrase(['天', '黑'])) {
      const patterns = [
        /\b(?:got|gets|getting|get|became|becomes|becoming|turned|turns|turning|went|goes|going|go)\s+(?:dark|down)\b/gi,
        /\bsun\s+(?:set|sets|setting)\b/gi,
        /\bnight\s+(?:fell|falls|falling)\b/gi,
      ];
      for (const re of patterns) {
        let m;
        while ((m = re.exec(source))) {
          spans.push({ start: m.index, end: m.index + m[0].length, role: 'adjective' });
        }
      }
    }
    return spans;
  }

  function annotate(tokens, text) {
    const source = String(text || '');
    if (!source) return [];
    if (!tokens || !tokens.length) return [{ text: source, role: null }];
    const roleByKey = buildRoleMap(tokens);
    const spans = phraseSpans(tokens, source);
    const segments = [];
    const re = /[A-Za-z]+(?:'[A-Za-z]+)?/g;
    let cursor = 0;
    let match;
    while ((match = re.exec(source))) {
      if (match.index > cursor) {
        segments.push({ text: source.slice(cursor, match.index), role: null });
      }
      const word = match[0];
      const phrase = spans.find(
        (span) => match.index >= span.start && match.index < span.end
      );
      const key = normalizeWord(word);
      const entry = key ? roleByKey.get(key) : null;
      segments.push({
        text: word,
        role: phrase ? phrase.role : entry ? entry.role : null,
      });
      cursor = match.index + word.length;
    }
    if (cursor < source.length) {
      segments.push({ text: source.slice(cursor), role: null });
    }
    return segments;
  }

  root.SentenceTranslation = {
    annotate,
    normalizeWord,
    glossKeys,
  };
})(typeof window !== 'undefined' ? window : globalThis);

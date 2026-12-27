const assert = require('assert');
global.window = global;
require('../data/word-lexicon.js');
require('../data/measure-words.js');
require('../js/sentence-analyzer.js');

const A = global.SentenceAnalyzer;

const examples = [
  {
    zh: '现在几点钟？',
    en: 'What time is it now?',
    tokens: [
      ['现在', 'time word', 'now'],
      ['几', 'pronoun', 'how many'],
      ['点', 'time word', "o'clock"],
      ['钟', 'suffix', 'suffix after 点'],
    ],
  },
  {
    zh: '我们去海边看日出。',
    en: 'We go to the seaside to watch the sunrise.',
    tokens: [
      ['我们', 'pronoun', 'we'],
      ['去', 'verb', 'to go'],
      ['海边', 'place word', 'coast'],
      ['看', 'verb', 'to look'],
      ['日出', 'noun', 'sunrise'],
    ],
  },
  {
    zh: '我从中国来，学汉语。',
    en: 'I come from China to study Chinese.',
    tokens: [
      ['我', 'pronoun', 'I'],
      ['从', 'preposition', 'from'],
      ['中国', 'proper noun', 'China'],
      ['来', 'verb', 'to come'],
      ['学', 'verb', 'to learn'],
      ['汉语', 'proper noun', 'Chinese'],
    ],
  },
  {
    zh: '现在八点十分。',
    en: 'It is ten past eight now.',
    tokens: [
      ['现在', 'time word', 'now'],
      ['八', 'numeral', 'eight'],
      ['点', 'time word', "o'clock"],
      ['十', 'numeral', 'ten'],
      ['分', 'time word', 'minute'],
    ],
  },
  {
    zh: '上课四十分钟。',
    en: 'The class lasts forty minutes.',
    tokens: [
      ['上课', 'verb', 'to have class'],
      ['四', 'numeral', 'four'],
      ['十', 'numeral', 'ten'],
      ['分钟', 'time word', 'minute'],
    ],
  },
  {
    zh: '大部分人都会说汉语。',
    en: 'Most people can speak Chinese.',
    tokens: [
      ['大部分', 'numeral', 'part'],
      ['人', 'noun', 'person'],
      ['都', 'adverb', 'all'],
      ['会', 'auxiliary', 'can'],
      ['说', 'verb', 'to say'],
      ['汉语', 'proper noun', 'Chinese'],
    ],
  },
  {
    zh: '我在比赛中得了第一名。',
    en: 'I got first place in the competition.',
    tokens: [
      ['我', 'pronoun', 'I'],
      ['在', 'preposition', 'at'],
      ['比赛', 'noun', 'match'],
      ['中', 'locative', 'in'],
      ['得', 'verb', 'to get'],
      ['了', 'particle', 'completed'],
      ['第', 'prefix', 'ordinal'],
      ['一', 'numeral', 'one'],
      ['名', 'classifier', 'measure word'],
    ],
  },
  {
    zh: '爷爷背着小孙子。',
    en: "Grandpa carries his little grandson on his back.",
    tokens: [
      ['爷爷', 'noun', 'grandfather'],
      ['背着', 'verb', 'carry on'],
      ['小', 'adjective', 'small'],
      ['孙子', 'noun', 'grandson'],
    ],
  },
  {
    zh: '请把银行卡放好。',
    en: 'Please keep your bank card safe.',
    tokens: [
      ['请', 'verb', 'please'],
      ['把', 'preposition', 'disposal marker'],
      ['银行卡', 'noun', 'bank card'],
      ['放', 'verb', 'to put'],
      ['好', 'adjective', 'good'],
    ],
  },
  {
    zh: '他看了一出戏。',
    en: 'He watched a play.',
    tokens: [
      ['他', 'pronoun', 'he'],
      ['看', 'verb', 'to look'],
      ['了', 'particle', 'completed'],
      ['一', 'numeral', 'one'],
      ['出', 'classifier', 'classifier for dramas'],
      ['戏', 'noun', 'drama'],
    ],
  },
  {
    zh: '师傅把车修好了。',
    en: 'The mechanic fixed the car.',
    tokens: [
      ['师傅', 'noun', 'master'],
      ['把', 'preposition', 'disposal marker'],
      ['车', 'noun', 'vehicle'],
      ['修', 'verb', 'to repair'],
      ['好', 'adjective', 'good'],
      ['了', 'particle', 'completed'],
    ],
  },
  {
    zh: '保安把大门关上了。',
    en: 'The guard closed the main gate.',
    tokens: [
      ['保安', 'noun', 'security guard'],
      ['把', 'preposition', 'disposal marker'],
      ['大门', 'noun', 'entrance'],
      ['关上', 'verb', 'to close'],
      ['了', 'particle', 'completed'],
    ],
  },
  {
    zh: '他的话表明他很着急。',
    en: 'His words show that he is very anxious.',
    tokens: [
      ['他', 'pronoun', 'he'],
      ['的', 'particle', 'possessive'],
      ['话', 'noun', 'words'],
      ['表明', 'verb', 'to make clear'],
      ['他', 'pronoun', 'he'],
      ['很', 'adverb', 'very'],
      ['着急', 'adjective', 'worried'],
    ],
  },
  {
    zh: '高速公路上车很多。',
    en: 'There is a lot of traffic on the highway.',
    tokens: [
      ['高速公路', 'noun', 'expressway'],
      ['上', 'locative', 'on'],
      ['车', 'noun', 'vehicle'],
      ['很', 'adverb', 'very'],
      ['多', 'adjective', 'many'],
    ],
  },
  {
    zh: '同学们从中学会了很多。',
    en: 'The students learned a lot from it.',
    tokens: [
      ['同学', 'noun', 'classmate'],
      ['们', 'suffix', 'plural'],
      ['从中', 'adverb', 'from among'],
      ['学会', 'verb', 'to learn'],
      ['了', 'particle', 'completed'],
      ['很', 'adverb', 'very'],
      ['多', 'adjective', 'many'],
    ],
  },
  {
    zh: '半夜的电话把我吵醒了。',
    en: 'The phone call at midnight woke me up.',
    tokens: [
      ['半夜', 'time word', 'night'],
      ['的', 'particle', 'possessive'],
      ['电话', 'noun', 'telephone'],
      ['把', 'preposition', 'disposal marker'],
      ['我', 'pronoun', 'I'],
      ['吵', 'verb', 'to disturb'],
      ['醒', 'verb', 'to wake'],
      ['了', 'particle', 'completed'],
    ],
  },
  {
    zh: '低温对植物不好。',
    en: 'Low temperatures are bad for plants.',
    tokens: [
      ['低温', 'noun', 'low temperature'],
      ['对', 'preposition', 'toward'],
      ['植物', 'noun', 'plant'],
      ['不', 'adverb', 'not'],
      ['好', 'adjective', 'good'],
    ],
  },
  {
    zh: '每个人都有美好的梦想。',
    en: 'Everyone has beautiful dreams.',
    tokens: [
      ['每', 'pronoun', 'every'],
      ['个', 'classifier', 'general classifier'],
      ['人', 'noun', 'person'],
      ['都', 'adverb', 'all'],
      ['有', 'verb', 'to have'],
      ['美好', 'adjective', 'fine'],
      ['的', 'particle', 'possessive'],
      ['梦想', 'noun', 'dream'],
    ],
  },
  {
    zh: '他拿着一根棍在院子里玩。',
    en: 'He is playing in the yard holding a stick.',
    tokens: [
      ['他', 'pronoun', 'he'],
      ['拿', 'verb', 'to take'],
      ['着', 'particle', 'ongoing'],
      ['一', 'numeral', 'one'],
      ['根', 'classifier', 'measure'],
      ['棍', 'noun', 'stick'],
      ['在', 'preposition', 'at'],
      ['院子', 'noun', 'courtyard'],
      ['里', 'locative', 'inside'],
      ['玩', 'verb', 'to play'],
    ],
  },
  {
    zh: '今天下午没有课。',
    en: 'There are no classes this afternoon.',
    tokens: [
      ['今天', 'time word', 'today'],
      ['下午', 'time word', 'afternoon'],
      ['没有', 'verb', 'not to have'],
      ['课', 'noun', 'class'],
    ],
  },
  {
    zh: '公园里有很多人。',
    en: 'There are many people in the park.',
    tokens: [
      ['公园', 'noun', 'park'],
      ['里', 'locative', 'inside'],
      ['有', 'verb', 'to have'],
      ['很', 'adverb', 'very'],
      ['多', 'adjective', 'many'],
      ['人', 'noun', 'person'],
    ],
  },
  {
    zh: '他跑得很快。',
    en: 'He runs very fast.',
    tokens: [
      ['他', 'pronoun', 'he'],
      ['跑', 'verb', 'to run'],
      ['得', 'particle', 'complement'],
      ['很', 'adverb', 'very'],
      ['快', 'adjective', 'fast'],
    ],
  },
];

for (const example of examples) {
  const result = A.analyze(example.zh);
  const actual = result.tokens.map((t) => [t.text, t.role, t.meaning]);
  assert.strictEqual(
    actual.length,
    example.tokens.length,
    `token count mismatch for ${example.zh} (${example.en}): ${JSON.stringify(actual)}`
  );
  example.tokens.forEach(([text, role, glossPart], index) => {
    const [actualText, actualRole, actualMeaning] = actual[index];
    assert.strictEqual(
      actualText,
      text,
      `token ${index} text for ${example.zh} (${example.en})`
    );
    assert.strictEqual(
      actualRole,
      role,
      `token ${index} role for ${text} in ${example.zh} (${example.en})`
    );
    assert.ok(
      actualMeaning.toLowerCase().includes(glossPart.toLowerCase()),
      `token ${index} meaning for ${text} in ${example.zh} (${example.en}): got "${actualMeaning}", expected to contain "${glossPart}"`
    );
  });
}

console.log(`full-sentence translation checks passed (${examples.length} sentences).`);

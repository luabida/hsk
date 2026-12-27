const assert = require('assert');
global.window = global;
require('../data/word-lexicon.js');
require('../data/measure-words.js');
require('../js/sentence-analyzer.js');
require('../js/sentence-translation.js');

const A = global.SentenceAnalyzer;
const T = global.SentenceTranslation;

function annotated(zh, en) {
  const tokens = A.analyze(zh).tokens;
  const segments = T.annotate(tokens, en);
  assert.strictEqual(
    segments.map((s) => s.text).join(''),
    en,
    `annotated text must preserve translation for ${zh}`
  );
  return Object.fromEntries(
    segments.filter((s) => s.role).map((s) => [s.text, s.role])
  );
}

assert.deepStrictEqual(
  annotated('公园里有很多人。', 'There are many people in the park.'),
  {
    There: 'verb',
    are: 'verb',
    many: 'adjective',
    people: 'noun',
    in: 'locative',
    park: 'noun',
  }
);

assert.deepStrictEqual(
  annotated('这时候天黑了。', 'The sun went down at this time.'),
  {
    went: 'adjective',
    down: 'adjective',
    at: 'time word',
    this: 'time word',
    time: 'time word',
  }
);

assert.deepStrictEqual(
  annotated('现在几点钟？', 'What time is it now?'),
  { now: 'time word' }
);

assert.deepStrictEqual(
  annotated('桌子上有一本书。', 'There is a book on the table.'),
  {
    There: 'verb',
    is: 'verb',
    book: 'noun',
    on: 'locative',
    table: 'noun',
  }
);

assert.deepStrictEqual(
  annotated('我昨天在图书馆看了一本书。', 'I read a book in the library yesterday.'),
  {
    I: 'pronoun',
    read: 'verb',
    book: 'noun',
    in: 'preposition',
    library: 'noun',
    yesterday: 'time word',
  }
);

assert.deepStrictEqual(
  annotated('他每天骑自行车去上班。', 'He rides his bike to work every day.'),
  {
    He: 'pronoun',
    rides: 'verb',
    his: 'pronoun',
    bike: 'noun',
    work: 'verb',
    every: 'time word',
    day: 'time word',
  }
);

assert.deepStrictEqual(
  annotated('我们去海边看日出。', 'We go to the seaside to watch the sunrise.'),
  {
    We: 'pronoun',
    go: 'verb',
    seaside: 'place word',
    watch: 'verb',
    sunrise: 'noun',
  }
);

assert.deepStrictEqual(
  annotated('师傅把车修好了。', 'The mechanic fixed the car.'),
  {
    mechanic: 'noun',
    fixed: 'verb',
    car: 'noun',
  }
);

assert.deepStrictEqual(
  annotated('我喜欢吃苹果。', 'I like eating apples.'),
  {
    I: 'pronoun',
    like: 'verb',
    eating: 'verb',
    apples: 'noun',
  }
);

assert.deepStrictEqual(
  annotated('半夜的电话把我吵醒了。', 'The phone call at midnight woke me up.'),
  {
    phone: 'noun',
    midnight: 'time word',
    woke: 'verb',
    me: 'pronoun',
    up: 'verb',
  }
);

assert.deepStrictEqual(
  annotated('今天下午没有课。', 'There are no classes this afternoon.'),
  {
    There: 'verb',
    are: 'verb',
    no: 'verb',
    classes: 'noun',
    afternoon: 'time word',
  }
);

assert.deepStrictEqual(
  annotated('孩子们开心极了。', 'The children are extremely happy.'),
  {
    children: 'noun',
    happy: 'adjective',
  }
);

assert.deepStrictEqual(
  annotated('我的头疼，想休息。', 'My head hurts; I want to rest.'),
  {
    My: 'pronoun',
    I: 'pronoun',
    want: 'auxiliary',
    rest: 'verb',
  }
);

assert.deepStrictEqual(
  annotated('你喝茶还是喝咖啡？', 'Would you like tea or coffee?'),
  {
    you: 'pronoun',
    tea: 'noun',
    coffee: 'noun',
  }
);

assert.deepStrictEqual(
  annotated('他跑得很快。', 'He runs very fast.'),
  {
    He: 'pronoun',
    runs: 'verb',
    very: 'adverb',
    fast: 'adjective',
  }
);

assert.deepStrictEqual(
  annotated('我喜欢吃苹果。', 'I like eating bananas.'),
  {
    I: 'pronoun',
    like: 'verb',
    eating: 'verb',
  }
);

assert.deepStrictEqual(
  annotated(
    '爷爷年纪大了，反应有些痴呆。',
    'Grandpa is old, and his reactions are somewhat slow.'
  ),
  {
    Grandpa: 'noun',
    old: 'adjective',
    reactions: 'verb',
    somewhat: 'pronoun',
  }
);

assert.deepStrictEqual(
  annotated('我们见一面吧。', "Let's meet up once."),
  { meet: 'verb' }
);

assert.deepStrictEqual(
  annotated(
    '法官的判决大家都同意。',
    "Everyone agreed with the judge's verdict."
  ),
  {
    Everyone: 'pronoun',
    agreed: 'verb',
    "judge's": 'noun',
    verdict: 'noun',
  }
);

console.log('sentence translation alignment checks passed.');

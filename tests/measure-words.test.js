require('../data/measure-words.js');
require('../js/measure-words.js');
const assert = require('assert');

const M = globalThis.MeasureWords;
const D = globalThis.MEASURE_WORDS_DATA;

assert.ok(M.classifierCount >= 200, 'expected at least 200 measure words');
assert.ok(M.nounCount >= 300, 'expected at least 300 nouns');
assert.strictEqual(M.topCount, 10);

const top = M.listTopClassifiers();
assert.strictEqual(top.length, 10);
assert.deepStrictEqual(
  top.map((c) => c.zh),
  ['个', '位', '只', '本', '张', '条', '件', '台', '辆', '家']
);
assert.ok(top.every((c) => c.top));

const all = M.listClassifiers();
assert.strictEqual(all.length, M.classifierCount);
assert.ok(all.slice(0, 10).every((c) => c.top));
assert.ok(all.slice(10, 20).every((c) => !c.top));
for (let i = 1; i < all.length; i++) {
  assert.ok(all[i].rank > all[i - 1].rank, 'classifiers must be rank ordered');
}

// Top 10 remain first when a search matches them.
const searchLiang = M.listClassifiers('liang');
assert.ok(searchLiang.some((c) => c.zh === '辆'));
assert.ok(searchLiang.some((c) => c.zh === '两'));
assert.ok(searchLiang[0].rank <= searchLiang[1].rank);

// Every noun has a valid sentence and formal answer.
assert.strictEqual(D.nouns.length, M.nounCount);
for (const raw of D.nouns) {
  const noun = M.getNoun(raw.zh);
  assert.ok(noun, 'noun lookup works for ' + raw.zh);
  assert.ok(noun.sentence.includes('{blank}'), raw.zh + ' sentence needs blank');
  assert.ok(
    noun.sentence.replace('{blank}', '').includes(noun.zh),
    raw.zh + ' sentence must contain the noun'
  );
  assert.ok(noun.answers.length >= 1);
  assert.strictEqual(
    noun.answers.filter((a) => a.formal).length,
    1,
    raw.zh + ' must have one formal answer'
  );
  for (const answer of noun.answers) {
    assert.ok(M.getClassifier(answer.zh), 'unknown classifier ' + answer.zh);
  }
}

// Multiple accepted answers and formal labelling.
const dog = M.getNoun('狗');
assert.strictEqual(dog.formal, '只');
assert.ok(dog.answers.some((a) => a.zh === '条' && !a.formal));
const bookQ = M.buildQuestion('书');
assert.strictEqual(bookQ.formal, '本');
assert.ok(bookQ.options.length >= 4 && bookQ.options.length <= 6);
assert.ok(bookQ.options.some((c) => c.zh === '本' && c.formal === undefined));
for (let i = 1; i < bookQ.options.length; i++) {
  assert.ok(bookQ.options[i].rank > bookQ.options[i - 1].rank);
}
const formalResult = M.checkAnswer(bookQ, '本');
assert.strictEqual(formalResult.correct, true);
assert.strictEqual(formalResult.isFormal, true);
const altResult = M.checkAnswer(bookQ, '册');
assert.strictEqual(altResult.correct, true);
assert.strictEqual(altResult.isFormal, false);
assert.strictEqual(altResult.formal.zh, '本');
const wrongChoice = bookQ.options.find((c) => c.zh !== '本' && c.zh !== '册');
assert.strictEqual(M.checkAnswer(bookQ, wrongChoice.zh).correct, false);

const dogQ = M.buildQuestion('狗');
const dogAlt = M.checkAnswer(dogQ, '条');
assert.strictEqual(dogAlt.correct, true);
assert.strictEqual(dogAlt.isFormal, false);
assert.strictEqual(dogAlt.formal.zh, '只');

// Search nouns by Hanzi, toneless pinyin, and English.
assert.ok(M.listNouns('书').some((n) => n.zh === '书'));
assert.ok(M.listNouns('shu').some((n) => n.zh === '书'));
assert.ok(M.listNouns('book').some((n) => n.zh === '书'));
assert.ok(M.listNouns('').length === M.nounCount);

// Random noun avoids the current noun.
for (let i = 0; i < 20; i++) {
  assert.notStrictEqual(M.randomNoun('书').zh, '书');
}

console.log('measure word checks passed.');

require('../js/i18n.js');
const assert = require('assert');

const I18N = globalThis.I18N;

I18N.setLanguage('en');
assert.strictEqual(I18N.t('Practice'), 'Practice');
assert.strictEqual(I18N.t('Today {completed} / {assigned}', { completed: 2, assigned: 10 }), 'Today 2 / 10');
assert.strictEqual(I18N.plural(1, 'word'), '1 word');
assert.strictEqual(I18N.plural(2, 'word'), '2 words');
assert.ok(I18N.t('help.scenes').includes('movie script'));
assert.strictEqual(I18N.t('empty.noDecks'), 'Import an Anki deck (<code>.apkg</code>) to start practising. No decks are bundled with this app.');

I18N.setLanguage('pt-BR');
assert.strictEqual(I18N.t('Practice'), 'Prática');
assert.strictEqual(I18N.t('Dictionary'), 'Dicionário');
assert.strictEqual(I18N.t('Today {completed} / {assigned}', { completed: 2, assigned: 10 }), 'Hoje 2 / 10');
assert.strictEqual(I18N.plural(1, 'word'), '1 palavra');
assert.strictEqual(I18N.plural(2, 'word'), '2 palavras');
assert.strictEqual(I18N.plural(1, 'learned word'), '1 palavra aprendida');
assert.strictEqual(I18N.plural(2, 'active day'), '2 dias ativos');
assert.strictEqual(I18N.number(3485), '3.485');
assert.ok(I18N.t('help.scenes').includes('roteiro de filme'));
assert.ok(I18N.t('empty.noDecks').includes('Nenhum baralho vem incluído'));
assert.strictEqual(I18N.t('Switch to Portuguese (Brazil)'), 'Mudar para português (Brasil)');
assert.strictEqual(I18N.t('Show answer (Space)'), 'Mostrar resposta (Espaço)');
assert.strictEqual(I18N.t('Sync progress'), 'Sincronizar progresso');
assert.strictEqual(I18N.t('Connected'), 'Conectado');
assert.ok(I18N.t('Keep your progress and movie scenes in sync across devices with a sync code. There are no accounts or passwords: anyone who has the code can access the same progress and scenes. Each device still imports its own copy of the deck.').includes('cenas de filme'));
assert.strictEqual(I18N.t('{weekday}, {day} {month} {year}', {
  weekday: I18N.t('Friday'),
  day: 25,
  month: I18N.t('December'),
  year: 2026,
}), 'sexta-feira, 25 de dezembro de 2026');

I18N.setLanguage('en');
assert.strictEqual(I18N.t('Practice'), 'Practice');
assert.strictEqual(I18N.plural(2, 'learned word'), '2 learned words');

console.log('i18n checks passed.');

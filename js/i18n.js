(function (root) {
  'use strict';

  const STORAGE_KEY = 'hskwriter:language';
  const SUPPORTED = ['en', 'pt-BR'];

  const EN = {
    'empty.noDecks':
      'Import an Anki deck (<code>.apkg</code>) to start practising. No decks are bundled with this app.',
    'drop.import': 'Drop the <code>.apkg</code> file to import a deck',
    'help.daily':
      'Each deck schedules <strong>Daily words</strong> new or unfinished words. A word leaves today’s queue only when you mark it <strong>completed</strong>. Use <strong>1 min</strong>, <strong>5 min</strong>, or <strong>10 min</strong> to put a word back into today’s queue later without completing it.',
    'help.import1':
      'No decks are bundled with this app. Import an Anki <code>.apkg</code> deck you have the right to use. Drop any Anki <code>.apkg</code> file onto the page, or use <strong>Import .apkg</strong>.',
    'help.import2':
      'The importer maps common fields such as Simplified, Traditional, Pinyin, Meaning, Sentence, Audio, and SentenceAudio. Imported decks stay in your browser, stored locally in IndexedDB.',
    'help.import3':
      'If a card has no audio of its own, the trainer falls back to your browser’s Chinese text-to-speech voice.',
    'help.dictionary':
      'The <strong>Dictionary</strong> page searches characters by Hanzi, pinyin (tone marks optional), or English meaning. You can also type the sounds or Hanzi of a character’s components — for example <code>nv zi</code>, <code>nǚ zǐ</code>, or <code>女 子</code> — and press Enter to turn them into the composed character. Select a result to see its origin, decomposition breakdown tree, components, graphical strokes, a card of words containing that character or radical, and a card of words with the same pronunciation. Use the back and forward arrows in the Details header to revisit selected characters. Characters learned in the current deck’s progress are outlined in green.',
    'help.adverbs':
      'The <strong>Adverbs</strong> page offers reviewed sentence builders and a categorized, searchable directory of adverbs. Pick a builder, then choose another compatible adverb to change the sentence’s meaning while keeping every other word fixed; the directory filters to that builder’s category. The adverb may move to a different allowed position in the sentence.',
    'help.measure':
      'The <strong>Measure words</strong> page quizzes the right classifier (量词) for hundreds of nouns inside a sentence. Accepted alternatives are also marked correct, and the most formal choice is shown beside the answer.',
    'help.radicals':
      'The <strong>Radicals</strong> page guides you through decoding a character step by step: first choose the component that suggests its meaning, then choose the component that hints its sound. The completed formula shows the real functional structure from etymology, distinguishes the dictionary radical from the meaning component, highlights variant forms, and links the finding to its sound family. Where available, historical forms in oracle bone, bronze, seal, and clerical scripts show how the glyph changed over time. The directory shows radical mastery and lets you focus practice on one radical.',
    'help.wubi':
      'The <strong>Wubi</strong> page teaches the 86 Wubi keyboard layout. A short guide explains the five stroke zones, two-digit key codes, and mnemonic rhymes. The progression roadmap at the top runs nine locked levels (0–8) covering stroke zones, key-name characters, secondary roots, one-key characters, decomposition, identification codes, short codes, compound words, and real text. Each sublevel unlocks the next when its accuracy, speed, response-time, streak, or item-count criteria are met, with fading hints and spaced review. In <strong>Root → key</strong> mode, identify which key holds a displayed root by clicking the keyboard or pressing its letter. In <strong>Key → roots</strong> mode, choose a root that belongs to the displayed key. Use <strong>Hint</strong> for a zone clue and then a mnemonic/answer clue; mistakes also trigger hints. The reference keyboard shows every key’s roots, zone-position code, and mnemonic rhyme.',
    'help.mood':
      'The <strong>Mood words</strong> page trains sentence-final particles (语气词) through minimal-pair contrasts. Practice reverse cloze, minimal-pair discrimination, and an escalation ladder while spaced review tracks accuracy by pragmatic dimension.',
    'help.origin':
      'Click a character in the example sentence to see its reading, meaning, historical formation, breakdown tree, primitive components, and graphical strokes in the Origin card. Meanings are adapted from <a href="https://cc-cedict.org/" target="_blank" rel="noopener">CC-CEDICT</a> and origin notes from the <a href="https://www.dong-chinese.com/wiki" target="_blank" rel="noopener">Dong Chinese Chinese Character Wiki</a>, both under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.',
  };

  const PT = {
    'Loading…': 'Carregando…',
    '写字 · Chinese Writing and Listening': '写字 · Escrita e escuta de chinês',
    Pages: 'Páginas',
    Practice: 'Prática',
    Dictionary: 'Dicionário',
    Adverbs: 'Advérbios',
    'Measure words': 'Classificadores',
    Radicals: 'Radicais',
    'Radical practice': 'Prática de radicais',
    'Guess the radical': 'Adivinhe o radical',
    'Decode the character': 'Decodifique o caractere',
    'Decoded structure': 'Estrutura decodificada',
    'Meaning clue': 'Dica de significado',
    'Sound clue': 'Dica sonora',
    'Step 1 of 2: choose the component that gives the meaning clue for {char}.':
      'Passo 1 de 2: escolha o componente que dá a dica de significado para {char}.',
    'Step 2 of 2: choose the component that hints the reading {pinyin}.':
      'Passo 2 de 2: escolha o componente que indica a leitura {pinyin}.',
    'Decoded! {char} is built from a meaning clue and a sound clue.':
      'Decodificado! {char} é formado por uma dica de significado e uma dica sonora.',
    '{component} means “{meaning}”. That is not the meaning clue for {char}. Try another component.':
      '{component} significa “{meaning}”. Essa não é a dica de significado para {char}. Tente outro componente.',
    '{component} reads {pinyin}, which does not hint {char}. Try another component.':
      '{component} se lê {pinyin}, o que não indica {char}. Tente outro componente.',
    '{component} does not hint the sound of {char}. Try another component.':
      '{component} não indica o som de {char}. Tente outro componente.',
    'Meaning clue placed: {component} ({meaning}). Now find the sound clue.':
      'Dica de significado colocada: {component} ({meaning}). Agora encontre a dica sonora.',
    'Sound family: {component}': 'Família sonora: {component}',
    'Historical forms': 'Formas históricas',
    'Meaning field: {component} (“{detail}”) gives {char} (“{definition}”) its semantic direction.':
      'Campo semântico: {component} (“{detail}”) dá a {char} (“{definition}”) sua direção de significado.',
    'Sound clue: {component} ({readings}) mainly supplies the pronunciation; its own meaning—“{ownMeaning}”—does not have to fit.':
      'Dica sonora: {component} ({readings}) fornece principalmente a pronúncia; seu próprio significado — “{ownMeaning}” — não precisa se encaixar.',
    'Sound clue: {component} ({readings}) mainly supplies the pronunciation.':
      'Dica sonora: {component} ({readings}) fornece principalmente a pronúncia.',
    'Other {component} characters: {examples}.':
      'Outros caracteres com {component}: {examples}.',
    'More with {component} ({detail})': 'Mais com {component} ({detail})',
    'Quick check': 'Verificação rápida',
    'Which character also uses {component} ({detail})?':
      'Qual caractere também usa {component} ({detail})?',
    'Which character also shares the sound clue {component} ({readings})?':
      'Qual caractere também compartilha a dica sonora {component} ({readings})?',
    'Yes — {answer} also uses {component}.':
      'Sim — {answer} também usa {component}.',
    'Not quite. {answer} also uses {component}.':
      'Não foi dessa vez. {answer} também usa {component}.',
    'Sound only': 'Apenas som',
    'Memory hook': 'Macete de memória',
    'Radical form': 'Forma do radical',
    left: 'esquerda',
    right: 'direita',
    top: 'topo',
    bottom: 'base',
    'left / right': 'esquerda / direita',
    'left / bottom': 'esquerda / base',
    'left / top': 'esquerda / topo',
    'top-left': 'superior esquerdo',
    'bottom-left': 'inferior esquerdo',
    enclosure: 'envolvente',
    'left (jade)': 'esquerda (jade)',
    'Sound match': 'Correspondência sonora',
    'Which character also uses {component}?':
      'Qual caractere também usa {component}?',
    'Which meaning field fits {char} ({pinyin})?':
      'Qual campo de significado se encaixa em {char} ({pinyin})?',
    'Which character means “{definition}”?':
      'Qual caractere significa “{definition}”?',
    'Yes — {word} belongs to “{field}”.':
      'Sim — {word} pertence a “{field}”.',
    'Not quite. {word} belongs to “{field}”.':
      'Não foi dessa vez. {word} pertence a “{field}”.',
    'Yes — {answer} means “{definition}”.':
      'Sim — {answer} significa “{definition}”.',
    'Not quite. {answer} means “{definition}”.':
      'Não foi dessa vez. {answer} significa “{definition}”.',
    'Oracle bone': 'Ossos oraculares',
    Bronze: 'Bronze',
    Seal: 'Selo',
    Clerical: 'Clerial',
    'Historical form of {char}': 'Forma histórica de {char}',
    '{count} characters share this sound clue.':
      '{count} caracteres compartilham esta dica sonora.',
    'No guided decode is available for this radical yet.':
      'Ainda não há decodificação guiada para este radical.',
    '{correct}/{total} first try · {streak} streak':
      '{correct}/{total} de primeira · sequência de {streak}',
    'Character → radical': 'Caractere → radical',
    'Radical → character': 'Radical → caractere',
    Decode: 'Decodificar',
    'Which dictionary radical is used in this character?':
      'Qual radical de dicionário é usado neste caractere?',
    'Which character uses this radical?':
      'Qual caractere usa este radical?',
    'Which component gives the meaning?':
      'Qual componente dá o significado?',
    'Which component hints the pronunciation?':
      'Qual componente indica a pronúncia?',
    'Component options': 'Opções de componentes',
    'Radical options': 'Opções de radicais',
    'Next character': 'Próximo caractere',
    'Radical directory': 'Diretório de radicais',
    'Search radicals by Hanzi, pinyin, meaning, or example':
      'Pesquise radicais por hanzi, pinyin, significado ou exemplo',
    'Search radicals': 'Pesquisar radicais',
    'Radical directory list': 'Lista de radicais',
    '{shown} of {total} radicals': '{shown} de {total} radicais',
    'Correct! {char} uses the radical {radical}.':
      'Correto! {char} usa o radical {radical}.',
    'Not quite. {char} uses the radical {radical}.':
      'Não foi dessa vez. {char} usa o radical {radical}.',
    '{radical} ({pinyin}) — {meaning}': '{radical} ({pinyin}) — {meaning}',
    'You chose {radical}.': 'Você escolheu {radical}.',
    'You chose {answer}.': 'Você escolheu {answer}.',
    'Examples: {examples}': 'Exemplos: {examples}',
    'New': 'Novo',
    'Practice radical {radical}': 'Praticar radical {radical}',
    'Open {word} in Dictionary': 'Abrir {word} no Dicionário',
    Structure: 'Estrutura',
    Meaning: 'Significado',
    Form: 'Forma',
    Sound: 'Som',
    Simplified: 'Simplificado',
    Removed: 'Removido',
    Other: 'Outro',
    'Radical forms: {forms}': 'Formas do radical: {forms}',
    'Correct! In {char}, {meaning} gives the meaning and {sound} hints the sound.':
      'Correto! Em {char}, {meaning} dá o significado e {sound} indica o som.',
    'Not quite. In {char}, {meaning} gives the meaning and {sound} hints the sound.':
      'Não foi dessa vez. Em {char}, {meaning} dá o significado e {sound} indica o som.',
    'Sound families': 'Famílias sonoras',
    'Characters that share a sound component often share part of their pronunciation.':
      'Caracteres que compartilham um componente sonoro geralmente compartilham parte da pronúncia.',
    'Search sound families by component, pinyin, or character':
      'Pesquise famílias sonoras por componente, pinyin ou caractere',
    'Search sound families': 'Pesquisar famílias sonoras',
    'Sound family list': 'Lista de famílias sonoras',
    '{shown} of {total} sound families':
      '{shown} de {total} famílias sonoras',
    '{count} characters': '{count} caracteres',
    '写字 · Radicals': '写字 · Radicais',
    'help.radicals':
      'A página <strong>Radicais</strong> guia a decodificação de um caractere passo a passo: primeiro escolha o componente que sugere o significado, depois o componente que indica o som. A fórmula completa mostra a estrutura funcional real da etimologia, distingue o radical de dicionário do componente de significado, destaca formas variantes e liga o resultado à sua família sonora. Quando disponíveis, formas históricas em ossos oraculares, bronze, selo e escrita clerical mostram a evolução do glifo. O diretório mostra o domínio dos radicais e permite focar a prática em um radical.',
    Mood: 'Entonação',
    'Mood words': 'Palavras de entonação',
    Progress: 'Progresso',
    'Choose deck': 'Escolher baralho',
    'Import .apkg': 'Importar .apkg',
    'Help & shortcuts': 'Ajuda e atalhos',
    Help: 'Ajuda',
    Close: 'Fechar',
    Flashcard: 'Cartão',
    'Practice mode': 'Modo de prática',
    Write: 'Escrever',
    Listen: 'Ouvir',
    'Show answer (Space)': 'Mostrar resposta (Espaço)',
    'Show answer': 'Mostrar resposta',
    'Hide answer': 'Ocultar resposta',
    'No decks yet': 'Ainda não há baralhos',
    'empty.noDecks':
      'Importe um baralho Anki (<code>.apkg</code>) para começar a praticar. Nenhum baralho vem incluído neste aplicativo.',
    'Show next card now': 'Mostrar próximo cartão agora',
    'All caught up': 'Tudo em dia',
    'Play word audio (A)': 'Reproduzir áudio da palavra (A)',
    'Play word audio': 'Reproduzir áudio da palavra',
    'Play sentence audio (S)': 'Reproduzir áudio da frase (S)',
    'Play sentence audio': 'Reproduzir áudio da frase',
    'Play sound': 'Reproduzir som',
    'Play example sentence (S)': 'Reproduzir frase de exemplo (S)',
    'Play example sentence': 'Reproduzir frase de exemplo',
    'Writing practice': 'Prática de escrita',
    Writing: 'Escrita',
    'Toggle guide character (G)': 'Alternar caractere guia (G)',
    'Toggle guide character': 'Alternar caractere guia',
    'Undo stroke (U)': 'Desfazer traço (U)',
    'Undo stroke': 'Desfazer traço',
    'Clear pad (C)': 'Limpar quadro (C)',
    'Clear pad': 'Limpar quadro',
    'Handwriting practice pad': 'Quadro de prática de caligrafia',
    'Typing practice': 'Prática de digitação',
    Typing: 'Digitação',
    'Clear typing field': 'Limpar campo de digitação',
    'Type the word': 'Digite a palavra',
    'Type the word in Simplified or Traditional Chinese':
      'Digite a palavra em chinês simplificado ou tradicional',
    'Character details': 'Detalhes do caractere',
    Origin: 'Origem',

    'Search Hanzi, pinyin, or English': 'Pesquise hanzi, pinyin ou inglês',
    'Search Hanzi, pinyin, English, or components':
      'Pesquise hanzi, pinyin, inglês ou componentes',
    'Component matches': 'Correspondências de componentes',
    'Components: {parts} → {char} · press Enter to use it.':
      'Componentes: {parts} → {char} · pressione Enter para usar.',
    Space: 'Espaço',
    'Search dictionary': 'Pesquisar no dicionário',
    'Clear search': 'Limpar busca',
    'Try a character like 霹, pinyin like pī or yu, or English like thunder.':
      'Tente um caractere como 霹, pinyin como pī ou yu, ou inglês como thunder.',
    'Dictionary results': 'Resultados do dicionário',
    'Common characters': 'Caracteres comuns',
    'Dictionary entries': 'Entradas do dicionário',
    Details: 'Detalhes',
    'Dictionary history': 'Histórico do dicionário',
    'Previous selected character': 'Caractere selecionado anterior',
    'Next selected character': 'Próximo caractere selecionado',
    'Words containing this character': 'Palavras que contêm este caractere',
    Words: 'Palavras',
    'Words with the same sound': 'Palavras com a mesma pronúncia',
    'Search results': 'Resultados da busca',
    'No matches': 'Nenhum resultado',
    'No definition': 'Sem definição',
    meaning: 'significado',
    sound: 'som',
    iconic: 'icônico',
    shortened: 'abreviado',
    removed: 'removido',
    unclear: 'incerto',
    'Hide answer (Space)': 'Ocultar resposta (Espaço)',
    '{word} ({pinyin}): {meaning}': '{word} ({pinyin}): {meaning}',
    'No characters found. Try a Hanzi, pinyin, or English word.':
      'Nenhum caractere encontrado. Tente um hanzi, pinyin ou palavra em inglês.',
    'No pronunciation available for this character.':
      'Nenhuma pronúncia disponível para este caractere.',
    'No other matches': 'Nenhum outro resultado',
    'No other words share this pronunciation.':
      'Nenhuma outra palavra tem esta pronúncia.',
    'Search for a character or choose one from the list to see its meanings, origin, and primitive components.':
      'Pesquise um caractere ou escolha um na lista para ver significados, origem e componentes primitivos.',
    'No meaning or origin found for this character.':
      'Nenhum significado ou origem encontrado para este caractere.',
    'Show details for {char}': 'Mostrar detalhes de {char}',
    'Unencoded component': 'Componente não codificado',
    Radical: 'Radical',
    'Radical {number}: {char} ({meaning})': 'Radical {number}: {char} ({meaning})',
    'Sound match': 'Correspondência sonora',
    'Partial sound match': 'Correspondência sonora parcial',
    'Sound match: {char}': 'Correspondência sonora: {char}',
    'Partial sound match: {char}': 'Correspondência sonora parcial: {char}',
    Breakdown: 'Decomposição',
    Components: 'Componentes',
    Graphical: 'Gráfico',
    'N/A': 'N/D',
    'Top {count} by frequency': '{count} mais frequentes',
    'Showing {shown} of {total}': 'Mostrando {shown} de {total}',
    '1 match': '1 resultado',
    '{count} matches': '{count} resultados',
    'Words containing {char}': 'Palavras que contêm {char}',

    'Adverb directory': 'Diretório de advérbios',
    'All adverbs': 'Todos os advérbios',
    'Search all adverbs by Hanzi, pinyin, or meaning':
      'Pesquise todos os advérbios por hanzi, pinyin ou significado',
    'Search all adverbs': 'Pesquisar todos os advérbios',
    'Adverb categories': 'Categorias de advérbios',
    'Adverb sections': 'Seções de advérbios',
    Directory: 'Diretório',
    Sentence: 'Frase',
    Builders: 'Estruturas',
    'Show more': 'Mostrar mais',
    'Sentence builders': 'Estruturas de frases',
    'Choose a sentence builder': 'Escolha uma estrutura de frase',
    'Current sentence': 'Frase atual',
    'Compatible adverbs': 'Advérbios compatíveis',
    'Swap the adverb': 'Trocar o advérbio',
    Reference: 'Referência',
    Adverb: 'Advérbio',
    'Only the highlighted adverb changes; all other words stay fixed.':
      'Somente o advérbio destacado muda; todas as outras palavras permanecem fixas.',
    All: 'Todos',
    'Showing {shown} of {total} matches':
      'Mostrando {shown} de {total} resultados',
    'Showing {shown} of {total} in {group}':
      'Mostrando {shown} de {total} em {group}',
    'Showing {shown} of {total} adverbs':
      'Mostrando {shown} de {total} advérbios',
    'No adverbs found. Try another word, pinyin, meaning, or category.':
      'Nenhum advérbio encontrado. Tente outra palavra, pinyin, significado ou categoria.',
    Core: 'Básico',
    Extended: 'Estendido',
    Builder: 'Com estrutura',
    'Categories: {value}': 'Categorias: {value}',
    'Positions: {value}': 'Posições: {value}',
    'Sources: {value}': 'Fontes: {value}',
    'Time, order & frequency': 'Tempo, ordem e frequência',
    'Degree & intensity': 'Grau e intensidade',
    'Scope, quantity & inclusion': 'Escopo, quantidade e inclusão',
    'Negation & prohibition': 'Negação e proibição',
    'Possibility, certainty & estimation': 'Possibilidade, certeza e estimativa',
    'Attitude, tone & pragmatics': 'Atitude, tom e pragmática',
    'Manner & way of doing things': 'Maneira e modo de fazer as coisas',
    'Correlative constructions': 'Construções correlativas',
    'Other / unclassified': 'Outros / não classificados',
    Time: 'Tempo',
    Degree: 'Grau',
    Scope: 'Escopo',
    Negation: 'Negação',
    Possibility: 'Possibilidade',
    Attitude: 'Atitude',
    Manner: 'Maneira',
    Correlative: 'Correlativa',
    Other: 'Outros',
    'Completed action': 'Ação concluída',
    'Future plan': 'Plano futuro',
    'Weekend routine': 'Rotina de fim de semana',
    'Classroom group': 'Grupo da turma',
    'Weather adjective': 'Adjetivo de tempo',
    'Degree complement': 'Complemento de grau',
    'Almost happened': 'Quase aconteceu',
    'Small change': 'Pequena mudança',
    'Habitual negation': 'Negação habitual',
    'Emphasised habit negation': 'Negação enfática',
    'Past negation': 'Negação passada',
    'Emphasised past negation': 'Negação passada enfática',
    Imperative: 'Imperativo',
    'Rest suggestion': 'Sugestão de pausa',
    'Group quantity': 'Quantidade em grupo',
    'Past experience': 'Experiência passada',
    'Negative experience': 'Experiência negativa',
    'Past event': 'Evento passado',
    Desire: 'Desejo',
    Identification: 'Identificação',
    'Choice of action': 'Escolha de ação',
    'Manner of movement': 'Modo de movimento',
    'Change of state': 'Mudança de estado',
    'State or residence': 'Estado ou residência',
    'Question emphasis': 'Ênfase na pergunta',
    'Early or late': 'Cedo ou tarde',
    'Completed purchase': 'Compra concluída',
    'Weekend plan': 'Plano de fim de semana',
    'Manner of speaking': 'Maneira de falar',
    'Restaurant review': 'Avaliação do restaurante',
    'Manner of cleaning': 'Maneira de limpar',
    'Giving a gift': 'Presentear alguém',
    'Weather frequency': 'Frequência de tempo',
    'Ability and habit': 'Habilidade e hábito',

    'Daily progress': 'Progresso diário',
    'Today 0 / 0': 'Hoje 0 / 0',
    'Daily words': 'Palavras diárias',
    "Shuffle today's queue": 'Embaralhar a fila de hoje',
    'Reset progress': 'Redefinir progresso',
    'Monthly activity': 'Atividade mensal',
    'Previous month': 'Mês anterior',
    'Next month': 'Próximo mês',
    Mon: 'Seg',
    Wed: 'Qua',
    Fri: 'Sex',
    'Daily words learned': 'Palavras aprendidas no dia',
    Less: 'Menos',
    More: 'Mais',
    'Selected day': 'Dia selecionado',
    'Card actions': 'Ações do cartão',
    'Study again in 1 minute': 'Estudar novamente em 1 minuto',
    'Study again in 5 minutes': 'Estudar novamente em 5 minutos',
    'Study again in 10 minutes': 'Estudar novamente em 10 minutos',
    'Previous card (←)': 'Cartão anterior (←)',
    'Previous card': 'Cartão anterior',
    'Next card (→)': 'Próximo cartão (→)',
    'Next card': 'Próximo cartão',
    'Mark completed (K)': 'Marcar como concluído (K)',
    'Mark completed': 'Marcar como concluído',
    'drop.import': 'Solte o arquivo <code>.apkg</code> para importar um baralho',
    'Select a day to see the words learned.':
      'Selecione um dia para ver as palavras aprendidas.',
    'Today · ': 'Hoje · ',
    'No words learned on this day.': 'Nenhuma palavra aprendida neste dia.',
    'No words learned': 'Nenhuma palavra aprendida',

    'Keyboard shortcuts': 'Atalhos de teclado',
    'Show / hide answer': 'Mostrar / ocultar resposta',
    'Previous / next card': 'Cartão anterior / próximo',
    'Mark completed & remove from today':
      'Marcar como concluído e remover de hoje',
    'Toggle Listen mode': 'Alternar modo Ouvir',
    'Toggle the writing guide in the active tab':
      'Alternar o guia de escrita na aba ativa',
    'Undo last stroke': 'Desfazer último traço',
    'Clear pad and typing field': 'Limpar quadro e campo de digitação',
    'Daily schedule': 'Agenda diária',
    'help.daily':
      'Cada baralho agenda uma quantidade de <strong>Palavras diárias</strong> novas ou ainda não concluídas. Uma palavra só sai da fila de hoje quando você a marca como <strong>concluída</strong>. Use <strong>1 min</strong>, <strong>5 min</strong> ou <strong>10 min</strong> para adiar uma palavra para mais tarde hoje sem concluí-la.',
    'Importing decks': 'Importação de baralhos',
    'help.import1':
      'Nenhum baralho vem incluído neste aplicativo. Importe um baralho Anki <code>.apkg</code> que você tenha o direito de usar. Arraste qualquer arquivo Anki <code>.apkg</code> para a página ou use o botão <strong>Importar .apkg</strong>.',
    'help.import2':
      'O importador reconhece campos comuns como Simplified, Traditional, Pinyin, Meaning, Sentence, Audio e SentenceAudio. Os baralhos importados ficam no seu navegador, armazenados localmente no IndexedDB.',
    'help.import3':
      'Se um cartão não tiver áudio próprio, o treinador usa o recurso de fala em chinês do seu navegador.',
    'help.dictionary':
      'A página <strong>Dicionário</strong> pesquisa caracteres por hanzi, pinyin (marcas de tom opcionais) ou significado em inglês. Você também pode digitar os sons ou os hanzi dos componentes de um caractere — por exemplo <code>nv zi</code>, <code>nǚ zǐ</code> ou <code>女 子</code> — e pressionar Enter para transformá-los no caractere composto. Selecione um resultado para ver a origem, a árvore de decomposição, os componentes, os traços gráficos, um cartão de palavras que contêm esse caractere ou radical e um cartão de palavras com a mesma pronúncia. Use as setas de voltar e avançar no cabeçalho de Detalhes para revisitar caracteres selecionados. Caracteres aprendidos no progresso do baralho atual ficam contornados em verde.',
    'help.adverbs':
      'A página <strong>Advérbios</strong> oferece estruturas de frases revisadas e um diretório pesquisável e categorizado de advérbios. Escolha uma estrutura e depois outro advérbio compatível para mudar o significado da frase mantendo todas as outras palavras fixas; o diretório é filtrado pela categoria dessa estrutura. O advérbio pode se mover para outra posição permitida na frase.',
    'help.measure':
      'A página <strong>Classificadores</strong> testa o classificador (量词) correto para centenas de substantivos dentro de uma frase. Alternativas aceitas também são marcadas como corretas, e a opção mais formal aparece ao lado da resposta.',
    'help.mood':
      'A página <strong>Palavras de entonação</strong> treina partículas finais de frase (语气词) por meio de contrastes mínimos. Pratique cloze reverso, discriminação de pares mínimos e uma escada de intensificação enquanto a revisão espaçada acompanha a precisão por dimensão pragmática.',
    'help.origin':
      'Clique em um caractere na frase de exemplo para ver a leitura, o significado, a formação histórica, a árvore de decomposição, os componentes primitivos e os traços gráficos no cartão Origem. Os significados são adaptados do <a href="https://cc-cedict.org/" target="_blank" rel="noopener">CC-CEDICT</a> e as notas de origem do <a href="https://www.dong-chinese.com/wiki" target="_blank" rel="noopener">Dong Chinese Chinese Character Wiki</a>, ambos sob <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.',
    'Your decks': 'Seus baralhos',

    'No audio is available for this card.':
      'Nenhum áudio disponível para este cartão.',
    'This card has no example sentence.':
      'Este cartão não tem frase de exemplo.',
    'No audio is available for this sentence.':
      'Nenhum áudio disponível para esta frase.',
    '{cards} waiting to return · next in {time}':
      '{cards} aguardando para retornar · próxima em {time}',
    'Deck complete': 'Baralho concluído',
    'Reset progress to study this deck again.':
      'Redefina o progresso para estudar este baralho novamente.',
    'Done for today': 'Tudo concluído por hoje',
    'You completed {completed} of {assigned} scheduled words. {remaining} left for upcoming days — come back tomorrow or raise Daily words.':
      'Você concluiu {completed} de {assigned} palavras agendadas. {remaining} para os próximos dias — volte amanhã ou aumente Palavras diárias.',
    'Nothing scheduled': 'Nada agendado',
    'There are no unfinished words in this deck.':
      'Não há palavras inacabadas neste baralho.',
    'Taking a short break': 'Fazendo uma pequena pausa',
    'Today {completed} / {assigned}': 'Hoje {completed} / {assigned}',
    'No notes were found in this deck.':
      'Nenhuma nota foi encontrada neste baralho.',
    'This browser does not support IndexedDB.':
      'Este navegador não oferece suporte ao IndexedDB.',
    'sql.js was not loaded.': 'sql.js não foi carregado.',
    'This deck uses the newer zstd package format, but zstd support is unavailable.':
      'Este baralho usa o formato de pacote zstd mais recente, mas o suporte a zstd não está disponível.',
    'No Anki collection was found in this file. Is it a valid .apkg deck?':
      'Nenhuma coleção Anki foi encontrada neste arquivo. Ele é um baralho .apkg válido?',
    'Could not read notes from this deck.':
      'Não foi possível ler as notas deste baralho.',
    'This deck contains no notes.': 'Este baralho não contém notas.',
    'Switch to Portuguese (Brazil)': 'Mudar para português (Brasil)',
    'Switch to English': 'Mudar para inglês',
    'Sync progress': 'Sincronizar progresso',
    'Keep your progress and exercise results in sync across devices with a sync code. There are no accounts or passwords: anyone who has the code can access the same progress and exercises. Each device still imports its own copy of the deck.':
      'Mantenha seu progresso e seus resultados dos exercícios sincronizados entre dispositivos com um código de sincronização. Não há contas nem senhas: qualquer pessoa com o código pode acessar o mesmo progresso e os mesmos exercícios. Cada dispositivo ainda importa sua própria cópia do baralho.',
    'Sync is off': 'Sincronização desativada',
    'Start syncing': 'Começar a sincronizar',
    'Create a new sync code on this device, or enter a code from another device. Your current local progress will be merged into that sync workspace.':
      'Crie um novo código de sincronização neste dispositivo ou digite um código de outro dispositivo. Seu progresso local atual será mesclado a esse espaço de sincronização.',
    'Create sync code': 'Criar código de sincronização',
    'Or enter a sync code': 'Ou digite um código de sincronização',
    'XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XX':
      'XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XX',
    'Sync code': 'Código de sincronização',
    'Link device': 'Vincular dispositivo',
    'That sync code is not valid. Check it and try again.':
      'Esse código de sincronização não é válido. Confira e tente novamente.',
    'Secure hashing is unavailable in this browser.':
      'O hash seguro não está disponível neste navegador.',
    'Your sync code': 'Seu código de sincronização',
    'Copy code': 'Copiar código',
    'Copy link': 'Copiar link',
    'Share this code or link with your other devices. The server only stores a hash of the code, so keep it private.':
      'Compartilhe este código ou link com seus outros dispositivos. O servidor armazena apenas um hash do código, então mantenha-o em segredo.',
    'Sync now': 'Sincronizar agora',
    Disconnect: 'Desconectar',
    'Syncing…': 'Sincronizando…',
    Connected: 'Conectado',
    'Offline — changes will sync automatically when you reconnect':
      'Offline — as alterações serão sincronizadas automaticamente quando você se reconectar',
    'Sync failed — changes will retry automatically':
      'Falha na sincronização — as alterações serão tentadas novamente automaticamente',
    Copied: 'Copiado',
    'Disconnect sync on this device? Local progress stays, but auto-sync will stop.':
      'Desconectar a sincronização neste dispositivo? O progresso local permanece, mas a sincronização automática será interrompida.',
    'Other cards are waiting for their timer.':
      'Outros cartões estão aguardando o cronômetro.',
    'Nothing to shuffle in today’s queue.':
      'Nada para embaralhar na fila de hoje.',
    'Today’s queue shuffled': 'Fila de hoje embaralhada',
    'Reset all progress for “{deck}”? This clears completed words, today’s queue, and learning history.':
      'Redefinir todo o progresso de “{deck}”? Isso limpa palavras concluídas, a fila de hoje e o histórico de aprendizado.',
    'Progress reset': 'Progresso redefinido',
    'No decks': 'Nenhum baralho',
    'Could not load this deck.': 'Não foi possível carregar este baralho.',
    'Please choose an Anki .apkg deck file.':
      'Escolha um arquivo de baralho Anki .apkg.',
    'Importing {name}…': 'Importando {name}…',
    'Imported “{name}” · {cards}': 'Importado “{name}” · {cards}',
    'Import failed: {message}': 'Falha na importação: {message}',
    'Delete “{deck}” and its progress?':
      'Excluir “{deck}” e seu progresso?',
    'Deleted “{deck}”': 'Excluído “{deck}”',
    'No decks yet. Import an .apkg to get started.':
      'Ainda não há baralhos. Importe um .apkg para começar.',
    Delete: 'Excluir',
    'added {date}': 'adicionado em {date}',

    January: 'janeiro',
    February: 'fevereiro',
    March: 'março',
    April: 'abril',
    May: 'maio',
    June: 'junho',
    July: 'julho',
    August: 'agosto',
    September: 'setembro',
    October: 'outubro',
    November: 'novembro',
    December: 'dezembro',
    Sunday: 'domingo',
    Monday: 'segunda-feira',
    Tuesday: 'terça-feira',
    Wednesday: 'quarta-feira',
    Thursday: 'quinta-feira',
    Friday: 'sexta-feira',
    Saturday: 'sábado',
    '{weekday}, {day} {month} {year}':
      '{weekday}, {day} de {month} de {year}',
    '{month} {year}': '{month} de {year}',
    '{date} · {learned}': '{date} · {learned}',

    'Guess the measure word': 'Adivinhe o classificador',
    'Measure word practice': 'Prática de classificadores',
    'Measure word': 'Classificador',
    'Measure word options': 'Opções de classificadores',
    'Next noun': 'Próximo substantivo',
    Skip: 'Pular',
    'Practice a noun': 'Praticar um substantivo',
    'Search nouns by Hanzi, pinyin, or English':
      'Pesquise substantivos por hanzi, pinyin ou inglês',
    'Search nouns': 'Pesquisar substantivos',
    'Noun list': 'Lista de substantivos',
    'All measure words': 'Todos os classificadores',
    'Search measure words by Hanzi, pinyin, or English':
      'Pesquise classificadores por hanzi, pinyin ou inglês',
    'Search measure words': 'Pesquisar classificadores',
    'Correct!': 'Correto!',
    'Not quite.': 'Não foi dessa vez.',
    'Your choice: {particle} ({label})':
      'Sua escolha: {particle} ({label})',
    'Correct — accepted, but the most formal choice is:':
      'Correto — aceito, mas a opção mais formal é:',
    'Not quite. The most formal answer is:':
      'Não foi dessa vez. A resposta mais formal é:',
    'Also correct:': 'Também correto:',
    'Most formal:': 'Mais formal:',
    'Correct answers': 'Respostas corretas',
    'Also correct': 'Também correto',
    'Answer': 'Resposta',
    'Most formal': 'Mais formal',
    '{correct}/{total} correct · {streak} streak':
      '{correct}/{total} corretas · sequência de {streak}',
    '{shown} of {total} nouns': '{shown} de {total} substantivos',
    '{shown} of {total} measure words':
      '{shown} de {total} classificadores',
    'Examples': 'Exemplos',
    'Click a measure word to see nouns that use it.':
      'Clique em um classificador para ver substantivos que o usam.',
    'No nouns use this measure word yet.':
      'Nenhum substantivo usa este classificador ainda.',
    'Correct! {word} ({pinyin}) is the most formal choice.':
      'Correto! {word} ({pinyin}) é a opção mais formal.',
    'Correct! {word} ({pinyin}) is the most formal choice — meaning: {meaning}.':
      'Correto! {word} ({pinyin}) é a opção mais formal — significado: {meaning}.',
    'Correct! {word} ({pinyin}) is accepted, but the most formal choice is {formal} ({formalPinyin}).':
      'Correto! {word} ({pinyin}) é aceito, mas a opção mais formal é {formal} ({formalPinyin}).',
    'Correct! {word} ({pinyin}) is accepted, but the most formal choice is {formal} ({formalPinyin}) — meaning: {formalMeaning}.':
      'Correto! {word} ({pinyin}) é aceito, mas a opção mais formal é {formal} ({formalPinyin}) — significado: {formalMeaning}.',
    'Not quite. The most formal choice is {formal} ({formalPinyin}).':
      'Não foi dessa vez. A opção mais formal é {formal} ({formalPinyin}).',
    'Not quite. {chosen} ({chosenPinyin}) does not fit here. The correct choice is {formal} ({formalPinyin}) — meaning: {formalMeaning}.':
      'Não foi dessa vez. {chosen} ({chosenPinyin}) não se encaixa aqui. A opção correta é {formal} ({formalPinyin}) — significado: {formalMeaning}.',
    'Also accepted: {words}.': 'Também aceito: {words}.',
    '写字 · Measure words': '写字 · Classificadores',
    'Mood word practice': 'Prática de palavras de entonação',
    'Exercise modes': 'Modos de exercício',
    'Reverse cloze': 'Cloze reverso',
    Contrast: 'Contraste',
    'Escalation ladder': 'Escada de intensificação',
    'Replay audio (R)': 'Ouvir novamente (R)',
    'Dimension accuracy': 'Precisão por dimensão',
    'Pattern mastery': 'Domínio dos padrões',
    'Card {current}/{total}': 'Cartão {current}/{total}',
    'Session complete': 'Sessão concluída',
    'You scored {correct}/{total} in this session.':
      'Você acertou {correct}/{total} nesta sessão.',
    'Start another session': 'Iniciar outra sessão',
    'Choose the ending that matches the context.':
      'Escolha o final que combina com o contexto.',
    'Meaning': 'Significado',
    'New pattern: {pattern}': 'Novo padrão: {pattern}',
    New: 'Novo',
    Due: 'Pendente',
    Learning: 'Aprendendo',
    Mastered: 'Dominado',
    Pattern: 'Padrão',
    Particle: 'Partícula',
    Dimension: 'Dimensão',
    Stance: 'Postura',
    'Register warning': 'Aviso de registro',
    Mandarin: 'Mandarim',
    Play: 'Ouvir',
    'What changed when the ending changed from A to B?':
      'O que mudou quando o final passou de A para B?',
    'Truth / certainty': 'Verdade / certeza',
    'Interpersonal pressure': 'Pressão interpessoal',
    'Speaker affect': 'Afeto do falante',
    'Topic / focus shift': 'Mudança de tópico / foco',
    'Correct! The main shift is: {shift}.':
      'Correto! A mudança principal é: {shift}.',
    'Not quite. The main shift is: {shift}.':
      'Não foi dessa vez. A mudança principal é: {shift}.',
    'Build three versions of the same sentence.':
      'Monte três versões da mesma frase.',
    'Neutral inquiry': 'Pergunta neutra',
    'Soft nudge': 'Sugestão suave',
    'Urgent / emotional cue': 'Sinal urgente / emocional',
    Check: 'Verificar',
    'All three match!': 'As três frases estão corretas!',
    'Not quite. Check the highlighted endings.':
      'Não foi dessa vez. Confira os finais destacados.',
    'Select one ending for each step.':
      'Selecione um final para cada etapa.',
    'No attempts yet.': 'Nenhuma tentativa ainda.',
    'Most confused: {from} → {to} ({count})':
      'Confusão mais frequente: {from} → {to} ({count})',
    Confusions: 'Confusões',
    '{introduced} of {total} patterns introduced':
      '{introduced} de {total} padrões introduzidos',
    'Reset all mood word progress?':
      'Redefinir todo o progresso de palavras de entonação?',
    'Reps {reps} · lapses {lapses}': 'Repetições {reps} · falhas {lapses}',
    'Force / speech act': 'Força / ato de fala',
    'Epistemic stance': 'Postura epistêmica',
    'State change': 'Mudança de estado',
    'Discourse redirect': 'Redirecionamento de discurso',
    'Affect / emotion': 'Afeto / emoção',
    'Learning profile': 'Perfil de aprendizado',
    'Mastery is weighted by recency, difficulty, and mistakes; weak skills return more often.':
      'O domínio é ponderado por recência, dificuldade e erros; habilidades fracas retornam com mais frequência.',
    'Feature mastery': 'Domínio por recurso',
    Strengths: 'Pontos fortes',
    'Needs work': 'Precisa melhorar',
    'Recent mistakes': 'Erros recentes',
    Points: 'Pontos',
    Mastery: 'Domínio',
    Accuracy: 'Precisão',
    'Day streak': 'Sequência de dias',
    'Weighted by recency and mistakes':
      'Ponderado por recência e erros',
    'No learning activity yet.': 'Nenhuma atividade de aprendizado ainda.',
    'Days in a row': 'Dias seguidos',
    'Practice a little today': 'Pratique um pouco hoje',
    'No strengths yet.': 'Nenhum ponto forte ainda.',
    'No weak skills yet.': 'Nenhuma dificuldade ainda.',
    'No mistakes recorded yet.': 'Nenhum erro registrado ainda.',
    Developing: 'Em desenvolvimento',
    Proficient: 'Proficiente',
    '{points} points · {correct}/{total} correct · {streak}-day streak':
      '{points} pontos · {correct}/{total} corretas · sequência de {streak} dias',
    '{attempts} attempts': '{attempts} tentativas',
    '{correct}/{total} correct': '{correct}/{total} corretas',
    "Today's learning path": 'Trilha de aprendizado de hoje',
    'Daily points goal': 'Meta diária de pontos',
    'Practice deck': 'Baralho de prática',
    'Component typing': 'Digitação por componentes',
    'Adverb builders': 'Estruturas de advérbios',
    'Focus: {skill}': 'Foco: {skill}',
    Start: 'Começar',
    Continue: 'Continuar',
    Done: 'Concluído',
    '{points} / {goal} points': '{points} / {goal} pontos',
    '{done} of {total} tasks done':
      '{done} de {total} tarefas concluídas',
    'Main shift: {shift}.': 'Mudança principal: {shift}.',
    'Change color': 'Alterar cor',
    'Choose color': 'Escolher cor',
    'Custom color': 'Cor personalizada',
    Color: 'Cor',
    Reset: 'Redefinir',
    "Complete the sentence": "Complete a frase",
    "Choose the adverb": "Escolha o advérbio",
    "Choose the adverb that matches the translation.": "Escolha o advérbio que corresponde à tradução.",
    "Next sentence": "Próxima frase",
    "Correct! {word} ({pinyin}) — meaning: {meaning}.": "Correto! {word} ({pinyin}) — significado: {meaning}.",
    "Not quite. The correct adverb is {word} ({pinyin}) — meaning: {meaning}.": "Não foi dessa vez. O advérbio correto é {word} ({pinyin}) — significado: {meaning}.",
    "Previous word": "Palavra anterior",
    "Next word": "Próxima palavra",
    "Close dictionary": "Fechar dicionário",
    'Character breakdown': 'Decomposição do caractere',
    'Sentence breakdown': 'Decomposição da frase',
    'Word classes': 'Classes de palavras',
    Noun: 'Substantivo',
    'Proper noun': 'Nome próprio',
    'Place word': 'Palavra de lugar',
    Verb: 'Verbo',
    'Auxiliary verb': 'Verbo auxiliar',
    Pronoun: 'Pronome',
    Adjective: 'Adjetivo',
    Classifier: 'Classificador',
    Numeral: 'Numeral',
    Preposition: 'Preposição',
    Conjunction: 'Conjunção',
    'Time word': 'Palavra de tempo',
    Locative: 'Locativo',
    Expression: 'Expressão',
    Interjection: 'Interjeição',
    Onomatopoeia: 'Onomatopeia',
    Morpheme: 'Morfema',
    Prefix: 'Prefixo',
    Suffix: 'Sufixo',
    Unknown: 'Desconhecido',
    Wubi: 'Wubi',
    'How Wubi works': 'Como funciona o Wubi',
    'Each key has a two-digit code: the first digit is the stroke zone (1–5), the second is its position inside that zone.':
      'Cada tecla tem um código de dois dígitos: o primeiro é a zona de traço (1–5), o segundo é a posição dentro da zona.',
    'Roots are grouped by their first stroke into five zones: 1 横, 2 竖, 3 撇, 4 点, 5 折.':
      'As raízes são agrupadas pelo primeiro traço em cinco zonas: 1 横, 2 竖, 3 撇, 4 点, 5 折.',
    'Each mnemonic rhyme lists the roots on that key. Read the rhyme to connect a root to its letter.':
      'Cada rima mnemônica lista as raízes daquela tecla. Leia a rima para ligar uma raiz à sua letra.',
    'Z is not a root key; it is the universal learning key.':
      'Z não é uma tecla de raiz; é a tecla universal de aprendizagem.',
    Hint: 'Dica',
    'More hint': 'Mais dica',
    'Answer shown': 'Resposta mostrada',
    'Zone clue: {root} belongs to zone {zoneCode} · {zh} ({name}, {stroke}). Try one of these keys: {letters}.':
      'Dica de zona: {root} pertence à zona {zoneCode} · {zh} ({name}, {stroke}). Tente uma destas teclas: {letters}.',
    'Answer: {root} is on key {letter} ({code}) — “{mnemonic}”.':
      'Resposta: {root} fica na tecla {letter} ({code}) — “{mnemonic}”.',
    'Key clue: {letter} ({code}) is in zone {zoneCode} · {zh} ({name}, {stroke}). Its rhyme is “{mnemonic}”.':
      'Dica da tecla: {letter} ({code}) fica na zona {zoneCode} · {zh} ({name}, {stroke}). Sua rima é “{mnemonic}”.',
    'Answer: key {letter} holds these roots: {roots}.':
      'Resposta: a tecla {letter} contém estas raízes: {roots}.',
    'Zone: {zoneCode} · {zh} ({name}, {stroke}) · position {position}.':
      'Zona: {zoneCode} · {zh} ({name}, {stroke}) · posição {position}.',
    'Mnemonic: {mnemonic}': 'Mnemônico: {mnemonic}',
    '写字 · Wubi layout': '写字 · Layout Wubi',
    'Wubi layout': 'Layout Wubi',
    'Wubi layout practice': 'Prática de layout Wubi',
    'Practice the Wubi layout': 'Pratique o layout Wubi',
    'Wubi practice mode': 'Modo de prática Wubi',
    'Root → key': 'Raiz → tecla',
    'Key → roots': 'Tecla → raízes',
    'Wubi root options': 'Opções de raízes Wubi',
    'Wubi practice keyboard': 'Teclado de prática Wubi',
    'Next root': 'Próxima raiz',
    'Wubi keyboard reference': 'Referência do teclado Wubi',
    'Wubi 86 keyboard layout': 'Layout do teclado Wubi 86',
    'Each key holds a group of roots. The two digits give the zone and position code; Z is the universal learning key.':
      'Cada tecla reúne um grupo de raízes. Os dois dígitos indicam o código de zona e posição; Z é a tecla universal de aprendizagem.',
    'Wubi zones': 'Zonas Wubi',
    'Wubi progression roadmap': 'Roteiro de progressão Wubi',
    'Roadmap levels': 'Níveis do roteiro',
    Sublevels: 'Subníveis',
    'Answer choices': 'Opções de resposta',
    'Wubi roadmap keyboard': 'Teclado do roteiro Wubi',
    Next: 'Próximo',
    'Restart round': 'Reiniciar rodada',
    'Show keyboard': 'Mostrar teclado',
    'Hide keyboard': 'Ocultar teclado',
    'Level {number}': 'Nível {number}',
    Locked: 'Bloqueado',
    Open: 'Aberto',
    Mastered: 'Dominado',
    Practising: 'Praticando',
    Accuracy: 'Precisão',
    'Avg response': 'Tempo médio',
    Speed: 'Velocidade',
    Classifier: 'Classificador',
    'Items mastered': 'Itens dominados',
    'Streak or rounds': 'Sequência ou rodadas',
    'Session: {correct}/{attempts} correct · {accuracy}% accuracy · {avg}s avg · {cpm} CPM':
      'Sessão: {correct}/{attempts} corretos · {accuracy}% de precisão · {avg}s médio · {cpm} CPM',
    'Sublevel mastered': 'Subnível dominado',
    'Mastery reached': 'Maestria alcançada',
    'Keep practising this sublevel': 'Continue praticando este subnível',
    'Click or press any key in the zone of this stroke.':
      'Clique ou pressione qualquer tecla da zona deste traço.',
    'Press the key that holds this key-name character.':
      'Pressione a tecla que contém este caractere-chave.',
    'Type the key-name code four times.': 'Digite o código da tecla quatro vezes.',
    'Press the key that holds this root.': 'Pressione a tecla que contém esta raiz.',
    'Spaced review': 'Revisão espaçada',
    'Type each character with its short code, then Space.':
      'Digite cada caractere com seu código curto e depois Espaço.',
    'Character {current} of {total}': 'Caractere {current} de {total}',
    'Type the short code, then Space.': 'Digite o código curto e depois Espaço.',
    'Full code: {code}': 'Código completo: {code}',
    'Full code: {code}.': 'Código completo: {code}.',
    'Follow the highlighted root and type its key.':
      'Siga a raiz destacada e digite sua tecla.',
    'Type the Wubi code using the first, second, third and last root rule.':
      'Digite o código Wubi usando a regra do primeiro, segundo, terceiro e último radical.',
    'Identification code': 'Código de identificação',
    'Identification code → key {letter}.': 'Código de identificação → tecla {letter}.',
    'Next root: {glyph} → key {letter}.': 'Próxima raiz: {glyph} → tecla {letter}.',
    'Classify the structure of {char}.': 'Classifique a estrutura de {char}.',
    'Choose the last stroke of {char}.': 'Escolha o último traço de {char}.',
    'Type the full Wubi code for {char}.': 'Digite o código Wubi completo de {char}.',
    'Structure: {structure}': 'Estrutura: {structure}',
    'Structure: {structure}.': 'Estrutura: {structure}.',
    'Last stroke: {stroke}': 'Último traço: {stroke}',
    'Last stroke: {stroke} → recognition key {letter}.':
      'Último traço: {stroke} → tecla de identificação {letter}.',
    'Recognition key is {letter}.': 'A tecla de identificação é {letter}.',
    'Recognition key: {letter}': 'Tecla de identificação: {letter}',
    'Left-right': 'Esquerda-direita',
    'Top-bottom': 'Cima-baixo',
    'Mixed / enclosed': 'Misto / envolvente',
    'Look at how {char} is arranged: left-right, top-bottom, or mixed/enclosed.':
      'Veja como {char} está organizado: esquerda-direita, cima-baixo ou misto/envolvente.',
    'Look at the last stroke of {char}: horizontal, vertical, left-falling, dot, or folding.':
      'Veja o último traço de {char}: horizontal, vertical, à esquerda, ponto ou dobra.',
    'Type the four-key phrase code. A hint appears if you pause.':
      'Digite o código de quatro teclas da palavra. Uma dica aparece se você pausar.',
    'Next key comes from {source} (position {position}).':
      'A próxima tecla vem de {source} (posição {position}).',
    'Type the code for the highlighted character, then Space.':
      'Digite o código do caractere destacado e depois Espaço.',
    'Codes for {char}: {codes}.': 'Códigos de {char}: {codes}.',
    'Passage complete — {chars} characters.': 'Trecho concluído — {chars} caracteres.',
    'Accuracy {accuracy}% · {cpm} CPM · top error keys: {errors}':
      'Precisão {accuracy}% · {cpm} CPM · teclas com mais erros: {errors}',
    none: 'nenhuma',
    'Correct — {glyph} belongs to zone {zone}.': 'Correto — {glyph} pertence à zona {zone}.',
    'Correct — {char} is on key {letter}.': 'Correto — {char} fica na tecla {letter}.',
    'Correct — {text} = {code}.': 'Correto — {text} = {code}.',
    'Correct — {char} = {code}.': 'Correto — {char} = {code}.',
    'Correct — {word} = {code}.': 'Correto — {word} = {code}.',
    'Not quite. Try the correct key again.': 'Não foi dessa vez. Tente a tecla correta novamente.',
    'Not quite. Classify {char} again.': 'Não foi dessa vez. Classifique {char} novamente.',
    'Not quite. Choose the last stroke of {char} again.':
      'Não foi dessa vez. Escolha o último traço de {char} novamente.',
    'Not quite. Retype the short code for {char}.':
      'Não foi dessa vez. Digite novamente o código curto de {char}.',
    'Not quite. Retype a valid code for {char}.':
      'Não foi dessa vez. Digite novamente um código válido para {char}.',
    'Zone {zoneCode} · {zh} ({name}, {stroke}). Any of these keys works: {letters}.':
      'Zona {zoneCode} · {zh} ({name}, {stroke}). Qualquer uma destas teclas serve: {letters}.',
    'Short code for {char}: {count} key(s). Next key: {letter}.':
      'Código curto de {char}: {count} tecla(s). Próxima tecla: {letter}.',
    'Answer: {char} → {code} + Space.': 'Resposta: {char} → {code} + Espaço.',
    'Code: {code}.': 'Código: {code}.',
    '{completed} sublevels mastered · {items} practice items':
      '{completed} subníveis dominados · {items} itens de prática',
    'Could not load this page.': 'Não foi possível carregar esta página.',
    'Wubi keyboard layout': 'Layout do teclado Wubi',
    'Which key holds this root?': 'Qual tecla tem esta raiz?',
    'Which root belongs to this key?': 'Qual raiz pertence a esta tecla?',
    'Correct — {root} is on key {letter} ({code}).':
      'Correto — {root} fica na tecla {letter} ({code}).',
    'Correct — root {root} belongs to key {letter} ({code}).':
      'Correto — a raiz {root} pertence à tecla {letter} ({code}).',
    'Roots: {roots}': 'Raízes: {roots}',
    'Not quite. {root} is not on key {letter}. Try again.':
      'Não foi dessa vez. {root} não fica na tecla {letter}. Tente novamente.',
    'Not quite. {root} does not belong to key {letter}. Try again.':
      'Não foi dessa vez. {root} não pertence à tecla {letter}. Tente novamente.',
    Universal: 'Universal',
    'Universal learning key': 'Tecla universal de aprendizagem',
    'Learning key': 'Tecla de aprendizagem',
    '{keys} keys · {roots} roots': '{keys} teclas · {roots} raízes',
    Horizontal: 'Horizontal',
    Vertical: 'Vertical',
    'Left-falling': 'Traço à esquerda',
    'Dot / right-falling': 'Ponto / traço à direita',
    Folding: 'Dobras',
    'help.wubi':
      'A página <strong>Wubi</strong> ensina o layout do teclado Wubi 86. Um guia curto explica as cinco zonas de traço, os códigos de dois dígitos e as rimas mnemônicas. O roteiro de progressão no topo tem nove níveis bloqueados (0–8) com zonas de traço, teclas-chave, raízes secundárias, caracteres de tecla única, decomposição, códigos de identificação, códigos curtos, palavras compostas e texto real. Cada subnível desbloqueia o próximo ao cumprir critérios de precisão, velocidade, tempo de resposta, sequência ou quantidade de itens, com dicas que desaparecem e revisão espaçada. No modo <strong>Raiz → tecla</strong>, identifique em qual tecla fica a raiz exibida clicando no teclado ou pressionando a letra. No modo <strong>Tecla → raízes</strong>, escolha uma raiz que pertence à tecla exibida. Use <strong>Dica</strong> para ver a zona e depois o mnemônico ou a resposta; erros também mostram dicas. O teclado de referência mostra as raízes de cada tecla, o código de zona e posição e a rima mnemônica.',
    '写字 · Mood words': '写字 · Palavras de entonação',
    '写字 · Dictionary': '写字 · Dicionário',
    '写字 · Adverbs': '写字 · Advérbios',
    '写字 · Progress': '写字 · Progresso',
    '写字 · Progress · {deck}': '写字 · Progresso · {deck}',
    '写字 · {deck}': '写字 · {deck}',
  };

  const PLURALS = {
    'pt-BR': {
      word: ['palavra', 'palavras'],
      card: ['cartão', 'cartões'],
      builder: ['construtor', 'construtores'],
      adverb: ['advérbio', 'advérbios'],
      'active day': ['dia ativo', 'dias ativos'],
      'learned word': ['palavra aprendida', 'palavras aprendidas'],
      'media item': ['arquivo de mídia', 'arquivos de mídia'],
    },
  };

  let current = 'en';
  try {
    const saved = root.localStorage && root.localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED.includes(saved)) current = saved;
  } catch (err) {}

  function interpolate(template, vars) {
    if (!vars) return template;
    return String(template).replace(/\{(\w+)\}/g, (match, key) =>
      Object.prototype.hasOwnProperty.call(vars, key)
        ? String(vars[key])
        : match
    );
  }

  function t(key, vars) {
    const english = Object.prototype.hasOwnProperty.call(EN, key)
      ? EN[key]
      : key;
    const template =
      current === 'pt-BR' && Object.prototype.hasOwnProperty.call(PT, key)
        ? PT[key]
        : english;
    return interpolate(template, vars);
  }

  function plural(n, noun) {
    const count = Number(n) || 0;
    if (current === 'pt-BR') {
      const forms = PLURALS['pt-BR'][noun];
      if (forms) return count + ' ' + forms[count === 1 ? 0 : 1];
      return count + ' ' + noun;
    }
    return count + ' ' + noun + (count === 1 ? '' : 's');
  }

  function number(n) {
    return Number(n).toLocaleString(current === 'pt-BR' ? 'pt-BR' : 'en-US');
  }

  function apply(rootNode) {
    if (typeof document === 'undefined') return;
    const scope = rootNode || document;
    scope.querySelectorAll('[data-i18n]').forEach((node) => {
      node.textContent = t(node.getAttribute('data-i18n'));
    });
    scope.querySelectorAll('[data-i18n-html]').forEach((node) => {
      node.innerHTML = t(node.getAttribute('data-i18n-html'));
    });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
      node.setAttribute('placeholder', t(node.getAttribute('data-i18n-placeholder')));
    });
    scope.querySelectorAll('[data-i18n-title]').forEach((node) => {
      node.setAttribute('title', t(node.getAttribute('data-i18n-title')));
    });
    scope.querySelectorAll('[data-i18n-aria-label]').forEach((node) => {
      node.setAttribute('aria-label', t(node.getAttribute('data-i18n-aria-label')));
    });
  }

  function setLanguage(lang) {
    if (!SUPPORTED.includes(lang)) return;
    current = lang;
    try {
      if (root.localStorage) root.localStorage.setItem(STORAGE_KEY, current);
    } catch (err) {}
    if (typeof document !== 'undefined') {
      document.documentElement.lang = current;
      apply(document);
      root.dispatchEvent(
        new CustomEvent('i18nchange', { detail: { lang: current } })
      );
    } else if (typeof root.dispatchEvent === 'function') {
      root.dispatchEvent(
        new CustomEvent('i18nchange', { detail: { lang: current } })
      );
    }
  }

  function toggle() {
    setLanguage(current === 'pt-BR' ? 'en' : 'pt-BR');
  }

  if (typeof document !== 'undefined') {
    document.documentElement.lang = current;
    apply(document);
  }

  root.I18N = {
    get lang() {
      return current;
    },
    t,
    plural,
    number,
    apply,
    setLanguage,
    toggle,
  };
})(typeof window !== 'undefined' ? window : globalThis);

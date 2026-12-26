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
    'help.mood':
      'The <strong>Mood words</strong> page trains sentence-final particles (语气词) through minimal-pair contrasts. Practice reverse cloze, minimal-pair discrimination, and an escalation ladder while spaced review tracks accuracy by pragmatic dimension.',
    'help.scenes':
      'The <strong>Scenes</strong> page is a personal Hanzi Movie Method workspace. Components become reusable <strong>props</strong>; pinyin initials map to <strong>actors</strong>; finals map to <strong>sets</strong>; tones map to <strong>rooms</strong> inside each set; and each character gets a <strong>movie script</strong>. The visual-pattern panel tracks reused cues, and homophone practice quizzes you using your own actor, set, room, props, and script.',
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
    Mood: 'Tom',
    'Mood words': 'Palavras de tom',
    Scenes: 'Cenas',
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
    'No decks yet': 'Nenhum baralho ainda',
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
    'Try a Hanzi, pinyin, English, or components like 女 子 / nv zi — press Enter to turn components into the character.':
      'Tente um hanzi, pinyin, inglês ou componentes como 女 子 / nv zi — pressione Enter para transformar os componentes no caractere.',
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
    'Words with the same sound': 'Palavras com o mesmo som',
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
      'Nenhuma outra palavra compartilha esta pronúncia.',
    'Search for a character or choose one from the list to see its meanings, origin, and primitive components.':
      'Pesquise um caractere ou escolha um na lista para ver significados, origem e componentes primitivos.',
    'No meaning or origin found for this character.':
      'Nenhum significado ou origem encontrado para este caractere.',
    'Show details for {char}': 'Mostrar detalhes de {char}',
    'Unencoded component': 'Componente sem codificação',
    Radical: 'Radical',
    'Radical {number}: {char} ({meaning})': 'Radical {number}: {char} ({meaning})',
    'Sound match': 'Correspondência de som',
    'Partial sound match': 'Correspondência parcial de som',
    'Sound match: {char}': 'Correspondência de som: {char}',
    'Partial sound match: {char}': 'Correspondência parcial de som: {char}',
    Breakdown: 'Decomposição',
    Components: 'Componentes',
    Graphical: 'Gráfico',
    'N/A': 'N/D',
    'Top {count} by frequency': 'Principais {count} por frequência',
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
    'Time, order & frequency': 'Tempo e frequência',
    'Degree & intensity': 'Grau e intensidade',
    'Scope, quantity & inclusion': 'Escopo e quantidade',
    'Negation & prohibition': 'Negação e proibição',
    'Possibility, certainty & estimation': 'Possibilidade e certeza',
    'Attitude, tone & pragmatics': 'Atitude e tom',
    'Manner & way of doing things': 'Maneira',
    'Correlative constructions': 'Correlativas',
    'Other / unclassified': 'Outros',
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
    'Weather adjective': 'Adjetivo de clima',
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
    'Giving a gift': 'Dar um presente',
    'Weather frequency': 'Frequência do clima',
    'Ability and habit': 'Habilidade e hábito',

    'Movie scenes': 'Cenas de filme',
    'Movie method': 'Método do filme',
    'Find a character by Hanzi, pinyin, or meaning':
      'Encontre um caractere por hanzi, pinyin ou significado',
    'Find a character for a scene': 'Encontrar um caractere para uma cena',
    'Character search results': 'Resultados da busca de caracteres',
    'Scene builder': 'Construtor de cena',
    'Scene images': 'Imagens da cena',
    'Add images to the actor, set, room, or props to see them here.':
      'Adicione imagens ao ator, cenário, sala ou objetos para vê-las aqui.',
    'Actor, set & room': 'Ator, cenário e sala',
    'Actor for initial': 'Ator para inicial',
    'A person you know (e.g. Paul McCartney)':
      'Uma pessoa que você conhece (ex.: Paul McCartney)',
    'Set for final': 'Cenário para final',
    'A place you know well (e.g. your kitchen)':
      'Um lugar que você conhece bem (ex.: sua cozinha)',
    'Room for': 'Sala para',
    Entrance: 'Entrada',
    Props: 'Objetos',
    'Movie script': 'Roteiro do filme',
    'What happens in this character’s scene?':
      'O que acontece na cena deste caractere?',
    'Your actor uses the props in this room of the set to show the character’s meaning.':
      'Seu ator usa os objetos nesta sala do cenário para mostrar o significado do caractere.',
    'Stored locally. Props, actors, sets, and rooms are reused wherever they recur.':
      'Salvo localmente. Objetos, atores, cenários e salas são reutilizados onde quer que se repitam.',
    Homophones: 'Homófonos',
    'Same sound': 'Mesmo som',
    'Visual pattern library': 'Biblioteca de padrões visuais',
    'Your visuals': 'Seus visuais',
    'Homophone practice': 'Prática de homófonos',
    'Kitchen / hallway': 'Cozinha / corredor',
    'Bedroom / living room': 'Quarto / sala de estar',
    'Bathroom / backyard': 'Banheiro / quintal',
    Roof: 'Telhado',
    'Neutral tone': 'Tom neutro',
    'Tone {number}': 'Tom {number}',
    'Tone {tone}': 'Tom {tone}',
    'No matching characters.': 'Nenhum caractere correspondente.',
    'initial {initial} · final {final} · {tone}':
      'inicial {initial} · final {final} · {tone}',
    '{reading} · initial {initial} · final {final} · {tone}':
      '{reading} · inicial {initial} · final {final} · {tone}',
    Room: 'Sala',
    'Prop for {char}': 'Objeto para {char}',
    'Prop for component {char}': 'Objeto do componente {char}',
    'No homophones found for this reading.':
      'Nenhum homófono encontrado para esta leitura.',
    scene: 'cena',
    Prop: 'Objeto',
    Actor: 'Ator',
    Set: 'Cenário',
    'Initial actor': 'Ator da inicial',
    'Final set': 'Cenário do final',
    'Custom room': 'Sala personalizada',
    'No initial': 'Sem inicial',
    'No final': 'Sem final',
    'Used for characters with no initial':
      'Usado para caracteres sem inicial',
    'Used for every character with initial {initial}':
      'Usado para inicial {initial}',
    'Used for characters with no final': 'Usado para caracteres sem final',
    'Used for every character with final {final}':
      'Usado para final {final}',
    'Default: {room}': 'Padrão: {room}',
    'Define props, actors, sets, or rooms. Reused cues will collect here as a pattern.':
      'Defina objetos, atores, cenários ou salas para formar um padrão visual.',
    'This reading has no homophone group to practise against.':
      'Esta leitura não tem um grupo de homófonos para praticar.',
    'Add image for {label}': 'Adicionar imagem para {label}',
    'Change image for {label}': 'Trocar imagem para {label}',
    'Remove image for {label}': 'Remover imagem de {label}',
    'Could not save this image.': 'Não foi possível salvar esta imagem.',
    'Add a script or prop visual for {char} to practise it against its homophones.':
      'Adicione um roteiro ou visual de objeto para {char} e pratique-o com seus homófonos.',
    'Actor ({initial}): {actor}': 'Ator ({initial}): {actor}',
    'Set ({final}): {set}': 'Cenário ({final}): {set}',
    'Room: {room}': 'Sala: {room}',
    'Script: ': 'Roteiro: ',
    'Prop: {prop}': 'Objeto: {prop}',
    'Which character belongs to this scene?':
      'Qual caractere pertence a esta cena?',
    'Correct — {char}': 'Correto — {char}',
    'Not quite — it is {char}': 'Quase — é {char}',
    'Try again': 'Tentar novamente',

    'Daily progress': 'Progresso diário',
    'Today 0 / 0': 'Hoje 0 / 0',
    'Daily words': 'Palavras diárias',
    "Shuffle today's queue": 'Embaralhar fila de hoje',
    'Reset progress': 'Redefinir progresso',
    'Monthly activity': 'Atividade mensal',
    'Previous month': 'Mês anterior',
    'Next month': 'Próximo mês',
    Mon: 'Seg',
    Wed: 'Qua',
    Fri: 'Sex',
    'Daily words learned': 'Palavras aprendidas por dia',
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
      'Cada baralho programa uma quantidade de <strong>Palavras diárias</strong> novas ou inacabadas. Uma palavra só sai da fila de hoje quando você a marca como <strong>concluída</strong>. Use <strong>1 min</strong>, <strong>5 min</strong> ou <strong>10 min</strong> para devolver uma palavra à fila de hoje mais tarde sem concluí-la.',
    'Importing decks': 'Importar baralhos',
    'help.import1':
      'Nenhum baralho vem incluído neste aplicativo. Importe um baralho Anki <code>.apkg</code> que você tenha o direito de usar. Arraste qualquer arquivo Anki <code>.apkg</code> para a página ou use <strong>Importar .apkg</strong>.',
    'help.import2':
      'O importador reconhece campos comuns como Simplified, Traditional, Pinyin, Meaning, Sentence, Audio e SentenceAudio. Os baralhos importados ficam no seu navegador, armazenados localmente no IndexedDB.',
    'help.import3':
      'Se um cartão não tiver áudio próprio, o treinador usa a voz de texto para fala em chinês do seu navegador.',
    'help.dictionary':
      'A página <strong>Dicionário</strong> pesquisa caracteres por hanzi, pinyin (marcas de tom opcionais) ou significado em inglês. Você também pode digitar os sons ou os hanzi dos componentes de um caractere — por exemplo <code>nv zi</code>, <code>nǚ zǐ</code> ou <code>女 子</code> — e pressionar Enter para transformá-los no caractere composto. Selecione um resultado para ver a origem, a árvore de decomposição, os componentes, os traços gráficos, um cartão de palavras que contêm esse caractere ou radical e um cartão de palavras com a mesma pronúncia. Use as setas de voltar e avançar no cabeçalho de Detalhes para revisitar caracteres selecionados. Caracteres aprendidos no progresso do baralho atual ficam contornados em verde.',
    'help.adverbs':
      'A página <strong>Advérbios</strong> oferece estruturas de frases revisadas e um diretório pesquisável e categorizado de advérbios. Escolha uma estrutura e depois outro advérbio compatível para mudar o significado da frase mantendo todas as outras palavras fixas; o diretório é filtrado pela categoria dessa estrutura. O advérbio pode se mover para outra posição permitida na frase.',
    'help.measure':
      'A página <strong>Classificadores</strong> testa o classificador (量词) correto para centenas de substantivos dentro de uma frase. Alternativas aceitas também são marcadas como corretas, e a opção mais formal aparece ao lado da resposta.',
    'help.mood':
      'A página <strong>Palavras de tom</strong> treina partículas finais de frase (语气词) por meio de contrastes mínimos. Pratique cloze reverso, discriminação de pares mínimos e uma escada de intensidade enquanto a revisão espaçada acompanha a precisão por dimensão pragmática.',
    'help.scenes':
      'A página <strong>Cenas</strong> é um espaço pessoal para o Método do Filme com Hanzi. Componentes viram <strong>objetos</strong> reutilizáveis; iniciais de pinyin viram <strong>atores</strong>; finais viram <strong>cenários</strong>; tons viram <strong>salas</strong> dentro de cada cenário; e cada caractere ganha um <strong>roteiro de filme</strong>. O painel de padrões visuais acompanha pistas reutilizadas, e a prática de homófonos testa você usando seu próprio ator, cenário, sala, objetos e roteiro.',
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
      '{cards} aguardando voltar · próxima em {time}',
    'Deck complete': 'Baralho concluído',
    'Reset progress to study this deck again.':
      'Redefina o progresso para estudar este baralho novamente.',
    'Done for today': 'Concluído por hoje',
    'You completed {completed} of {assigned} scheduled words. {remaining} left for upcoming days — come back tomorrow or raise Daily words.':
      'Você concluiu {completed} de {assigned} palavras agendadas. {remaining} para os próximos dias — volte amanhã ou aumente Palavras diárias.',
    'Nothing scheduled': 'Nada agendado',
    'There are no unfinished words in this deck.':
      'Não há palavras inacabadas neste baralho.',
    'Taking a short break': 'Fazendo uma pequena pausa',
    'Today {completed} / {assigned}': 'Hoje {completed} / {assigned}',
    'No notes were found in this deck.':
      'Nenhuma nota encontrada neste baralho.',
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
    'Keep your progress and movie scenes in sync across devices with a sync code. There are no accounts or passwords: anyone who has the code can access the same progress and scenes. Each device still imports its own copy of the deck.':
      'Mantenha seu progresso e suas cenas de filme sincronizados entre dispositivos com um código de sincronização. Não há contas nem senhas: qualquer pessoa com o código pode acessar o mesmo progresso e as mesmas cenas. Cada dispositivo ainda importa sua própria cópia do baralho.',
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
      'Outros cartões estão aguardando o timer.',
    'Scheduled again in {minutes} min': 'Agendado novamente em {minutes} min',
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
      'Nenhum baralho ainda. Importe um .apkg para começar.',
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
    'Choose the correct measure word for the noun in the sentence.':
      'Escolha o classificador correto para o substantivo na frase.',
    'Measure word practice': 'Prática de classificadores',
    'Measure word options': 'Opções de classificadores',
    'Next noun': 'Próximo substantivo',
    Skip: 'Pular',
    'Practice a noun': 'Praticar um substantivo',
    'Search nouns by Hanzi, pinyin, or English':
      'Pesquise substantivos por hanzi, pinyin ou inglês',
    'Search nouns': 'Pesquisar substantivos',
    'Noun list': 'Lista de substantivos',
    'All measure words': 'Todos os classificadores',
    'The ten most used measure words are always listed first.':
      'Os dez classificadores mais usados aparecem sempre primeiro.',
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
    '{correct}/{total} correct · {streak} streak':
      '{correct}/{total} corretas · sequência de {streak}',
    '{shown} of {total} nouns': '{shown} de {total} substantivos',
    '{shown} of {total} measure words':
      '{shown} de {total} classificadores',
    'Top 10': 'Top 10',
    'Examples': 'Exemplos',
    'Click a measure word to see nouns that use it.':
      'Clique em um classificador para ver substantivos que o usam.',
    'No nouns use this measure word yet.':
      'Nenhum substantivo usa este classificador ainda.',
    'Correct! {word} ({pinyin}) is the most formal choice.':
      'Correto! {word} ({pinyin}) é a opção mais formal.',
    'Correct! {word} ({pinyin}) is accepted, but the most formal choice is {formal} ({formalPinyin}).':
      'Correto! {word} ({pinyin}) é aceito, mas a opção mais formal é {formal} ({formalPinyin}).',
    'Not quite. The most formal choice is {formal} ({formalPinyin}).':
      'Não foi dessa vez. A opção mais formal é {formal} ({formalPinyin}).',
    'Also accepted: {words}.': 'Também aceito: {words}.',
    'Click a measure word to see nouns that use it.':
      'Clique em um classificador para ver substantivos que o usam.',
    '写字 · Measure words': '写字 · Classificadores',
    'Mood word practice': 'Prática de palavras de tom',
    'Exercise modes': 'Modos de exercício',
    'Reverse cloze': 'Cloze reverso',
    Contrast: 'Contraste',
    'Escalation ladder': 'Escada de intensidade',
    'Next card': 'Próximo cartão',
    'Replay audio (R)': 'Ouvir novamente (R)',
    'Dimension accuracy': 'Precisão por dimensão',
    'Pattern mastery': 'Domínio dos padrões',
    'Reset progress': 'Redefinir progresso',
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
    'Change of state': 'Mudança de estado',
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
    'Urgent / emotional cue': 'Toque urgente / emocional',
    Check: 'Verificar',
    'All three match!': 'As três frases estão corretas!',
    'Not quite. Check the highlighted endings.':
      'Não foi dessa vez. Confira os finais destacados.',
    'Select one ending for each step.':
      'Selecione um final para cada etapa.',
    'No attempts yet.': 'Nenhuma tentativa ainda.',
    'Most confused: {from} → {to} ({count})':
      'Maior confusão: {from} → {to} ({count})',
    Confusions: 'Confusões',
    '{introduced} of {total} patterns introduced':
      '{introduced} de {total} padrões introduzidos',
    'Reset all mood word progress?':
      'Redefinir todo o progresso de palavras de tom?',
    'Reps {reps} · lapses {lapses}': 'Acertos {reps} · erros {lapses}',
    'Force / speech act': 'Força / ato de fala',
    'Epistemic stance': 'Postura epistêmica',
    'State change': 'Mudança de estado',
    'Discourse redirect': 'Redirecionamento de discurso',
    'Affect / emotion': 'Afeto / emoção',
    '写字 · Mood words': '写字 · Palavras de tom',
    '写字 · Dictionary': '写字 · Dicionário',
    '写字 · Adverbs': '写字 · Advérbios',
    '写字 · Scenes': '写字 · Cenas',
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
      scene: ['cena', 'cenas'],
      'saved scene': ['cena salva', 'cenas salvas'],
      'visual cue': ['pista visual', 'pistas visuais'],
      prop: ['objeto', 'objetos'],
      homophone: ['homófono', 'homófonos'],
      choice: ['opção', 'opções'],
      'active day': ['dia ativo', 'dias ativos'],
      'learned word': ['palavra aprendida', 'palavras aprendidas'],
      character: ['caractere', 'caracteres'],
      image: ['imagem', 'imagens'],
      'media item': ['arquivo de mídia', 'arquivos de mídia'],
      match: ['resultado', 'resultados'],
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

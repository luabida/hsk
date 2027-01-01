# 写字 — Chinese Writing & Listening Practice

Offline-first browser app for studying Chinese characters through handwriting, typing, listening, example sentences, character origins, and daily/monthly progress.

## Start the server

Requires Node.js 18 or newer. There are no runtime dependencies or build step, so `npm install` is not required.

```bash
# Development server: live reload + opens the browser
npm run dev

# Same as dev
npm start

# Static server without live reload
npm run serve
```

The server listens on `http://127.0.0.1:8000` by default. If that port is busy, it automatically tries the next free port.

### Server options

```bash
npm run dev -- --port 8080
npm run dev -- --port 8080 --no-open
npm run dev -- --host 0.0.0.0

# Environment variables are supported too
PORT=8080 HOST=0.0.0.0 npm run dev
```

| Option | Description |
|---|---|
| `-p, --port <number>` | Port to listen on (default: `8000` or `$PORT`) |
| `--host <address>` | Host to bind (default: `127.0.0.1` or `$HOST`) |
| `--strict-port` | Exit if the requested port is already in use instead of trying another |
| `--no-live-reload` | Disable automatic reload on project file changes |
| `--no-open` | Do not open the browser automatically |
| `-h, --help` | Show the server help text |

`npm run serve` is equivalent to `npm run dev -- --no-live-reload`.

## Tests

```bash
npm test
```

This runs the component-graph, decomposition, component-input, sentence-analyzer, learning-profile, adverb-builder, measure-word, mood-word, and sync checks with Node's built-in test assertions.

## Character component graph

The bundled graph indexes the top 7,143 frequency-ranked simplified characters plus 3,280 linked traditional variants and 511 supplementary component characters (10,934 entries total), with their direct, primitive, and transitive components. It is loaded in the browser as `window.HanziGraph`:

```js
HanziGraph.componentsOf('院', 'direct');       // ['阝', '完']
HanziGraph.componentsOf('院', 'primitive');    // ['阝', '宀', '二', '儿']

HanziGraph.combine(['女', '子']);              // ['好']
HanziGraph.combine(['女', '馬']);              // ['媽']
HanziGraph.combine(['阝', '完']);              // ['院']
HanziGraph.combine(['木', '木', '木']);        // ['森']

HanziGraph.componentCount('女');               // 317 (excludes 女 itself)
HanziGraph.componentCount('女', { includeSelf: true }); // 318
HanziGraph.charactersWithComponent('女');      // characters ranked by frequency
HanziGraph.topComponents(5);                   // most common components and counts
```

`combine()` returns all matching ideograms when a component hash collides, and accepts arrays or strings of components. `charactersWithComponent()` and `componentCount()` use transitive components by default; pass `{ recursive: false }` for immediate components only.

## Sentence breakdown

When a Chinese sentence (two or more Hanzi) is typed into the Dictionary search, a **Sentence breakdown** panel appears below the search box. It segments the sentence into words using the bundled HSK 3.0 lexicon (`data/word-lexicon.js`, 12,170 words and expressions) with longest-match tokenization, instead of breaking it into isolated characters. Each word card shows the word, pinyin, a contextual part-of-speech label (pronoun, verb, noun, adjective, adverb, classifier, numeral, particle, preposition, conjunction, time word, locative, etc.), and a concise meaning chosen for that role in the sentence (for example `喜欢` → verb “to like”, not its character pieces; `本` → classifier after a numeral; `在` → preposition/verb/adverb by context).

`js/sentence-analyzer.js` exposes `window.SentenceAnalyzer.analyze(text)` returning `{ sentence, tokens }`. The lexicon combines the 2025 HSK 3.0 teaching vocabulary (`itsyujay/hsk3-vocabulary`, CC BY 4.0) for pinyin, definitions and POS with legacy HSK entries audited against CC-CEDICT (CC BY-SA 4.0). Dictionary word search and **Words containing** lists also include ~94,000 additional CC-CEDICT words from `data/dictionary-words.js`; see `data/word-lexicon-LICENSE.txt`. All 12,170 entries are checked by `tests/lexicon-audit.test.js` for valid POS, complete segmentation, non-empty glosses, and corrected multi-role/time/place/classifier behavior.

## Component typing input

The dictionary search can compose a Hanzi from its parts, similar to a structural pinyin input method. Type component Hanzi or their pinyin readings — for example `女 子`, `女子`, `nv zi`, `nǚ zǐ`, `nvzi`, `nu:3 zi3`, or `女zi` — and matching composed characters appear live. Pressing **Enter** replaces the input with the top guess and opens its dictionary entry.

`js/component-input.js` loads the data as `window.ComponentInput` and also exposes `search()` for tests and other UI:

```js
ComponentInput.search('nv zi');   // [{ char: '好', components: ['女', '子'], mode: 'direct', ... }, ...]
ComponentInput.search('shui ke'); // top result 河, components ['氵', '可']
ComponentInput.search('mu mu mu');// top result 森
```

It maps both standalone component forms (`水`) and transformed radical forms (`氵`) from their readings, matches direct or primitive decompositions as an unordered multiset, ranks matches by direct/ordered match quality then character frequency, and leaves ordinary single-syllable pinyin queries to the normal dictionary search.

## Wubi keyboard layout

The **Wubi** page trains the standard 86 Wubi (五笔字根) keyboard layout. It opens with a short guide to the five stroke zones, two-digit zone-position codes, and mnemonic rhymes. It has two practice modes: **Root → key** shows a root and asks you to click its key on an on-screen keyboard or press its letter, while **Key → roots** shows a letter key and asks you to pick one of its roots. The **Hint** button escalates from a zone clue to a mnemonic/answer clue, and wrong answers trigger hints automatically so mistakes teach the layout instead of just resetting. Practice stats persist locally under `hskwriter:wubi`.

The **Wubi progression roadmap** at the top of the page turns the same keyboard into a nine-level slow-progression course (levels 0–8): visual stroke zones, the 25 key-name characters, high-frequency secondary roots with fading hints and spaced review, the 25 one-key characters plus micro-phrases, pure decomposition, identification codes (识别码), 2/3-key short codes, compound words (词组), and real sentences/paragraphs with CPM, accuracy, and top error-key feedback. Each sublevel unlocks the next only after its mastery criteria are met, and progress persists under `hskwriter:wubi-roadmap`. Roadmap content lives in `data/wubi-roadmap.js` (`window.WUBI_ROADMAP_DATA`) and the pure progression, mastery, queue, and text-token logic lives in `js/wubi-roadmap.js` (`window.WubiRoadmap`).

A reference keyboard below the quiz shows all 25 root keys grouped into the five stroke zones (横, 竖, 撇, 点, 折), with each key's two-digit zone-position code, roots, and mnemonic rhyme. Z is shown as the universal learning key. Layout data lives in `data/wubi-layout.js` (`window.WUBI_LAYOUT_DATA`), and the pure lookup and question logic lives in `js/wubi.js` (`window.Wubi`):

```js
Wubi.getKeyForRoot('木').letter;  // 'S'
Wubi.getKey('S').code;            // '14'
Wubi.buildQuestion('rootToKey');  // { mode, root, key, options }
Wubi.buildQuestion('keyToRoot');  // { mode, key, root, options }
Wubi.checkAnswer(question, answer);
```

## Character decomposition

`data/hanzi-decomposition.js` adds primitive breakdown trees, graphical stroke decompositions, and radical/phonetic badges for every graph character. It is loaded as `window.HanziDecomposition`:

```js
HanziDecomposition.treeOf('霹');
// ['霹', ['雨'], ['辟', ['𡰪', ['尸'], ['口']], ['辛', ['立', ['亠'], ['䒑']], ['十']]]]

HanziDecomposition.graphicalOf('霹');
// ['一', '冂', '丨', '丶', '㇀', ...]

HanziDecomposition.radicalOf('霹');    // { number: 173, glyph: '雨', meaning: 'rain' }
HanziDecomposition.phoneticsOf('霹');  // { 辟: ['pì', 2], 立: ['lì', 4] }
```

The Origin and Dictionary details render three decomposition views: **Breakdown** (clickable tree with radical `R` and phonetic `P` badges), **Components** (primitive tiles with meanings), and **Graphical** (non-clickable stroke tiles). The Dictionary page also adds a **Words containing** card that lists real multi-character words from the HSK word lexicon containing the selected character (for example `书` → `读书`, `图书馆`, `书包`, `书店`), and a **Words with the same sound** card listing other characters that share an exact toned pronunciation. Multi-character words are first-class dictionary entries too: search by Hanzi, pinyin, or English, click a word result to see its pinyin, meaning, part-of-speech tags, and clickable characters, and use the word tiles to open related words. Any character, word, or Origin entry shows its part-of-speech tags such as noun, verb, place word, numeral, classifier, adverb, or particle. Small bundled `HanziRare` webfont subsets cover rare Extension A/B+ components and CJK strokes when the system fonts lack them.

## Adverb sentence builders

`data/adverb-registry.js` is a comprehensive adverb registry compiled from Wiktionary/Kaikki Chinese adverb senses, the HSK 3.0 POS list, CC-CEDICT evidence, and the curated adverb list. It currently contains 3,485 adverb forms across nine categories (118 core, 355 HSK, 3,012 extended), each with pinyin, meaning, semantic categories, syntactic-position tags, register tier, source provenance, and builder-coverage status.

`data/adverbs.js` adds 34 reviewed sentence builders with 502 variants. Each builder keeps a fixed token sequence and inserts one compatible adverb at an allowed position; swapping adverbs changes only that token and may move it to another valid slot. Selecting a builder also filters the adverb directory to that builder's category. `js/adverb-builder.js` exposes `window.AdverbBuilder`:

```js
AdverbBuilder.adverbCount;   // 3485
AdverbBuilder.builderCount;  // 34
AdverbBuilder.variantCount;  // 502

AdverbBuilder.getBuilder('attitude-arrive').referenceZh; // '他昨天来了。'
AdverbBuilder.getVariant('attitude-arrive:yuanlai').zh;  // '原来他昨天来了。'
```

The **Adverbs** page shows the reference sentence, highlighted adverb, pinyin via `pinyin-pro`, English meaning, clickable compatible adverbs, plus a searchable/filterable directory of all registered adverbs. `npm test` verifies that every variant changes only the adverb token and preserves the fixed sentence.

## Measure words

The **Measure words** page quizzes Chinese classifiers (`量词`). The bundled dataset in `data/measure-words.js` contains 223 measure words and 484 nouns, each with pinyin, English meaning, a sentence with a classifier blank, and accepted classifier alternatives. The ten most used measure words (`个 位 只 本 张 条 件 台 辆 家`) are always sorted first in the practice options and the full directory. When a noun accepts more than one classifier, alternatives are marked correct too, while the most formal option is highlighted and shown beside the answer.

`js/measure-words.js` exposes `window.MeasureWords`:

```js
MeasureWords.topCount;        // 10
MeasureWords.classifierCount; // 223
MeasureWords.nounCount;       // 484

MeasureWords.buildQuestion('书');
// { noun: { zh: '书', ... }, formal: '本', options: [ ... ] }

MeasureWords.checkAnswer(question, '册');
// { correct: true, isFormal: false, formal: { zh: '本', pinyin: 'běn', ... }, ... }
```

The page also provides a searchable noun list for picking a specific noun and a searchable directory of every measure word; selecting a measure word shows nouns that use it with example phrases like `一本书`.

## Mood words

The **Mood words** page trains Mandarin sentence-final particles (语气词) through minimal-pair contrasts. `data/mood-frames.js` contains 15 pragmatic patterns and 65 minimal-pair frames (four to five per pattern), covering force, epistemic stance, state change, discourse redirect, and affect. Beyond the core 11 patterns it adds casual-conversation coverage for 哈 (friendly softener), 喽/咯/嘞 (lively announcement), coaxing 嘛, and playful 哟, plus variants such as 呗, 哦, 罢了, 了没, and the ongoing-state use of 呢. Each frame keeps a base proposition fixed and swaps only the final particle, with context prompts, register warnings for high-friction particles, stance values, and optional reference audio.

`js/mood-words.js` exposes `window.MoodWords`, which validates the dataset and provides the practice/SRS engine:

```js
MoodWords.patternCount; // 15
MoodWords.frameCount;   // 65

const state = MoodWords.createState();
const session = MoodWords.getDailySession(state, '2026-12-26');
MoodWords.markSessionIntroduced(state, session);
MoodWords.recordAttempt(state, 'mp-p02-go', 'slot-mp-p02-go-p02', 1400);
MoodWords.computeStats(state);
```

The page includes three modes: **Reverse cloze** (choose the ending for a social context), **Contrast** (identify what shifted between two minimal pairs), and **Escalation ladder** (build neutral, soft, and urgent versions of a sentence). Sessions interleave target patterns (up to two frames per pattern, never back-to-back), unlock up to three new patterns in the first session and one per day after three patterns are active, schedule due reviews, boost previously confused pairs, and persist progress locally under `hskwriter:mood-words`. A side panel shows accuracy by pragmatic dimension, top confusions, and mastery for all 15 patterns. Keyboard shortcuts: `1`–`5` select options, `Enter` submits/advances, and `R` replays audio.

## Learning profile and adaptive practice

The **Progress** page includes a unified **Learning profile** that gathers activity from every exercise: Practice cards, Measure words, Mood words, Adverbs builders, and Dictionary component typing. Each answer records a compact event in `hskwriter:learning` (feature, skill, correctness, difficulty, response time, points, weight, detail) and is merged through shared sync under `exercises.learning`.

The model follows common mastery-learning and spaced-repetition guidance (difficulty weights, recency decay, asymmetric error weighting, and evidence thresholds):

- **Difficulty weights**: 1 → 0.6, 2 → 0.8, 3 → 1.0, 4 → 1.3, 5 → 1.6.
- **Recency and retention decay**: 30-day half-life weights the latest 20 attempts per skill and gradually lowers mastery when a skill is not practised.
- **Error asymmetry**: correct answers weigh 1.0, mistakes weigh 1.3.
- **Evidence factor**: confidence grows with attempts (`0.5 + 0.5 × min(1, attempts / 6)`), so one lucky answer is not treated as mastery.
- **Mastery bands**: Needs work <50%, Developing 50–69%, Proficient 70–84%, Mastered 85%+.
- **Points**: base points per feature (Practice 8, Measure words 10, Mood words 10, Adverbs 4, Components 4) scaled by difficulty; mistakes still earn a small effort score; fast correct answers get a +2 speed bonus.
- **Adaptive practice**: Measure-word questions use weighted random selection — weak/recently missed nouns appear more often, while mastered nouns fade back. Mood words use SRS due dates and confusion-pair boosting.
- The profile shows total points, mastery, accuracy, daily streak, feature mastery bars, strengths, current difficulties with quick practice links, and recent mistakes with chosen → expected detail.
- **Today's learning path** is the centered daily method: it combines Practice, Measure words, Mood words, Component typing, and Adverb builders into one mixed task list. Weak skills are promoted first, daily points progress is measured against an adjustable goal (`hskwriter:prefs.learningPointsGoal`, default 50), and each task links directly into the relevant exercise. Task progress is derived from the same synced learning-event log, so it works with or without an Anki deck.

## Progress sync

Progress can be synced across devices without accounts or logins. The sync button in the top bar opens a dialog where you create a sync code or link another device by entering its code (or open a copied `#sync=CODE` link). The same Anki `.apkg` deck must be imported on each device: decks are matched by a SHA-256 fingerprint of their Anki card IDs, while deck files and media stay local.

- Synced data: completed card IDs and daily learning history per deck fingerprint, measure-word exercise stats, mood-word SRS progress and attempt history, and the unified learning-profile event log (points, difficulty weights, mastery inputs). Daily queue state, device preferences, imported decks, and media stay local.
- Privacy: the sync code is generated locally with 128 bits of randomness. The client sends only its SHA-256 hash to `/api/sync`; anyone with the code can access that progress, so treat it as a secret.
- Offline-first: changes save locally immediately and sync automatically after edits, when returning online or focusing the app, and on a visibility-aware polling interval. Failed requests retry automatically.
- Concurrent merges: completions and daily history are grow-only sets merged by union, so concurrent devices cannot lose each other's completions. Resetting progress uses server-assigned generations plus idempotent reset tokens; stale offline progress from an older generation cannot resurrect after a reset. The API updates rows with an optimistic revision check and retry loop, and the client serializes its own sync requests.
- Backend: `api/sync.mjs` is a Vercel Function using `@neondatabase/serverless`. The Neon integration supplies `DATABASE_URL` (also accepts `POSTGRES_URL` or `NEON_DATABASE_URL`). The table `hsk_sync` is created automatically on first request. Sync uses `POST /api/sync` with `{ key, data }`.
- Local development: `npm run dev` serves static files only, so sync needs the deployed Vercel site or `vercel dev` with the Neon environment variable configured.

## Using the app

- Phones and tablets use a compact sticky header, bottom tab bar, safe-area spacing, 44px touch targets, mobile bottom-sheet dialogs, and 16px form inputs.
- The interface is available in English and Brazilian Portuguese (`pt-BR`). Use the **PT / EN** button in the top bar to switch languages; the choice is saved in localStorage under `hskwriter:language`. UI strings live in `js/i18n.js`.
- No practice decks are bundled. The **Dictionary** works without a deck; **Practice** and **Progress** require importing an Anki `.apkg` deck you have the right to use.
- Practice is on the **Practice** page. Progress and daily settings are on the **Progress** page. The **Dictionary** page searches bundled characters and multi-character words by Hanzi, toneless/tone-marked pinyin, or English meaning and shows origin details, part-of-speech tags, and clickable components. The **Adverbs** page swaps compatible adverbs inside fixed sentence builders. The **Wubi** page quizzes the 86 Wubi keyboard layout by root-to-key and key-to-roots identification, with a full reference keyboard.
- Import any Anki `.apkg` deck with **Import .apkg** or by dropping the file onto the page.
- Heavy dictionary, radical, adverb, and mood datasets load on demand through `js/data-loader.js`, keeping the first page load fast and light.
- Imported decks, progress, daily history, and media stay in the browser (IndexedDB and localStorage).
- Every Chinese ideogram in the study prompt, sentence, typing preview, and Origin card is linked to the graph. Linked elements use the `.hanzi-link` class with `data-hanzi`, `data-hanzi-known`, and `data-hanzi-rank` attributes and route clicks through `showCharDetails`.
- The Origin card lists the selected character's breakdown tree, primitive components with meanings, and graphical strokes; components without dictionary data show `N/A` and remain clickable.
- The Dictionary page includes 14,748 entries from the combined graph, CC-CEDICT, and etymology datasets; results prioritize exact Hanzi, pinyin syllables, and whole English words, and the detail panel reuses the Origin card. Back/forward controls in the Details header navigate through the character selection history, and characters learned in the current deck’s progress receive a green border.
- The floating bottom-right dock provides `+1`, `+5`, `+10` minute study-again actions, previous/next card arrows, and the check button to mark a card completed.
- Keyboard shortcuts: `Space` show/hide answer, arrow keys navigate, `K` complete, `L` toggle listening mode, `G` toggle writing guide, `U` undo stroke, and `C` clear practice.

## Third-party data and assets

- Character meanings are adapted from CC-CEDICT (CC BY-SA 4.0).
- Character origin data is adapted from the Dong Chinese Chinese Character Wiki (CC BY-SA 4.0).
- Component graph and decomposition data are adapted from HanziJS v4.1.2 (MIT) and its decomposition/frequency sources; see `data/hanzi-graph-LICENSE.txt`. Radical numbers use the Unicode Unihan `kRSUnicode` field (Unicode License v3).
- Adverb registry data compiles Wiktionary/Kaikki adverb senses, HSK 3.0 POS data, CC-CEDICT evidence, and curated builders; see `data/adverb-registry-LICENSE.txt`.
- Rare-glyph fallback fonts in `assets/fonts/` are renamed subsets of HanaMinA/HanaMinB (GlyphWiki Project, Hanazono Font License / SIL OFL 1.1); see `assets/fonts/LICENSE.txt`.
- Bundled JavaScript and fonts/assets remain under their respective licenses; see the license files in `vendor/` and `data/`.

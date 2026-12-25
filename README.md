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

This runs the component-graph, decomposition, and adverb-builder checks with Node's built-in test assertions.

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

The Origin and Dictionary details render three decomposition views: **Breakdown** (clickable tree with radical `R` and phonetic `P` badges), **Components** (primitive tiles with meanings), and **Graphical** (non-clickable stroke tiles). The Dictionary page also adds a **Words containing** card that lists every indexed character containing the selected character or radical, sorted by frequency, and a **Words with the same sound** card listing other characters that share an exact toned pronunciation. Small bundled `HanziRare` webfont subsets cover rare Extension A/B+ components and CJK strokes when the system fonts lack them.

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

## Using the app

- No practice decks are bundled. The **Dictionary** works without a deck; **Practice** and **Progress** require importing an Anki `.apkg` deck you have the right to use.
- Practice is on the **Practice** page. Progress and daily settings are on the **Progress** page. The **Dictionary** page searches bundled characters by Hanzi, toneless/tone-marked pinyin, or English meaning and shows origin details and clickable components. The **Adverbs** page swaps compatible adverbs inside fixed sentence builders.
- Import any Anki `.apkg` deck with **Import .apkg** or by dropping the file onto the page.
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

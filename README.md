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

## Using the app

- The first launch seeds the bundled HSK 1 starter deck and a small `HSK 1 - JK` sample deck.
- Practice is on the **Practice** page. Progress and daily settings are on the **Progress** page.
- Import any Anki `.apkg` deck with **Import .apkg** or by dropping the file onto the page.
- Decks, progress, daily history, and imported media stay in the browser (IndexedDB and localStorage).
- The floating bottom-right dock provides `+1`, `+5`, `+10` minute study-again actions, previous/next card arrows, and the check button to mark a card completed.
- Keyboard shortcuts: `Space` show/hide answer, arrow keys navigate, `K` complete, `L` toggle listening mode, `G` toggle writing guide, `U` undo stroke, and `C` clear practice.

## Third-party data and assets

- Character meanings are adapted from CC-CEDICT (CC BY-SA 4.0).
- Character origin data is adapted from the Dong Chinese Chinese Character Wiki (CC BY-SA 4.0).
- Bundled JavaScript and fonts/assets remain under their respective licenses; see the license files in `vendor/` and `data/`.

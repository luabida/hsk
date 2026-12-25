/* Anki .apkg parser: unzips the package, reads the SQLite collection
   with sql.js and normalizes notes into the fields used by this trainer. */
(function () {
  let sqlPromise = null;

  function getSql() {
    if (!sqlPromise) {
      if (typeof initSqlJs !== 'function') {
        return Promise.reject(new Error('sql.js was not loaded.'));
      }
      sqlPromise = initSqlJs({
        locateFile: (file) => new URL('vendor/' + file, document.baseURI).href,
      });
    }
    return sqlPromise;
  }

  const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
  const TONE_RE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i;

  function normName(name) {
    return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function cleanText(value) {
    return String(value == null ? '' : value)
      .replace(/<\s*br\s*\/?>/gi, '\n')
      .replace(/<[^>]*>/g, '')
      .replace(/\[sound:[^\]]*\]/gi, '')
      .replace(/\[image:[^\]]*\]/gi, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .trim();
  }

  function extractSound(value) {
    if (!value) return '';
    const s = String(value);
    const sound = s.match(/\[sound:([^\]]+)\]/i);
    if (sound) return sound[1].trim();
    const audio = s.match(/<audio[^>]*src=["']([^"']+)["']/i);
    if (audio) return audio[1].trim();
    const source = s.match(/<source[^>]*src=["']([^"']+)["']/i);
    if (source) return source[1].trim();
    const trimmed = s.trim();
    if (/\.(mp3|ogg|oga|wav|m4a|opus|flac)(\?.*)?$/i.test(trimmed)) return trimmed;
    if (/^(https?:|data:|assets\/)/i.test(trimmed)) return trimmed;
    return '';
  }

  function normalizeCard(rawFields, fieldNames, noteTags) {
    const fields = Array.isArray(rawFields) ? rawFields.slice() : [];
    const names = Array.isArray(fieldNames) ? fieldNames.slice() : [];
    while (names.length < fields.length) names.push('Field ' + (names.length + 1));

    const entries = names.map((name, index) => ({
      name: name || 'Field ' + (index + 1),
      norm: normName(name),
      value: String(fields[index] == null ? '' : fields[index]).trim(),
      index,
      used: false,
    }));

    function takeField(exactNorms, predicate) {
      if (exactNorms && exactNorms.length) {
        for (const wanted of exactNorms) {
          const found = entries.find((e) => !e.used && e.norm === wanted && e.value);
          if (found) {
            found.used = true;
            return found;
          }
        }
      }
      if (predicate) {
        const found = entries.find((e) => !e.used && e.value && predicate(e));
        if (found) {
          found.used = true;
          return found;
        }
      }
      return null;
    }

    const isSentenceish = (e) => /sentence|example/.test(e.norm);

    // Main Chinese word / prompt.
    let simplifiedEntry =
      takeField([
        'simplified', 'simplifiedchinese', 'simplifiedhanzi', 'hanzi',
        'chinese', 'characters', 'character', 'word', 'vocab', 'vocabulary',
        'expression', 'term',
      ]) ||
      takeField([], (e) => CJK_RE.test(e.value) && !/sentence|example|traditional/i.test(e.norm));
    if (!simplifiedEntry) {
      simplifiedEntry =
        takeField(['front', 'question', 'prompt', 'title']) ||
        takeField([], () => true);
    }

    const traditionalEntry =
      takeField(['traditional', 'traditionalchinese', 'traditionalhanzi', 'trad'], (e) =>
        /trad/.test(e.norm) && CJK_RE.test(e.value)
      ) || null;

    const pinyinEntry =
      takeField(
        ['pinyin', 'pinyin1', 'pinyinreading', 'reading', 'pronunciation', 'romanization'],
        (e) => TONE_RE.test(e.value) && !CJK_RE.test(e.value) && !isSentenceish(e)
      ) || null;

    const meaningEntry =
      takeField(
        ['meaning', 'english', 'englishmeaning', 'definition', 'definitions',
          'translation', 'translations', 'gloss', 'back', 'answer', 'explanation'],
        (e) =>
          /[a-z]/i.test(e.value) &&
          !CJK_RE.test(e.value) &&
          !TONE_RE.test(e.value) &&
          !/sentence|example|pinyin|audio|sound|image|picture|photo/i.test(e.norm)
      ) || null;

    const posEntry =
      takeField(['partofspeech', 'pos', 'grammar', 'wordclass'], (e) =>
        /(partofspeech|grammar|wordclass)/.test(e.norm)
      ) || null;

    // Sentence-specific fields first, so they don't get claimed by word fields.
    let sentenceEntry = takeField(['sentencesimplified', 'sentence'], (e) =>
      isSentenceish(e) && !/(cloze|traditional|trad|pinyin|audio|sound|image|img|meaning|english|translation)/.test(e.norm)
    );
    if (!sentenceEntry) {
      sentenceEntry = takeField(
        [],
        (e) =>
          isSentenceish(e) &&
          !/(cloze|traditional|trad|pinyin|audio|sound|image|img|meaning|english|translation)/.test(e.norm) &&
          CJK_RE.test(e.value)
      );
    }

    const sentenceMeaningEntry =
      takeField(
        ['sentencemeaning', 'sentenceenglish', 'exampleen', 'exampleenglish',
          'sentencetranslation', 'exampletranslation'],
        (e) => isSentenceish(e) && /(meaning|english|translation|en$)/.test(e.norm)
      ) || null;

    const sentencePinyinEntry =
      takeField(
        ['sentencepinyin', 'sentencepinyin1', 'examplepinyin', 'examplepinyin1'],
        (e) => isSentenceish(e) && /pinyin/.test(e.norm) && !/2$/.test(e.norm)
      ) || null;

    const sentenceAudioEntry =
      takeField(['sentenceaudio', 'exampleaudio', 'sentencesound', 'examplesound'], (e) =>
        isSentenceish(e) && /(audio|sound)/.test(e.norm)
      ) ||
      takeField([], (e) => isSentenceish(e) && /(audio|sound)/.test(e.norm) && extractSound(e.value)) ||
      null;

    // Word audio (after sentence audio has been claimed).
    const audioEntry =
      takeField(['audio', 'wordaudio', 'sound', 'wordsound', 'pronunciationaudio']) ||
      takeField([], (e) => !isSentenceish(e) && extractSound(e.value) !== '') ||
      null;

    let audio = audioEntry ? extractSound(audioEntry.value) || cleanText(audioEntry.value) : '';
    let sentenceAudio = sentenceAudioEntry
      ? extractSound(sentenceAudioEntry.value) || cleanText(sentenceAudioEntry.value)
      : '';

    // Some decks keep the example audio in a differently named field
    // (for example inside a StoryTitle / media field). Pick up any remaining
    // audio that is different from the word audio.
    if (!sentenceAudio) {
      const extraAudioEntry = takeField([], (e) => {
        const sound = extractSound(e.value);
        return sound && sound !== audio;
      });
      if (extraAudioEntry) sentenceAudio = extractSound(extraAudioEntry.value);
    }

    const keyEntry = takeField(['key', 'index', 'number']) || null;

    const tags = new Set(
      Array.isArray(noteTags)
        ? noteTags.map((t) => String(t).trim()).filter(Boolean)
        : String(noteTags || '').split(/\s+/).filter(Boolean)
    );
    const tagsEntry = takeField(['tags'], (e) => /tag/.test(e.norm));
    if (tagsEntry) {
      cleanText(tagsEntry.value)
        .split(/[\s,]+/)
        .filter(Boolean)
        .forEach((t) => tags.add(t));
    }

    const card = {
      id: '',
      key: keyEntry ? cleanText(keyEntry.value) : '',
      simplified: simplifiedEntry ? cleanText(simplifiedEntry.value) : '',
      traditional: traditionalEntry ? cleanText(traditionalEntry.value) : '',
      pinyin: pinyinEntry ? cleanText(pinyinEntry.value) : '',
      meaning: meaningEntry ? cleanText(meaningEntry.value) : '',
      pos: posEntry ? cleanText(posEntry.value) : '',
      sentence: sentenceEntry ? cleanText(sentenceEntry.value) : '',
      sentencePinyin: sentencePinyinEntry ? cleanText(sentencePinyinEntry.value) : '',
      sentenceMeaning: sentenceMeaningEntry ? cleanText(sentenceMeaningEntry.value) : '',
      audio: audio || '',
      sentenceAudio: sentenceAudio || '',
      extra: [],
      tags: Array.from(tags),
    };

    if (!card.simplified) {
      card.simplified = card.meaning || card.pinyin || card.key || '—';
    }

    const skipExtra =
      /^(key|index|number|tags|tag|homophone|homograph|color|colour|pinyin2)$|cloze|pinyin2$|sentencepinyin2$|sentencetraditional|sentencetrad|sentenceaudio|sentenceimage|exampleaudio|exampleimage|url$|link$|href$|source$|credit$|attribution$|image|picture|photo|img/;

    const mappedValues = new Set(
      [
        card.simplified,
        card.traditional,
        card.pinyin,
        card.meaning,
        card.sentence,
        card.sentencePinyin,
        card.sentenceMeaning,
      ]
        .map((v) => String(v || '').trim())
        .filter(Boolean)
    );

    const extra = [];
    for (const e of entries) {
      if (e.used || !e.value) continue;
      if (skipExtra.test(e.norm)) continue;
      const text = cleanText(e.value);
      if (!text) continue;
      if (mappedValues.has(text)) continue;
      extra.push({ name: e.name, value: text });
    }
    card.extra = extra;

    return card;
  }

  function readVarint(bytes, index) {
    let result = 0;
    let shift = 0;
    let i = index;
    while (i < bytes.length) {
      const b = bytes[i++];
      result |= (b & 0x7f) << shift;
      if ((b & 0x80) === 0) break;
      shift += 7;
      if (shift > 35) break;
    }
    return [result, i];
  }

  function parseMediaEntries(bytes) {
    const entries = [];
    let i = 0;
    while (i < bytes.length) {
      let tag;
      [tag, i] = readVarint(bytes, i);
      const field = tag >> 3;
      const wire = tag & 7;
      if (wire === 2) {
        let len;
        [len, i] = readVarint(bytes, i);
        const sub = bytes.subarray(i, i + len);
        i += len;
        if (field === 1) {
          let name = '';
          let j = 0;
          while (j < sub.length) {
            let t;
            [t, j] = readVarint(sub, j);
            const f = t >> 3;
            const w = t & 7;
            if (w === 2) {
              let l;
              [l, j] = readVarint(sub, j);
              const str = new TextDecoder().decode(sub.subarray(j, j + l));
              j += l;
              if (f === 1) name = str;
            } else if (w === 0) {
              let v;
              [v, j] = readVarint(sub, j);
            } else {
              break;
            }
          }
          entries.push({ name });
        }
      } else if (wire === 0) {
        let v;
        [v, i] = readVarint(bytes, i);
      } else {
        break;
      }
    }
    return entries;
  }

  function mimeFor(name) {
    const ext = String(name || '').split('.').pop().toLowerCase();
    const map = {
      mp3: 'audio/mpeg',
      ogg: 'audio/ogg',
      oga: 'audio/ogg',
      opus: 'audio/ogg',
      wav: 'audio/wav',
      m4a: 'audio/mp4',
      flac: 'audio/flac',
    };
    return map[ext] || 'application/octet-stream';
  }

  function skipUnusedMedia(name) {
    return /\.(jpe?g|png|gif|webp|svg|avif|bmp|tiff?|mp4|webm|mov|mkv|avi)$/i.test(
      String(name || '')
    );
  }

  function isZstd(bytes) {
    return (
      bytes &&
      bytes.length >= 4 &&
      bytes[0] === 0x28 &&
      bytes[1] === 0xb5 &&
      bytes[2] === 0x2f &&
      bytes[3] === 0xfd
    );
  }

  function extractMedia(zip, modern) {
    const blobs = {};
    const mediaFile = zip['media'];
    if (!mediaFile || !mediaFile.length) return blobs;

    if (modern || isZstd(mediaFile)) {
      const zstd = window.fzstd;
      if (!zstd || typeof zstd.decompress !== 'function') {
        throw new Error('This deck uses the newer zstd package format, but zstd support is unavailable.');
      }
      const decoded = zstd.decompress(mediaFile);
      const entries = parseMediaEntries(decoded);
      entries.forEach((entry, idx) => {
        if (!entry.name || skipUnusedMedia(entry.name)) return;
        const data = zip[String(idx)] || zip[entry.name];
        if (data) blobs[entry.name] = new Blob([data], { type: mimeFor(entry.name) });
      });
      return blobs;
    }

    let mapping = {};
    try {
      mapping = JSON.parse(new TextDecoder().decode(mediaFile));
    } catch (err) {
      mapping = {};
    }
    for (const [id, name] of Object.entries(mapping)) {
      if (!name || skipUnusedMedia(name)) continue;
      const data = zip[id] || zip[name];
      if (data) blobs[name] = new Blob([data], { type: mimeFor(name) });
    }
    return blobs;
  }

  function tableExists(db, name) {
    try {
      const res = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='" + name + "'");
      return !!(res.length && res[0].values.length);
    } catch (err) {
      return false;
    }
  }

  function readModelsAndDecks(db) {
    const models = {};
    const deckNames = {};

    if (tableExists(db, 'col')) {
      try {
        const res = db.exec('SELECT models, decks FROM col');
        if (res.length && res[0].values.length) {
          try {
            Object.assign(models, JSON.parse(res[0].values[0][0] || '{}'));
          } catch (err) {}
          try {
            const decksJson = JSON.parse(res[0].values[0][1] || '{}');
            for (const [id, deck] of Object.entries(decksJson)) {
              if (deck && deck.name) {
                deckNames[String(id)] = String(deck.name).replace(/\x1f/g, ' / ');
              }
            }
          } catch (err) {}
        }
      } catch (err) {}
    }

    const fieldNamesByMid = {};
    for (const [mid, model] of Object.entries(models)) {
      if (model && model.flds) {
        let list = [];
        if (Array.isArray(model.flds)) {
          list = model.flds.map((f) => (typeof f === 'string' ? f : f && f.name ? f.name : ''));
        } else if (typeof model.flds === 'object') {
          list = Object.values(model.flds)
            .sort((a, b) => (a.ord || 0) - (b.ord || 0))
            .map((f) => (f && f.name ? f.name : ''));
        }
        fieldNamesByMid[String(mid)] = list;
      }
    }

    // Newer Anki schema stores notetypes/fields/decks in their own tables.
    if (tableExists(db, 'notetypes')) {
      try {
        const res = db.exec('SELECT id, name FROM notetypes');
        if (res.length) {
          for (const [id, name] of res[0].values) {
            if (!models[String(id)]) models[String(id)] = { name, flds: [] };
            else models[String(id)].name = name;
          }
        }
      } catch (err) {}
    }
    if (tableExists(db, 'fields')) {
      try {
        const res = db.exec('SELECT ntid, ord, name FROM fields ORDER BY ntid, ord');
        if (res.length) {
          const map = new Map();
          for (const [ntid, ord, name] of res[0].values) {
            const key = String(ntid);
            if (!map.has(key)) map.set(key, []);
            map.get(key).push({ ord: Number(ord), name: String(name || '') });
          }
          for (const [mid, list] of map.entries()) {
            list.sort((a, b) => a.ord - b.ord);
            fieldNamesByMid[mid] = list.map((f) => f.name);
          }
        }
      } catch (err) {}
    }
    if (tableExists(db, 'decks')) {
      try {
        const res = db.exec('SELECT id, name FROM decks');
        if (res.length) {
          for (const [id, name] of res[0].values) {
            if (name) deckNames[String(id)] = String(name).replace(/\x1f/g, ' / ');
          }
        }
      } catch (err) {}
    }

    return { models, deckNames, fieldNamesByMid };
  }

  function cleanDeckLabel(raw) {
    let label = String(raw || '')
      .replace(/_/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    label = label.replace(/^(?:[A-Za-z]|\d+(?:\.\d+)*)[.)\]:-]\s+(?=\S)/, '');
    label = label.replace(/\b(HSK|JLPT|TOPIK|DELE)\s*(\d+(?:\.\d+)?)\b/gi, '$1 $2');
    return label.trim();
  }

  function leafDeckName(raw) {
    const parts = String(raw || '')
      .split(/\s*::\s*|\s+\/\s+/)
      .map((part) => part.trim())
      .filter(Boolean);
    return parts.length ? parts[parts.length - 1] : '';
  }

  function chooseDeckName(db, deckNames, fileName) {
    let chosen = '';
    try {
      const res = db.exec('SELECT did, COUNT(*) AS c FROM cards GROUP BY did ORDER BY c DESC');
      if (res.length && res[0].values.length) {
        for (const row of res[0].values) {
          const name = deckNames[String(row[0])] || '';
          if (name && name.toLowerCase() !== 'default') {
            chosen = name;
            break;
          }
        }
        if (!chosen) {
          const first = deckNames[String(res[0].values[0][0])];
          if (first) chosen = first;
        }
      }
    } catch (err) {}

    if (!chosen) {
      for (const name of Object.values(deckNames)) {
        if (name && name.toLowerCase() !== 'default') {
          chosen = name;
          break;
        }
      }
    }

    if (chosen) {
      chosen = cleanDeckLabel(leafDeckName(chosen));
    }
    if (!chosen || chosen.toLowerCase() === 'default') {
      const fallback = String(fileName || 'Imported deck').replace(/\.(apkg|zip)$/i, '');
      chosen = cleanDeckLabel(fallback) || 'Imported deck';
    }
    return chosen;
  }

  async function parse(file, options) {
    options = options || {};
    const arrayBuffer = await file.arrayBuffer();
    const zip = fflate.unzipSync(new Uint8Array(arrayBuffer));

    let dbBytes = null;
    let modern = false;
    if (zip['collection.anki21b']) {
      modern = true;
      const zstd = window.fzstd;
      if (!zstd || typeof zstd.decompress !== 'function') {
        throw new Error('This deck uses the newer zstd package format, but zstd support is unavailable.');
      }
      dbBytes = zstd.decompress(zip['collection.anki21b']);
    } else if (zip['collection.anki21']) {
      dbBytes = zip['collection.anki21'];
    } else if (zip['collection.anki2']) {
      dbBytes = zip['collection.anki2'];
    }
    if (!dbBytes) {
      throw new Error('No Anki collection was found in this file. Is it a valid .apkg deck?');
    }

    const SQL = await getSql();
    const db = new SQL.Database(dbBytes);
    try {
      const { models, deckNames, fieldNamesByMid } = readModelsAndDecks(db);

      let notesRows = [];
      try {
        const res = db.exec('SELECT id, mid, flds, tags FROM notes');
        if (res.length) notesRows = res[0].values;
      } catch (err) {
        throw new Error('Could not read notes from this deck.');
      }

      const cards = [];
      notesRows.forEach((row, index) => {
        const noteId = row[0];
        const mid = row[1];
        const fldsText = row[2] == null ? '' : String(row[2]);
        const tagsText = row[3] == null ? '' : String(row[3]);
        const fields = fldsText.split('\x1f');
        if (!fields.some((f) => String(f).trim())) return;

        let fieldNames = fieldNamesByMid[String(mid)];
        if (!fieldNames) {
          const model = models[String(mid)];
          if (model && Array.isArray(model.flds)) {
            fieldNames = model.flds.map((f) => (typeof f === 'string' ? f : (f && f.name) || ''));
          }
        }
        if (!fieldNames) fieldNames = fields.map((_, i) => 'Field ' + (i + 1));

        const card = normalizeCard(fields, fieldNames, tagsText.trim().split(/\s+/).filter(Boolean));
        card.id = noteId == null ? 'note-' + index : String(noteId);
        cards.push(card);
      });

      if (!cards.length) {
        throw new Error('This deck contains no notes.');
      }

      const mediaBlobs = extractMedia(zip, modern);
      const name = options.nameOverride || chooseDeckName(db, deckNames, file.name);

      return {
        name,
        cards,
        media: mediaBlobs,
        mediaCount: Object.keys(mediaBlobs).length,
      };
    } finally {
      try {
        db.close();
      } catch (err) {}
    }
  }

  window.ApkgParser = {
    parse,
    normalizeCard,
    cleanText,
    extractSound,
  };
})();

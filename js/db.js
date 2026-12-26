/* IndexedDB storage for decks, cards and media. */
(function () {
  const DB_NAME = 'hsk-writer-db';
  const DB_VERSION = 1;
  const SCENE_IMAGE_DECK = '__scene-images__';
  let dbPromise = null;

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('This browser does not support IndexedDB.'));
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('decks')) {
          db.createObjectStore('decks', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('cards')) {
          db.createObjectStore('cards', { keyPath: 'deckId' });
        }
        if (!db.objectStoreNames.contains('media')) {
          db.createObjectStore('media', { keyPath: ['deckId', 'name'] });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open storage.'));
    });
    return dbPromise;
  }

  function requestAsPromise(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function txAsPromise(tx) {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Storage transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('Storage transaction aborted.'));
    });
  }

  async function listDecks() {
    const db = await open();
    const tx = db.transaction('decks', 'readonly');
    const decks = await requestAsPromise(tx.objectStore('decks').getAll());
    return decks.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  }

  async function getDeckMeta(id) {
    const db = await open();
    const tx = db.transaction('decks', 'readonly');
    return requestAsPromise(tx.objectStore('decks').get(id));
  }

  async function getCards(deckId) {
    const db = await open();
    const tx = db.transaction('cards', 'readonly');
    const row = await requestAsPromise(tx.objectStore('cards').get(deckId));
    return row && Array.isArray(row.cards) ? row.cards : [];
  }

  async function getMediaBlob(deckId, name) {
    const db = await open();
    const tx = db.transaction('media', 'readonly');
    const row = await requestAsPromise(tx.objectStore('media').get([deckId, name]));
    return row ? row.blob : null;
  }

  async function addDeck(deck, cards, mediaBlobs) {
    const db = await open();
    const tx = db.transaction(['decks', 'cards', 'media'], 'readwrite');
    tx.objectStore('decks').put(deck);
    tx.objectStore('cards').put({ deckId: deck.id, cards });
    const mediaStore = tx.objectStore('media');
    if (mediaBlobs) {
      for (const [name, blob] of Object.entries(mediaBlobs)) {
        mediaStore.put({ deckId: deck.id, name, blob });
      }
    }
    return txAsPromise(tx);
  }

  async function getSceneImage(key) {
    return getMediaBlob(SCENE_IMAGE_DECK, key);
  }

  async function saveSceneImage(key, blob) {
    const db = await open();
    const tx = db.transaction('media', 'readwrite');
    tx.objectStore('media').put({
      deckId: SCENE_IMAGE_DECK,
      name: key,
      blob,
    });
    return txAsPromise(tx);
  }

  async function deleteSceneImage(key) {
    const db = await open();
    const tx = db.transaction('media', 'readwrite');
    tx.objectStore('media').delete([SCENE_IMAGE_DECK, key]);
    return txAsPromise(tx);
  }

  async function deleteDeck(deckId) {
    const db = await open();
    const tx = db.transaction(['decks', 'cards', 'media'], 'readwrite');
    tx.objectStore('decks').delete(deckId);
    tx.objectStore('cards').delete(deckId);
    const mediaStore = tx.objectStore('media');
    if (typeof IDBKeyRange !== 'undefined') {
      const range = IDBKeyRange.bound([deckId, ''], [deckId, '\uffff']);
      mediaStore.delete(range);
    }
    return txAsPromise(tx);
  }

  window.DeckDB = {
    open,
    listDecks,
    getDeckMeta,
    getCards,
    getMediaBlob,
    getSceneImage,
    saveSceneImage,
    deleteSceneImage,
    addDeck,
    deleteDeck,
  };
})();

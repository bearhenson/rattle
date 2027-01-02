// "Mine": every photo and picture a player has put on their dice table, kept on the device for later
// games. Kept in IndexedDB because localStorage is too small for more than a few. One list per name.
// A picture is { key, who, src, from, thumb }: src and from are a cup's board and from (cupstore.js).

const open = () => new Promise((resolve, reject) => {
  const req = indexedDB.open('rattle', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('mine', { keyPath: 'key' }).createIndex('who', 'who');
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

// Answers once it's safely saved.
async function run(mode, work) {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('mine', mode);
      const req = work(tx.objectStore('mine'));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}

// Keys start with the time, so the newest comes first.
export const newKey = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const minePictures = async (who) => (await run('readonly', (s) => s.index('who').getAll(who))).reverse();
export const saveMine = (p) => run('readwrite', (s) => s.put(p));
export const removeMine = (key) => run('readwrite', (s) => s.delete(key));

// The same picture from the web may be shrunk a little differently each time.
export const sameMine = (p, src, from) => p.src === src || (!!from && p.from?.id === from.id);

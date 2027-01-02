// More Space and Nature pictures for the dice table, for when there's internet. They come from the
// photo list behind Pale Blue Web and Photo Match, so there's no key and nothing is sent but the
// request. A chosen picture is saved on the device like a photo (boardPhoto), so it works offline.

const LIST = 'https://bearhenson.github.io/pale-blue-web/data/catalogue.json';
// NASA's own site won't let a page save its pictures, so Space is NASA's collection on Unsplash.
const WANTED = { space: (slug) => slug === 'nasa-unsplash', nature: (slug) => slug.startsWith('zen-') };
const AT_ONCE = 8;
const WAIT_MS = 15000;

// The list is from outside the game and ends up in the page, so only keep what looks right.
export function pictureList(list, kind) {
  const found = new Map();
  for (const [slug, photos] of Object.entries(list?.photos ?? {})) {
    if (!WANTED[kind](slug) || !Array.isArray(photos)) continue;
    for (const p of photos) {
      if (!p || !/^[\w-]{1,40}$/.test(p.id) || !/^https:\/\/images\.unsplash\.com\/[\w./-]+\?[\w.=&%-]+$/.test(p.raw)) continue;
      found.set(p.id, { kind, id: p.id, raw: p.raw, by: plain(p.name) || 'Unsplash', title: plain(p.title) || 'Picture' });
    }
  }
  return [...found.values()];
}
export const plain = (s) => (typeof s === 'string' ? s.replace(/[<>"'&]/g, '').trim().slice(0, 100) : '');

const sized = (p, px) => `${p.raw}&w=${px}&h=${px}&fit=crop&crop=entropy&q=75&fm=jpg`;
export const thumb = (p) => sized(p, 240);

const get = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(WAIT_MS) });
  if (!res.ok) throw new Error(`${res.status} from ${url}`);
  return res;
};

export const fetchPicture = async (p) => (await get(sized(p, 900))).blob();

const shown = (p) => new Promise((resolve) => {
  const img = new Image();
  const done = (ok) => { clearTimeout(timer); resolve(ok ? p : null); };
  const timer = setTimeout(done, WAIT_MS, false);
  img.onload = () => done(true);
  img.onerror = () => done(false);
  img.src = thumb(p);
});

const waiting = {}; // kind -> pictures not offered yet, shuffled

// The next few pictures, already loaded. Empty when they've all been offered. Throws without internet.
export async function morePictures(kind) {
  if (!waiting[kind]) {
    const all = pictureList(await (await get(LIST)).json(), kind);
    waiting[kind] = all.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(([, p]) => p);
  }
  const next = waiting[kind].slice(0, AT_ONCE);
  const loaded = (await Promise.all(next.map(shown))).filter(Boolean);
  if (next.length && !loaded.length) throw new Error('no pictures loaded');
  waiting[kind].splice(0, next.length);
  return loaded;
}

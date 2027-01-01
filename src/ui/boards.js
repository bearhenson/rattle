// A player's board background: a felt color, a picture that comes with the game, or
// a photo of their own. It's saved with their cup (cupstore.js), as one string: a key of FELTS, a
// picture's name, or the photo itself as a data: address.

export const FELTS = {
  red: { name: 'Dark red', cloth: ['#8c1f2b', '#560d17'] },
  green: { name: 'Dark green', cloth: ['#1c6b45', '#0b3d26'] },
  black: { name: 'Black', cloth: ['#35333d', '#131217'] },
  blue: { name: 'Dark blue', cloth: ['#24478f', '#0e2354'] },
  purple: { name: 'Purple', cloth: ['#5f3a9e', '#341b62'] },
};

// Each one is boards/<key>.jpg, listed in sw.js and credited in CREDITS.md.
export const PICTURES = {
  space: { 'space-nebula': 'Nebula', 'space-stars': 'Star clusters', 'space-aurora': 'Aurora', 'space-earthrise': 'Earthrise' },
  nature: { 'nature-lake': 'Lake', 'nature-forest': 'Forest', 'nature-beach': 'Beach', 'nature-mountains': 'Mountains' },
};

const PHOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;

// 'felt', 'space', 'nature' or 'mine'. Null for the plain cream board, or anything a damaged save left.
export function boardKind(board) {
  if (typeof board !== 'string') return null;
  if (Object.hasOwn(FELTS, board)) return 'felt';
  return Object.keys(PICTURES).find((k) => Object.hasOwn(PICTURES[k], board)) ?? (PHOTO.test(board) ? 'mine' : null);
}

export function boardCSS(board) {
  const kind = boardKind(board);
  if (!kind) return '';
  if (kind !== 'felt') return `#211b43 url("${kind === 'mine' ? board : `boards/${board}.jpg`}") center / cover`;
  const [light, dark] = FELTS[board].cloth;
  return `radial-gradient(rgba(0,0,0,.28) 1px, transparent 1.2px) 0 0 / 5px 5px, radial-gradient(120% 90% at 50% 20%, ${light}, ${dark})`;
}

// Only when it changes: the game redraws after every tap, and a photo is a lot to read again.
export function dressBoard(el, board = null) {
  if (el.board === board) return;
  el.board = board;
  el.style.background = boardCSS(board);
  el.classList.toggle('dressed', !!board);
  el.classList.toggle('pictured', !!board && boardKind(board) !== 'felt');
}

// The play screen: a picture fills the whole screen behind the table, and the scorecard stays plain so
// it's easy to read. A felt color goes on the scorecard.
export function dressGame(backdrop, tiles, board) {
  const felt = boardKind(board) === 'felt';
  dressBoard(backdrop, felt ? null : board);
  dressBoard(tiles, felt ? board : null);
}

const WIDE = 900; // plenty behind the table and the Pass to… screen
const MOST = 240_000; // characters, so six photos and the cups' stickers fit in cupstore's ROOM

// A photo from the device, made small enough to save. Throws if it can't be read.
export async function boardPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas');
    for (let k = Math.min(1, WIDE / Math.max(img.naturalWidth, img.naturalHeight)); ; k *= 0.8) {
      c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const src = c.toDataURL('image/jpeg', 0.75);
      if (src.length <= MOST) return src;
    }
  } finally { URL.revokeObjectURL(url); }
}

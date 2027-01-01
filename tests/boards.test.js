import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { FELTS, PICTURES, boardKind, boardCSS, dressGame } from '../src/ui/boards.js';
import { cleanCups, nameCups, settleCups, cupsFor } from '../src/ui/cupstore.js';

const photo = 'data:image/jpeg;base64,/9j/4AAQ==';

test('a board is a felt color, a picture from the game, or a photo; anything else is plain', () => {
  assert.equal(boardKind('red'), 'felt');
  assert.equal(boardKind('space-stars'), 'space');
  assert.equal(boardKind('nature-lake'), 'nature');
  assert.equal(boardKind(photo), 'mine');
  for (const bad of [null, undefined, '', 7, 'toString', 'https://example.com/a.jpg', 'data:image/jpeg;base64,") center, url(x']) {
    assert.equal(boardKind(bad), null);
    assert.equal(boardCSS(bad), '');
  }
  assert.deepEqual(Object.values(FELTS).map((f) => f.name), ['Dark red', 'Dark green', 'Black', 'Dark blue', 'Purple']);
});

test('every picture is in the game, works offline and is credited', () => {
  const names = Object.values(PICTURES).flatMap((p) => Object.keys(p)).map((n) => `${n}.jpg`).sort();
  assert.deepEqual(readdirSync(new URL('../boards/', import.meta.url)).sort(), names);
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const credits = readFileSync(new URL('../CREDITS.md', import.meta.url), 'utf8');
  for (const n of names) {
    assert.ok(sw.includes(`'boards/${n}'`), `${n} is missing from sw.js`);
    assert.ok(credits.includes(n), `${n} is missing from CREDITS.md`);
  }
});

test('a board comes back with its player, in any seat, and a damaged one is dropped', () => {
  const saved = cleanCups({ a: { color: 'red', board: photo }, b: { color: 'blue', board: 'nope' } });
  assert.equal(saved.a.board, photo);
  assert.ok(!('board' in saved.b));
  const cups = nameCups(saved, [{ name: 'Mom', cup: 'a' }, { name: 'Dad', cup: 'b' }], 1);
  const next = settleCups(cups, [{ name: 'Someone' }, { name: 'mom ' }]);
  assert.deepEqual(cupsFor(cups, next).map((c) => c.board), [null, photo]);
});

test("each player's see-through level is their own, starts solid, and a damaged one is dropped", () => {
  const levels = (...cups) => cupsFor(cleanCups(cups.map((c) => ({ color: 'red', ...c }))), [...cups, {}].map((_, cup) => ({ cup }))).map((c) => c.seeThrough);
  assert.deepEqual(levels({ seeThrough: 45 }, { seeThrough: 101 }, { seeThrough: 'x' }), [45, 0, 0, 0]);
  // Saved by v39: a level somebody picked stays, its starting 45 doesn't.
  assert.deepEqual(levels({ see: 70 }, { see: 45 }), [70, 0, 0]);
});

test('a picture goes behind the table and scorecard; a felt goes on the scorecard', () => {
  const el = () => ({ style: {}, classList: { toggle() {} } });
  const backdrop = el(); const tiles = el();
  for (const picture of ['space-earthrise', photo]) {
    dressGame(backdrop, tiles, picture);
    assert.equal(backdrop.style.background, boardCSS(picture));
    assert.ok(!tiles.style.background);
  }
  dressGame(backdrop, tiles, 'purple');
  assert.equal(backdrop.style.background, '');
  assert.equal(tiles.style.background, boardCSS('purple'));
  dressGame(backdrop, tiles, null);
  assert.equal(tiles.style.background, '');
});

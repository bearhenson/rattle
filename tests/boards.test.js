import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { FELTS, PICTURES, boardKind, boardCSS } from '../src/ui/boards.js';
import { sameMine } from '../src/ui/mine.js';
import { pictureList } from '../src/ui/webpictures.js';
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

test('a table picture and a background color are chosen separately, and a felt saved as the board becomes the color', () => {
  const look = (c) => cupsFor(cleanCups({ a: { color: 'red', ...c } }), [{ cup: 'a' }]).map(({ board, felt }) => [board, felt])[0];
  assert.deepEqual(look({ board: photo, felt: 'blue' }), [photo, 'blue']);
  assert.deepEqual(look({ board: 'purple' }), [null, 'purple']);
  assert.deepEqual(look({ board: 'space-stars', seeThrough: 60 }), ['space-stars', null]);
  assert.deepEqual(look({ felt: 'space-stars' }), [null, null]);
  assert.deepEqual(look({}), [null, null]);
});

test('only well-formed Unsplash pictures come off the web list, each once', () => {
  const good = { id: 'abc-1', raw: 'https://images.unsplash.com/photo-1?ixid=a%3D&ixlib=rb-4', name: 'Ann <b>', title: 'A "lake"' };
  const list = { photos: {
    'zen-calm-lake': [good, good, null, { ...good, id: 'x"y' }, { ...good, id: 'z', raw: 'https://example.com/a?b' }, { ...good, id: 'q', raw: good.raw + '") evil' }],
    'nasa-unsplash': [{ ...good, id: 'moon' }], people: [{ ...good, id: 'face' }],
  } };
  assert.deepEqual(pictureList(list, 'nature'), [{ kind: 'nature', id: 'abc-1', raw: good.raw, by: 'Ann b', title: 'A lake' }]);
  assert.deepEqual(pictureList(list, 'space').map((p) => p.id), ['moon']);
  assert.deepEqual(pictureList(null, 'space'), []);
});

test('a web picture is saved as a photo that remembers where it came from', () => {
  const from = { kind: 'space', id: 'moon', by: 'NASA' };
  const saved = (c) => cleanCups({ a: { color: 'red', ...c } }).a.from;
  assert.deepEqual(saved({ board: photo, from }), from);
  assert.equal(saved({ board: 'space-stars', from }), undefined);
  assert.equal(saved({ board: photo, from: { ...from, id: '"><img>' } }), undefined);
  assert.equal(saved({ board: photo, from: { ...from, kind: 'toString' } }), undefined);
});

test('Mine keeps a picture once, even if the web copy shrank differently', () => {
  const kept = { src: photo, from: { kind: 'space', id: 'moon', by: 'NASA' } };
  assert.ok(sameMine(kept, photo, null));
  assert.ok(sameMine(kept, `${photo}x`, kept.from));
  assert.ok(!sameMine(kept, `${photo}x`, { ...kept.from, id: 'mars' }));
  assert.ok(!sameMine({ src: 'space-stars', from: null }, photo, null));
});

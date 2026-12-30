import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { CupEditor, EmojiPicker, emojiChoices } from '../src/ui/cupeditor.js';
import { firstEmoji, MAX_STICKERS } from '../src/ui/stickers.js';

test('offline palette has grouped, named Unicode emoji and cross-category search', () => {
  const all = Array.from({ length: 8 }, (_, i) => emojiChoices(i)).flat();
  assert.ok(all.length > 500);
  assert.ok(all.every(e => e.name && firstEmoji(e.emoji) === e.emoji));
  assert.ok(emojiChoices(0, 'black cat').some(e => e.emoji === '🐈‍⬛'));
  assert.ok(emojiChoices(0, 'dice').some(e => e.emoji === '🎲'));
  assert.ok(emojiChoices(0, '  RAINBOW flag ').some(e => e.emoji === '🏳️‍🌈'));
  assert.deepEqual(emojiChoices(0, 'nothingmatches'), []);
});

test('cup editor shows a button, not a text cursor, and respects the sticker limit', () => {
  const fixture = list => ({ cup: () => ({ color: 'orange', list }), picked: null });
  const html = CupEditor.prototype.html.call(fixture([]), 'Autumn', '');
  assert.match(html, /<button class="emoji-btn" data-action="emoji" aria-haspopup="dialog">😀 Emoji<\/button>/);
  assert.doesNotMatch(html, /<dialog class="emoji-picker"/); // a single shared modal lives outside the sheet
  assert.doesNotMatch(html, /contenteditable|iframe|autofocus[^>]*type="search"/);
  assert.doesNotMatch(CupEditor.prototype.html.call(fixture(Array(MAX_STICKERS).fill({})), 'Autumn', ''), /class="emoji-btn"|class="emoji-picker"/);
});

test('picker click focuses close, searches, adds exactly one emoji, cancels and blurs optional search', async () => {
  // Run the real picker handlers, substituting the DOM/canvas only.
  const source = readFileSync(new URL('../src/ui/cupeditor.js', import.meta.url), 'utf8')
    .replace(/^import[\s\S]*?from '\.\/[^']+';$/gm, '').replace(/^export /gm, '');
  const ctx = vm.createContext({ MAX_STICKERS, emojiPicture: emoji => 'picture:' + emoji,
    window: { visualViewport: { height: 300, offsetTop: 10 } } });
  vm.runInContext(source + '\nthis.Picker = EmojiPicker;',ctx);
  const events = [], added = [];
  const elem = () => ({ handlers: {}, value: '', addEventListener(event, fn) { this.handlers[event] = fn; },
    focus() { events.push('focus'); }, blur() { events.push('blur'); }, setAttribute(k,v) { this[k] = v; } });
  const [search,grid,empty,close,opener] = Array.from({length:5},elem);
  close.focus = () => events.push('close focus');
  opener.focus = () => events.push('opener focus');
  const groups = Array.from({length:8},elem);
  const dialog = Object.assign(elem(), {
    open:false, style:{setProperty(k,v){this[k]=v;}},
    showModal(){this.open=true;events.push('open');}, close(){this.open=false;events.push('close');},
    querySelector(sel){return ({'.emoji-search':search,input:search,'.emoji-grid':grid,'.emoji-empty':empty,'.emoji-close':close})[sel];},
    querySelectorAll(){return groups;},
  });
  const picker = Object.assign(Object.create(ctx.Picker.prototype),{dialog});
  picker.mount();
  picker.open(opener, emoji=>added.push(emoji));
  assert.deepEqual(events,['open','close focus']);
  assert.equal(dialog.style['--picker-height'],'300px');
  assert.equal(dialog.style['--picker-center'],'160px');
  assert.match(grid.innerHTML,/grinning face/);
  search.value='black cat';search.handlers.input();
  assert.match(grid.innerHTML,/🐈‍⬛/);
  const click = (sel, dataset) => dialog.handlers.click({target:{closest:s=>s===sel?{dataset}:null}});
  click('[data-emoji-index]',{emojiIndex:'0'});
  assert.equal(added[0],'🐈‍⬛');
  assert.equal(dialog.open,false);
  assert.deepEqual(events.slice(-3),['blur','close','opener focus']);
  picker.open(opener, emoji=>added.push(emoji), '🦊');
  assert.match(grid.innerHTML,/aria-label="fox"[^>]*aria-pressed="true"/);
  click('[data-emoji-group]',{emojiGroup:'4'});
  assert.match(grid.innerHTML,/dice rattle game/);
  assert.equal(search.value,'');
  dialog.handlers.cancel({preventDefault(){}});
  assert.equal(dialog.open,false);
  assert.equal(added.length,1);
  picker.close(); // already dismissed
});

test('cup sticker action uses the shared picker and refuses a full cup', () => {
  const opener={}; let choice; let picked=0;
  const fixture = { cup:()=>({list:[]}),tap(){},picker:{open(el,fn){assert.equal(el,opener);choice=fn;picked++;}} };
  CupEditor.prototype.openEmojiPicker.call(fixture,opener);
  assert.equal(typeof choice,'function'); assert.equal(picked,1);
  fixture.cup=()=>({list:Array(MAX_STICKERS).fill({})});
  CupEditor.prototype.openEmojiPicker.call(fixture,opener);
  assert.equal(picked,1);
});

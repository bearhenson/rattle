import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as engine from '../src/engine/game.js';
import * as scoring from '../src/engine/scoring.js';
import * as records from '../src/engine/records.js';
import * as cupstore from '../src/ui/cupstore.js';
import { cupTint } from '../src/ui/cups.js';
import * as shake from '../src/ui/shake.js';
import { BOTS } from '../src/engine/bot.js';

// Run the actual UI handlers with drawing disabled; saves and game rules remain real.
function loadUI(initial, win = {}) {
  const original = engine.rollDice(engine.createGame(), () => 0.5);
  const storage = new Map(initial ?? [['passandroll.game.v2', JSON.stringify({ game: original, seats: [{ emoji: '🦊' }] })]]);
  const cheers = [];
  const elements = new Map([['app', {querySelector:()=>null}], ['layer', {}]]);
  let chooseEmoji = null;
  const context = vm.createContext({
    ...engine, ...scoring, ...records, ...cupstore, ...shake, BOTS, performance, EmojiPicker: class { open(el,choose) { chooseEmoji=choose; } close() {} }, CupEditor: class { reset() {} openEmojiPicker() {} html(name,tabs) { return name + tabs; } },
    localStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v), removeItem: (k) => storage.delete(k) },
    document: {
      getElementById: (id) => elements.get(id), querySelector: () => null,
      createElement: () => ({ setAttribute() {} }),
      body: { prepend: (el) => elements.set(el.id, el) },
      documentElement: { classList: { toggle() {}, contains: () => false } },
      addEventListener() {},
    },
    window: { addEventListener() {}, ...win }, navigator: {},
    cupHTML: () => '<svg/>', cupTint, setMuted() {}, playTap() {}, setTimeout, audioContext() {}, musicPlaying: () => null, showCelebration: async (kind, detail) => { cheers.push({ kind, detail }); }, playScore() {}, playFanfare() {}, playLead() {},
  });
  const source = readFileSync(new URL('../src/ui/app.js', import.meta.url), 'utf8')
    .replace(/^import .*;$/gm, '').replace(/\nrender\(\);\n/, '\n');
  vm.runInContext(source + `
    render = () => {};
    globalThis.uiTest = { actions, act, save, startShake, finishShake, changeCup, cupOf, rollDone, controlsHTML, passOverlay, cupOverlay, setupBody, playersSummaryHTML, scoresOverlay, overOverlay, moveSetupPlayer, setSetup: (players) => { setup.players = players; ui.screen="setup";ui.overlay=null; }, setupState: () => setup, setFixture: (g) => {game=g;ui.screen="game";ui.overlay=null;ui.rolling=true;}, setTable: (t) => { table = t; }, setToy: (t) => { toy = t; }, state: () => ({ game, ui }),
      overlay: (value) => { ui.overlay = value; }, select: (value) => { ui.pending = value; } };
  `, context);
  return { context, storage, elements, cheers, chooseEmoji: emoji => chooseEmoji?.(emoji), ...context.uiTest };
}

test('setup preserves the saved game until replacement is explicitly confirmed', () => {
  const h = loadUI();
  const before = h.storage.get('passandroll.game.v2');
  h.actions.newsetup();
  assert.equal(h.storage.get('passandroll.game.v2'), before);
  h.actions.start();
  assert.equal(h.state().ui.overlay, 'replace');
  assert.equal(h.storage.get('passandroll.game.v2'), before);
  h.actions.resume();
  assert.equal(h.state().game.rollsLeft, 2);
  assert.equal(h.state().ui.screen, 'game');
  h.actions.newsetup();
  h.actions.start();
  h.actions.replace();
  assert.equal(h.state().game.rollsLeft, 3);
  assert.notEqual(h.storage.get('passandroll.game.v2'), before);
});

test('six computers reuse personalities, have distinct names and can change personality', () => {
  const h = loadUI();
  const before = h.storage.get('passandroll.game.v2');
  h.setSetup([]);
  for (let i = 0; i < 7; i++) h.actions.addbot();
  const players = h.setupState().players;
  assert.equal(players.length, 6);
  assert.equal(new Set(players.map(p => p.name)).size, 6);
  assert.equal(new Set(players.map(p => p.bot)).size, 4);
  assert.ok(players.every(p => BOTS[p.bot]));
  const kinds = new Set();
  for (let i = 0; i < 4; i++) {
    h.actions.botkind({ dataset: { i: '5' } });
    kinds.add(h.setupState().players[5].bot);
    assert.equal(new Set(h.setupState().players.map(p => p.name)).size, 6);
  }
  assert.equal(kinds.size, 4);
  assert.equal(h.storage.get('passandroll.game.v2'), before);
});

test('existing v1 and v2 four-player saves retain dice, scores, turn and decorated cups', () => {
  const g = engine.toggleHold(engine.rollDice(engine.createGame({ playerNames: ['A','B','C','D'] }), () => .5), 0);
  g.current = 3; g.round = 4; g.players[1].scores.ones = 3;
  const seats = g.players.map((p, i) => ({ name: p.name, emoji: '🦊', cup: `c${i}` }));
  const cups = Object.fromEntries(seats.map(p => [p.cup, { name: p.name.toLowerCase(), color: 'blue', used: 1, list: [] }]));
  for (const version of ['v1', 'v2']) {
    const key = `passandroll.game.${version}`;
    const value = JSON.stringify(version === 'v1' ? g : { game: g, seats });
    const h = loadUI([[key, value], ['passandroll.cups.v1', JSON.stringify(cups)]]);
    h.setSetup(Array.from({length: 6}, (_, i) => ({name: `New ${i}`, emoji:'🐻'})));
    h.actions.start();
    assert.equal(h.state().ui.overlay, 'replace');
    assert.equal(h.storage.get(key), value);
    h.actions.resume();
    assert.deepEqual(JSON.parse(JSON.stringify(h.state().game)), g);
    assert.equal(h.storage.get('passandroll.cups.v1'), JSON.stringify(cups));
    if (version === 'v2') assert.equal(h.cupOf(3).color, 'blue');
  }
});

test('the circle behind an emoji follows the cup color, at setup and in a game', () => {
  const h = loadUI();
  h.setSetup([{ name: 'Cat', emoji: '🐈' }, { name: 'Wise Owl', emoji: '🦉', bot: 'owl' }]);
  assert.ok(h.setupBody().includes(cupTint('orange')));
  assert.ok(h.setupBody().includes(cupTint('purple')));
  h.changeCup(0, { color: 'black', list: [] });
  assert.ok(h.setupBody().includes(cupTint('black')));
  assert.ok(!h.setupBody().includes(cupTint('orange')));
  h.actions.start(true);
  h.state().ui.screen = 'resume'; // the welcome-back list reads the game, not the setup rows
  h.setupState().players = [{ name: 'Someone', emoji: '🐻' }];
  assert.ok(h.playersSummaryHTML().includes(cupTint('black')));
});

test('six-player overview, cup selector and final standings include every player', () => {
  const h = loadUI();
  const players = Array.from({length: 6}, (_, i) => ({name: `Person ${i + 1}`,emoji:'🦊'}));
  h.setSetup(players);
  h.actions.cup({dataset:{i:'5'}});
  assert.match(h.cupOverlay(), /cup-player-select/);
  assert.match(h.cupOverlay(), /value="5" selected>Person 6/);
  let opener;
  h.elements.get('app').querySelector = selector => { opener = selector; return {focus(){}}; };
  h.act('closeoverlay');
  assert.equal(opener, '[data-action=cup][data-i="5"]');
  const g = engine.createGame({playerNames:players.map(p=>p.name)});
  g.current = 5;
  g.players.forEach((p,i)=>{p.scores.chance=i;});
  h.setFixture(g);
  assert.match(h.playersSummaryHTML(), /Person 6/);
  assert.match(h.playersSummaryHTML(), /Next: Person 1/);
  assert.match(h.playersSummaryHTML(), /Players · 6/);
  for (const p of players) {
    assert.ok(h.scoresOverlay().includes(p.name));
    assert.ok(h.overOverlay().includes(p.name));
  }
  assert.doesNotMatch(h.overOverlay(), /undefined/);
  // Medals for the first three places, then a numbered bobblehead of each player.
  const podium = () => [...h.overOverlay().matchAll(/🥇|🥈|🥉|(\d)th place/gu)].map(m => m[1] ?? m[0]);
  assert.deepEqual(podium(), ['🥇','🥈','🥉','4','5','6']);
  g.players[1].scores.chance = 2; // tied for fourth
  h.setFixture(g);
  assert.deepEqual(podium(), ['🥇','🥈','🥉','4','4','6']);
});

test('paused overlays block holding, selecting and confirming scores', () => {
  const h = loadUI();
  const before = h.storage.get('passandroll.game.v2');
  h.select('chance');
  h.overlay('menu');
  h.actions.hold(0);
  h.actions.tile({ dataset: { cat: 'ones' } });
  h.actions.confirm();
  assert.equal(h.storage.get('passandroll.game.v2'), before);
  assert.equal(h.state().ui.pending, 'chance');
  assert.equal(h.state().game.dice[0].held, false);
});

test('holding Roll takes one roll, however long the cup shakes', async () => {
  const h = loadUI();
  const calls = [];
  h.setTable({ setCupReady() {}, beginShake: () => { calls.push('shake'); }, endShake: async () => { calls.push('pour'); } });
  h.actions.resume();
  h.overlay('menu');
  h.startShake('hold');
  assert.deepEqual(calls, [], 'not while the game is paused');
  h.overlay(null);
  h.startShake('hold');
  h.actions.roll();
  h.startShake('hold');
  assert.equal(h.state().game.rollsLeft, 1);
  assert.equal(h.state().ui.rolling, true);
  h.finishShake();
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(calls, ['shake', 'pour']);
  assert.equal(h.state().ui.rolling, false);
});

test('a cup changed during a game is kept with that player', () => {
  const h = loadUI();
  assert.equal(h.cupOf(0).color, 'orange');
  h.actions.resume();
  assert.equal(h.changeCup(0, { color: 'blue', list: [] }), true);
  assert.equal(h.cupOf(0).color, 'blue');
  const id = JSON.parse(h.storage.get('passandroll.game.v2')).seats[0].cup;
  assert.equal(JSON.parse(h.storage.get('passandroll.cups.v1'))[id].color, 'blue');
  h.context.localStorage.setItem = () => { throw new Error('full'); };
  assert.equal(h.changeCup(0, { color: 'red', list: [] }), false);
  assert.equal(h.cupOf(0).color, 'blue', 'no room: the cup stays as it was');
});

test('unavailable saving and motion show useful recovery messages', () => {
  const h = loadUI();
  h.context.localStorage.setItem = () => { throw new Error('Storage unavailable'); };
  h.save('test', {});
  assert.match(h.elements.get('notice').textContent, /cannot be saved/);
  h.actions.shake({ dataset: { v: 'light' } });
  assert.match(h.elements.get('notice').textContent, /unavailable.*Tap Roll/);
});

test('audit fixtures cannot replace saves on the published game origin', () => {
  const html = readFileSync(new URL('../artifacts/design-audit-2026-12-22/fixtures.html', import.meta.url), 'utf8');
  const source = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^import .*;$/gm, '');
  for (const origin of ['https://bearhenson.github.io', 'http://127.0.0.1:8013']) {
    const button = { dataset: { mode: 'classic' } };
    const storage = new Map([['passandroll.game.v2', 'existing game']]);
    const context = vm.createContext({
      ...engine, ...scoring, document: { querySelectorAll: () => [button] },
      location: { origin }, alert() {},
      localStorage: { setItem: (k, v) => storage.set(k, v), removeItem: (k) => storage.delete(k) },
    });
    vm.runInContext(source, context);
    button.onclick();
    if (origin === 'https://bearhenson.github.io') assert.equal(storage.get('passandroll.game.v2'), 'existing game');
    else assert.equal(JSON.parse(storage.get('passandroll.game.v2')).game.round, 13);
  }
});

test('six-player final-turn fixture only writes to an empty dedicated origin', () => {
  const html = readFileSync(new URL('../artifacts/six-players-2026-12-30/fixtures.html', import.meta.url), 'utf8');
  const source = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^import .*;$/gm, '');
  for (const origin of ['https://bearhenson.github.io', 'http://localhost:8022']) {
    for (const key of [null, 'passandroll.game.v1', 'passandroll.game.v2', 'passandroll.cups.v1', 'passandroll.setup.v1', 'passandroll.setup.v2', 'passandroll.records.v1', 'passandroll.settings.v1']) {
      const storage = new Map(key ? [[key, 'existing data']] : []);
      const before = [...storage];
      const button = {};
      const context = vm.createContext({ ...engine, ...scoring,
        document:{querySelector:()=>button}, location:{origin}, alert(){},
        localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
      });
      vm.runInContext(source,context);button.onclick();
      if(origin==='http://localhost:8022'&&!key) {
        const saved=JSON.parse(storage.get('passandroll.game.v2'));
        assert.equal(saved.game.current,5);assert.equal(saved.game.players.length,6);
      } else assert.deepEqual([...storage],before);
    }
  }
});

test('big roll cues do not change the score and confirmation does not replay them', async () => {
  const h=loadUI();
  let g=engine.createGame({mode:'rainbow'});
  g=engine.rollDice(g,()=>.01);
  h.setFixture(g);
  await h.rollDone();
  assert.deepEqual(h.cheers.map(c=>c.kind),['five','red']);
  assert.equal(h.state().game.players[0].scores.fiveKind,null);
  h.setTable({gather() {}});
  h.select('fiveKind');
  h.actions.confirm();
  assert.equal(h.state().game.players[0].scores.fiveKind,50);
  await new Promise(r=>setTimeout(r,700));
  assert.deepEqual(h.cheers.map(c=>c.kind),['five','red']);
});

test('upper bonus uses actual before and after subtotals, once on confirmation', async () => {
  const h=loadUI();let g=engine.createGame();
  Object.assign(g.players[0].scores,{ones:3,twos:6,threes:12,fours:16,fives:20,fiveKind:0});
  g=engine.rollDice(g,()=>.99);
  h.setFixture(g);
  h.setTable({gather() {}});
  await h.rollDone();
  assert.equal(h.cheers.length,0);
  h.select('sixes');h.actions.confirm();
  await new Promise(r=>setTimeout(r,700));
  assert.equal(h.cheers.length,1);
  assert.equal(h.cheers[0].kind,'bonus');
  assert.equal(h.cheers[0].detail.bonus.before,57);
  assert.equal(h.cheers[0].detail.bonus.total,87);
  assert.equal(scoring.totals(h.state().game.players[0],g.mode).upperBonus,35);
  assert.equal(h.actions.undo,undefined);
});

test('color shape preference defaults off and persists both ways', () => {
  const h=loadUI();
  h.actions.colorshapes();
  assert.equal(JSON.parse(h.storage.get('passandroll.settings.v1')).colorShapes,true);
  h.actions.colorshapes();
  assert.equal(JSON.parse(h.storage.get('passandroll.settings.v1')).colorShapes,false);
});

test("only I've got it! leaves the pass screen, and a double tap neither presses it nor rolls", async () => {
  const h = loadUI();
  h.setTable({ roll: async () => {}, setCupReady() {} });
  h.setSetup([{ name: 'A', emoji: '🦊' }, { name: 'B', emoji: '🐼' }]);
  h.actions.start(true);
  assert.equal(h.state().ui.overlay, 'pass');
  assert.match(h.passOverlay(), /^\s*<div class="pass"(?![^>]*data-action)/);
  assert.equal(h.passOverlay().match(/data-action="unpass"/g).length, 1);
  h.actions.unpass(); // second half of a double tap on the screen before
  assert.equal(h.state().ui.overlay, 'pass');
  await new Promise(done => setTimeout(done, 450));
  h.actions.unpass();
  assert.equal(h.state().ui.overlay, null);
  h.actions.roll(); // second half of a double tap on I've got it!
  assert.equal(h.state().game.rollsLeft, 3);
  await new Promise(done => setTimeout(done, 450));
  h.actions.roll();
  assert.equal(h.state().game.rollsLeft, 2);
});

test('only the handoff offers Decorate my cup and finishing returns to that handoff', async () => {
  const h = loadUI();
  const g = engine.createGame({ mode: 'rainbow', playerNames: ['A','Autumn'] });
  g.current = 1;
  h.setFixture(g);
  await h.rollDone();
  h.overlay('pass');
  assert.match(h.passOverlay(), /I've got it!<\/button>\s*<button[^>]*data-action="cup" data-i="1">Decorate my cup/);
  assert.doesNotMatch(h.controlsHTML(), /data-action="cup"/);
  h.actions.cup({dataset:{i:'1'}});
  assert.equal(h.state().ui.overlay,'cup');
  assert.equal(h.cupOverlay(),'Autumn');
  h.actions.cup({dataset:{i:'0'}});
  assert.equal(h.state().ui.cupFor,1);
  h.actions.closeoverlay();
  assert.equal(h.state().ui.overlay,'pass');
  assert.equal(h.state().game.current,1);
  assert.equal(h.state().game.rollsLeft,3);
  await new Promise(done => setTimeout(done, 450)); // past the double-tap guard
  h.actions.unpass();
  assert.equal(h.state().ui.overlay,null);
  h.overlay('menu');
  h.actions.cup({dataset:{i:'0'}});
  assert.equal(h.state().ui.cupFor,0);
  assert.match(h.cupOverlay(),/cup-tabs/);
  h.actions.closeoverlay();
  assert.equal(h.state().ui.overlay,null);
});

test('the two houses and large straight celebrate only the confirmed score', async () => {
  await Promise.all([
    ['fullHouse','house',[4,4,4,2,2]],
    ['colorFullHouse','colorHouse',[4,4,4,2,2]],
    ['largeStraight','straight',[1,2,3,4,5]],
    ['chance',null,[4,4,4,2,2]],
    ['largeStraight',null,[4,4,4,2,2]],
  ].map(async ([cat,cue,values]) => {
    const h=loadUI();
    const g=engine.createGame({mode:'rainbow'});
    g.rollsLeft=2;
    g.dice=values.map((value,i)=>({value,color:i<3?'red':'blue',held:false}));
    h.setFixture(g); h.setTable({gather(){}});
    await h.rollDone();
    assert.deepEqual(h.cheers,[]);
    h.actions.tile({dataset:{cat}}); h.actions.cancel();
    assert.deepEqual(h.cheers,[]);
    h.actions.tile({dataset:{cat}}); h.actions.confirm(); h.actions.confirm();
    assert.notEqual(h.state().game.players[0].scores[cat],null);
    await new Promise(r=>setTimeout(r,700));
    assert.deepEqual(h.cheers.map(c=>c.kind),cue?[cue]:[]);
  }));
});

test('human avatar selection is independent of cup sticker selection and saves the player choice', () => {
  const h = loadUI(); h.setSetup([{name:'Scott',emoji:'🦊'},{name:'Autumn',emoji:'🐻'}]);
  const oldGame = h.storage.get('passandroll.game.v2');
  const opener = {dataset:{i:'1'},textContent:''};
  assert.equal(h.actions.avatar(opener),'skip-render');
  h.chooseEmoji('🐈‍⬛');
  assert.equal(opener.textContent,'🐈‍⬛');
  assert.equal(h.setupState().players[1].emoji,'🐈‍⬛');
  assert.equal(JSON.parse(h.storage.get('passandroll.setup.v2')).players[1].emoji,'🐈‍⬛');
  assert.equal(h.storage.get('passandroll.game.v2'),oldGame);
  assert.match(h.setupBody(), /data-action="avatar"[^>]*aria-haspopup="dialog"/);
  assert.match(h.setupBody(), /data-action="reorder"/);
  assert.equal(h.actions.emoji(opener),'skip-render');
});

test('reordering moves whole player records, preserves existing game and starts in display order', () => {
  const h=loadUI(); const before=h.storage.get('passandroll.game.v2');
  h.setSetup([{name:'Scott',emoji:'🦊',color:'orange'}, {name:'Autumn',emoji:'🐈‍⬛',color:'blue'}, {name:'Siena',emoji:'🦄',color:'pink'}]);
  assert.equal(h.changeCup(1,{color:'blue',list:[]}),true);
  const cupId=h.setupState().players[1].cup;
  assert.ok(cupId);
  assert.equal(h.moveSetupPlayer(2,0),true);
  assert.deepEqual(Array.from(h.setupState().players,p=>p.name),['Siena','Scott','Autumn']);
  assert.equal(h.setupState().players[0].emoji,'🦄');
  assert.equal(h.setupState().players[0].color,'pink');
  assert.equal(h.setupState().players[2].cup,cupId);
  assert.equal(h.moveSetupPlayer(0,-1),false);
  assert.equal(h.moveSetupPlayer(0,0),false);
  assert.equal(h.storage.get('passandroll.game.v2'),before);
  assert.deepEqual(JSON.parse(h.storage.get('passandroll.setup.v2')).players.map(p=>p.name),['Siena','Scott','Autumn']);
  h.actions.reorder({dataset:{i:'1'}});
  h.actions.moveplayer({dataset:{step:'-1'}});
  assert.deepEqual(Array.from(h.setupState().players,p=>p.name),['Scott','Siena','Autumn']);
  h.actions.start(true);
  assert.deepEqual(Array.from(h.state().game.players,p=>p.name),['Scott','Siena','Autumn']);
  assert.equal(JSON.parse(h.storage.get('passandroll.game.v2')).seats[1].emoji,'🦄');
  assert.equal(JSON.parse(h.storage.get('passandroll.game.v2')).seats[2].cup,cupId);
  assert.equal(h.moveSetupPlayer(0,1),false,'no reorder during live game');
});

const SHAKE_ON = ['passandroll.settings.v1', JSON.stringify({ shake: 'light' })];

test('shaking on the title screen tosses its dice and the logo die, but not with Shake to roll off or a sheet open', () => {
  const run = (settings, overlay = null) => {
    const on = {};
    const h = loadUI(settings, { addEventListener: (type, fn) => { on[type] = fn; } });
    const tosses = [];
    let logo = 0;
    h.elements.get('app').querySelector = () => ({});
    h.actions.logo = () => { logo++; };
    h.setToy({ busy: false, roll(dice, power) { tosses.push({ dice, power }); this.busy = true; } });
    h.overlay(overlay);
    for (let i = 0; i < 2; i++) on.devicemotion({ acceleration: { x: 30, y: 0, z: 0 } });
    return { tosses, logo };
  };
  const { tosses, logo } = run([SHAKE_ON]);
  assert.equal(tosses.length, 1);
  assert.equal(tosses[0].dice.length, 3);
  assert.ok(tosses[0].power > 1);
  assert.equal(logo, 1);
  assert.deepEqual(run([]), { tosses: [], logo: 0 });
  assert.deepEqual(run([SHAKE_ON], 'records'), { tosses: [], logo: 0 });
});

test('motion access is asked for on the first tap only when the device no longer remembers it', async () => {
  const run = async (remembered) => {
    const on = {};
    let calls = 0;
    loadUI([SHAKE_ON], {
      addEventListener: (type, fn, opts) => { if (opts?.once) on[type] = fn; },
      DeviceMotionEvent: { requestPermission: async () => { calls++; if (!remembered && calls === 1) throw Error('needs a tap'); return 'granted'; } },
    });
    await new Promise((resolve) => setImmediate(resolve));
    on.click?.();
    return calls;
  };
  assert.equal(await run(true), 1);
  assert.equal(await run(false), 2);
});

test('sound wakes after an iPhone interrupts it', async () => {
  let resumed = 0;
  globalThis.window = { AudioContext: class { state = 'interrupted'; resume() { resumed++; return Promise.reject(Error('not yet')); } } };
  const { audioContext } = await import('../src/ui/sound.js');
  audioContext();
  delete globalThis.window;
  assert.equal(resumed, 1);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, rollDice, toggleHold, options, scoreCategory, standings, rollCelebrations, scoreCelebration } from '../src/engine/game.js';

// Deterministic "random" numbers: cycles through the given list.
const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };
// rng value that produces face n (1-6): (n - 1) / 6 + a little
const face = (n) => (n - 1) / 6 + 0.01;

test('creates 1 to 6 players, rejects 0 or 7', () => {
  for (let count = 1; count <= 6; count++) {
    assert.equal(createGame({ playerNames: Array.from({ length: count }, (_, i) => `Player ${i}`) }).players.length, count);
  }
  assert.throws(() => createGame({ playerNames: [] }));
  assert.throws(() => createGame({ playerNames: ['A', 'B', 'C', 'D', 'E', 'F', 'G'] }));
});

test('six players finish Classic and Rainbow, including identical Duplicate rolls', () => {
  for (const mode of ['classic', 'rainbow']) for (const duplicate of [false, true]) {
    let g = createGame({ mode, duplicate, playerNames: ['A', 'B', 'C', 'D', 'E', 'F'], rng: () => .42 });
    let first;
    for (let turn = 0; turn < g.rounds * 6; turn++) {
      assert.equal(g.over, false);
      assert.equal(g.current, turn % 6);
      assert.equal(g.round, Math.floor(turn / 6) + 1);
      g = rollDice(g);
      if (g.current === 0) first = g.dice;
      if (duplicate) assert.deepEqual(g.dice, first);
      g = scoreCategory(g, Object.keys(options(g))[0]);
    }
    assert.equal(g.over, true);
    assert.equal(standings(g).length, 6);
    assert.ok(g.players.every(p => Object.values(p.scores).every(v => v !== null)));
  }
});

test('classic has 13 rounds, rainbow has 17', () => {
  assert.equal(createGame({ mode: 'classic' }).rounds, 13);
  assert.equal(createGame({ mode: 'rainbow' }).rounds, 17);
});

test('three rolls per turn, held dice keep their value and color', () => {
  let g = createGame({ mode: 'rainbow' });
  g = rollDice(g, seq(face(6), 0.1));
  const first = g.dice[0];
  g = toggleHold(g, 0);
  g = rollDice(g, seq(face(1), 0.9));
  assert.equal(g.dice[0].value, first.value);
  assert.equal(g.dice[0].color, first.color);
  assert.equal(g.dice[1].value, 1);
  g = rollDice(g);
  assert.equal(g.rollsLeft, 0);
  assert.equal(rollDice(g), g, 'no fourth roll');
});

test('cannot hold before rolling or score before rolling', () => {
  const g = createGame();
  assert.equal(toggleHold(g, 0), g);
  assert.deepEqual(options(g), {});
});

test('turns pass between players and the game ends after the last round', () => {
  let g = createGame({ playerNames: ['A', 'B'] });
  for (let turn = 0; turn < 26; turn++) {
    g = rollDice(g, seq(face(2)));
    const open = Object.keys(options(g));
    assert.ok(open.length > 0);
    assert.equal(g.current, turn % 2);
    g = scoreCategory(g, open[0]);
  }
  assert.equal(g.over, true);
  assert.equal(standings(g).length, 2);
});

test('second 5-of-a-kind earns a 100-point bonus', () => {
  let g = createGame();
  g = rollDice(g, seq(face(3)));
  g = scoreCategory(g, 'fiveKind');
  g = rollDice(g, seq(face(3)));
  assert.deepEqual(options(g), { threes: 15 }); // forced Joker
  g = scoreCategory(g, 'threes');
  assert.equal(g.players[0].fiveKindBonus, 100);
});

test('no bonus if the 5-of-a-kind box holds a zero', () => {
  let g = createGame();
  g = rollDice(g, seq(face(1), face(2), face(3), face(5), face(5)));
  g = scoreCategory(g, 'fiveKind'); // scratch it for 0
  g = rollDice(g, seq(face(3)));
  g = scoreCategory(g, 'threes');
  assert.equal(g.players[0].fiveKindBonus, 0);
});

test('duplicate mode: every player gets the same dice', () => {
  let g = createGame({ playerNames: ['A', 'B'], duplicate: true, rng: () => 0.42 });
  assert.equal(g.duplicate, true);
  // A rolls three times, holding die 0 after the first roll.
  g = rollDice(g);
  const a1 = g.dice.map((d) => d.value);
  g = toggleHold(g, 0);
  g = rollDice(g);
  const a2 = g.dice.map((d) => d.value);
  g = scoreCategory(g, 'chance');
  // B rolls without holding: first roll matches A's first roll exactly.
  g = rollDice(g);
  assert.deepEqual(g.dice.map((d) => d.value), a1);
  // Second roll: the dice B rerolls match what A got on those same dice.
  g = rollDice(g);
  assert.deepEqual(g.dice.slice(1).map((d) => d.value), a2.slice(1));
});

test('duplicate mode: rolls differ from round to round', () => {
  let g = createGame({ playerNames: ['A'], duplicate: true, rng: () => 0.42 });
  const seen = new Set();
  for (let r = 0; r < 6; r++) {
    g = rollDice(g);
    seen.add(g.dice.map((d) => d.value).join(''));
    g = scoreCategory(g, Object.keys(options(g))[0]);
  }
  assert.ok(seen.size >= 5);
});

test('duplicate rainbow: colors match too', () => {
  let g = createGame({ mode: 'rainbow', playerNames: ['A', 'B'], duplicate: true, rng: () => 0.7 });
  g = rollDice(g);
  const a = g.dice.map((d) => d.value + d.color);
  g = scoreCategory(g, 'chance');
  g = rollDice(g);
  assert.deepEqual(g.dice.map((d) => d.value + d.color), a);
});

test('roll celebrations require actual patterns and legal, unfilled scoring boxes', () => {
  const withDice = (values, colors, scores = {}) => {
    const g = createGame({ mode: 'rainbow', playerNames: ['A', 'B'] });
    Object.assign(g.players[0].scores, scores);
    g.dice = [...values].map((value, i) => ({ value: Number(value), color: colors[i], held: false }));
    g.rollsLeft = 2;
    return g;
  };
  assert.deepEqual(rollCelebrations(createGame({ mode: 'rainbow' })), []);
  for (const color of ['red','blue','green']) {
    assert.deepEqual(rollCelebrations(withDice('12345', Array(5).fill(color))), [color]);
    assert.deepEqual(rollCelebrations(withDice('12345', Array(5).fill(color), { [color+'Flush']: 0, largeStraight: 40 })), []);
  }
  assert.deepEqual(rollCelebrations(withDice('66666', Array(5).fill('blue'))), ['five','blue']);
  assert.deepEqual(rollCelebrations(withDice('66666', Array(5).fill('blue'), {fiveKind:50})), [], 'forced upper Joker blocks flush and filled five');
  assert.deepEqual(rollCelebrations(withDice('66666', Array(5).fill('blue'), {fiveKind:50,sixes:30})), ['blue'], 'Joker grants no fictional straight or house');
  assert.deepEqual(rollCelebrations(withDice('44422', ['blue','blue','red','red','red'])), []);
  assert.deepEqual(rollCelebrations(withDice('44422', ['blue','blue','red','red','red'], {fullHouse:25,colorFullHouse:0})), []);
  const g=withDice('66666', Array(5).fill('blue'));
  g.players[1].scores.fiveKind=50;
  assert.deepEqual(rollCelebrations(g), ['five','blue'], 'only current player box matters');
});

test('confirmation cues require the chosen legal, positive, actual pattern', () => {
  const g = createGame({ mode: 'rainbow' });
  g.rollsLeft = 2;
  g.dice = [4,4,4,2,2].map((value,i) => ({ value, color: i < 3 ? 'red' : 'blue', held: false }));
  assert.equal(scoreCelebration(g,'fullHouse'),'house');
  assert.equal(scoreCelebration(g,'colorFullHouse'),'colorHouse');
  assert.equal(scoreCelebration(g,'largeStraight'),null);
  assert.equal(scoreCelebration(g,'chance'),null);
  g.players[0].scores.fullHouse = 25;
  assert.equal(scoreCelebration(g,'fullHouse'),null);
  g.dice = [1,2,3,4,5].map(value => ({ value, color:'blue', held:false }));
  assert.equal(scoreCelebration(g,'largeStraight'),'straight');
  assert.equal(scoreCelebration(g,'blueFlush'),null);
  g.dice = Array.from({length:5}, () => ({value:6,color:'blue',held:false}));
  Object.assign(g.players[0].scores,{fiveKind:50,sixes:30});
  assert.equal(scoreCelebration(g,'largeStraight'),null,'Joker-imputed straight is not an actual straight');
  assert.equal(scoreCelebration(g,'colorFullHouse'),null);
  g.rollsLeft = 3;
  assert.equal(scoreCelebration(g,'largeStraight'),null);
});

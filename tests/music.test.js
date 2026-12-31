import test from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS } from '../src/ui/music.js';

test('the Silly tune has one eight-step line for every bar', () => {
  const { bars, tune, gags } = TRACKS.silly;
  assert.equal(tune.length, bars.length);
  tune.forEach((line, i) => {
    const steps = line.split(' ');
    assert.equal(steps.length, 8, `bar ${i}`);
    assert.ok(steps.every((s) => s === '.' || s === '-' || (+s >= 60 && +s <= 96)), `bar ${i}`);
  });
  for (const [bar, list] of Object.entries(gags)) {
    assert.ok(+bar < bars.length && list.every(([step]) => step < 8), `gag in bar ${bar}`);
  }
});

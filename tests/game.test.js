import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../js/game.js';
import { Card } from '../js/card.js';
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const C = (r, s = 0) => new Card(r, s);
const setup = (h1, h2, pile, pats) => { const g = new Game(seeded(1)); g.players[0].hand = h1; g.players[1].hand = h2; g.pile = pile; g.players[0].pattern = pats[0]; g.players[1].pattern = pats[1]; return g; };

test('deal: 26 each, 52 unique cards, deck empty', () => {
  const g = new Game(seeded(7)); const all = g.all.flatMap(p => p.hand);
  assert.equal(g.all[0].hand.length, 26); assert.equal(g.all[1].hand.length, 26);
  assert.equal(new Set(all.map(String)).size, 52); assert.equal(g.dealer.size(), 0);
});
test('Card.equals compares rank only', () => { assert.ok(C(9, 0).equals(C(9, 3))); assert.ok(!C(9).equals(C(10))); });
test('doubles collects the last 2 cards', () => {
  const g = setup([C(9, 1), C(3)], [C(2)], [C(9)], ['doubles', 'sandwich']); g.step();
  assert.equal(g.pile.length, 0); assert.equal(g.all[0].hand.length, 3);
});
test('sandwich collects the last 3 cards', () => {
  const g = setup([C(4, 1), C(3)], [C(2)], [C(4), C(9)], ['sandwich', 'doubles']); g.step();
  assert.equal(g.pile.length, 0); assert.equal(g.all[0].hand.length, 4);
});
test('topBottom collects the whole pile', () => {
  const g = setup([C(7, 1), C(3)], [C(2)], [C(7), C(5), C(9)], ['topBottom', 'sandwich']); g.step();
  assert.equal(g.pile.length, 0); assert.equal(g.all[0].hand.length, 5);
});
test('face-off success: no collection, challenger plays next', () => {
  const g = setup([C(12), C(5)], [C(3), C(13), C(8)], [], ['sandwich', 'sandwich']); g.step();
  assert.equal(g.pile.length, 3); assert.equal(g.all[1].hand.length, 1); assert.equal(g.p.num, 1);
});
test('face-off failure: challenger collects the pile', () => {
  const g = setup([C(11), C(5)], [C(3), C(8)], [], ['sandwich', 'sandwich']); g.step();
  assert.equal(g.pile.length, 0); assert.equal(g.all[0].hand.length, 3); assert.equal(g.p.num, 1);
});
test('faceSuccess resets: empty-handed responder fails even if flag was stale', () => {
  const g = setup([C(11), C(5)], [], [], ['sandwich', 'sandwich']); g.faceSuccess = true; g.step();
  assert.equal(g.faceSuccess, false); assert.equal(g.all[0].hand.length, 2); assert.equal(g.pile.length, 0);
});
test('full games end with one winner and conserve 52 cards', () => {
  for (let s = 1; s <= 10; s++) {
    const g = new Game(seeded(s)); let n = 0; while (!g.winner && n++ < 100000) g.step();
    assert.ok(g.winner, `seed ${s} did not finish`);
    assert.equal(g.all[0].hand.length + g.all[1].hand.length + g.pile.length, 52);
    assert.equal(g.all.find(p => p.num !== g.winner).hand.length, 0);
  }
});
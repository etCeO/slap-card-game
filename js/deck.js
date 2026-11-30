// Port of Deck.java and Dealer.java. deal() removes a uniformly random card, as in Java.
import { Card } from './card.js';
export class Deck {
  constructor(rng = Math.random) {
    this.rng = rng; this.cards = [];
    for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) this.cards.push(new Card(r, s));
  }
  size() { return this.cards.length; }
  deal() { return this.cards.splice(Math.floor(this.rng() * this.cards.length), 1)[0]; }
}
export class Dealer {
  constructor(rng) { this.deck = new Deck(rng); }
  deals(n) { const a = []; for (let i = 0; i < n; i++) a.push(this.deck.deal()); return a; }
  size() { return this.deck.size(); }
}
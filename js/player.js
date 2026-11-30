// Port of Player.java. hand[0] is the top card.
import { Game } from './game.js';
export class Player {
  constructor(num, hand, pattern) { this.num = num; this.hand = hand; this.pattern = pattern; }
  playCard() { return this.hand.shift(); }
  slaps(pile) { return Game[this.pattern](pile); } // pattern is 'doubles' | 'topBottom' | 'sandwich'
}
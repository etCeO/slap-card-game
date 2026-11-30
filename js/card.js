// Port of Card.java: rank 2-14 (J=11..A=14), suit 0-3. equals() compares RANK ONLY, as in Java.
export const SUITS = ['♥', '♠', '♣', '♦'];
const NAMES = ['HEARTS', 'SPADES', 'CLUBS', 'DIAMONDS'];
const FACE = { 11: 'JACK', 12: 'QUEEN', 13: 'KING', 14: 'ACE' };
export class Card {
  constructor(rank = 14, suit = 1) { this.rank = rank; this.suit = suit; } // default: ACE OF SPADES
  get label() { return { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[this.rank] ?? String(this.rank); }
  equals(o) { return o instanceof Card && this.rank === o.rank; }
  toString() { return `${FACE[this.rank] ?? this.rank} OF ${NAMES[this.suit]}`; }
}
// Port of Game.java. Java's blocking play() loop becomes step(): one loop iteration that
// returns events (replacing System.out.println) for the UI to animate.
// Deviations from Java (agreed): (1) doubles/sandwich collect the last 2/3 cards,
// (2) faceSuccess resets at the start of every face-off. Everything else is unchanged.
import { Dealer } from './deck.js';
import { Player } from './player.js';
const PATTERNS = ['doubles', 'topBottom', 'sandwich'];

export class Game {
  constructor(rng = Math.random) {
    this.rng = rng; this.dealer = new Dealer(rng); this.players = []; this.pile = [];
    this.faceSuccess = false; this.currentPlayer = 0; this.winner = null; this.ev = [];
    for (let k = 1; k <= 2; k++) {
      this.players.push(new Player(k, this.dealer.deals(26), PATTERNS[Math.floor(rng() * 3)]));
    }
    this.all = [...this.players]; // permanent seats; players[] shrinks on elimination
    this.p = this.players[0];     // Java's local `p` in play()
  }
  static topBottom(pile) { return pile.length > 3 && pile[0].equals(pile[pile.length - 1]); }
  static doubles(pile) { return pile.length > 1 && pile[pile.length - 2].equals(pile[pile.length - 1]); }
  static sandwich(pile) { return pile.length > 2 && pile[pile.length - 3].equals(pile[pile.length - 1]); }

  next() { this.currentPlayer = this.currentPlayer < this.players.length - 1 ? this.currentPlayer + 1 : 0; return this.players[this.currentPlayer]; }
  prior() { this.currentPlayer = this.currentPlayer > 0 ? this.currentPlayer - 1 : this.players.length - 1; return this.players[this.currentPlayer]; }
  emit(type, msg, x = {}) {
    this.ev.push({ type, msg, ...x, hands: this.all.map(p => p.hand.length), pile: this.pile.length, top: this.pile.slice(-3) });
  }

  step() {
    this.ev = []; if (this.winner) return this.ev;
    let p = this.p;
    if (p.hand.length === 52 - this.dealer.size()) { p = this.prior(); this.players.splice(this.players.indexOf(p), 1); }
    if (p.hand.length > 0) {
      const a = p.playCard(); this.pile.push(a);
      this.emit('play', `Player ${p.num} puts down the ${a}`, { player: p.num, card: a });
      if (a.rank > 10) {
        this.emit('faceoff', `Player ${p.num} has initiated a FACEOFF!`, { player: p.num });
        this.faceOff(a.rank);
      } else if (p.slaps(this.pile)) {
        this.emit('pattern', "There's a pattern recognized here!", { player: p.num });
        this.addHand();
        this.emit('info', `Player ${p.num} starts the next round...`, { player: p.num });
      } else p = this.next();
    } else {
      this.emit('out', `Player ${p.num} is out of the game!`, { player: p.num });
      const b = this.next(); const i = this.players.indexOf(p); if (i >= 0) this.players.splice(i, 1); p = b;
    }
    this.p = p;
    if (this.players.length < 2) { this.winner = this.players[0].num; this.emit('end', `THE GAME HAS ENDED! Player ${this.winner} wins!`); }
    return this.ev;
  }

  faceOff(rank) {
    const r = rank - 10; this.faceSuccess = false; let p = this.next();
    this.emit('chances', `Player ${p.num} now has ${r} chance(s) to play a face card!`, { player: p.num });
    const n = Math.min(r, p.hand.length);
    for (let i = 0; i < n; i++) {
      const c = p.playCard(); this.pile.push(c);
      this.emit('play', `Player ${p.num} puts down the ${c}`, { player: p.num, card: c });
      if (c.rank > 10) {
        this.emit('success', `Player ${p.num} has succeeded putting down a face card!`, { player: p.num });
        p = this.next(); this.emit('info', `Moving on to Player ${p.num}`, { player: p.num });
        this.faceSuccess = true; break;
      }
    }
    if (!this.faceSuccess) {
      this.emit('fail', `Player ${p.num} has failed to put down a face card :(`, { player: p.num });
      p = this.prior(); p.hand.push(...this.pile); this.pile = [];
      this.emit('collect', `Player ${p.num} now collects all the cards!!!`, { player: p.num });
    }
  }

  addHand() { // random slapper among players whose own pattern matches the pile
    const m = this.players.filter(q => q.slaps(this.pile));
    const s = m[Math.floor(this.rng() * m.length)];
    const k = { topBottom: this.pile.length, doubles: 2, sandwich: 3 }[s.pattern];
    s.hand.push(...this.pile.splice(this.pile.length - k, k));
    this.emit('slap', `Player ${s.num} slaps the ${s.pattern}! ${k} cards added to their hand`, { player: s.num });
  }
}
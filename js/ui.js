import { Game } from './game.js';
import { SUITS } from './card.js';
const $ = s => document.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
let g, run = 0, busy = false; // `run` invalidates pending timers when a new game starts

const view = v => { $('#lobby').hidden = v !== 'lobby'; $('#table').hidden = v === 'lobby'; $('#result').hidden = v !== 'result'; };
function cardEl(c) {
  const e = document.createElement('div');
  e.className = 'card' + ([0, 3].includes(c.suit) ? ' red' : '');
  e.textContent = c.label + SUITS[c.suit]; e.setAttribute('aria-label', String(c)); return e;
}
function render(s) {
  $('#n1').textContent = s.hands[0]; $('#n2').textContent = s.hands[1];
  $('#pile').replaceChildren(...s.top.map(cardEl)); $('#pile').lastChild?.classList.add('in');
  $('#pilecount').textContent = s.pile ? `${s.pile} cards in the pile` : 'The pile is empty';
}
function say(e) {
  const li = document.createElement('li'); li.textContent = e.msg;
  li.className = `p${e.player ?? 0} ${e.type}`; $('#log').prepend(li);
}
function start() {
  run++; busy = false; g = new Game(); $('#log').textContent = '';
  g.all.forEach((p, i) => $(`#pat${i + 1}`).textContent = `Slap pattern: ${p.pattern}`);
  view('table'); render({ hands: g.all.map(p => p.hand.length), pile: 0, top: [] });
  for (const s of document.querySelectorAll('.stack')) { s.classList.remove('deal'); void s.offsetWidth; s.classList.add('deal'); }
  tick();
}
function tick() {
  if (g.winner) return;
  const p = g.p, mine = p.num === 1 && p.hand.length > 0, id = run;
  $('#seat1').classList.toggle('active', p.num === 1); $('#seat2').classList.toggle('active', p.num === 2);
  $('#deck1').disabled = !mine;
  $('#status').textContent = mine ? 'Your turn: click your deck to play the top card.' : `Player ${p.num} is playing…`;
  if (!mine) sleep(900).then(() => id === run && act());
}
async function act() {
  if (busy || g.winner) return; busy = true; const id = run; $('#deck1').disabled = true;
  for (const e of g.step()) { if (id !== run) return; render(e); say(e); await sleep(e.type === 'play' ? 700 : 450); }
  if (id !== run) return; busy = false; g.winner ? finish() : tick();
}
function finish() {
  const w = g.winner; $('#status').textContent = '';
  $('#result h2').textContent = w === 1 ? 'You win!' : `Player ${w} wins`;
  $('#summary').textContent = `Final hands: You ${g.all[0].hand.length}, Player 2 ${g.all[1].hand.length}. Cards left in the pile: ${g.pile.length}.`;
  view('result'); $('#again').focus();
}
$('#start').onclick = start; $('#again').onclick = start;
$('#deck1').onclick = () => { if (g.p.num === 1) act(); };
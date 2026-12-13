// Turns combat events into feel: damage numbers that land when the card arrives, hit flashes and
// shake, Wax and status callouts, honey drops flying from held cards into the comb, theft drops
// flying out of it, and death bursts. Listens on the fight's bus; the rules never wait for it.
import { PAL } from '../render/theme.js';
import { combCellPos } from '../render/honeyComb.js';
import { STATUSES } from '../data/keywords.js';
import { cardName } from '../combat/cardText.js';

export function wireFeedback(scr) {
  const { bus } = scr;
  const at = (target) => scr.fighterAnchor(target);
  bus.on('hit', ({ target, amount, blocked, loss, cause }) => {
    const p = at(target);
    const d = scr.fxDelay;
    scr.later(d, () => {
      if (loss > 0) {
        const big = loss >= 15;
        scr.floats.add(`-${loss}`, p.x + (scr.rand() - 0.5) * 30, p.y - 10, { color: cause === 'venom' ? PAL.venom : '#ffffff', size: big ? 60 : 48, vy: -70, life: 1.1 });
        scr.flashes.flash(target.uid);
        scr.shake.kick(target.isHero ? 9 : big ? 8 : 4);
        scr.particles.burst(p.x, p.y + 20, big ? 22 : 12, { color: target.isHero ? '#ff6a5a' : '#ffe58a', speed: 280, life: 0.55, size: 4 });
        scr.audio.play(target.isHero ? 'hurt' : big ? 'bigHit' : 'hit');
        scr.poses.hurt(target.uid);
      }
      if (blocked > 0) {
        scr.floats.add(`BLOCKED ${blocked}`, p.x, p.y + 30, { color: PAL.block, size: 22, vy: -30, life: 0.9 });
        if (loss === 0) scr.audio.play('block');
      }
      if (amount === 0 && blocked === 0 && loss === 0) scr.floats.add('0', p.x, p.y, { color: PAL.muted, size: 26 });
    });
  });
  bus.on('block', ({ target, n }) => {
    const p = at(target);
    scr.later(scr.fxDelay * 0.5, () => {
      scr.floats.add(`+${n} WAX`, p.x, p.y + 50, { color: PAL.block, size: 26, vy: -40 });
      scr.audio.play('wax');
    });
  });
  bus.on('status', ({ target, id, n }) => {
    const p = at(target);
    const def = STATUSES[id];
    scr.later(scr.fxDelay + 0.08, () => {
      scr.floats.add(`${n > 0 ? '+' : ''}${n} ${def ? def.name.toUpperCase() : id}`, p.x, p.y - 50, { color: def ? def.color : '#fff', size: 22, vy: -30, life: 1.2 });
    });
  });
  bus.on('honey', ({ n, lost, source, card }) => {
    if ((n <= 0 && lost <= 0) || !scr.c) return;
    const from = card && scr.cardAnchor(card.uid) ? scr.cardAnchor(card.uid) : scr.honeySourceAnchor(source);
    const delay = source === 'held' ? scr.heldStagger() : scr.fxDelay;
    for (let i = 0; i < n; i += 1) {
      const cell = combCellPos(Math.min(scr.c.honeyCap - 1, scr.c.honey - n + i), scr.c.honeyCap);
      scr.particles.flyTo(from.x, from.y, cell.x, cell.y, { delay: delay + i * 0.07, life: 0.7 });
    }
    scr.later(delay, () => {
      if (n > 0) scr.floats.add(`+${n} HONEY`, from.x, from.y - 30, { color: PAL.honey, size: source === 'held' ? 30 : 26, vy: -45, life: 1.3 });
      if (lost > 0) scr.floats.add(`${lost} SPILLED (comb full)`, 106, 96, { color: '#ff9a8a', size: 18, vy: -20 });
      scr.audio.play('honey');
    });
    scr.honeyPulse = 1;
  });
  bus.on('honeySpend', ({ n, card }) => {
    if (n <= 0) return;
    scr.floats.add(`-${n} HONEY`, 106, 150, { color: '#ffb36b', size: 26, vy: -30 });
    if (card && card.id === 'mold') scr.floats.add('MOLD ROTS THE COMB', 300, 520, { color: '#c8e08a', size: 24, vy: -30 });
  });
  bus.on('steal', ({ target, n }) => {
    const p = at(target);
    for (let i = 0; i < Math.min(n, 10); i += 1) scr.particles.flyTo(100, 200, p.x, p.y - 20, { delay: i * 0.05, life: 0.6 });
    scr.floats.add(`STOLE ${n} HONEY!`, p.x, p.y - 80, { color: PAL.honey, size: 28, vy: -30, life: 1.5 });
    scr.callout(target, `${target.name} steals ${n} Honey!`);
    scr.audio.play('steal');
  });
  bus.on('recover', ({ target, n }) => {
    const p = at(target);
    scr.floats.add(`+${n} HONEY RECOVERED`, p.x, p.y - 90, { color: PAL.honey, size: 24, vy: -30, life: 1.5 });
  });
  bus.on('curse', ({ target, id, n, to }) => {
    const p = at(target);
    scr.floats.add(`+${n} ${id.toUpperCase()} → ${to.toUpperCase()}`, p.x, p.y - 70, { color: '#c8e08a', size: 22, vy: -30, life: 1.4 });
  });
  bus.on('death', ({ target }) => {
    const p = at(target);
    scr.later(scr.fxDelay + 0.1, () => {
      scr.particles.burst(p.x, p.y, 40, { color: '#ffe58a', speed: 360, life: 1, size: 6, kind: 'petal' });
      scr.audio.play('kill');
      scr.dying.set(target.uid, 0.0001);
    });
  });
  bus.on('flee', ({ target, n }) => {
    scr.callout(target, `${target.name} flees with ${n} Honey!`);
    scr.dying.set(target.uid, 0.0001);
  });
  bus.on('play', ({ card, def }) => {
    scr.audio.play(def.family === 'sting' ? 'sting' : def.family === 'wax' ? 'wax' : 'card');
    scr.lastPlayed = cardName(card);
  });
  bus.on('draw', () => scr.audio.play('draw'));
  bus.on('drones', ({ n }) => scr.floats.add(`+${n} DRONE`, scr.heroX(), 250, { color: '#ffe27a', size: 24, vy: -30 }));
  bus.on('heldCard', ({ card, n }) => {
    if (n === 0) return;
    scr.heldFlash.set(card.uid, 1);
  });
  bus.on('enemyMove', ({ target, name }) => scr.callout(target, name));
  bus.on('shuffle', () => scr.floats.add('RESHUFFLE', 70, 640, { color: PAL.wax, size: 18, vy: -20 }));
}

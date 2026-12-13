// The coach line: one sentence each turn that names the decision the hive's rule is forcing,
// with the numbers. It reads the intents, the comb and the hand; it never plays for you.
import { cardDef, cardName, cardValue, energyCost, honeyCost } from './cardText.js';
import { canPlay } from './combat.js';
import { intentDamage, intentOf } from './enemyMoves.js';
import { forecastHoney } from './honeyRule.js';

function waxFrom(c, card) {
  let wax = 0;
  for (const op of cardDef(card).fx) {
    if (op.op === 'block') wax += op.v !== undefined ? cardValue(card, op.v) : op.n ?? 0;
    if (op.op === 'blockPerHand') wax += cardValue(card, op.v) * (c.piles.hand.length - 1);
  }
  return wax;
}

/** { tone: 'danger' | 'honey' | 'info', text } or null. */
export function coachLine(c) {
  if (c.phase !== 'player' || c.result) return null;
  const alive = c.enemies.filter((e) => e.alive);
  const incoming = alive.reduce((s, e) => s + intentDamage(c, e), 0);
  const net = Math.max(0, incoming - c.hero.block);
  const fc = forecastHoney(c);
  if (net >= c.hero.hp) {
    let best = null;
    for (const card of c.piles.hand) {
      if (!canPlay(c, card).ok) continue;
      const wax = waxFrom(c, card);
      if (wax > 0 && (!best || wax > best.wax)) best = { card, wax };
    }
    if (best) {
      const left = c.hero.hp - Math.max(0, net - best.wax);
      const price = honeyCost(best.card) > 0 ? `Spend ${honeyCost(best.card)} Honey on` : 'Play';
      return { tone: 'danger', text: left > 0 ? `${price} ${cardName(best.card)} (+${best.wax} Wax) → live at ${left} HP` : `Even ${cardName(best.card)} (+${best.wax} Wax) is not enough: kill first` };
    }
    return { tone: 'danger', text: `${net} damage coming, ${c.hero.hp} HP left: no Wax in hand` };
  }
  const thief = alive.find((e) => intentOf(c, e).some((it) => it.kind === 'steal'));
  if (thief && c.honey > 0) {
    const n = intentOf(c, thief).find((it) => it.kind === 'steal').value;
    return { tone: 'honey', text: `${thief.name} will steal ${Math.min(n, c.honey)} Honey: spend it first` };
  }
  const nose = alive.find((e) => e.st.sniff);
  if (nose && c.honey >= 3) return { tone: 'honey', text: `${nose.name} smells ${c.honey} Honey: +${Math.floor(c.honey / 3)} per hit until you spend it` };
  const waiting = c.piles.hand.filter((card) => honeyCost(card) > c.honey);
  if (waiting.length) {
    const card = waiting[0];
    const need = honeyCost(card) - c.honey;
    const ready = fc.banked >= need;
    return { tone: 'honey', text: ready ? `Hold ${fc.cards} → +${fc.banked} Honey: ${cardName(card)} ready next turn` : `${cardName(card)} needs ${need} more Honey` };
  }
  const spare = c.piles.hand.filter((card) => energyCost(card) > c.energy && !cardDef(card).unplayable);
  if (c.energy === 0 && fc.cards > 0) return { tone: 'info', text: `Out of Energy: your ${fc.cards} held cards bank +${fc.banked} Honey` };
  if (spare.length && fc.cards > 0) return { tone: 'info', text: `Holding ${fc.cards} cards banks +${fc.banked} Honey` };
  return null;
}

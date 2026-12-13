// Attack maths and hit resolution: Buzz adds per hit, Sticky cuts 25%, Torn Wings adds 50%,
// Paper Armor caps a hit, the Bear's Honey Nose adds 1 per 3 Honey you bank. Wax soaks first.

/** The damage one hit from `src` to `tgt` will deal before Wax, given a base value. */
export function attackValue(c, src, tgt, base) {
  let amount = base + (src.st.buzz ?? 0);
  if (src.st.sniff && tgt && tgt.isHero) amount += Math.floor(c.honey / 3);
  if (src.st.sticky) amount = Math.floor(amount * 0.75);
  if (tgt && tgt.st.torn) amount = Math.floor(amount * 1.5);
  if (tgt && tgt.st.paper) amount = Math.min(amount, tgt.st.paper);
  return Math.max(0, amount);
}

/** One attack hit: Wax absorbs, the rest is HP. Barbs strike back. Returns HP lost. */
export function hit(c, src, tgt, base) {
  if (!tgt || tgt.hp <= 0) return 0;
  const amount = attackValue(c, src, tgt, base);
  const blocked = Math.min(tgt.block, amount);
  tgt.block -= blocked;
  const loss = Math.min(tgt.hp, amount - blocked);
  tgt.hp -= loss;
  if (src.isHero) c.stats.damageDealt += loss;
  else c.stats.damageTaken += loss;
  c.bus.emit('hit', { src, target: tgt, amount, blocked, loss });
  if (tgt.st.barbs && src.hp > 0 && !src.isDrone) {
    loseHp(c, src, tgt.st.barbs, 'barbs');
  }
  if (tgt.hp <= 0) onDeath(c, tgt);
  return loss;
}

/** HP loss that ignores Wax (Venom, Barbs, card costs). */
export function loseHp(c, tgt, n, cause) {
  if (tgt.hp <= 0 || n <= 0) return 0;
  const loss = Math.min(tgt.hp, n);
  tgt.hp -= loss;
  if (tgt.isHero) c.stats.damageTaken += loss;
  else c.stats.damageDealt += loss;
  c.bus.emit('hit', { src: null, target: tgt, amount: n, blocked: 0, loss, cause });
  if (tgt.hp <= 0) onDeath(c, tgt);
  return loss;
}

function onDeath(c, tgt) {
  if (tgt.isHero) {
    c.result = 'lose';
    c.killedBy = c.lastAttacker ?? 'the climb';
    c.bus.emit('heroDown', {});
    return;
  }
  tgt.alive = false;
  c.stats.kills += 1;
  if (tgt.stolen > 0) {
    c.bus.emit('recover', { target: tgt, n: tgt.stolen });
    c.gainHoney(tgt.stolen, 'recovered');
    tgt.stolen = 0;
  }
  c.bus.emit('death', { target: tgt });
  if (c.enemies.every((e) => !e.alive)) c.result = 'win';
}

// The fight screen: battlefield, foes with intents, the knight, the Honey comb, the hand, the
// Energy orb, piles and the End Turn button. Mouse: click a card (then a foe for targeted
// cards); right click cancels. Keys: 1-9 pick a card, Tab cycles targets, Enter or Space plays,
// E ends the turn, D shows the deck.
import { PAL, FONT_DISPLAY } from '../render/theme.js';
import { text, button, roundRect, panel, wrapLines } from '../render/draw.js';
import { drawBackground } from '../render/background.js';
import { drawHud } from '../render/hud.js';
import { drawCard, CARD_W, CARD_H } from '../render/cardView.js';
import { drawIntents } from '../render/intentView.js';
import { drawFighterPlate } from '../render/fighterView.js';
import { drawHoneyComb } from '../render/honeyComb.js';
import { drawEnergyOrb, drawPile } from '../render/energyOrb.js';
import { drawTooltip } from '../render/tooltip.js';
import { GROUND_Y, HERO_X, enemyX, handPose, cardRect } from '../render/battleLayout.js';
import { drawHero, drawDrone } from '../art/heroArt.js';
import { drawEnemyArt, enemyHeight } from '../art/enemyArt.js';
import { makeFloatText } from '../fx/floatText.js';
import { makeParticles } from '../fx/particles.js';
import { makeShake, makeFlashes } from '../fx/screenShake.js';
import { makePoses } from '../fx/poses.js';
import { approach } from '../core/tween.js';
import { makeBus } from '../core/bus.js';
import { makeRng } from '../core/rng.js';
import { canPlay, playCard, endPlayerTurn, enemyQueue, enemyAct, finishEnemyPhase } from '../combat/combat.js';
import { cardDef, energyCost, honeyCost, needsTarget, cardName } from '../combat/cardText.js';
import { intentOf, intentDamage } from '../combat/enemyMoves.js';
import { forecastHoney, honeyFromCard } from '../combat/honeyRule.js';
import { HIVE_RULE, HONEY_PER_HELD_CARD, KEYWORDS } from '../data/keywords.js';
import { beginFight, settleFight } from '../sim/autoRun.js';
import { wireFeedback } from './combatFeedback.js';
import { coachLine } from '../combat/coach.js';

export function makeCombatScreen(app) {
  const scr = {
    name: 'combat',
    c: null,
    bus: null,
    floats: makeFloatText(),
    particles: null,
    shake: makeShake(),
    flashes: makeFlashes(),
    poses: makePoses(),
    rand: Math.random,
    dying: new Map(),
    ghost: new Map(),
    layout: new Map(),
    heldFlash: new Map(),
    timers: [],
    callouts: [],
    selected: null,
    hover: null,
    targetIdx: 0,
    fxDelay: 0,
    shownHoney: 0,
    honeyPulse: 0,
    banner: null,
    enemySteps: null,
    endTimer: 0,
    heldCount: 0,
    t: 0,
    audio: app.audio,
    lastPlayed: null,
    energyFlash: 0,
  };

  scr.later = (delay, fn) => {
    if (delay <= 0) fn();
    else scr.timers.push({ t: delay, fn });
  };
  scr.heroX = () => HERO_X;
  scr.livingEnemies = () => scr.c.enemies.filter((e) => e.alive || scr.dying.has(e.uid));
  scr.enemyPos = (e) => {
    const shown = scr.c.enemies.filter((x) => x.alive || scr.dying.has(x.uid) || x === e);
    const i = shown.indexOf(e);
    return { x: enemyX(i, shown.length), y: GROUND_Y };
  };
  scr.fighterAnchor = (f) => {
    if (!f || f.isHero) return { x: HERO_X, y: GROUND_Y - 110 };
    const p = scr.enemyPos(f);
    return { x: p.x, y: p.y - enemyHeight(f.def.art, f.def.size) * 0.55 };
  };
  scr.cardAnchor = (uid) => {
    const pose = scr.layout.get(uid);
    return pose ? { x: pose.x, y: pose.y - 40 } : null;
  };
  scr.honeySourceAnchor = (source) => (source === 'held' ? { x: 640, y: 650 } : { x: HERO_X, y: GROUND_Y - 140 });
  scr.heldStagger = () => {
    scr.heldCount += 1;
    return 0.12 + scr.heldCount * 0.16;
  };
  scr.callout = (f, str) => {
    const p = scr.fighterAnchor(f);
    scr.callouts.push({ x: p.x, y: f.isHero ? p.y - 140 : p.y - enemyHeight(f.def.art, f.def.size) * 0.5 - 70, str, t: 0, life: 1.6 });
  };

  /** Start a fight for the run's current room (or use a prepared combat, for the scenes). */
  scr.enter = ({ type, combat = null, seed = 1 }) => {
    scr.bus = combat ? combat.bus : makeBus();
    scr.particles = makeParticles(makeRng(seed + 99).next);
    scr.rand = makeRng(seed + 7).next;
    scr.floats.clear();
    scr.dying.clear();
    scr.ghost.clear();
    scr.layout.clear();
    scr.heldFlash.clear();
    scr.timers = [];
    scr.callouts = [];
    scr.selected = null;
    scr.enemySteps = null;
    scr.endTimer = 0;
    scr.c = combat ?? beginFight(app.run, type, scr.bus);
    wireFeedback(scr);
    scr.shownHoney = scr.c.honey;
    scr.banner = { str: scr.c.kind === 'boss' ? 'BOSS FIGHT' : scr.c.kind === 'elite' ? 'ELITE FIGHT' : 'YOUR TURN', t: 0 };
    for (const card of scr.c.piles.hand) scr.layout.set(card.uid, { x: 70, y: 720, angle: 0, scale: 0.3 });
    app.audio.music(scr.c.kind === 'boss' ? 'boss' : 'fight');
  };

  scr.selectedCard = () => scr.c.piles.hand.find((x) => x.uid === scr.selected) ?? null;

  scr.tryPlay = (card, target) => {
    const check = canPlay(scr.c, card);
    if (!check.ok) {
      scr.floats.add(check.reason.toUpperCase(), 640, 520, { color: '#ff8a7a', size: 26, vy: -20 });
      if (check.reason.includes('Energy')) scr.energyFlash = 1;
      app.audio.play('deny');
      return false;
    }
    const from = scr.layout.get(card.uid);
    const to = target ? scr.fighterAnchor(target) : { x: 640, y: 330 };
    scr.flying = { card, x: from ? from.x : 640, y: from ? from.y : 700, tx: to.x, ty: to.y, t: 0 };
    scr.fxDelay = 0.2;
    if (cardDef(card).family === 'sting') scr.poses.lunge('hero');
    playCard(scr.c, card.uid, target ? target.uid : null);
    scr.fxDelay = 0;
    scr.selected = null;
    return true;
  };

  scr.endTurn = () => {
    if (scr.c.phase !== 'player' || scr.c.result || scr.enemySteps) return;
    scr.heldCount = 0;
    scr.selected = null;
    // held cards fly to the discard after flashing their Honey
    for (const card of scr.c.piles.hand) {
      const pose = scr.layout.get(card.uid);
      if (pose && !cardDef(card).keep) scr.discarding.push({ card, x: pose.x, y: pose.y, angle: pose.angle, t: -0.35 - scr.discarding.length * 0.08, yield: honeyFromCard(scr.c, card) });
    }
    endPlayerTurn(scr.c);
    app.audio.play('endTurn');
    if (scr.c.result) return;
    scr.enemySteps = { queue: enemyQueue(scr.c), wait: 0.9 };
    scr.banner = { str: "FOES' TURN", t: 0 };
  };
  scr.discarding = [];

  scr.update = (dt) => {
    scr.t += dt;
    const c = scr.c;
    for (let i = scr.timers.length - 1; i >= 0; i -= 1) {
      scr.timers[i].t -= dt;
      if (scr.timers[i].t <= 0) {
        const fn = scr.timers[i].fn;
        scr.timers.splice(i, 1);
        fn();
      }
    }
    scr.floats.update(dt);
    scr.particles.update(dt);
    scr.shake.update(dt);
    scr.flashes.update(dt);
    scr.poses.update(dt);
    scr.honeyPulse = Math.max(0, scr.honeyPulse - dt * 1.5);
    scr.energyFlash = Math.max(0, scr.energyFlash - dt * 2);
    scr.shownHoney = approach(scr.shownHoney, c.honey, 4, dt);
    if (Math.abs(scr.shownHoney - c.honey) < 0.05) scr.shownHoney = c.honey;
    for (const [uid, v] of scr.dying) scr.dying.set(uid, v + dt);
    for (const [uid] of scr.dying) if (scr.dying.get(uid) > 0.8) scr.dying.delete(uid);
    for (const [uid, v] of scr.heldFlash) if (v - dt <= 0) scr.heldFlash.delete(uid); else scr.heldFlash.set(uid, v - dt);
    for (const f of [c.hero, ...c.enemies]) {
      const g = scr.ghost.get(f.uid) ?? f.hp;
      scr.ghost.set(f.uid, g > f.hp ? Math.max(f.hp, g - dt * 40) : f.hp);
    }
    scr.callouts = scr.callouts.filter((co) => (co.t += dt) < co.life);
    if (scr.banner) {
      scr.banner.t += dt;
      if (scr.banner.t > 1.1) scr.banner = null;
    }
    if (scr.flying) {
      scr.flying.t += dt;
      if (scr.flying.t > 0.3) scr.flying = null;
    }
    for (let i = scr.discarding.length - 1; i >= 0; i -= 1) {
      const d = scr.discarding[i];
      d.t += dt;
      if (d.t > 0.45) scr.discarding.splice(i, 1);
    }
    // hand layout
    const hand = c.piles.hand;
    hand.forEach((card, i) => {
      const target = handPose(i, hand.length, scr.hover === card.uid || scr.selected === card.uid);
      if (scr.selected === card.uid) target.y -= 20;
      const cur = scr.layout.get(card.uid) ?? { x: 70, y: 720, angle: 0, scale: 0.3 };
      cur.x = approach(cur.x, target.x, 14, dt);
      cur.y = approach(cur.y, target.y, 14, dt);
      cur.angle = approach(cur.angle, target.angle, 14, dt);
      cur.scale = approach(cur.scale, target.scale, 16, dt);
      scr.layout.set(card.uid, cur);
    });
    // foes act one by one
    if (scr.enemySteps) {
      scr.enemySteps.wait -= dt;
      if (scr.enemySteps.wait <= 0) {
        const uid = scr.enemySteps.queue.shift();
        if (uid) {
          const e = c.enemies.find((x) => x.uid === uid);
          if (e && e.alive) {
            const attacks = intentOf(c, e).some((it) => it.kind === 'attack');
            if (attacks) scr.poses.lunge(uid);
            scr.fxDelay = 0.12;
            enemyAct(c, uid);
            scr.fxDelay = 0;
          }
          scr.enemySteps.wait = 0.75;
        } else {
          scr.enemySteps = null;
          if (!c.result) {
            finishEnemyPhase(c);
            for (const card of c.piles.hand) if (!scr.layout.has(card.uid)) scr.layout.set(card.uid, { x: 70, y: 720, angle: 0, scale: 0.3 });
            scr.banner = { str: `TURN ${c.turn}`, t: 0 };
          }
        }
      }
    }
    for (const card of c.piles.hand) if (!scr.layout.has(card.uid)) scr.layout.set(card.uid, { x: 70, y: 720, angle: 0, scale: 0.3 });
    if (c.result && !scr.endTimer) scr.endTimer = 0.0001;
    if (scr.endTimer) {
      scr.endTimer += dt;
      if (scr.endTimer > 1.5 && !app.frozen) scr.finish();
    }
  };

  scr.finish = () => {
    const c = scr.c;
    settleFight(app.run, c);
    if (c.result === 'win') {
      app.audio.play('victory');
      app.go('reward', { kind: c.kind, combat: c });
    } else app.go('end', {});
  };

  function handleInput(input) {
    const c = scr.c;
    if (c.result || scr.enemySteps || c.phase !== 'player') return;
    const hand = c.piles.hand;
    // hover: topmost card under the pointer
    scr.hover = null;
    for (let i = hand.length - 1; i >= 0; i -= 1) {
      const pose = scr.layout.get(hand[i].uid);
      if (!pose) continue;
      const r = cardRect({ ...pose, scale: Math.max(pose.scale, 1) });
      if (input.over(r.x, r.y, r.w, r.h)) {
        scr.hover = hand[i].uid;
        input.cursor = 'pointer';
        break;
      }
    }
    const alive = c.enemies.filter((e) => e.alive);
    let enemyUnder = null;
    for (const e of alive) {
      const p = scr.enemyPos(e);
      const h = enemyHeight(e.def.art, e.def.size);
      if (input.over(p.x - 90, p.y - h - 20, 180, h + 60)) enemyUnder = e;
    }
    const sel = scr.selectedCard();
    if (input.clicked) {
      if (scr.hover && (!sel || scr.hover !== sel.uid)) {
        const card = hand.find((x) => x.uid === scr.hover);
        if (needsTarget(card)) {
          if (canPlay(c, card).ok) {
            scr.selected = card.uid;
            scr.targetIdx = 0;
            app.audio.play('pick');
          } else scr.tryPlay(card, null);
        } else scr.tryPlay(card, null);
      } else if (sel && enemyUnder) scr.tryPlay(sel, enemyUnder);
      else if (sel && !scr.hover) scr.selected = null;
    }
    if (input.rightClicked || input.pressed('Escape')) scr.selected = null;
    for (let k = 1; k <= 9; k += 1) {
      if (input.pressed(String(k)) && hand[k - 1]) {
        const card = hand[k - 1];
        if (needsTarget(card) && canPlay(c, card).ok) {
          scr.selected = card.uid;
          scr.targetIdx = 0;
        } else scr.tryPlay(card, null);
      }
    }
    if (sel && input.pressed('Tab')) scr.targetIdx = (scr.targetIdx + 1) % Math.max(1, alive.length);
    if (sel && (input.pressed('Enter') || input.pressed(' '))) scr.tryPlay(sel, alive[scr.targetIdx % alive.length]);
    if (!sel && input.pressed('e')) scr.endTurn();
  }

  scr.draw = (ctx, input) => {
    const c = scr.c;
    const t = scr.t;
    ctx.save();
    scr.shake.apply(ctx, t);
    drawBackground(ctx, app.run.act);
    // foes
    const sel = scr.selectedCard();
    const alive = c.enemies.filter((e) => e.alive);
    let tipRequest = null;
    const shown = c.enemies.filter((e) => e.alive || scr.dying.has(e.uid));
    const targeted = sel ? (input && alive.find((e) => {
      const p = scr.enemyPos(e);
      const h = enemyHeight(e.def.art, e.def.size);
      return input.over(p.x - 90, p.y - h - 20, 180, h + 60);
    })) ?? alive[scr.targetIdx % Math.max(1, alive.length)] : null;
    for (const e of shown) {
      const p = scr.enemyPos(e);
      const fade = scr.dying.has(e.uid) ? Math.max(0, 1 - scr.dying.get(e.uid) / 0.8) : 1;
      ctx.save();
      ctx.globalAlpha = fade;
      if (targeted === e) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 4, 100, 22, 0, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffd84a';
        ctx.lineWidth = 4;
        ctx.setLineDash([12, 8]);
        ctx.lineDashOffset = -t * 40;
        ctx.stroke();
        ctx.restore();
      }
      if (scr.flashes.level(e.uid) > 0) ctx.filter = 'brightness(1.7)';
      drawEnemyArt(ctx, e.def.art, p.x, p.y, e.def.size, t, { lunge: scr.poses.get(e.uid, 'lunge'), hurt: scr.poses.get(e.uid, 'hurt') });
      ctx.filter = 'none';
      ctx.restore();
      if (!e.alive) continue;
      const h = enemyHeight(e.def.art, e.def.size);
      const its = intentOf(c, e);
      const iy = Math.max(130, p.y - h - 52);
      drawIntents(ctx, its, e.def.moves[e.moveKey].name, p.x, iy, t);
      const rule = ruleNote(c, e);
      if (rule) text(ctx, rule, p.x, iy + 62, { size: 14, align: 'center', color: PAL.honey, strokeWidth: 4 });
      const chips = drawFighterPlate(ctx, e, p.x, p.y + 30, 150, { ghostHp: scr.ghost.get(e.uid), name: e.name, nameSize: 18 });
      if (e.def.elite || e.def.boss) text(ctx, e.def.boss ? `BOSS · ${e.title}` : `ELITE · ${e.title}`, p.x, p.y + 4, { size: 13, align: 'center', color: e.def.boss ? '#ff7b5c' : '#ffb36b', strokeWidth: 4 });
      if (input) for (const r of chips) if (input.over(r.x, r.y, r.w, r.h)) tipRequest = { x: r.x + r.w / 2, y: r.y + 26, title: `${r.status.def.name} ${r.status.n}`, body: r.status.def.text };
      if (input && input.over(p.x - 80, Math.max(130, p.y - h - 52) - 28, 160, 56)) {
        const move = e.def.moves[e.moveKey];
        tipRequest = { x: p.x, y: Math.max(130, p.y - h - 52) + 40, title: `${e.name}: ${move.name}`, body: describeIntent(its) };
      }
    }
    // knight and drones
    drawHero(ctx, HERO_X, GROUND_Y, 1, t, { lunge: scr.poses.get('hero', 'lunge'), hurt: scr.poses.get('hero', 'hurt'), guard: c.hero.block > 0 ? 1 : 0 });
    for (let i = 0; i < c.drones; i += 1) {
      const a = t * 1.6 + (i * Math.PI * 2) / Math.max(1, c.drones);
      drawDrone(ctx, HERO_X + Math.cos(a) * 120, GROUND_Y - 150 + Math.sin(a) * 40, 1.2, t + i);
    }
    const heroChips = drawFighterPlate(ctx, c.hero, HERO_X, GROUND_Y + 30, 190, { ghostHp: scr.ghost.get('hero'), name: 'BOMBELLE', nameSize: 18 });
    if (input) for (const r of heroChips) if (input.over(r.x, r.y, r.w, r.h)) tipRequest = { x: r.x + r.w / 2, y: r.y + 26, title: `${r.status.def.name} ${r.status.n}`, body: r.status.def.text };
    // incoming danger line and the coach's one sentence, above the knight
    const incoming = alive.reduce((s, e) => s + intentDamage(c, e), 0);
    const coach = coachLine(c);
    if ((incoming > 0 || coach) && c.phase === 'player' && !c.result) {
      const net = Math.max(0, incoming - c.hero.block);
      const lethal = net >= c.hero.hp;
      const w = 316;
      const cx = 372;
      const top = GROUND_Y - 336;
      ctx.save();
      ctx.font = 'bold 16px sans-serif';
      const lines = coach ? wrapLines(ctx, coach.text, w - 24).slice(0, 2) : [];
      ctx.restore();
      roundRect(ctx, cx - w / 2, top, w, 36 + lines.length * 20, 10);
      ctx.fillStyle = lethal ? 'rgba(150,18,8,0.92)' : 'rgba(40,16,4,0.9)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = lethal ? '#ff4b3a' : PAL.amber;
      ctx.stroke();
      text(ctx, incoming > 0 ? (lethal ? `INCOMING ${incoming} · LETHAL!` : `INCOMING ${incoming} · TAKE ${net}`) : 'NO ATTACK COMING', cx, top + 25, { size: 20, align: 'center', color: lethal ? '#ffffff' : net > 0 ? '#ffb0a0' : '#9dff7a', strokeWidth: 4 });
      lines.forEach((line, k) => text(ctx, line, cx, top + 48 + k * 20, { size: 16, align: 'center', color: coach.tone === 'danger' ? '#ffe08a' : coach.tone === 'honey' ? PAL.honey : PAL.wax, strokeWidth: 4 }));
    }
    ctx.restore();
    // callouts
    for (const co of scr.callouts) {
      const a = co.t < 0.15 ? co.t / 0.15 : co.t > co.life - 0.3 ? (co.life - co.t) / 0.3 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.font = 'bold 18px sans-serif';
      const w = ctx.measureText(co.str).width + 28;
      roundRect(ctx, co.x - w / 2, co.y - 22, w, 36, 12);
      ctx.fillStyle = PAL.cream;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = PAL.ink;
      ctx.stroke();
      ctx.restore();
      text(ctx, co.str, co.x, co.y + 2, { size: 18, align: 'center', baseline: 'middle', color: PAL.ink, stroke: null, alpha: Math.max(0, a) });
    }
    // HUD
    const hud = drawHud(ctx, input, app.run, { hp: c.hero.hp, t });
    if (hud.deck) app.openDeck(c);
    if (hud.map) app.openMap();
    if (hud.charmHover) tipRequest = { x: hud.charmHover.x, y: hud.charmHover.y, title: hud.charmHover.charm.name, body: hud.charmHover.charm.text };
    // the rule, named on screen
    roundRect(ctx, 400, 62, 480, 32, 16);
    ctx.fillStyle = 'rgba(28,14,4,0.88)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = PAL.honey;
    ctx.stroke();
    text(ctx, `THE HIVE'S RULE: ${HIVE_RULE} (+${HONEY_PER_HELD_CARD} EACH)`, 640, 84, { size: 16, align: 'center', color: PAL.honey, strokeWidth: 4, maxWidth: 460 });
    // comb
    const fc = c.phase === 'player' && !c.result ? forecastHoney(c) : null;
    const sweetNeeds = c.piles.hand.map(honeyCost).filter((n) => n > 0);
    drawHoneyComb(ctx, { honey: c.honey, shown: scr.shownHoney, cap: c.honeyCap, forecast: fc, sweetNeeds, t, pulse: scr.honeyPulse });
    // energy and piles
    drawEnergyOrb(ctx, 92, 630, c.energy, c.turnEnergy ?? c.maxEnergy, t, scr.energyFlash);
    drawPile(ctx, 18, 696, c.piles.draw.length, 'DRAW', PAL.wax);
    drawPile(ctx, 1206, 696, c.piles.discard.length, 'DISCARD', PAL.wax);
    if (c.piles.faded.length) text(ctx, `FADED ${c.piles.faded.length}`, 1232, 690, { size: 13, align: 'center', color: PAL.muted, stroke: null });
    // end turn
    const canAct = c.phase === 'player' && !c.result && !scr.enemySteps;
    const noMoves = canAct && c.piles.hand.every((card) => !canPlay(c, card).ok);
    if (button(ctx, input, 1056, 592, 196, 60, 'END TURN', { size: 26, color: PAL.amber, enabled: canAct, pulse: noMoves ? (Math.sin(t * 5) + 1) / 2 : 0, hotkey: 'E' })) scr.endTurn();
    if (fc) text(ctx, fc.banked >= 0 ? `+${fc.banked} HONEY from ${fc.cards} held` : `${fc.banked} HONEY (mold)`, 1154, 674, { size: 16, align: 'center', color: PAL.honey, strokeWidth: 4 });
    // discards flying out at end of turn
    for (const d of scr.discarding) {
      if (d.t < 0) {
        drawCard(ctx, d.card, d.x - CARD_W / 2, d.y - CARD_H / 2, 1, { angle: d.angle, honeyYield: d.yield, selected: true });
        continue;
      }
      const k = d.t / 0.45;
      const x = d.x + (1230 - d.x) * k;
      const y = d.y + (740 - d.y) * k - Math.sin(k * Math.PI) * 80;
      drawCard(ctx, d.card, x - CARD_W * 0.5 * (1 - k * 0.7), y - CARD_H * 0.5 * (1 - k * 0.7), 1 - k * 0.7, { angle: d.angle + k * 1.2 });
    }
    // hand
    const hand = c.piles.hand;
    const order = hand.filter((x) => x.uid !== scr.hover && x.uid !== scr.selected);
    for (const card of hand) if (card.uid === scr.selected || card.uid === scr.hover) order.push(card);
    for (const card of order) {
      const pose = scr.layout.get(card.uid);
      if (!pose) continue;
      const ok = canPlay(c, card).ok;
      const r = cardRect(pose);
      drawCard(ctx, card, r.x, r.y, pose.scale, {
        angle: pose.angle,
        playable: ok && canAct,
        selected: card.uid === scr.selected,
        honeyYield: honeyFromCard(c, card),
        energyShort: energyCost(card) > c.energy,
        honeyShort: honeyCost(card) > c.honey,
        dim: !ok && canAct && card.uid !== scr.hover,
      });
      const idx = hand.indexOf(card);
      if (idx < 9 && pose.scale <= 1.05) text(ctx, String(idx + 1), pose.x, r.y - 6, { size: 14, align: 'center', color: PAL.muted, strokeWidth: 3 });
    }
    // targeting arrow
    if (sel && input) {
      const pose = scr.layout.get(sel.uid);
      const tx = targeted ? scr.fighterAnchor(targeted).x : input.x;
      const ty = targeted ? scr.fighterAnchor(targeted).y : input.y;
      drawArrow(ctx, pose.x, pose.y - 120, tx, ty, t);
    }
    // the card in flight
    if (scr.flying) {
      const f = scr.flying;
      const k = Math.min(1, f.t / 0.22);
      const x = f.x + (f.tx - f.x) * k;
      const y = f.y + (f.ty - f.y) * k - Math.sin(k * Math.PI) * 60;
      for (let i = 1; i <= 5; i += 1) {
        ctx.beginPath();
        ctx.arc(x - (f.tx - f.x) * 0.04 * i, y - (f.ty - f.y) * 0.04 * i, 16 - i * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,216,102,${0.5 - i * 0.08})`;
        ctx.fill();
      }
      drawCard(ctx, f.card, x - CARD_W * 0.35, y - CARD_H * 0.35, 0.7 * (1 - k * 0.4), { angle: k * 0.6 });
    }
    scr.particles.draw(ctx);
    scr.floats.draw(ctx);
    if (scr.banner) {
      const b = scr.banner;
      const a = b.t < 0.2 ? b.t / 0.2 : b.t > 0.8 ? Math.max(0, (1.1 - b.t) / 0.3) : 1;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(20,10,3,0.7)';
      ctx.fillRect(380, 290, 520, 64);
      ctx.restore();
      text(ctx, b.str, 640, 336, { size: 42, align: 'center', color: PAL.honey, family: FONT_DISPLAY, strokeWidth: 7, alpha: a });
    }
    if (tipRequest && !scr.enemySteps) drawTooltip(ctx, tipRequest.x, tipRequest.y, tipRequest.title, tipRequest.body);
    else if (scr.hover && input) {
      const card = hand.find((x) => x.uid === scr.hover);
      if (card) drawCardKeywords(ctx, card, scr.layout.get(card.uid));
    }
    if (input) handleInput(input);
  };

  return scr;
}

/** One line under a foe's intent when its power bends the hive's rule. */
function ruleNote(c, e) {
  if (e.st.sniff) return `HONEY NOSE: +${Math.floor(c.honey / 3)} per hit (your ${c.honey} Honey)`;
  if (e.st.watchful) return c.stungThisTurn ? 'WATCHFUL: already +1 Buzz this turn' : 'WATCHFUL: your 1st STING gives it +1 Buzz';
  if (e.st.thief && e.stolen > 0) return `THIEF: holds ${e.stolen} of your Honey`;
  if (e.stolen > 0) return `HOLDS ${e.stolen} STOLEN HONEY (kill to recover)`;
  if (e.st.paper) return `PAPER ARMOR: max ${e.st.paper}/hit`;
  return null;
}

function describeIntent(its) {
  return its.map((it) => {
    if (it.kind === 'attack') return `Attack for ${it.value}${it.hits > 1 ? ` × ${it.hits}` : ''}.`;
    if (it.kind === 'defend') return `Gain ${it.value} Wax.`;
    if (it.kind === 'buff') return `Strengthen (${it.status ?? 'heal'} ${it.value}).`;
    if (it.kind === 'debuff') return `Weaken you (${it.status} ${it.value}).`;
    if (it.kind === 'steal') return `Steal up to ${it.value} Honey from your comb.`;
    if (it.kind === 'curse') return `Push ${it.value} ${it.id} card(s) into your deck.`;
    if (it.kind === 'summon') return 'Call more foes.';
    return '';
  }).join(' ');
}

function drawCardKeywords(ctx, card, pose) {
  if (!pose) return;
  const def = cardDef(card);
  const tips = [];
  if (honeyCost(card) > 0) tips.push(KEYWORDS.sweet);
  if (def.keep) tips.push(KEYWORDS.keep);
  if (def.fade) tips.push(KEYWORDS.fade);
  if (def.ferment && def.id !== 'mold') tips.push(KEYWORDS.ferment);
  if (def.fx.some((op) => op.op === 'drone' || op.op === 'droneVolley')) tips.push(KEYWORDS.drone);
  if (def.fx.some((op) => op.op === 'block')) tips.push(KEYWORDS.wax);
  if (!tips.length) return;
  const r = cardRect(pose);
  const x = r.x + r.w + 140 > 1280 ? r.x - 140 : r.x + r.w + 140;
  let y = r.y;
  for (const k of tips.slice(0, 3)) {
    drawTooltip(ctx, x, y, k.name, k.text, { width: 250 });
    y += 92;
  }
  void cardName;
  void panel;
}

function drawArrow(ctx, x0, y0, x1, y1, t) {
  const mx = (x0 + x1) / 2;
  const my = Math.min(y0, y1) - 120;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i <= 14; i += 1) {
    const k = i / 14;
    const x = (1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * mx + k * k * x1;
    const y = (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * my + k * k * y1;
    ctx.beginPath();
    ctx.arc(x, y, 4 + k * 6 + Math.sin(t * 10 - i) * 1.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd84a';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1b0f06';
    ctx.stroke();
  }
  ctx.restore();
}

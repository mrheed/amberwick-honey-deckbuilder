// Every card in Amberwick, as data. A card lists its Energy cost, its Honey cost (Sweet cards),
// its values [base, upgraded] and the effect ops the resolver runs (combat/effects.js).
// `ferment` is the extra Honey it makes when it is NOT played: the hive's one rule priced on a card.

/** Families: sting (attack), wax (defence), dance (draw, energy, honey), royal (lasting powers), mold (junk). */
export const CARDS = {
  // ---- starter deck ----
  jab: { name: 'Stinger Jab', family: 'sting', rarity: 'starter', cost: 1, target: 'enemy', vals: [[6, 9]], text: 'Deal {0} damage.', fx: [{ op: 'dmg', v: 0 }], art: 'stinger' },
  shield: { name: 'Wax Shield', family: 'wax', rarity: 'starter', cost: 1, vals: [[5, 8]], text: 'Gain {0} Wax.', fx: [{ op: 'block', v: 0 }], art: 'shield' },
  lance: { name: 'Honey Lance', family: 'sting', rarity: 'starter', cost: 1, honey: 4, target: 'enemy', vals: [[14, 19]], text: 'Sweet. Deal {0} damage.', fx: [{ op: 'dmg', v: 0 }], art: 'lance' },
  waggle: { name: 'Waggle Step', family: 'dance', rarity: 'starter', cost: 0, ferment: [2, 3], vals: [[1, 2]], text: 'Draw {0} card(s).\nFerment +{f}.', fx: [{ op: 'draw', v: 0 }], art: 'waggle' },

  // ---- common: sting ----
  doublePrick: { name: 'Double Prick', family: 'sting', rarity: 'common', cost: 1, target: 'enemy', vals: [[4, 6]], text: 'Deal {0} damage twice.', fx: [{ op: 'dmg', v: 0, hits: 2 }], art: 'twin' },
  pollenBurst: { name: 'Pollen Burst', family: 'sting', rarity: 'common', cost: 2, target: 'all', vals: [[9, 12]], text: 'Deal {0} damage to ALL foes.', fx: [{ op: 'dmgAll', v: 0 }], art: 'burst' },
  barbedStab: { name: 'Barbed Stab', family: 'sting', rarity: 'common', cost: 1, target: 'enemy', vals: [[6, 8], [2, 3]], text: 'Deal {0} damage.\nApply {1} Venom.', fx: [{ op: 'dmg', v: 0 }, { op: 'status', s: 'venom', v: 1, to: 'target' }], art: 'barb' },
  wingClip: { name: 'Wing Clip', family: 'sting', rarity: 'common', cost: 1, target: 'enemy', vals: [[8, 10], [1, 2]], text: 'Deal {0} damage.\nApply {1} Torn Wings.', fx: [{ op: 'dmg', v: 0 }, { op: 'status', s: 'torn', v: 1, to: 'target' }], art: 'wing' },
  swiftSting: { name: 'Swift Sting', family: 'sting', rarity: 'common', cost: 0, target: 'enemy', vals: [[4, 6]], text: 'Deal {0} damage.', fx: [{ op: 'dmg', v: 0 }], art: 'stinger' },
  stickySlap: { name: 'Sticky Slap', family: 'sting', rarity: 'common', cost: 1, target: 'enemy', vals: [[6, 8], [1, 2]], text: 'Deal {0} damage.\nApply {1} Sticky.', fx: [{ op: 'dmg', v: 0 }, { op: 'status', s: 'sticky', v: 1, to: 'target' }], art: 'drip' },
  combCrash: { name: 'Comb Crash', family: 'sting', rarity: 'common', cost: 2, target: 'enemy', vals: [[12, 16], [5, 7]], text: 'Deal {0} damage.\nGain {1} Wax.', fx: [{ op: 'dmg', v: 0 }, { op: 'block', v: 1 }], art: 'comb' },
  diveBomb: { name: 'Dive Bomb', family: 'sting', rarity: 'common', cost: 2, target: 'enemy', vals: [[18, 24]], text: 'Deal {0} damage.', fx: [{ op: 'dmg', v: 0 }], art: 'dive' },
  nectarStrike: { name: 'Nectar Strike', family: 'sting', rarity: 'common', cost: 1, target: 'enemy', vals: [[6, 8], [3, 4]], text: 'Deal {0} damage.\nGain {1} Honey.', fx: [{ op: 'dmg', v: 0 }, { op: 'honey', v: 1 }], art: 'flower' },

  // ---- common: wax ----
  propolis: { name: 'Propolis Patch', family: 'wax', rarity: 'common', cost: 1, vals: [[8, 11]], text: 'Gain {0} Wax.', fx: [{ op: 'block', v: 0 }], art: 'patch' },
  holdCell: { name: 'Hold the Cell', family: 'wax', rarity: 'common', cost: 1, vals: [[3, 4]], text: 'Gain {0} Wax for each other card in your hand.', fx: [{ op: 'blockPerHand', v: 0 }], art: 'cell' },
  combWall: { name: 'Comb Wall', family: 'wax', rarity: 'common', cost: 2, keep: true, vals: [[13, 17]], text: 'Keep.\nGain {0} Wax.', fx: [{ op: 'block', v: 0 }], art: 'wall' },
  smokePuff: { name: 'Smoke Puff', family: 'wax', rarity: 'common', cost: 1, vals: [[5, 7], [1, 2]], text: 'Gain {0} Wax.\nApply {1} Sticky to ALL foes.', fx: [{ op: 'block', v: 0 }, { op: 'status', s: 'sticky', v: 1, to: 'all' }], art: 'smoke' },
  waxSeal: { name: 'Wax Seal', family: 'wax', rarity: 'common', cost: 1, ferment: [2, 3], vals: [[6, 9]], text: 'Gain {0} Wax.\nFerment +{f}.', fx: [{ op: 'block', v: 0 }], art: 'seal' },

  // ---- common: dance ----
  scoutDance: { name: 'Scout Dance', family: 'dance', rarity: 'common', cost: 1, vals: [[2, 3]], text: 'Draw {0} cards.', fx: [{ op: 'draw', v: 0 }], art: 'waggle' },
  foragerHum: { name: "Forager's Hum", family: 'dance', rarity: 'common', cost: 0, fade: true, vals: [[4, 6]], text: 'Gain {0} Honey.\nFade.', fx: [{ op: 'honey', v: 0 }], art: 'flower' },
  buzzCall: { name: 'Buzz Call', family: 'dance', rarity: 'common', cost: [1, 0], vals: [[1, 1]], text: 'Summon {0} Drone.', fx: [{ op: 'drone', v: 0 }], art: 'drone' },
  roundDance: { name: 'Round Dance', family: 'dance', rarity: 'common', cost: 1, vals: [[2, 3], [1, 1]], text: 'Gain {0} Honey.\nDraw {1} card.', fx: [{ op: 'honey', v: 0 }, { op: 'draw', v: 1 }], art: 'waggle' },
  sip: { name: 'Sip of Nectar', family: 'dance', rarity: 'common', cost: 0, honey: 3, vals: [[1, 1], [1, 2]], text: 'Sweet. Gain {0} Energy.\nDraw {1} card(s).', fx: [{ op: 'energy', v: 0 }, { op: 'draw', v: 1 }], art: 'cup' },
  pollenPouch: { name: 'Pollen Pouch', family: 'dance', rarity: 'common', cost: 1, ferment: [4, 6], vals: [[4, 6]], text: 'Gain {0} Wax.\nFerment +{f}.', fx: [{ op: 'block', v: 0 }], art: 'pouch' },

  // ---- uncommon ----
  royalJelly: { name: 'Royal Jelly', family: 'dance', rarity: 'uncommon', cost: 0, honey: 8, vals: [[2, 3], [2, 2]], text: 'Sweet. Gain {0} Energy.\nDraw {1} cards.', fx: [{ op: 'energy', v: 0 }, { op: 'draw', v: 1 }], art: 'jelly' },
  honeyFlood: { name: 'Honey Flood', family: 'sting', rarity: 'uncommon', cost: 1, target: 'all', vals: [[1, 2]], text: 'Spend ALL Honey. Deal {0} damage to ALL foes per Honey spent.', fx: [{ op: 'flood', v: 0 }], art: 'flood' },
  glaze: { name: 'Glaze', family: 'wax', rarity: 'uncommon', cost: 1, honey: 4, vals: [[16, 22]], text: 'Sweet. Gain {0} Wax.', fx: [{ op: 'block', v: 0 }], art: 'drip' },
  amberTrap: { name: 'Amber Trap', family: 'wax', rarity: 'uncommon', cost: 1, target: 'enemy', vals: [[7, 9], [2, 3]], text: 'Gain {0} Wax.\nApply {1} Sticky.', fx: [{ op: 'block', v: 0 }, { op: 'status', s: 'sticky', v: 1, to: 'target' }], art: 'amber' },
  venomSwarm: { name: 'Venom Cloud', family: 'sting', rarity: 'uncommon', cost: 1, target: 'all', vals: [[3, 5]], text: 'Apply {0} Venom to ALL foes.', fx: [{ op: 'status', s: 'venom', v: 0, to: 'all' }], art: 'smoke' },
  hornetLesson: { name: "Hornet's Lesson", family: 'sting', rarity: 'uncommon', cost: 2, target: 'enemy', vals: [[8, 11]], text: 'Deal {0} damage twice.\nDraw 1 card.', fx: [{ op: 'dmg', v: 0, hits: 2 }, { op: 'draw', n: 1 }], art: 'twin' },
  droneEscort: { name: 'Drone Escort', family: 'dance', rarity: 'uncommon', cost: 2, vals: [[2, 3]], text: 'Summon {0} Drones.', fx: [{ op: 'drone', v: 0 }], art: 'drone' },
  droneBarrage: { name: 'Drone Volley', family: 'sting', rarity: 'uncommon', cost: 1, target: 'enemy', vals: [[4, 6]], text: 'Each Drone stings now for {0}.', fx: [{ op: 'droneVolley', v: 0 }], art: 'drone' },
  patientComb: { name: 'Patient Comb', family: 'wax', rarity: 'uncommon', cost: 1, keep: true, ferment: [3, 4], vals: [[6, 8]], text: 'Keep. Gain {0} Wax.\nFerment +{f}.', fx: [{ op: 'block', v: 0 }], art: 'cell' },
  sweetTooth: { name: 'Sweet Tooth', family: 'sting', rarity: 'uncommon', cost: 1, target: 'enemy', vals: [[5, 8]], text: 'Deal {0} damage, +1 per 2 Honey you hold.', fx: [{ op: 'dmgHoney', v: 0, per: 2 }], art: 'lance' },
  waggleMap: { name: 'Waggle Map', family: 'dance', rarity: 'uncommon', cost: 1, vals: [[3, 4]], text: 'Draw {0} cards.\nLose 2 Honey.', fx: [{ op: 'draw', v: 0 }, { op: 'honey', n: -2 }], art: 'map' },
  stockpile: { name: 'Stockpile', family: 'royal', rarity: 'uncommon', cost: [1, 0], vals: [[1, 1]], text: 'Power: unplayed cards make +{0} more Honey.', fx: [{ op: 'power', s: 'stockpile', v: 0 }], art: 'jar' },
  hiveMind: { name: 'Hive Mind', family: 'royal', rarity: 'uncommon', cost: [2, 1], vals: [[1, 1]], text: 'Power: end of turn, gain Wax equal to half your Honey.', fx: [{ op: 'power', s: 'hivemind', v: 0 }], art: 'crown' },
  queensFavor: { name: "Queen's Favor", family: 'royal', rarity: 'uncommon', cost: [2, 1], vals: [[1, 1]], text: 'Power: gain {0} Buzz at the start of each turn.', fx: [{ op: 'power', s: 'favor', v: 0 }], art: 'crown' },
  venomGlands: { name: 'Venom Glands', family: 'royal', rarity: 'uncommon', cost: 1, vals: [[1, 2]], text: 'Power: your STING cards apply {0} Venom.', fx: [{ op: 'power', s: 'glands', v: 0 }], art: 'barb' },
  swarmDoctrine: { name: 'Swarm Doctrine', family: 'royal', rarity: 'uncommon', cost: [2, 1], vals: [[1, 1]], text: 'Power: summon {0} Drone at the start of each turn.', fx: [{ op: 'power', s: 'doctrine', v: 0 }], art: 'drone' },
  bumbleBash: { name: 'Bumble Bash', family: 'sting', rarity: 'uncommon', cost: [1, 0], target: 'enemy', vals: [], text: 'Deal damage equal to your Wax.', fx: [{ op: 'dmgWax' }], art: 'shield' },

  // ---- rare ----
  meadFrenzy: { name: 'Mead Frenzy', family: 'sting', rarity: 'rare', cost: 2, honey: 6, target: 'enemy', vals: [[7, 9]], text: 'Sweet. Deal {0} damage 4 times.', fx: [{ op: 'dmg', v: 0, hits: 4 }], art: 'dive' },
  goldenHour: { name: 'Golden Hour', family: 'dance', rarity: 'rare', cost: 1, honey: 10, fade: true, vals: [[3, 4]], text: 'Sweet. Gain {0} Energy.\nDraw 3. Fade.', fx: [{ op: 'energy', v: 0 }, { op: 'draw', n: 3 }], art: 'sun' },
  waxFortress: { name: 'Wax Fortress', family: 'wax', rarity: 'rare', cost: 2, keep: true, vals: [[5, 9]], text: 'Keep. Gain {0} Wax, then double your Wax.', fx: [{ op: 'block', v: 0 }, { op: 'doubleBlock' }], art: 'wall' },
  crystalComb: { name: 'Crystal Comb', family: 'royal', rarity: 'rare', cost: [2, 1], vals: [[3, 4]], text: 'Power: comb holds +10 Honey. Start each turn with +{0} Honey.', fx: [{ op: 'power', s: 'crystal', v: 0 }, { op: 'cap', n: 10 }], art: 'jar' },
  stingerStorm: { name: 'Stinger Storm', family: 'sting', rarity: 'rare', cost: 3, target: 'all', vals: [[5, 7]], text: 'Deal {0} damage to ALL foes 3 times.', fx: [{ op: 'dmgAll', v: 0, hits: 3 }], art: 'burst' },
  longWinter: { name: 'The Long Winter', family: 'royal', rarity: 'rare', cost: [1, 0], vals: [[2, 3]], text: 'Power: each card you hold at end of turn gives {0} Wax.', fx: [{ op: 'power', s: 'winter', v: 0 }], art: 'snow' },
  lastSting: { name: 'Last Sting', family: 'sting', rarity: 'rare', cost: 1, fade: true, target: 'enemy', vals: [[24, 32]], text: 'Lose 5 HP.\nDeal {0} damage. Fade.', fx: [{ op: 'loseHp', n: 5 }, { op: 'dmg', v: 0 }], art: 'stinger' },
  nectarSea: { name: 'Nectar Sea', family: 'dance', rarity: 'rare', cost: 0, fade: true, vals: [[3, 4]], text: 'Gain {0} Honey for each card in your hand. Fade.', fx: [{ op: 'honeyPerHand', v: 0 }], art: 'flood' },

  // ---- junk the foes push into your deck ----
  mold: { name: 'Mold', family: 'mold', rarity: 'curse', cost: -1, unplayable: true, ferment: [-3, -3], vals: [], text: 'Unplayable.\nRots: −3 Honey if held at end of turn.', fx: [], art: 'mold' },
  web: { name: 'Web', family: 'mold', rarity: 'curse', cost: 1, fade: true, vals: [], text: 'Does nothing.\nFade.', fx: [], art: 'web' },
};

for (const [id, card] of Object.entries(CARDS)) card.id = id;

export const STARTER_DECK = ['jab', 'jab', 'jab', 'jab', 'shield', 'shield', 'shield', 'shield', 'lance', 'waggle'];

/** Cards that can be offered as rewards or sold, by rarity. */
export function rewardPool(rarity) {
  return Object.values(CARDS).filter((c) => c.rarity === rarity).map((c) => c.id);
}

export const RARITY_WEIGHTS = { common: 60, uncommon: 32, rare: 8 };

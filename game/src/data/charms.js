// Charms: trinkets carried for the whole run. Each hooks one moment of combat (start, turn start,
// end of turn, honey made) through combat/charmHooks.js. Many bend the hive's rule.

export const CHARMS = {
  thimble: { name: "Queen's Thimble", icon: 'thimble', rarity: 'common', text: 'Start each fight with 6 Honey.' },
  crackedComb: { name: 'Cracked Comb', icon: 'comb', rarity: 'common', text: 'Your comb holds 10 more Honey.' },
  candle: { name: 'Beeswax Candle', icon: 'candle', rarity: 'common', text: 'Start of turn: if you hold 10+ Honey, gain 5 Wax.' },
  satchel: { name: 'Pollen Satchel', icon: 'satchel', rarity: 'common', text: 'Fights give 25% more Pollen.' },
  whistle: { name: 'Drone Whistle', icon: 'whistle', rarity: 'common', text: 'Start each fight with 1 Drone.' },
  whetstone: { name: 'Stinger Whetstone', icon: 'whetstone', rarity: 'common', text: 'Your first STING each fight deals 8 more.' },
  clover: { name: 'Four-Leaf Clover', icon: 'clover', rarity: 'common', text: 'Heal 6 HP after every fight.' },
  amberLocket: { name: 'Amber Locket', icon: 'locket', rarity: 'uncommon', text: 'Unplayed cards make 1 more Honey.' },
  royalSeal: { name: 'Royal Seal', icon: 'seal', rarity: 'uncommon', text: 'Every 3rd turn, gain 1 Energy.' },
  dipper: { name: 'Honey Dipper', icon: 'dipper', rarity: 'uncommon', text: 'When you play a Sweet card, deal 4 damage to a random foe.' },
  smoker: { name: "Keeper's Smoker", icon: 'smoker', rarity: 'uncommon', text: 'Start of fight: apply 1 Sticky to ALL foes.' },
  compass: { name: 'Waggle Compass', icon: 'compass', rarity: 'common', text: 'Draw 2 more cards on your first turn.' },
  propolisPlate: { name: 'Propolis Plate', icon: 'plate', rarity: 'common', text: 'Start each fight with 8 Wax.' },
  hexDie: { name: 'Hexagon Die', icon: 'die', rarity: 'uncommon', text: 'Start of turn: gain 1 Honey for each foe alive.' },
  queenCrown: { name: 'Crown of the Old Queen', icon: 'crown', rarity: 'boss', text: 'Gain 1 Energy every turn. Your comb holds 8 less Honey.' },
  everComb: { name: 'Evercomb', icon: 'comb', rarity: 'boss', text: 'Honey is kept between fights (up to 10).' },
  starJar: { name: 'Jar of Starlight', icon: 'jar', rarity: 'boss', text: 'Gain 1 Energy every turn. Start fights with 1 Mold in your draw pile.' },
};

for (const [id, c] of Object.entries(CHARMS)) c.id = id;

export const STARTER_CHARM = 'thimble';

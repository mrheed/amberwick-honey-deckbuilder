// The glossary: every keyword and status the game uses, with the one line the tooltips show.
// The rule of the hive comes first because the whole game is built around it.

export const HIVE_RULE = 'UNPLAYED CARDS TURN TO HONEY';
export const HIVE_RULE_LONG = 'At the end of your turn, every card still in your hand becomes 2 Honey. Honey pays for Sweet cards. Play it now, or bank it for later.';
export const HONEY_PER_HELD_CARD = 2;
export const BASE_HONEY_CAP = 20;
export const BASE_ENERGY = 3;
export const BASE_DRAW = 5;
export const MAX_DRONES = 6;
export const DRONE_DAMAGE = 3;

export const KEYWORDS = {
  honey: { name: 'Honey', text: 'Made from cards you did not play (2 each). Spent by Sweet cards. The comb holds 20.' },
  sweet: { name: 'Sweet', text: 'Costs Honey as well as Energy. The drop in the corner shows how much.' },
  wax: { name: 'Wax', text: 'Blocks damage. Melts away at the start of your next turn.' },
  ferment: { name: 'Ferment', text: 'If this card is still in hand at end of turn, it makes extra Honey.' },
  keep: { name: 'Keep', text: 'Stays in your hand at end of turn (and still makes Honey).' },
  fade: { name: 'Fade', text: 'Removed for the rest of the fight once played.' },
  drone: { name: 'Drone', text: 'A worker bee at your side: stings a random foe for 3 at end of your turn. Max 6.' },
  energy: { name: 'Energy', text: 'Refills to 3 each turn. Spent to play cards.' },
};

/** Statuses on any fighter: id, name, colour, whether it is a debuff, and its tooltip. */
export const STATUSES = {
  venom: { name: 'Venom', color: '#93d64a', bad: true, text: 'Loses that much HP at turn start, then Venom drops by 1.' },
  sticky: { name: 'Sticky', color: '#f2c14e', bad: true, text: 'Attacks deal 25% less. Drops by 1 each turn.' },
  torn: { name: 'Torn Wings', color: '#ff7b5c', bad: true, text: 'Takes 50% more attack damage. Drops by 1 each turn.' },
  buzz: { name: 'Buzz', color: '#ff9e2c', bad: false, text: 'Each hit deals that much extra damage.' },
  barbs: { name: 'Barbs', color: '#d9d9d9', bad: false, text: 'Attackers take that much damage per hit.' },
  watchful: { name: 'Watchful', color: '#c27cff', bad: false, text: 'Gains 1 Buzz the first time you play a STING each turn.' },
  sniff: { name: 'Honey Nose', color: '#ffc94a', bad: false, text: 'Attacks deal +1 damage for every 3 Honey you hold.' },
  shell: { name: 'Hard Shell', color: '#8fd3ff', bad: false, text: 'Gains that much Wax at the start of its turn.' },
  thief: { name: 'Thief', color: '#ffd36b', bad: false, text: 'Flees with the stolen Honey when its HP is low.' },
  paper: { name: 'Paper Armor', color: '#e9dcc0', bad: false, text: 'Takes at most that much damage per hit.' },
  stockpile: { name: 'Stockpile', color: '#ffc94a', bad: false, text: 'Unplayed cards make that much more Honey.' },
  winter: { name: 'Long Winter', color: '#bfe8ff', bad: false, text: 'Each card you hold at end of turn gives that much Wax.' },
  hivemind: { name: 'Hive Mind', color: '#ffd98a', bad: false, text: 'At end of turn, gain Wax equal to half your Honey.' },
  doctrine: { name: 'Swarm Doctrine', color: '#ffe27a', bad: false, text: 'Summon that many Drones at the start of your turn.' },
  favor: { name: "Queen's Favor", color: '#c27cff', bad: false, text: 'Gain that much Buzz at the start of your turn.' },
  glands: { name: 'Venom Glands', color: '#93d64a', bad: false, text: 'Your STING cards apply that much Venom.' },
  crystal: { name: 'Crystal Comb', color: '#ffeaa0', bad: false, text: 'Start each turn with that much more Honey.' },
};

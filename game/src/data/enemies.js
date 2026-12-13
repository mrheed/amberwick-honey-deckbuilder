// The foes of Amberwick, as data: hit points, statuses they start with, their moves (each a list
// of ops that combat/enemyMoves.js runs) and how they choose (a cycle, weights, or a small
// function). Several are built to argue with the hive's rule: moths and robber flies steal or
// spoil Honey you bank, the Mantis punishes playing stings, the Bear smells a full comb.

const atk = (n, hits = 1) => ({ op: 'atk', n, hits });
const block = (n) => ({ op: 'block', n });
const buff = (s, n) => ({ op: 'buff', s, n });
const buffAll = (s, n) => ({ op: 'buffAll', s, n });
const debuff = (s, n) => ({ op: 'debuff', s, n });
const steal = (n) => ({ op: 'steal', n });
const curse = (id, n, to = 'discard') => ({ op: 'curse', id, n, to });

export const ENEMIES = {
  // ===== Act I: The Clover Meadow =====
  aphid: {
    name: 'Sap-Drunk Aphid', title: 'Meadow Pest', hp: [11, 14], art: 'aphid', size: 0.62,
    moves: { suck: { name: 'Suck Sap', fx: [atk(4)] }, swell: { name: 'Swell', fx: [block(4), buff('buzz', 1)] } },
    ai: { type: 'weighted', w: { suck: 3, swell: 1 }, noRepeat: 2 },
  },
  waxMoth: {
    name: 'Nibbles', title: 'Wax Moth Larva', hp: [30, 34], art: 'larva', size: 0.85,
    moves: { chew: { name: 'Chew Comb', fx: [atk(6), steal(4)] }, spoil: { name: 'Spoil', fx: [curse('mold', 1)] }, gnaw: { name: 'Gnaw', fx: [atk(8)] } },
    ai: { type: 'cycle', order: ['chew', 'gnaw', 'spoil'] },
  },
  spider: {
    name: 'Silkjaw', title: 'Garden Spider', hp: [38, 42], art: 'spider', size: 0.95,
    moves: { bite: { name: 'Bite', fx: [atk(8)] }, web: { name: 'Spin Web', fx: [debuff('sticky', 2), curse('web', 1, 'draw')] }, lunge: { name: 'Lunge', fx: [atk(5, 2)] } },
    ai: { type: 'cycle', order: ['web', 'bite', 'lunge'] },
  },
  hornetScout: {
    name: 'Vex', title: 'Hornet Outrider', hp: [34, 38], art: 'hornet', size: 0.9,
    moves: { rake: { name: 'Raking Stings', fx: [atk(3, 3)] }, hover: { name: 'Hover', fx: [block(6), buff('buzz', 2)] }, dive: { name: 'Dive', fx: [atk(11)] } },
    ai: { type: 'weighted', w: { rake: 2, hover: 1, dive: 2 }, noRepeat: 2 },
  },
  stagBeetle: {
    name: 'Gruntle', title: 'Stag Beetle Warden', hp: [84, 88], art: 'stag', size: 1.15, elite: true, statuses: { shell: 4 },
    moves: { gore: { name: 'Antler Gore', fx: [atk(14)] }, brace: { name: 'Brace', fx: [block(12), buff('buzz', 2)] }, crush: { name: 'Pincer Crush', fx: [atk(7, 2), debuff('torn', 1)] } },
    ai: { type: 'cycle', order: ['brace', 'gore', 'crush'] },
  },
  mantis: {
    name: 'Orchida', title: 'the Mantis Duchess', hp: [132, 132], art: 'mantis', size: 1.35, boss: true, statuses: { watchful: 1 },
    moves: {
      pose: { name: 'Orchid Pose', fx: [block(12), buff('buzz', 1)] },
      scythe: { name: 'Twin Scythes', fx: [atk(6, 2)] },
      strike: { name: 'Prey Strike', fx: [atk(17)] },
      bloom: { name: 'False Bloom', fx: [debuff('sticky', 2), debuff('torn', 2)] },
    },
    ai: { type: 'cycle', order: ['pose', 'scythe', 'bloom', 'strike', 'scythe'] },
  },

  // ===== Act II: The Hollow Oak =====
  mite: {
    name: 'Varroa Mite', title: 'Hive Plague', hp: [22, 26], art: 'mite', size: 0.6,
    moves: { latch: { name: 'Latch', fx: [atk(5), debuff('venom', 2)] }, feed: { name: 'Feed', fx: [atk(8)] } },
    ai: { type: 'weighted', w: { latch: 1, feed: 1 }, noRepeat: 2 },
  },
  ant: {
    name: 'Ant Legionnaire', title: 'Oak Colony', hp: [40, 44], art: 'ant', size: 0.8,
    moves: { shieldWall: { name: 'Shield Wall', fx: [{ op: 'blockAll', n: 8 }] }, jab: { name: 'Mandible Jab', fx: [atk(10)] }, rally: { name: 'Rally', fx: [buffAll('buzz', 2)] } },
    ai: { type: 'cycle', order: ['jab', 'shieldWall', 'jab', 'rally'], randomStart: true },
  },
  robberFly: {
    name: 'Quill', title: 'Robber Fly', hp: [52, 56], art: 'fly', size: 0.95, statuses: { thief: 1 },
    moves: { snatch: { name: 'Snatch Honey', fx: [atk(7), steal(6)] }, dart: { name: 'Dart', fx: [atk(4, 3)] }, gloat: { name: 'Gloat', fx: [block(10), buff('buzz', 2)] } },
    ai: { type: 'cycle', order: ['snatch', 'dart', 'gloat', 'snatch'] },
  },
  earwig: {
    name: 'Pincer', title: 'Earwig Brute', hp: [58, 62], art: 'earwig', size: 1.0,
    moves: { pinch: { name: 'Pinch', fx: [atk(13)] }, tear: { name: 'Tear Wings', fx: [atk(6), debuff('torn', 2)] }, burrow: { name: 'Burrow', fx: [block(15)] } },
    ai: { type: 'weighted', w: { pinch: 2, tear: 2, burrow: 1 }, noRepeat: 2 },
  },
  hornetCaptain: {
    name: 'Scorch', title: 'Hornet Captain', hp: [120, 126], art: 'hornetCaptain', size: 1.2, elite: true, statuses: { barbs: 2 },
    moves: { volley: { name: 'Sting Volley', fx: [atk(4, 4)] }, command: { name: 'War Cry', fx: [buff('buzz', 3), block(10)] }, impale: { name: 'Impale', fx: [atk(22), debuff('torn', 1)] } },
    ai: { type: 'cycle', order: ['volley', 'command', 'impale'] },
  },
  bear: {
    name: 'Ursabel', title: 'the Honey Bear', hp: [230, 230], art: 'bear', size: 1.55, boss: true, statuses: { sniff: 1 },
    moves: {
      raid: { name: 'Raid the Comb', fx: [atk(10), steal(8)] },
      maul: { name: 'Maul', fx: [atk(9, 2)] },
      nap: { name: 'Sticky Nap', fx: [{ op: 'heal', n: 18 }, block(18)] },
      roar: { name: 'Hungry Roar', fx: [buff('buzz', 3), debuff('sticky', 2)] },
      slam: { name: 'Paw Slam', fx: [atk(28)] },
    },
    ai: { type: 'cycle', order: ['raid', 'maul', 'roar', 'slam', 'nap', 'maul'] },
  },

  // ===== Act III: The Paper Nest =====
  paperWasp: {
    name: 'Paper Wasp', title: 'Nest Guard', hp: [44, 48], art: 'wasp', size: 0.85, statuses: { paper: 12 },
    moves: { sting: { name: 'Sting', fx: [atk(11)] }, chew: { name: 'Chew Paper', fx: [block(10), buff('buzz', 2)] }, swarm: { name: 'Mob', fx: [atk(5, 2)] } },
    ai: { type: 'weighted', w: { sting: 2, chew: 1, swarm: 2 }, noRepeat: 2 },
  },
  cuckoo: {
    name: 'Mimi', title: 'Cuckoo Bee Mimic', hp: [78, 82], art: 'cuckoo', size: 0.95,
    moves: { mimic: { name: 'Stolen Lance', fx: [atk(16), steal(5)] }, lay: { name: 'Lay Egg', fx: [curse('mold', 2, 'draw')] }, peck: { name: 'Twin Peck', fx: [atk(7, 2)] } },
    ai: { type: 'cycle', order: ['peck', 'lay', 'mimic'] },
  },
  gloomwing: {
    name: 'Gloomwing', title: 'Moth Witch', hp: [72, 76], art: 'moth', size: 1.05,
    moves: { dust: { name: 'Sleep Dust', fx: [debuff('sticky', 3), debuff('venom', 4)] }, flutter: { name: 'Flutter', fx: [atk(9, 2)] }, hex: { name: 'Moon Hex', fx: [atk(6), curse('mold', 1)] } },
    ai: { type: 'cycle', order: ['dust', 'flutter', 'hex'] },
  },
  yellowjacket: {
    name: 'Jolt', title: 'Yellowjacket Twin', hp: [96, 100], art: 'yellowjacket', size: 1.0, elite: true, statuses: { buzz: 1 },
    moves: { frenzy: { name: 'Frenzy', fx: [atk(4, 4)] }, guard: { name: 'Twin Guard', fx: [{ op: 'blockAll', n: 12 }] }, pierce: { name: 'Pierce', fx: [atk(18)] }, hype: { name: 'Hype', fx: [buffAll('buzz', 2)] } },
    ai: { type: 'cycle', order: ['frenzy', 'hype', 'pierce', 'guard'], randomStart: true },
  },
  waspQueen: {
    name: 'Vespara', title: 'the Paper Tyrant', hp: [340, 340], art: 'queen', size: 1.6, boss: true, statuses: { paper: 25 },
    moves: {
      decree: { name: 'Royal Decree', fx: [{ op: 'summon', id: 'paperWasp', max: 2 }, block(15)] },
      lash: { name: 'Lash of the Nest', fx: [atk(8, 3)] },
      tax: { name: 'Honey Tax', fx: [atk(12), steal(10)] },
      crown: { name: 'Crown of Stings', fx: [buff('buzz', 4), debuff('torn', 2)] },
      execute: { name: 'Execution', fx: [atk(34)] },
    },
    ai: { type: 'cycle', order: ['decree', 'lash', 'tax', 'crown', 'execute', 'lash'] },
  },
};

for (const [id, e] of Object.entries(ENEMIES)) e.id = id;
// Yellowjackets come as twins with their own names.
export const TWIN_NAMES = ['Jab', 'Jolt'];

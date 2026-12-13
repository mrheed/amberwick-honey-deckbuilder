// The three acts of the climb from meadow to the wasps' paper nest: their names, colours, the
// fights each can roll, its elites and its boss. Every map ends at the boss's cell.

export const FLOORS_PER_ACT = 10;
export const ACT_COUNT = 3;
export const TOTAL_FLOORS = FLOORS_PER_ACT * ACT_COUNT;

export const ACTS = [
  {
    name: 'The Clover Meadow',
    roman: 'I',
    sky: ['#3a1d0b', '#7a3e12'],
    ground: '#3b5a1e',
    accent: '#79c357',
    easy: [['aphid', 'aphid', 'aphid'], ['waxMoth'], ['hornetScout']],
    normal: [['spider'], ['hornetScout', 'aphid'], ['waxMoth', 'aphid', 'aphid'], ['spider', 'aphid']],
    elites: [['stagBeetle']],
    boss: ['mantis'],
  },
  {
    name: 'The Hollow Oak',
    roman: 'II',
    sky: ['#1d1208', '#4b2b12'],
    ground: '#4a3018',
    accent: '#e8a64a',
    easy: [['mite', 'mite'], ['ant', 'ant']],
    normal: [['robberFly', 'mite'], ['earwig'], ['ant', 'ant', 'mite'], ['earwig', 'mite'], ['robberFly', 'ant']],
    elites: [['hornetCaptain']],
    boss: ['bear'],
  },
  {
    name: 'The Paper Nest',
    roman: 'III',
    sky: ['#24160d', '#5c4a33'],
    ground: '#6b5a43',
    accent: '#e9dcc0',
    easy: [['paperWasp', 'paperWasp'], ['gloomwing']],
    normal: [['cuckoo', 'paperWasp'], ['gloomwing', 'paperWasp'], ['paperWasp', 'paperWasp', 'paperWasp'], ['cuckoo', 'gloomwing']],
    elites: [['yellowjacket', 'yellowjacket']],
    boss: ['waspQueen'],
  },
];

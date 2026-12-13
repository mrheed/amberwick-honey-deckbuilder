// Strange Cells: the "?" rooms on the map. Each offers two or three choices with their prices
// written out; run/eventRoom.js applies the outcome ops.

export const EVENTS = [
  {
    id: 'flowerField',
    title: 'The Endless Clover',
    text: 'A field of clover hums with untouched nectar. You could gorge, or gather for the comb.',
    choices: [
      { label: 'Gorge: heal 20 HP', ops: [{ op: 'heal', n: 20 }] },
      { label: 'Gather: +60 Pollen, lose 6 HP', ops: [{ op: 'pollen', n: 60 }, { op: 'hp', n: -6 }] },
      { label: 'Study a bloom: upgrade a random card', ops: [{ op: 'upgradeRandom', n: 1 }] },
    ],
  },
  {
    id: 'oldQueen',
    title: 'Shrine of the Old Queen',
    text: 'Wax statues of queens long gone. A slot in the plinth asks for an offering.',
    choices: [
      { label: 'Offer 8 HP: gain a random Charm', ops: [{ op: 'hp', n: -8 }, { op: 'charm' }] },
      { label: 'Pray: remove a Mold or Web, or +1 Max HP', ops: [{ op: 'purge' }] },
      { label: 'Leave quietly', ops: [] },
    ],
  },
  {
    id: 'moldCellar',
    title: 'The Mold Cellar',
    text: 'Rotting comb, but a rare card glints in the green fuzz.',
    choices: [
      { label: 'Reach in: gain a rare card and 1 Mold', ops: [{ op: 'cardRare' }, { op: 'addCard', id: 'mold' }] },
      { label: 'Burn it out: lose 5 HP, remove a card', ops: [{ op: 'hp', n: -5 }, { op: 'removeRandomBasic' }] },
    ],
  },
  {
    id: 'traveler',
    title: 'A Lost Forager',
    text: 'A young worker bee, wings torn, asks the way home.',
    choices: [
      { label: 'Escort her: gain Drone Escort', ops: [{ op: 'addCard', id: 'droneEscort' }] },
      { label: 'Share Pollen (−40): +6 Max HP', ops: [{ op: 'pollen', n: -40 }, { op: 'maxHp', n: 6 }] },
      { label: 'Point the way', ops: [{ op: 'pollen', n: 15 }] },
    ],
  },
  {
    id: 'dewPool',
    title: 'The Dew Mirror',
    text: 'In the water you see yourself, stronger. The pool asks for a memory in return.',
    choices: [
      { label: 'Upgrade 2 random cards, lose 10 HP', ops: [{ op: 'upgradeRandom', n: 2 }, { op: 'hp', n: -10 }] },
      { label: 'Drink: heal 12 HP', ops: [{ op: 'heal', n: 12 }] },
    ],
  },
  {
    id: 'hornetDice',
    title: "Hornets' Dice Game",
    text: 'Two off-duty hornets toss hexagon dice. "Bet your pollen, little knight?"',
    choices: [
      { label: 'Bet 50 Pollen: 50% to win 120', ops: [{ op: 'gamble', stake: 50, win: 120 }] },
      { label: 'Cheat: gain 80 Pollen, add a Web', ops: [{ op: 'pollen', n: 80 }, { op: 'addCard', id: 'web' }] },
      { label: 'Walk on', ops: [] },
    ],
  },
];

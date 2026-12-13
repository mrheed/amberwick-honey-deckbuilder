// "What saves you": a line or two of advice for the foe that ended the run, plus a word on how
// the run used the hive's rule.

const BY_FOE = {
  mantis: ['Orchida gains Buzz on your first STING each turn:', 'stack several stings in one turn, or win with Venom and Drones.'],
  bear: ['Ursabel hits harder the more Honey you hold (Honey Nose):', 'spend your comb before her Paw Slam turn.'],
  waspQueen: ['Paper Armor caps each hit at 25: use many small hits,', 'Venom and Drones; save Wax for the 34-damage Execution.'],
  hornetCaptain: ['Barbs hurt you per hit: favour big single hits', 'and block his Impale turn.'],
  stagBeetle: ['Hard Shell adds Wax every turn: burst him with', 'Sweet cards like Honey Lance after you bank Honey.'],
  robberFly: ['Quill flees with stolen Honey when low:', 'spend your comb first, or kill him before he runs.'],
  waxMoth: ['Nibbles chews your comb and spoils your deck with Mold:', 'kill it early; Mold rots 3 Honey if held.'],
  cuckoo: ['Mimi lays Mold eggs in your draw pile:', 'thin your deck at the Market and spend Honey fast.'],
  gloomwing: ['Sleep Dust stacks Sticky and Venom:', 'race her down or block with Wax cards held for it.'],
  yellowjacket: ['The twins hype each other: focus one at a time', 'and block the Frenzy turn.'],
  spider: ['Webs clog your hand: play them to clear them', 'and kill Silkjaw before Lunge.'],
};

export function deathAdvice(run, killerId) {
  const lines = BY_FOE[killerId] ? [...BY_FOE[killerId]] : ['Read the intents: block the turns marked with big stingers,', 'and spend Honey before thieves take it.'];
  const s = run.stats;
  const held = s.cardsPlayed + s.cardsHeld > 0 ? Math.round((100 * s.cardsHeld) / (s.cardsPlayed + s.cardsHeld)) : 0;
  lines.push(`You held ${held}% of your cards; ${s.honeySpent} of ${s.honeyMade} Honey was spent.`);
  return lines;
}

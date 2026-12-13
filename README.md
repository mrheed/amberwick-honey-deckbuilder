# amberwick-honey-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mrheed/amberwick-honey-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mrheed/amberwick-honey-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Amberwick: Unplayed Cards Turn to Honey** is a roguelike deckbuilder for the desktop browser,
built around one rule: at the end of every turn, each card still in your hand becomes 2 Honey.
Honey pays for Sweet cards (Honey Lance, Glaze, Royal Jelly, Mead Frenzy). Every turn asks the
same question with real numbers on screen: play this card now, or bank it for later?

You are Bombelle, Wax-Knight of Amberwick, climbing from the Clover Meadow through the Hollow
Oak to the wasps' Paper Nest: 3 acts, 30 floors on a honeycomb map, each act ending at a boss.

![The last boss of the climb](screenshots/1-fight.jpg)

## What's in it

- **Deck, hand, Energy, Honey.** 3 Energy and 5 cards a turn. The Honey comb fills with what you
  hold; the forecast reads "END TURN NOW: 3 held → +6" before you commit.
- **49 cards** in 4 families (Sting, Wax, Dance, Royal powers) plus Mold and Web junk that foes push
  into your deck. Ferment, Keep, Fade, Sweet and Drone keywords.
- **17 foes with readable intents** showing their exact damage. Several argue with the rule:
  wax moths and robber flies steal banked Honey, Orchida the Mantis Duchess gains Buzz on your first
  sting each turn, Ursabel the Honey Bear hits harder the more Honey you hold, Vespara's Paper Armor
  caps every hit.
- **Honeycomb map** of fights, elites, Strange Cells (6 events), the Pollen Market, Nectar Springs and
  Amber Caches; **17 charms**; rewards, upgrades and card removal.
- **Coach line** over the knight that names the decision each turn with its numbers
  ("Spend 4 Honey on Glaze (+16 Wax) → live at 12 HP").
- **End screen** that says why you fell and what would have saved you, the score as a formula and
  the whole climb as a timeline.
- Synthesised sound effects and music (WebAudio), damage numbers, honey particles, screen shake.

Controls: mouse (click a card, then a foe), or keys `1`-`9` cards, `Tab` target, `Enter` play,
`E` end turn, `D` deck, `M` map, `N` mute.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

`node tools/sim.mjs 300` plays 300 seeded runs with the autopilot to check balance;
`node tools/shoot.mjs <chrome>` renders the screenshot scenes in `shots.json`.

## Layout

- `game/src/combat/` the rules: piles, effects, damage, statuses, enemy moves and AI, `honeyRule.js`
- `game/src/run/` the climb: map generation, encounters, rewards, shop, rest, events, score
- `game/src/data/` cards, foes, acts, charms, events and keywords as tables
- `game/src/art/`, `game/src/render/`, `game/src/fx/` painters, HUD and feedback
- `game/src/screens/` title, map, combat, reward, shop, rest, event, cache, end
- `game/src/sim/` the autopilot used by the screenshot scenes and the balance simulator

MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>

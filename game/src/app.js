// The app: owns the run and the screens, switches between them, and lays the deck viewer or the
// map over the current screen when asked.
import { createRun } from './run/run.js';
import { makeTitleScreen } from './screens/titleScreen.js';
import { makeMapScreen } from './screens/mapScreen.js';
import { makeCombatScreen } from './screens/combatScreen.js';
import { makeRewardScreen } from './screens/rewardScreen.js';
import { makeShopScreen } from './screens/shopScreen.js';
import { makeRestScreen } from './screens/restScreen.js';
import { makeEventScreen } from './screens/eventScreen.js';
import { makeTreasureScreen } from './screens/treasureScreen.js';
import { makeEndScreen } from './screens/endScreen.js';
import { makeActIntro } from './screens/actIntro.js';
import { makeDeckOverlay } from './screens/deckOverlay.js';

export function makeApp(audio) {
  const app = { audio, run: null, current: null, overlay: null, frozen: false };
  app.screens = {
    title: makeTitleScreen(app),
    map: makeMapScreen(app),
    combat: makeCombatScreen(app),
    reward: makeRewardScreen(app),
    shop: makeShopScreen(app),
    rest: makeRestScreen(app),
    event: makeEventScreen(app),
    treasure: makeTreasureScreen(app),
    end: makeEndScreen(app),
    actIntro: makeActIntro(app),
  };
  app.deck = makeDeckOverlay(app);
  app.peekMap = makeMapScreen(app);

  app.go = (name, args = {}) => {
    app.overlay = null;
    app.current = app.screens[name];
    app.current.enter(args);
  };
  app.newRun = (seed = (Date.now() % 1000000) + 1) => {
    app.run = createRun(seed);
    app.go('map', {});
  };
  app.openDeck = (combat, opts = {}) => {
    app.deck.show(combat, opts);
    app.overlay = 'deck';
  };
  app.openMap = () => {
    app.peekMap.enter({ peek: true });
    app.overlay = 'map';
  };
  app.closeOverlay = () => {
    app.overlay = null;
  };

  app.update = (dt) => {
    if (app.overlay === 'map') app.peekMap.update(dt);
    app.current.update(dt);
    audio.tick();
  };
  app.draw = (ctx, input) => {
    const live = app.overlay ? null : input;
    app.current.draw(ctx, live);
    if (app.overlay === 'deck') {
      app.deck.draw(ctx, input);
      if (!app.deck.open) app.overlay = null;
    } else if (app.overlay === 'map') app.peekMap.draw(ctx, input);
    if (!app.overlay && input && app.run && app.current.name !== 'title' && app.current.name !== 'end') {
      if (input.pressed('d')) app.openDeck(app.current.name === 'combat' ? app.current.c : null);
      else if (input.pressed('m') && app.current.name !== 'map') app.openMap();
    }
  };
  return app;
}

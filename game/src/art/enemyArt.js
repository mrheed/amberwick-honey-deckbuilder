// Picks the painter for a foe by its art key and gives every foe the same entry point.
import { drawInsect, RECIPES } from './insectArt.js';
import { drawSpider, drawMantis, drawBear, drawLarva, drawMoth } from './bigFoeArt.js';

const SPECIAL = { spider: drawSpider, mantis: drawMantis, bear: drawBear, larva: drawLarva, moth: drawMoth };

/** Height in stage pixels from the ground to the top of the foe's head, at size 1. */
const HEIGHTS = { spider: 130, mantis: 230, bear: 280, larva: 80, moth: 250, aphid: 80, mite: 70, ant: 120, stag: 130, earwig: 90 };

export function drawEnemyArt(ctx, art, x, groundY, s, t, pose) {
  const special = SPECIAL[art];
  if (special) special(ctx, x, groundY, s, t, pose);
  else if (RECIPES[art]) drawInsect(ctx, art, x, groundY, s, t, pose);
}

export function enemyHeight(art, s) {
  return (HEIGHTS[art] ?? 150) * s;
}

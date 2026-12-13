// The four piles of a fight (draw, hand, discard, faded) and moving cards between them.
export const HAND_LIMIT = 10;

export function makePiles(deck, rng) {
  return {
    draw: rng.shuffle(deck.map((c) => ({ ...c }))),
    hand: [],
    discard: [],
    faded: [],
  };
}

/** Draw `n` cards, reshuffling the discard pile into the draw pile when it runs out. Returns the cards drawn. */
export function drawCards(c, n) {
  const drawn = [];
  for (let i = 0; i < n; i += 1) {
    if (c.piles.hand.length >= HAND_LIMIT) break;
    if (c.piles.draw.length === 0) {
      if (c.piles.discard.length === 0) break;
      c.piles.draw = c.rng.shuffle(c.piles.discard);
      c.piles.discard = [];
      c.bus.emit('shuffle', { count: c.piles.draw.length });
    }
    const card = c.piles.draw.pop();
    c.piles.hand.push(card);
    drawn.push(card);
  }
  if (drawn.length) c.bus.emit('draw', { cards: drawn });
  return drawn;
}

export function removeFromHand(c, uid) {
  const i = c.piles.hand.findIndex((x) => x.uid === uid);
  if (i < 0) return null;
  return c.piles.hand.splice(i, 1)[0];
}

export function addCardTo(c, card, pile) {
  if (pile === 'draw') {
    const at = Math.floor(c.rng.next() * (c.piles.draw.length + 1));
    c.piles.draw.splice(at, 0, card);
  } else if (pile === 'hand' && c.piles.hand.length < HAND_LIMIT) c.piles.hand.push(card);
  else c.piles.discard.push(card);
}

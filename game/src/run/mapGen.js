// The honeycomb map of one act: 9 rows of cells and the boss chamber at the top. Six forager
// trails climb from the bottom, each step to the same or a neighbouring column, and every cell a
// trail touches becomes a room. Room types are dealt by row so each road has a rhythm:
// fights early, a treasure cell at the midpoint, a Nectar Spring before the boss.

export const MAP_ROWS = 9;
export const MAP_COLS = 7;

export const ROOM = {
  fight: { label: 'Fight', short: 'FIGHT', color: '#e2453c', text: 'A fight. Win Pollen and a card.' },
  elite: { label: 'Elite', short: 'ELITE', color: '#ff7b1c', text: 'A champion. Harder fight, a Charm as reward.' },
  rest: { label: 'Nectar Spring', short: 'REST', color: '#79c357', text: 'Heal 30% HP, or temper (upgrade) a card.' },
  shop: { label: 'Pollen Market', short: 'SHOP', color: '#25b3a0', text: 'Spend Pollen on cards and Charms, or remove a card.' },
  event: { label: 'Strange Cell', short: '?', color: '#9b62e0', text: 'Something unknown waits inside.' },
  treasure: { label: 'Amber Cache', short: 'CACHE', color: '#ffc94a', text: 'A sealed cell with a Charm inside.' },
  boss: { label: 'Boss Chamber', short: 'BOSS', color: '#ff3b2f', text: 'The act ends here.' },
};

function key(r, c) {
  return `${r},${c}`;
}

export function generateMap(rng, act) {
  const nodes = new Map();
  const edges = new Set();
  const starts = new Set();
  for (let trail = 0; trail < 6; trail += 1) {
    let col = trail < 2 ? [1, 5][trail] : rng.int(0, MAP_COLS - 1);
    starts.add(col);
    for (let row = 0; row < MAP_ROWS; row += 1) {
      if (!nodes.has(key(row, col))) nodes.set(key(row, col), { row, col, type: null, next: [] });
      if (row < MAP_ROWS - 1) {
        let step = rng.int(-1, 1);
        if (col + step < 0 || col + step >= MAP_COLS) step = -step;
        const nextCol = col + step;
        edges.add(`${key(row, col)}>${key(row + 1, nextCol)}`);
        col = nextCol;
      }
    }
  }
  for (const edge of edges) {
    const [a, b] = edge.split('>');
    const node = nodes.get(a);
    const [r, c] = b.split(',').map(Number);
    if (!node.next.some((n) => n.row === r && n.col === c)) node.next.push({ row: r, col: c });
  }
  for (const node of nodes.values()) node.type = roomForRow(rng, node.row, act);
  // No two elites or two springs in a row on any road.
  for (const node of nodes.values()) {
    for (const n of node.next) {
      const child = nodes.get(key(n.row, n.col));
      if (child.type === node.type && (child.type === 'elite' || child.type === 'rest' || child.type === 'shop')) child.type = 'fight';
    }
  }
  const boss = { row: MAP_ROWS, col: 3, type: 'boss', next: [] };
  for (const node of nodes.values()) if (node.row === MAP_ROWS - 1) node.next.push({ row: MAP_ROWS, col: 3 });
  nodes.set(key(MAP_ROWS, 3), boss);
  return { act, nodes: [...nodes.values()], visited: [] };
}

function roomForRow(rng, row, act) {
  if (row === 0) return 'fight';
  if (row === 4) return 'treasure';
  if (row === MAP_ROWS - 1) return 'rest';
  const table = [['fight', 46], ['event', 22], ['shop', 8]];
  if (row >= 2) table.push(['elite', act === 0 ? 10 : 14]);
  if (row >= 3 && row !== MAP_ROWS - 2) table.push(['rest', 10]);
  return rng.weighted(table);
}

export function findNode(map, row, col) {
  return map.nodes.find((n) => n.row === row && n.col === col) ?? null;
}

/** The cells the knight may enter next: row 0 at the start, else the children of the current cell. */
export function reachableNodes(map, pos) {
  if (!pos) return map.nodes.filter((n) => n.row === 0);
  const here = findNode(map, pos.row, pos.col);
  return here ? here.next.map((n) => findNode(map, n.row, n.col)).filter(Boolean) : [];
}

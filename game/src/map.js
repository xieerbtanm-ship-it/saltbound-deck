// map.js — the branching chart of the drowned coast.
// Eight rows of rooms climb to the boss. Each node links to one or two nodes
// on the next row; the player picks a path, so rest, shop and elite detours
// are real choices against the storm clock of their own health bar.

export const NODE_INFO = {
  battle: { icon: '⚔', label: 'Battle', color: '#ff8a7a' },
  elite: { icon: '♞', label: 'Elite', color: '#ffb84d' },
  rest: { icon: '☾', label: 'Rest', color: '#7fd4a8' },
  shop: { icon: '⚖', label: 'Shop', color: '#ffd76f' },
  event: { icon: '?', label: 'Mystery', color: '#c39bff' },
  boss: { icon: '☠', label: 'Mother of Squalls', color: '#ff5d7a' },
  start: { icon: '⚓', label: 'The Last Lantern', color: '#ffe9a8' },
};

export const MAP_ROWS = 8;

function nodeTypeFor(rng, row) {
  if (row === 0) return 'battle';
  if (row === MAP_ROWS - 1) return rng.chance(0.5) ? 'rest' : 'shop';
  const roll = rng.next();
  if (roll < 0.42) return 'battle';
  if (roll < 0.56) return 'event';
  if (roll < 0.68) return 'elite';
  if (roll < 0.84) return 'rest';
  return 'shop';
}

export function generateMap(rng) {
  const rows = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    const width = row === 0 ? 2 : rng.int(2, 3);
    const nodes = [];
    for (let col = 0; col < width; col++) {
      nodes.push({
        id: row + '-' + col, row, col,
        type: nodeTypeFor(rng, row),
        next: [], visited: false,
        // jittered chart position, in 0..1 space, for the renderer
        x: 0.5 + (col - (width - 1) / 2) * 0.34 + (rng.next() - 0.5) * 0.04,
        y: row / MAP_ROWS,
      });
    }
    rows.push(nodes);
  }
  // Guarantee at least one elite and one rest on every chart.
  const flat = rows.flat();
  if (!flat.some((n) => n.type === 'elite')) rows[4][0].type = 'elite';
  if (!flat.some((n) => n.type === 'rest')) rows[5][rows[5].length - 1].type = 'rest';
  // Link each node upward to the nearest one or two nodes.
  for (let row = 0; row < MAP_ROWS - 1; row++) {
    const above = rows[row + 1];
    for (const node of rows[row]) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // No orphan above: every upper node needs at least one way in.
    for (const up of above) {
      if (!rows[row].some((n) => n.next.includes(up.id))) {
        const nearest = rows[row].slice().sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  const boss = {
    id: 'boss', row: MAP_ROWS, col: 0, type: 'boss', next: [], visited: false, x: 0.5, y: 1,
  };
  for (const node of rows[MAP_ROWS - 1]) node.next.push('boss');
  return { rows, boss, byId: indexNodes(rows, boss) };
}

function indexNodes(rows, boss) {
  const byId = {};
  for (const node of rows.flat()) byId[node.id] = node;
  byId[boss.id] = boss;
  return byId;
}

// Nodes the player may sail to next, given where they stand (null = start).
export function reachableNodes(map, currentId) {
  if (!currentId) return map.rows[0].slice();
  const current = map.byId[currentId];
  return current.next.map((id) => map.byId[id]);
}

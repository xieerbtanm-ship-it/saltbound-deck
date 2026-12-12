// enemies.js — the storm-spirits that climb the lighthouse rock.
// Each spirit has a body shape the renderer draws, a health band, and a
// move pattern. Intents are rolled from the pattern so the player can plan:
// attack (with a number), defend, buff itself, or hex the keeper.

export const ENEMIES = {
  gloamGull: {
    name: 'Gloam Gull', shape: 'gull', hp: [17, 22], hue: 210,
    blurb: 'A drowned gull with lantern eyes.',
    moves: [
      { kind: 'attack', value: 5, label: 'Peck' },
      { kind: 'attack', value: 3, hits: 2, label: 'Flurry' },
      { kind: 'debuff', weak: 1, label: 'Shriek' },
    ],
  },
  kelpHusk: {
    name: 'Kelp Husk', shape: 'husk', hp: [24, 30], hue: 145,
    blurb: 'Seaweed wrapped around a sailor-shaped absence.',
    moves: [
      { kind: 'attack', value: 6, label: 'Lash' },
      { kind: 'defend', value: 7, label: 'Tangle' },
      { kind: 'attack', value: 9, label: 'Drag Under' },
    ],
  },
  fogEel: {
    name: 'Fog Eel', shape: 'eel', hp: [20, 26], hue: 190,
    blurb: 'It swims through mist as if mist were water.',
    moves: [
      { kind: 'attack', value: 6, label: 'Coil Bite' },
      { kind: 'buff', glow: 2, label: 'Charge' },
      { kind: 'attack', value: 4, hits: 2, label: 'Twin Snap' },
    ],
  },
  rustCrab: {
    name: 'Rust Crab', shape: 'crab', hp: [29, 36], hue: 16,
    blurb: 'Its shell is a shipwreck rivet by rivet.',
    moves: [
      { kind: 'defend', value: 9, label: 'Shell Up' },
      { kind: 'attack', value: 8, label: 'Claw Shear' },
      { kind: 'attack', value: 6, label: 'Pinch' },
    ],
  },
  drownedBell: {
    name: 'Drowned Bell', shape: 'bell', hp: [27, 34], hue: 45,
    blurb: 'It tolls for ships that have not sunk yet.',
    moves: [
      { kind: 'debuff', weak: 2, label: 'Toll' },
      { kind: 'attack', value: 10, label: 'Clang' },
      { kind: 'defend', value: 7, label: 'Muffled' },
      { kind: 'attack', value: 4, hits: 3, label: 'Peal' },
    ],
  },
  squallImp: {
    name: 'Squall Imp', shape: 'imp', hp: [19, 25], hue: 265,
    blurb: 'A knot of wind that learned to giggle.',
    moves: [
      { kind: 'attack', value: 4, hits: 2, label: 'Gust Slaps' },
      { kind: 'buff', glow: 2, label: 'Swell' },
      { kind: 'attack', value: 11, label: 'Downburst' },
    ],
  },
  mirrorSquid: {
    name: 'Mirror Squid', shape: 'squid', hp: [38, 46], hue: 320,
    blurb: 'Every tentacle shows your face, slightly late.',
    moves: [
      { kind: 'attack', value: 8, label: 'Ink Lash' },
      { kind: 'debuff', weak: 1, vuln: 1, label: 'Reflection' },
      { kind: 'attack', value: 5, hits: 2, label: 'Double Image' },
      { kind: 'defend', value: 9, label: 'Glass Veil' },
    ],
  },
  harbormaw: {
    name: 'Harbormaw', shape: 'maw', hp: [50, 60], hue: 350,
    blurb: 'The harbor mouth, remembering every keel.',
    moves: [
      { kind: 'attack', value: 13, label: 'Bite the Pier' },
      { kind: 'buff', glow: 3, label: 'Inhale' },
      { kind: 'attack', value: 7, hits: 2, label: 'Grind' },
      { kind: 'defend', value: 12, label: 'Close Jaws' },
    ],
  },
  motherOfSqualls: {
    name: 'Mother of Squalls', shape: 'boss', hp: [114, 114], hue: 255,
    blurb: 'She put out every light on this coast but one. Yours.',
    moves: [
      { kind: 'attack', value: 14, label: 'Storm Hand' },
      { kind: 'debuff', weak: 2, label: 'Drown the Wick' },
      { kind: 'attack', value: 6, hits: 3, label: 'Hail of Wrecks' },
      { kind: 'buff', glow: 3, label: 'Gather Weather' },
      { kind: 'defend', value: 15, label: 'Wall of Rain' },
      { kind: 'attack', value: 19, label: 'The Long Wave' },
    ],
  },
};

const EARLY = ['gloamGull', 'kelpHusk', 'fogEel'];
const MID = ['rustCrab', 'drownedBell', 'squallImp', 'fogEel', 'kelpHusk'];
const LATE = ['mirrorSquid', 'harbormaw', 'drownedBell', 'squallImp', 'rustCrab'];

// Build the enemy group for a node: size and roster grow with the floor.
export function encounterFor(rng, nodeType, floor) {
  if (nodeType === 'boss') return ['motherOfSqualls'];
  if (nodeType === 'elite') {
    return floor >= 5 ? ['harbormaw', 'gloamGull'] : ['mirrorSquid'];
  }
  const pool = floor <= 2 ? EARLY : floor <= 5 ? MID : LATE;
  const size = floor <= 2 ? rng.int(1, 2) : floor <= 6 ? 2 : rng.int(2, 3);
  const group = [];
  for (let i = 0; i < size; i++) group.push(rng.pick(pool));
  return group;
}

export function makeEnemy(rng, id, floor) {
  const def = ENEMIES[id];
  const scale = id === 'motherOfSqualls' ? 1 : 1 + Math.max(0, floor - 1) * 0.04;
  const maxHp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
  return {
    id, name: def.name, shape: def.shape, hue: def.hue, blurb: def.blurb,
    hp: maxHp, maxHp, block: 0, glow: 0,
    vuln: 0, weak: 0, burn: 0,
    intent: null, lastMove: -1, flash: 0, dead: false,
  };
}

// Roll the next intent, never repeating the same move twice in a row.
export function rollIntent(rng, enemy) {
  const moves = ENEMIES[enemy.id].moves;
  let idx = rng.int(0, moves.length - 1);
  if (moves.length > 1 && idx === enemy.lastMove) idx = (idx + 1) % moves.length;
  enemy.lastMove = idx;
  enemy.intent = moves[idx];
  return enemy.intent;
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  if (m.kind === 'attack') {
    const per = Math.max(0, m.value + enemy.glow);
    return 'ATK ' + per + (m.hits ? '×' + m.hits : '');
  }
  if (m.kind === 'defend') return 'BLK ' + m.value;
  if (m.kind === 'buff') return 'BUFF +' + m.glow;
  return 'HEX' + (m.weak ? ' Weak ' + m.weak : '') + (m.vuln ? ' Vuln ' + m.vuln : '');
}

export function intentIcon(enemy) {
  const m = enemy.intent;
  if (!m) return '?';
  return m.kind === 'attack' ? '⚔' : m.kind === 'defend' ? '🛡' : m.kind === 'buff' ? '⬆' : '☠';
}

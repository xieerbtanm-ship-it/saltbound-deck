// cards.js — the lantern-and-tide card pool of Saltbound Deck.
// A card definition is pure data: cost, type, rarity, target, an effect bag
// the combat engine interprets, and an upgraded effect bag for rest sites.
// Effect keys: dmg, hits, aoe, block, draw, energy, heal, vuln, weak, burn,
// glow (strength), ward (dexterity), exhaust, power (a lasting combat rule).

export const RARITY = {
  starter: { label: 'Starter', color: '#9db4c6' },
  common: { label: 'Common', color: '#7fd4a8' },
  uncommon: { label: 'Uncommon', color: '#6fc3ff' },
  rare: { label: 'Rare', color: '#ffb84d' },
};

export const CARDS = {
  // ---- starter deck pieces ----
  sparkLash: {
    name: 'Spark Lash', cost: 1, type: 'Attack', rarity: 'starter', target: 'enemy',
    icon: '⚡', hue: 42, text: 'Deal 6 damage.',
    fx: { dmg: 6 }, upText: 'Deal 9 damage.', upFx: { dmg: 9 },
  },
  brineWard: {
    name: 'Brine Ward', cost: 1, type: 'Skill', rarity: 'starter', target: 'self',
    icon: '◈', hue: 205, text: 'Gain 5 Block.',
    fx: { block: 5 }, upText: 'Gain 8 Block.', upFx: { block: 8 },
  },
  // ---- commons ----
  gaffHook: {
    name: 'Gaff Hook', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy',
    icon: '⚓', hue: 18, text: 'Deal 5 damage. Apply 1 Vulnerable.',
    fx: { dmg: 5, vuln: 1 }, upText: 'Deal 7 damage. Apply 2 Vulnerable.', upFx: { dmg: 7, vuln: 2 },
  },
  kelpSnare: {
    name: 'Kelp Snare', cost: 1, type: 'Skill', rarity: 'common', target: 'enemy',
    icon: '≋', hue: 140, text: 'Apply 2 Weak.',
    fx: { weak: 2 }, upText: 'Apply 3 Weak.', upFx: { weak: 3 },
  },
  emberOil: {
    name: 'Ember Oil', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy',
    icon: '♨', hue: 12, text: 'Deal 4 damage. Apply 3 Burn.',
    fx: { dmg: 4, burn: 3 }, upText: 'Deal 6 damage. Apply 4 Burn.', upFx: { dmg: 6, burn: 4 },
  },
  tideStep: {
    name: 'Tide Step', cost: 0, type: 'Skill', rarity: 'common', target: 'self',
    icon: '➤', hue: 190, text: 'Draw 1 card.',
    fx: { draw: 1 }, upText: 'Draw 2 cards.', upFx: { draw: 2 },
  },
  shellGuard: {
    name: 'Shell Guard', cost: 1, type: 'Skill', rarity: 'common', target: 'self',
    icon: '⬟', hue: 32, text: 'Gain 7 Block.',
    fx: { block: 7 }, upText: 'Gain 10 Block.', upFx: { block: 10 },
  },
  twinFlares: {
    name: 'Twin Flares', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy',
    icon: '✦', hue: 48, text: 'Deal 3 damage twice.',
    fx: { dmg: 3, hits: 2 }, upText: 'Deal 4 damage twice.', upFx: { dmg: 4, hits: 2 },
  },
  netCast: {
    name: 'Net Cast', cost: 1, type: 'Attack', rarity: 'common', target: 'all',
    icon: '✳', hue: 165, text: 'Deal 4 damage to ALL enemies.',
    fx: { dmg: 4, aoe: true }, upText: 'Deal 6 damage to ALL enemies.', upFx: { dmg: 6, aoe: true },
  },
  lampTrim: {
    name: 'Lamp Trim', cost: 0, type: 'Skill', rarity: 'common', target: 'self',
    icon: '☼', hue: 52, text: 'Gain 1 Energy. Exhaust.',
    fx: { energy: 1, exhaust: true }, upText: 'Gain 2 Energy. Exhaust.', upFx: { energy: 2, exhaust: true },
  },
  // ---- uncommons ----
  foghornBlast: {
    name: 'Foghorn Blast', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'all',
    icon: '◎', hue: 220, text: 'Deal 8 damage to ALL. Apply 1 Weak to ALL.',
    fx: { dmg: 8, aoe: true, weak: 1 }, upText: 'Deal 11 damage to ALL. Apply 2 Weak to ALL.', upFx: { dmg: 11, aoe: true, weak: 2 },
  },
  mirrorSail: {
    name: 'Mirror Sail', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self',
    icon: '◇', hue: 260, text: 'Gain 6 Block. Draw 1 card.',
    fx: { block: 6, draw: 1 }, upText: 'Gain 9 Block. Draw 1 card.', upFx: { block: 9, draw: 1 },
  },
  stokeFlame: {
    name: 'Stoke the Flame', cost: 1, type: 'Power', rarity: 'uncommon', target: 'self',
    icon: '▲', hue: 24, text: 'Gain 2 Glow (your attacks deal +2).',
    fx: { glow: 2 }, upText: 'Gain 3 Glow.', upFx: { glow: 3 },
  },
  saltRime: {
    name: 'Salt Rime', cost: 1, type: 'Power', rarity: 'uncommon', target: 'self',
    icon: '❄', hue: 198, text: 'Gain 2 Ward (your Block cards give +2).',
    fx: { ward: 2 }, upText: 'Gain 3 Ward.', upFx: { ward: 3 },
  },
  undertow: {
    name: 'Undertow', cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy',
    icon: '↯', hue: 215, text: 'Deal 7 damage. If the target is Vulnerable, draw 1.',
    fx: { dmg: 7, drawIfVuln: 1 }, upText: 'Deal 10 damage. If Vulnerable, draw 1.', upFx: { dmg: 10, drawIfVuln: 1 },
  },
  buoyBell: {
    name: 'Buoy Bell', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self',
    icon: '♪', hue: 45, text: 'Draw 2 cards. Gain 3 Block.',
    fx: { draw: 2, block: 3 }, upText: 'Draw 3 cards. Gain 3 Block.', upFx: { draw: 3, block: 3 },
  },
  tarPitch: {
    name: 'Tar Pitch', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'enemy',
    icon: '●', hue: 8, text: 'Apply 5 Burn. Exhaust.',
    fx: { burn: 5, exhaust: true }, upText: 'Apply 7 Burn. Exhaust.', upFx: { burn: 7, exhaust: true },
  },
  riptideCut: {
    name: 'Riptide Cut', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'enemy',
    icon: '≫', hue: 185, text: 'Deal 14 damage.',
    fx: { dmg: 14 }, upText: 'Deal 19 damage.', upFx: { dmg: 19 },
  },
  // ---- rares ----
  lighthouseBeam: {
    name: 'Lighthouse Beam', cost: 3, type: 'Attack', rarity: 'rare', target: 'all',
    icon: '✺', hue: 55, text: 'Deal 16 damage to ALL. Apply 2 Vulnerable to ALL.',
    fx: { dmg: 16, aoe: true, vuln: 2 }, upText: 'Deal 21 damage to ALL. Apply 3 Vulnerable to ALL.', upFx: { dmg: 21, aoe: true, vuln: 3 },
  },
  secondDawn: {
    name: 'Second Dawn', cost: 2, type: 'Power', rarity: 'rare', target: 'self',
    icon: '☀', hue: 38, text: 'At the start of your turn, gain 1 Energy.',
    fx: { power: 'secondDawn' }, upText: 'Innate. At the start of your turn, gain 1 Energy.', upFx: { power: 'secondDawn', innate: true },
  },
  stormHarvest: {
    name: 'Storm Harvest', cost: 1, type: 'Skill', rarity: 'rare', target: 'self',
    icon: '☁', hue: 240, text: 'Draw 3 cards. Gain 1 Energy. Exhaust.',
    fx: { draw: 3, energy: 1, exhaust: true }, upText: 'Draw 3 cards. Gain 2 Energy. Exhaust.', upFx: { draw: 3, energy: 2, exhaust: true },
  },
  heartOfGlass: {
    name: 'Heart of Glass', cost: 2, type: 'Skill', rarity: 'rare', target: 'self',
    icon: '♥', hue: 340, text: 'Heal 8 HP. Gain 8 Block. Exhaust.',
    fx: { heal: 8, block: 8, exhaust: true }, upText: 'Heal 12 HP. Gain 11 Block. Exhaust.', upFx: { heal: 12, block: 11, exhaust: true },
  },
  krakenLedger: {
    name: 'Kraken Ledger', cost: 2, type: 'Power', rarity: 'rare', target: 'self',
    icon: '✎', hue: 280, text: 'Whenever you apply Burn, draw 1 card.',
    fx: { power: 'krakenLedger' }, upText: 'Innate. Whenever you apply Burn, draw 1 card.', upFx: { power: 'krakenLedger', innate: true },
  },
  finalFlare: {
    name: 'Final Flare', cost: 2, type: 'Attack', rarity: 'rare', target: 'enemy',
    icon: '✹', hue: 15, text: 'Deal 10 damage. Double it if the target is Burning.',
    fx: { dmg: 10, doubleIfBurn: true }, upText: 'Deal 14 damage. Double it if Burning.', upFx: { dmg: 14, doubleIfBurn: true },
  },
};

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push({ id: 'sparkLash', up: false });
  for (let i = 0; i < 4; i++) deck.push({ id: 'brineWard', up: false });
  deck.push({ id: 'gaffHook', up: false });
  deck.push({ id: 'emberOil', up: false });
  return deck;
}

export function cardDef(instance) {
  return CARDS[instance.id];
}
export function cardFx(instance) {
  const def = CARDS[instance.id];
  return instance.up ? def.upFx : def.fx;
}
export function cardText(instance) {
  const def = CARDS[instance.id];
  return instance.up ? def.upText : def.text;
}
export function cardName(instance) {
  const def = CARDS[instance.id];
  return def.name + (instance.up ? '+' : '');
}

// Roll one reward offer: rarity weights shift a little deeper into the run.
export function rollRewardCards(rng, floor, count) {
  const rareChance = 0.08 + floor * 0.012;
  const uncommonChance = 0.34;
  const offers = [];
  let guard = 0;
  while (offers.length < count && guard++ < 60) {
    const roll = rng.next();
    const wanted = roll < rareChance ? 'rare' : roll < rareChance + uncommonChance ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === wanted && !offers.includes(id));
    if (!pool.length) continue;
    offers.push(rng.pick(pool));
  }
  return offers;
}

export function shopPrice(cardId) {
  const rarity = CARDS[cardId].rarity;
  return rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55;
}

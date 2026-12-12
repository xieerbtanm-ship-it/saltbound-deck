// relics.js — keepsakes, bottled weather, and the strange things that wash up.
// Relics are passive run-long rules; potions are one-shot combat buttons;
// events are the mystery nodes on the chart, each a small gamble.

export const RELICS = {
  brassKey: { name: 'Brass Wick Key', icon: '⚿', text: 'Start each combat with 6 Block.' },
  stormGlass: { name: 'Storm Glass', icon: '◍', text: 'Draw 1 extra card on turn 1.' },
  saltHeart: { name: 'Salt Heart', icon: '♥', text: '+12 Max HP. Heal 12 now.' },
  gullFeather: { name: 'Gull Feather', icon: '🪶', text: 'The first Attack each combat costs 0.' },
  tideCoin: { name: 'Tide Coin', icon: '◉', text: 'Gain 25% more gold from battles.' },
  emberCharm: { name: 'Ember Charm', icon: '♨', text: 'Your Burn deals +1 damage.' },
  widowLantern: { name: 'Widow Lantern', icon: '☼', text: 'Start each combat with 1 Glow.' },
  anchorCharm: { name: 'Anchor Charm', icon: '⚓', text: 'Rest sites also heal 8 extra HP.' },
};

export const POTIONS = {
  flare: { name: 'Flare Bottle', icon: '✹', text: 'Deal 12 damage to a random enemy.' },
  brine: { name: 'Brine Draught', icon: '◈', text: 'Gain 12 Block.' },
  vigor: { name: 'Vigor Tonic', icon: '⚡', text: 'Gain 2 Energy and draw 1.' },
  mending: { name: 'Mending Salts', icon: '♥', text: 'Heal 10 HP.' },
};

export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}
export function rollPotion(rng) {
  return rng.pick(Object.keys(POTIONS));
}

// Mystery-node events. Each choice is resolved by the engine through `fx`:
// gold, heal, hurt, maxHp, card (a random reward card), relic, potion,
// upgrade (a random card in deck), remove (a random starter card).
export const EVENTS = [
  {
    id: 'wreckShrine', title: 'The Wreck Shrine',
    body: 'A shrine of splintered masts. Someone left a lit candle inside a bottle, and the flame leans toward you, listening.',
    choices: [
      { label: 'Offer 30 gold', fx: { gold: -30, relic: true }, result: 'The flame stands straight. Something brass glints in the wreckage.' },
      { label: 'Take the candle', fx: { card: true, hurt: 4 }, result: 'The candle burns your palm and teaches your hand a new trick.' },
      { label: 'Sail on', fx: {}, result: 'You leave the flame to its listening.' },
    ],
  },
  {
    id: 'talkingGull', title: 'The Gull That Bargains',
    body: 'A gull the size of a dog lands on the rail. "Shiny for secrets," it croaks. "Secrets for shiny. Fair is fair."',
    choices: [
      { label: 'Trade 40 gold', fx: { gold: -40, upgrade: true }, result: 'It whispers exactly how your lantern wants to be trimmed.' },
      { label: 'Ask for a secret free', fx: { potion: true }, result: 'It laughs, then drops a bottle it was bored of anyway.' },
      { label: 'Shoo it away', fx: { gold: 15 }, result: 'It leaves in a huff, dropping a few stolen coins.' },
    ],
  },
  {
    id: 'stillPool', title: 'The Still Pool',
    body: 'Between black rocks, a pool that the storm cannot touch. Your reflection is older, and smiling, and holding a better deck.',
    choices: [
      { label: 'Drink deeply', fx: { heal: 18 }, result: 'The water tastes of mornings before the storm.' },
      { label: 'Study the reflection', fx: { card: true, hurt: 6 }, result: 'You memorize one of her cards. It costs you a memory of your own.' },
      { label: 'Break the surface', fx: { maxHp: 5, heal: 5 }, result: 'The ripples settle into a stronger shape of you.' },
    ],
  },
  {
    id: 'sunkenChapel', title: 'The Sunken Chapel',
    body: 'At low tide the chapel door stands open. Inside, hymnals float in neat rows, and something golden turns slowly in the font.',
    choices: [
      { label: 'Wade in for the gold', fx: { gold: 70, hurt: 8 }, result: 'Cold to the bone, richer by a drowned offering.' },
      { label: 'Sing the storm hymn', fx: { remove: true }, result: 'A verse leaves you lighter: one old habit sinks away.' },
      { label: 'Close the door gently', fx: { heal: 8 }, result: 'Some doors are kindest shut. You rest a while.' },
    ],
  },
];

// combat.js — turn-based lantern combat: energy, hands, intents, statuses.
// The engine mutates the run state and records floating-text events the
// renderer animates; it never touches the DOM, so it can be unit-tested.

import { CARDS, cardFx } from './cards.js';
import { encounterFor, makeEnemy, rollIntent } from './enemies.js';

export function floater(G, anchor, text, cls) {
  G.combat.floaters.push({ id: ++G.combat.floaterSeq, anchor, text, cls: cls || '' });
  if (G.combat.floaters.length > 14) G.combat.floaters.shift();
}

export function startCombat(G, nodeType) {
  const ids = encounterFor(G.rng, nodeType, G.floor);
  const enemies = ids.map((id) => {
    const enemy = makeEnemy(G.rng, id, G.floor);
    rollIntent(G.rng, enemy);
    return enemy;
  });
  const innate = G.deck.filter((c) => cardFx(c).innate);
  const rest = G.deck.filter((c) => !cardFx(c).innate);
  G.combat = {
    nodeType, enemies,
    drawPile: G.rng.shuffle(rest), hand: [], discard: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 1,
    block: G.relics.includes('brassKey') ? 6 : 0,
    glow: G.relics.includes('widowLantern') ? 1 : 0,
    ward: 0, powers: [], selected: -1,
    playerWeak: 0, playerVuln: 0,
    freeFirstAttack: G.relics.includes('gullFeather'),
    floaters: [], floaterSeq: 0, over: null,
    log: nodeType === 'boss' ? 'The Mother of Squalls rises over the rock.'
      : nodeType === 'elite' ? 'Something old and strong blocks the light.'
      : 'Storm-spirits climb toward your lantern.',
  };
  for (const card of innate) G.combat.hand.push(card);
  drawCards(G, 5 + (G.relics.includes('stormGlass') ? 1 : 0));
  return G.combat;
}

export function drawCards(G, count) {
  const c = G.combat;
  for (let i = 0; i < count; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = G.rng.shuffle(c.discard);
      c.discard = [];
      c.log = 'The discard pile is shuffled back into the deck.';
    }
    if (c.hand.length >= 10) return;
    c.hand.push(c.drawPile.pop());
  }
}

export function effectiveCost(G, instance) {
  const def = CARDS[instance.id];
  if (G.combat.freeFirstAttack && def.type === 'Attack') return 0;
  return def.cost;
}

function damageEnemy(G, enemy, raw, source) {
  const c = G.combat;
  let amount = raw;
  if (source === 'card') {
    amount += c.glow;
    if (c.playerWeak > 0) amount = Math.floor(amount * 0.75);
  }
  if (enemy.vuln > 0 && source !== 'burn') amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = Date.now();
  const idx = c.enemies.indexOf(enemy);
  floater(G, 'enemy-' + idx, dealt > 0 ? '-' + dealt : 'Blocked', dealt > 0 ? 'dmg' : 'blk');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    G.stats.kills++;
    floater(G, 'enemy-' + idx, 'Dispersed!', 'kill');
  }
  return dealt;
}

function damagePlayer(G, raw, attacker) {
  const c = G.combat;
  let amount = raw + (attacker ? attacker.glow : 0);
  if (attacker && attacker.weak > 0) amount = Math.floor(amount * 0.75);
  if (c.playerVuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  G.hp -= dealt;
  floater(G, 'player', dealt > 0 ? '-' + dealt : 'Blocked', dealt > 0 ? 'hurt' : 'blk');
  return dealt;
}

function applyToEnemy(G, enemy, fx) {
  if (fx.vuln) { enemy.vuln += fx.vuln; floater(G, 'enemy-' + G.combat.enemies.indexOf(enemy), 'Vuln +' + fx.vuln, 'debuff'); }
  if (fx.weak) { enemy.weak += fx.weak; floater(G, 'enemy-' + G.combat.enemies.indexOf(enemy), 'Weak +' + fx.weak, 'debuff'); }
  if (fx.burn) {
    enemy.burn += fx.burn;
    floater(G, 'enemy-' + G.combat.enemies.indexOf(enemy), 'Burn +' + fx.burn, 'burn');
    if (G.combat.powers.includes('krakenLedger')) drawCards(G, 1);
  }
}

// Play hand[handIdx] at enemies[targetIdx] (ignored for self/all cards).
// Returns a small report {ok, reason, sounds:[...]} for the UI layer.
export function playCard(G, handIdx, targetIdx) {
  const c = G.combat;
  const instance = c.hand[handIdx];
  if (!instance || c.over) return { ok: false, reason: 'no card' };
  const def = CARDS[instance.id];
  const fx = cardFx(instance);
  const cost = effectiveCost(G, instance);
  if (cost > c.energy) return { ok: false, reason: 'energy' };
  const targets = def.target === 'all'
    ? c.enemies.filter((e) => !e.dead)
    : def.target === 'enemy'
      ? [c.enemies[targetIdx]].filter((e) => e && !e.dead)
      : [];
  if (def.target === 'enemy' && !targets.length) return { ok: false, reason: 'target' };

  c.energy -= cost;
  if (def.type === 'Attack') c.freeFirstAttack = false;
  c.hand.splice(handIdx, 1);
  c.selected = -1;
  const sounds = ['play'];

  if (fx.power) {
    c.powers.push(fx.power);
    floater(G, 'player', def.name + '!', 'buff');
    sounds.push('reward');
  }
  if (fx.glow) { c.glow += fx.glow; floater(G, 'player', 'Glow +' + fx.glow, 'buff'); }
  if (fx.ward) { c.ward += fx.ward; floater(G, 'player', 'Ward +' + fx.ward, 'buff'); }
  if (fx.block) {
    const gained = fx.block + c.ward;
    c.block += gained;
    floater(G, 'player', '+' + gained + ' Block', 'blk');
    sounds.push('block');
  }
  if (fx.heal) {
    const healed = Math.min(G.maxHp - G.hp, fx.heal);
    G.hp += healed;
    floater(G, 'player', '+' + healed + ' HP', 'heal');
    sounds.push('heal');
  }
  if (fx.energy) { c.energy += fx.energy; floater(G, 'player', '+' + fx.energy + ' Energy', 'buff'); }

  for (const enemy of targets) {
    if (fx.dmg) {
      let dmg = fx.dmg;
      if (fx.doubleIfBurn && enemy.burn > 0) dmg *= 2;
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && !enemy.dead; h++) damageEnemy(G, enemy, dmg, 'card');
      sounds.push('hit');
    }
    if (!enemy.dead) applyToEnemy(G, enemy, fx);
    if (fx.drawIfVuln && enemy.vuln > 0) drawCards(G, fx.drawIfVuln);
  }
  if (fx.draw) { drawCards(G, fx.draw); sounds.push('draw'); }

  if (fx.exhaust || fx.power) c.exhaustPile.push(instance);
  else c.discard.push(instance);
  c.log = 'You play ' + def.name + '.';
  checkCombatEnd(G);
  return { ok: true, sounds };
}

export function usePotion(G, potionIdx) {
  const c = G.combat;
  const id = G.potions[potionIdx];
  if (!id || c.over) return { ok: false };
  G.potions.splice(potionIdx, 1);
  if (id === 'flare') {
    const alive = c.enemies.filter((e) => !e.dead);
    if (alive.length) damageEnemy(G, G.rng.pick(alive), 12, 'potion');
  } else if (id === 'brine') {
    c.block += 12;
    floater(G, 'player', '+12 Block', 'blk');
  } else if (id === 'vigor') {
    c.energy += 2;
    drawCards(G, 1);
    floater(G, 'player', '+2 Energy', 'buff');
  } else if (id === 'mending') {
    const healed = Math.min(G.maxHp - G.hp, 10);
    G.hp += healed;
    floater(G, 'player', '+' + healed + ' HP', 'heal');
  }
  c.log = 'You uncork a potion.';
  checkCombatEnd(G);
  return { ok: true };
}

export function checkCombatEnd(G) {
  const c = G.combat;
  if (c.over) return c.over;
  if (G.hp <= 0) {
    G.hp = 0;
    c.over = 'lose';
  } else if (c.enemies.every((e) => e.dead)) {
    c.over = 'win';
  }
  return c.over;
}

// End the player's turn: burn ticks, spirits act on their intents, then a
// fresh hand is dealt. Returns sounds for the UI to play.
export function endTurn(G) {
  const c = G.combat;
  if (c.over) return [];
  const sounds = [];
  c.discard.push(...c.hand);
  c.hand = [];
  c.selected = -1;
  G.stats.turns++;

  for (const enemy of c.enemies) {
    if (enemy.dead) continue;
    if (enemy.burn > 0) {
      const burnDmg = enemy.burn + (G.relics.includes('emberCharm') ? 1 : 0);
      enemy.burn -= 1;
      damageEnemy(G, enemy, burnDmg, 'burn');
      sounds.push('burn');
      if (checkCombatEnd(G)) return sounds;
    }
    const move = enemy.intent;
    if (!move) continue;
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        const dealt = damagePlayer(G, move.value, enemy);
        sounds.push(dealt > 0 ? 'hurt' : 'block');
        if (G.hp <= 0) break;
      }
      c.log = enemy.name + ' uses ' + move.label + '.';
    } else if (move.kind === 'defend') {
      enemy.block += move.value;
      floater(G, 'enemy-' + c.enemies.indexOf(enemy), '+' + move.value + ' Block', 'blk');
      c.log = enemy.name + ' braces behind ' + move.label + '.';
    } else if (move.kind === 'buff') {
      enemy.glow += move.glow;
      floater(G, 'enemy-' + c.enemies.indexOf(enemy), 'Glow +' + move.glow, 'buff');
      c.log = enemy.name + ' swells with stormlight.';
    } else if (move.kind === 'debuff') {
      if (move.weak) c.playerWeak += move.weak;
      if (move.vuln) c.playerVuln += move.vuln;
      floater(G, 'player', move.label + '!', 'debuff');
      c.log = enemy.name + ' hexes you: ' + move.label + '.';
    }
    if (checkCombatEnd(G)) return sounds;
    rollIntent(G.rng, enemy);
  }

  // Statuses fade by one as the round closes.
  for (const enemy of c.enemies) {
    enemy.vuln = Math.max(0, enemy.vuln - 1);
    enemy.weak = Math.max(0, enemy.weak - 1);
  }
  c.playerWeak = Math.max(0, c.playerWeak - 1);
  c.playerVuln = Math.max(0, c.playerVuln - 1);

  c.turn++;
  c.block = 0;
  c.energy = c.maxEnergy + (c.powers.includes('secondDawn') ? 1 : 0);
  drawCards(G, 5);
  sounds.push('draw');
  return sounds;
}

// Gold for a won fight, before the Tide Coin relic multiplier.
export function combatGold(rng, nodeType, floor) {
  const base = nodeType === 'boss' ? 120 : nodeType === 'elite' ? rng.int(45, 65) : rng.int(16, 28);
  return base + floor * 2;
}

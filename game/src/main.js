// main.js — run state, screen flow, input, and screenshot staging.
// Saltbound Deck: keep the Last Lantern lit through nine floors of storm.
// Click cards to play them (targeted cards then ask for an enemy), number
// keys 1-9 do the same, E or Enter ends the turn, Esc closes overlays.

import { Rng, randomSeedText } from './rng.js';
import { CARDS, starterDeck, rollRewardCards, shopPrice } from './cards.js';
import { ENEMIES, makeEnemy, rollIntent } from './enemies.js';
import { generateMap } from './map.js';
import { RELICS, POTIONS, EVENTS, rollRelic, rollPotion } from './relics.js';
import { startCombat, playCard, endTurn, usePotion, combatGold, floater, effectiveCost } from './combat.js';
import { renderApp } from './render.js';
import { sfx, setMuted } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);

let G = freshTitle(params.get('seed') || randomSeedText());
let floaterTimer = null;

function freshTitle(seed) {
  return {
    screen: 'title', seed, rng: new Rng(seed),
    hp: 72, maxHp: 72, gold: 99, deck: starterDeck(),
    relics: [], potions: [], map: null, currentNodeId: null, floor: 0,
    combat: null, reward: null, shop: null, event: null, restMode: null,
    showDeck: false, muted: false, busy: false,
    stats: { kills: 0, turns: 0 },
  };
}

function startRun(seed) {
  G = freshTitle(seed);
  G.map = generateMap(G.rng);
  G.screen = 'map';
  render();
}

function render() {
  stage.innerHTML = renderApp(G);
}

function playSounds(names) {
  for (const name of names || []) if (sfx[name]) sfx[name]();
}

function scheduleFloaterClear() {
  clearTimeout(floaterTimer);
  floaterTimer = setTimeout(() => {
    if (G.combat && G.screen === 'combat' && !G.busy) {
      G.combat.floaters = [];
      render();
    }
  }, 1750);
}

function gainRelic(id) {
  if (!id || G.relics.includes(id)) return;
  G.relics.push(id);
  if (id === 'saltHeart') {
    G.maxHp += 12;
    G.hp = Math.min(G.maxHp, G.hp + 12);
  }
}

// ------------------------------------------------------------ node entry
function enterNode(nodeId) {
  const node = G.map.byId[nodeId];
  if (!node) return;
  G.currentNodeId = nodeId;
  G.floor = node.row;
  node.visited = true;
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(G, node.type);
    G.screen = 'combat';
  } else if (node.type === 'rest') {
    G.restMode = null;
    G.screen = 'rest';
  } else if (node.type === 'shop') {
    const ids = rollRewardCards(G.rng, G.floor, 4);
    G.shop = {
      mode: null, removed: false, removePrice: 75,
      cards: ids.map((id) => ({ id, price: shopPrice(id) + G.rng.int(-8, 12), sold: false })),
    };
    G.screen = 'shop';
  } else if (node.type === 'event') {
    G.event = { def: G.rng.pick(EVENTS), result: null };
    G.screen = 'event';
  }
  render();
}

function backToMap() {
  G.screen = 'map';
  G.restMode = null;
  render();
}

// --------------------------------------------------------- combat ending
function afterCombatAction(sounds) {
  playSounds(sounds);
  render();
  scheduleFloaterClear();
  const c = G.combat;
  if (!c || !c.over || G.busy) return;
  G.busy = true;
  setTimeout(() => {
    G.busy = false;
    if (c.over === 'lose') {
      G.screen = 'lose';
      sfx.lose();
    } else if (c.nodeType === 'boss') {
      G.screen = 'win';
      sfx.win();
    } else {
      let gold = combatGold(G.rng, c.nodeType, G.floor);
      if (G.relics.includes('tideCoin')) gold = Math.round(gold * 1.25);
      G.gold += gold;
      const relic = c.nodeType === 'elite' ? rollRelic(G.rng, G.relics) : null;
      const potion = G.potions.length < 3 && G.rng.chance(0.4) ? rollPotion(G.rng) : null;
      if (relic) gainRelic(relic);
      if (potion) G.potions.push(potion);
      // Rekindling the lantern after a fight mends the keeper a little.
      const mend = Math.min(G.maxHp - G.hp, 5);
      G.hp += mend;
      G.reward = { cards: rollRewardCards(G.rng, G.floor, 3), gold, relic, potion, mend };
      G.screen = 'reward';
      sfx.reward();
    }
    render();
  }, 1050);
}

function tryPlayCard(handIdx, targetIdx) {
  const c = G.combat;
  const instance = c.hand[handIdx];
  if (!instance || G.busy) return;
  const def = CARDS[instance.id];
  if (effectiveCost(G, instance) > c.energy) {
    c.log = 'Not enough Energy for ' + def.name + '.';
    render();
    return;
  }
  if (def.target === 'enemy' && targetIdx === undefined) {
    c.selected = c.selected === handIdx ? -1 : handIdx;
    sfx.click();
    render();
    return;
  }
  const report = playCard(G, handIdx, targetIdx);
  if (report.ok) afterCombatAction(report.sounds);
}

// -------------------------------------------------------------- events
function applyEventFx(fx) {
  if (fx.gold) G.gold = Math.max(0, G.gold + fx.gold);
  if (fx.heal) G.hp = Math.min(G.maxHp, G.hp + fx.heal);
  if (fx.hurt) G.hp -= fx.hurt;
  if (fx.maxHp) { G.maxHp += fx.maxHp; G.hp += fx.maxHp; }
  if (fx.card) G.deck.push({ id: rollRewardCards(G.rng, G.floor, 1)[0], up: false });
  if (fx.relic) gainRelic(rollRelic(G.rng, G.relics));
  if (fx.potion && G.potions.length < 3) G.potions.push(rollPotion(G.rng));
  if (fx.upgrade) {
    const pool = G.deck.filter((c) => !c.up);
    if (pool.length) G.rng.pick(pool).up = true;
  }
  if (fx.remove) {
    const idx = G.deck.findIndex((c) => CARDS[c.id].rarity === 'starter');
    if (idx >= 0) G.deck.splice(idx, 1);
  }
}

// ------------------------------------------------------------ click flow
const actions = {
  'start-run': () => {
    const input = document.getElementById('seed-input');
    sfx.reward();
    startRun((input && input.value.trim()) || G.seed);
  },
  'random-seed': () => { G.seed = randomSeedText(); sfx.click(); render(); },
  'new-run': () => { sfx.reward(); startRun(randomSeedText()); },
  'retry-seed': () => { sfx.click(); startRun(G.seed); },
  'enter-node': (arg) => enterNode(arg),
  'show-deck': () => { G.showDeck = true; sfx.click(); render(); },
  'hide-deck': () => { G.showDeck = false; render(); },
  'mute': () => { G.muted = !G.muted; setMuted(G.muted); render(); },
  'play-card': (arg) => tryPlayCard(Number(arg)),
  'target-enemy': (arg) => {
    const c = G.combat;
    if (c.selected >= 0) tryPlayCard(c.selected, Number(arg));
    else {
      const enemy = c.enemies[Number(arg)];
      if (enemy && !enemy.dead) {
        c.log = enemy.name + ': ' + enemy.blurb + ' Pick a card first.';
        sfx.click();
        render();
      }
    }
  },
  'end-turn': () => { if (!G.busy) afterCombatAction(endTurn(G)); },
  'use-potion': (arg) => {
    const report = usePotion(G, Number(arg));
    if (report.ok) afterCombatAction(['gold']);
  },
  'take-reward-card': (arg) => {
    G.deck.push({ id: G.reward.cards[Number(arg)], up: false });
    sfx.gold();
    backToMap();
  },
  'skip-reward': () => { sfx.click(); backToMap(); },
  'rest-heal': () => {
    const heal = Math.round(G.maxHp * 0.3) + (G.relics.includes('anchorCharm') ? 8 : 0);
    G.hp = Math.min(G.maxHp, G.hp + heal);
    sfx.heal();
    backToMap();
  },
  'rest-upgrade': () => { G.restMode = 'upgrade'; render(); },
  'rest-back': () => { G.restMode = null; render(); },
  'upgrade-card': (arg) => { G.deck[Number(arg)].up = true; sfx.reward(); backToMap(); },
  'buy-card': (arg) => {
    const ware = G.shop.cards[Number(arg)];
    if (ware.sold || G.gold < ware.price) return;
    G.gold -= ware.price;
    ware.sold = true;
    G.deck.push({ id: ware.id, up: false });
    sfx.gold();
    render();
  },
  'shop-remove': () => { G.shop.mode = 'remove'; render(); },
  'shop-back': () => { G.shop.mode = null; render(); },
  'remove-card': (arg) => {
    if (G.gold < G.shop.removePrice) return;
    G.gold -= G.shop.removePrice;
    G.shop.removed = true;
    G.deck.splice(Number(arg), 1);
    sfx.burn();
    G.shop.mode = null;
    render();
  },
  'leave-shop': () => { sfx.click(); backToMap(); },
  'event-choice': (arg) => {
    const choice = G.event.def.choices[Number(arg)];
    applyEventFx(choice.fx);
    G.event.result = choice.result;
    sfx.gold();
    render();
  },
  'event-continue': () => {
    if (G.hp <= 0) { G.hp = 0; G.screen = 'lose'; sfx.lose(); render(); }
    else backToMap();
  },
};

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el.dataset.arg);
});

window.addEventListener('keydown', (event) => {
  if (event.target && event.target.tagName === 'INPUT') {
    if (event.key === 'Enter') actions['start-run']();
    return;
  }
  if (event.key === 'Escape') {
    if (G.showDeck) { G.showDeck = false; render(); }
    else if (G.screen === 'combat' && G.combat.selected >= 0) { G.combat.selected = -1; render(); }
    return;
  }
  if (G.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    actions['start-run']();
    return;
  }
  if (G.screen !== 'combat' || G.busy) return;
  if (event.key >= '1' && event.key <= '9') tryPlayCard(Number(event.key) - 1);
  else if (event.key === 'e' || event.key === 'E' || event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    actions['end-turn']();
  }
});

// ------------------------------------------------------- stage fitting
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
}
window.addEventListener('resize', fitStage);
fitStage();

// --------------------------------------------------- screenshot staging
// ?shot=combat|map|reward|boss builds a real mid-run state through the same
// code paths a player reaches, so screenshots show the actual game.
function stageShot(kind) {
  document.body.classList.add('shot');
  startRun(params.get('seed') || 'saltbound-7');
  G.gold = 187;
  G.relics = ['brassKey', 'stormGlass', 'emberCharm'];
  G.potions = ['flare', 'vigor'];
  G.deck.push(
    { id: 'foghornBlast', up: false }, { id: 'mirrorSail', up: true },
    { id: 'emberOil', up: true }, { id: 'stokeFlame', up: false },
    { id: 'netCast', up: false }, { id: 'buoyBell', up: false },
  );
  if (kind === 'map') {
    let node = G.map.rows[0][0];
    for (let step = 0; step < 3; step++) {
      node.visited = true;
      G.currentNodeId = node.id;
      G.floor = node.row;
      node = G.map.byId[node.next[0]];
    }
    G.hp = 54;
    G.screen = 'map';
  } else if (kind === 'reward') {
    G.floor = 3;
    G.hp = 49;
    G.reward = { cards: ['lighthouseBeam', 'undertow', 'twinFlares'], gold: 34, relic: null, potion: 'brine' };
    G.screen = 'reward';
  } else if (kind === 'boss' || kind === 'combat') {
    const boss = kind === 'boss';
    G.floor = boss ? 8 : 3;
    G.hp = boss ? 61 : 57;
    startCombat(G, boss ? 'boss' : 'battle');
    const c = G.combat;
    if (!boss) {
      c.enemies = ['gloamGull', 'drownedBell', 'rustCrab'].map((id) => makeEnemy(G.rng, id, G.floor));
      c.enemies[0].hp = 19; c.enemies[0].intent = ENEMIES.gloamGull.moves[1];
      c.enemies[1].hp = 31; c.enemies[1].vuln = 2; c.enemies[1].burn = 3;
      c.enemies[1].intent = ENEMIES.drownedBell.moves[1];
      c.enemies[2].hp = 38; c.enemies[2].block = 12; c.enemies[2].intent = ENEMIES.rustCrab.moves[1];
      c.hand = [
        { id: 'sparkLash', up: false }, { id: 'emberOil', up: true },
        { id: 'mirrorSail', up: true }, { id: 'foghornBlast', up: false },
        { id: 'tideStep', up: false },
      ];
      c.energy = 2; c.block = 9; c.glow = 2; c.turn = 3; c.selected = 1;
      c.log = 'Turn 3 — the Bell means to clang for 10. Your Ember Oil is ready.';
      floater(G, 'enemy-1', '-11', 'dmg');
      floater(G, 'player', '+9 Block', 'blk');
    } else {
      const mother = c.enemies[0];
      mother.hp = 104; mother.glow = 3; mother.vuln = 1; mother.burn = 4;
      mother.intent = ENEMIES.motherOfSqualls.moves[2];
      c.hand = [
        { id: 'lighthouseBeam', up: false }, { id: 'shellGuard', up: true },
        { id: 'stokeFlame', up: false }, { id: 'finalFlare', up: false },
        { id: 'buoyBell', up: false },
      ];
      c.energy = 3; c.block = 14; c.glow = 2; c.turn = 6;
      c.log = 'The Mother of Squalls gathers a hail of wrecks — 9×3 incoming.';
      floater(G, 'enemy-0', 'Burn 4', 'burn');
    }
    G.screen = 'combat';
  }
  render();
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else render();

// Exposed for headless sanity checks; harmless in the browser.
window.__saltbound = { get state() { return G; }, startRun, enterNode, tryPlayCard, actions };

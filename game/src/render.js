// render.js — every screen of Saltbound Deck as HTML + inline SVG art.
// All figures (keeper, lighthouse, storm-spirits) are drawn with shapes in
// code; there are no image files. Buttons carry data-action attributes and
// main.js owns the single delegated click handler.

import { CARDS, RARITY, cardName, cardText } from './cards.js';
import { NODE_INFO, reachableNodes } from './map.js';
import { intentIcon, intentText } from './enemies.js';
import { RELICS, POTIONS } from './relics.js';
import { effectiveCost } from './combat.js';

export function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ------------------------------------------------------------------ scenery
export function sceneBackdrop(mood) {
  return `
  <svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0b1026"/><stop offset="0.45" stop-color="#1b2a52"/>
        <stop offset="0.72" stop-color="#3a4a7d"/><stop offset="1" stop-color="#7a5a78"/>
      </linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#274b73"/><stop offset="1" stop-color="#0a1a33"/>
      </linearGradient>
      <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffe9a8" stop-opacity="0.95"/>
        <stop offset="0.35" stop-color="#ffca6f" stop-opacity="0.45"/><stop offset="1" stop-color="#ffca6f" stop-opacity="0"/></radialGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    ${stars()}
    <circle cx="1085" cy="105" r="46" fill="#f4ecd8"/>
    <circle cx="1068" cy="92" r="42" fill="#1b2a52" opacity="0.35"/>
    <path d="M0 470 Q 220 430 460 462 T 920 455 T 1280 470 V720 H0 Z" fill="url(#sea)"/>
    ${waveLines()}
    <polygon points="118,196 760,120 760,300" fill="url(#beam)"/>
    <g>
      <path d="M40 560 L96 470 L150 560 Z" fill="#141c30"/>
      <path d="M70 478 L86 250 L112 250 L128 478 Z" fill="#e8e2d4"/>
      <path d="M78 400 L122 400 L126 448 L74 448 Z" fill="#c94f4f"/>
      <path d="M82 310 L116 310 L119 352 L79 352 Z" fill="#c94f4f"/>
      <rect x="80" y="222" width="38" height="34" rx="4" fill="#2a3350"/>
      <circle cx="99" cy="239" r="52" fill="url(#lampGlow)"/>
      <circle cx="99" cy="239" r="13" fill="#fff3c4"/>
      <path d="M74 224 L99 198 L124 224 Z" fill="#2a3350"/>
      <rect x="92" y="486" width="15" height="26" rx="7" fill="#ffca6f"/>
    </g>
    <path d="M0 640 Q 300 600 640 632 T 1280 626 V720 H0 Z" fill="#0d1626" opacity="0.85"/>
    ${mood === 'boss' ? '<ellipse cx="900" cy="180" rx="330" ry="120" fill="#120e2e" opacity="0.55"/><ellipse cx="760" cy="140" rx="220" ry="90" fill="#191238" opacity="0.6"/>' : ''}
  </svg>`;
}

function stars() {
  let out = '';
  let seed = 7;
  for (let i = 0; i < 90; i++) {
    seed = (seed * 16807) % 2147483647;
    const x = seed % 1280;
    const y = (seed >> 4) % 380;
    const r = ((seed >> 8) % 10) / 6 + 0.6;
    out += `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="#dfe9ff" opacity="${0.35 + ((seed >> 6) % 50) / 100}"/>`;
  }
  return out;
}

function waveLines() {
  let out = '';
  for (let i = 0; i < 7; i++) {
    const y = 492 + i * 30;
    out += `<path d="M-20 ${y} q 60 -14 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0" fill="none" stroke="#9fd8ff" stroke-width="2.5" opacity="${0.34 - i * 0.035}"/>`;
  }
  return out;
}

// ------------------------------------------------------------------ figures
export function keeperFigure() {
  return `
  <svg class="figure keeper-fig" viewBox="0 0 200 260" aria-label="Wren, keeper of the Last Lantern">
    <ellipse cx="100" cy="246" rx="58" ry="12" fill="#000" opacity="0.35"/>
    <path d="M62 238 L76 118 Q100 100 124 118 L140 238 Q100 252 62 238Z" fill="#2e6f73"/>
    <path d="M76 118 Q100 100 124 118 L130 170 Q100 184 70 170Z" fill="#37908f"/>
    <path d="M62 238 L76 118 L88 112 L82 240Z" fill="#245a5e"/>
    <circle cx="100" cy="82" r="30" fill="#f2c49b"/>
    <path d="M68 84 Q66 44 100 42 Q134 44 132 84 Q118 62 100 64 Q80 62 68 84Z" fill="#4a3226"/>
    <path d="M64 58 Q100 30 136 58 L128 66 Q100 48 72 66Z" fill="#f0b84d"/>
    <circle cx="89" cy="84" r="3.4" fill="#26303f"/><circle cx="111" cy="84" r="3.4" fill="#26303f"/>
    <path d="M92 98 Q100 104 108 98" stroke="#9c5a44" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M126 128 Q158 138 162 168" stroke="#2e6f73" stroke-width="17" fill="none" stroke-linecap="round"/>
    <g>
      <circle cx="164" cy="196" r="34" fill="#ffca6f" opacity="0.28"/>
      <rect x="148" y="172" width="32" height="42" rx="6" fill="#3a2c1c"/>
      <rect x="154" y="178" width="20" height="30" rx="4" fill="#ffd76f"/>
      <circle cx="164" cy="193" r="7" fill="#fff3c4"/>
      <path d="M152 172 Q164 156 176 172" stroke="#3a2c1c" stroke-width="5" fill="none"/>
    </g>
    <path d="M74 128 Q48 150 46 184" stroke="#2e6f73" stroke-width="17" fill="none" stroke-linecap="round"/>
    <rect x="84" y="150" width="32" height="10" rx="5" fill="#f0b84d"/>
  </svg>`;
}

export function enemyFigure(enemy) {
  const h = enemy.hue;
  const body = `hsl(${h} 55% 62%)`;
  const dark = `hsl(${h} 60% 34%)`;
  const pale = `hsl(${h} 80% 85%)`;
  const eyes = (x1, x2, y) => `
    <circle cx="${x1}" cy="${y}" r="10" fill="#fff"/><circle cx="${x2}" cy="${y}" r="10" fill="#fff"/>
    <circle cx="${x1}" cy="${y + 2}" r="4.6" fill="#1c2438"/><circle cx="${x2}" cy="${y + 2}" r="4.6" fill="#1c2438"/>`;
  const shapes = {
    gull: `<path d="M100 150 Q30 60 8 118 Q48 128 66 160Z" fill="${dark}"/>
      <path d="M100 150 Q170 60 192 118 Q152 128 134 160Z" fill="${dark}"/>
      <ellipse cx="100" cy="160" rx="42" ry="52" fill="${body}"/>
      <ellipse cx="100" cy="178" rx="26" ry="34" fill="${pale}"/>
      <circle cx="100" cy="102" r="30" fill="${body}"/>${eyes(88, 112, 98)}
      <path d="M88 112 L112 112 L100 138Z" fill="#f0a13d"/>
      <path d="M84 210 l-6 22 M116 210 l6 22" stroke="#f0a13d" stroke-width="6" stroke-linecap="round"/>`,
    husk: `<path d="M60 240 Q50 140 78 84 Q100 52 122 84 Q150 140 140 240 Q100 222 60 240Z" fill="${dark}"/>
      <path d="M70 230 Q84 150 74 96 M100 236 Q104 150 98 78 M130 230 Q118 150 128 96" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <ellipse cx="100" cy="96" rx="26" ry="32" fill="#10182b"/>${eyes(90, 110, 92)}
      <path d="M58 150 Q22 180 30 222 M142 150 Q178 180 170 222" stroke="${body}" stroke-width="15" fill="none" stroke-linecap="round"/>`,
    eel: `<path d="M36 226 Q30 130 92 128 Q158 126 150 66" stroke="${body}" stroke-width="42" fill="none" stroke-linecap="round"/>
      <path d="M36 226 Q30 130 92 128 Q158 126 150 66" stroke="${pale}" stroke-width="13" fill="none" stroke-linecap="round" opacity="0.55"/>
      <circle cx="152" cy="62" r="30" fill="${body}"/>${eyes(142, 164, 56)}
      <path d="M136 78 Q152 90 170 76" stroke="#1c2438" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M64 108 l-24 -22 M84 104 l-14 -28" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>`,
    crab: `<ellipse cx="100" cy="168" rx="66" ry="48" fill="${body}"/>
      <path d="M44 150 Q100 116 156 150 Q100 136 44 150Z" fill="${dark}"/>
      <circle cx="66" cy="92" r="27" fill="${body}"/><circle cx="134" cy="92" r="27" fill="${body}"/>
      <path d="M52 78 Q66 60 82 78 M118 78 Q134 60 148 78" stroke="${dark}" stroke-width="8" fill="none"/>
      <path d="M84 128 v-26 M116 128 v-26" stroke="${dark}" stroke-width="8"/>${eyes(84, 116, 96)}
      <path d="M42 196 l-30 26 M58 210 l-22 30 M158 196 l30 26 M142 210 l22 30" stroke="${dark}" stroke-width="11" stroke-linecap="round"/>
      <path d="M78 178 Q100 192 122 178" stroke="#1c2438" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    bell: `<path d="M100 36 Q146 60 148 140 L162 196 L38 196 L52 140 Q54 60 100 36Z" fill="${body}"/>
      <path d="M62 90 Q100 70 138 90" stroke="${pale}" stroke-width="9" fill="none" opacity="0.7"/>
      <rect x="34" y="192" width="132" height="18" rx="9" fill="${dark}"/>
      <circle cx="100" cy="232" r="17" fill="${dark}"/>${eyes(82, 118, 132)}
      <path d="M84 160 Q100 150 116 160" stroke="#1c2438" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="30" r="11" fill="${dark}"/>`,
    imp: `<path d="M100 52 Q150 92 138 158 Q128 224 100 238 Q72 224 62 158 Q50 92 100 52Z" fill="${body}" opacity="0.92"/>
      <path d="M70 70 Q40 40 26 66 Q48 78 60 96 M130 70 Q160 40 174 66 Q152 78 140 96" fill="${dark}"/>
      ${eyes(84, 116, 116)}
      <path d="M78 148 Q100 170 122 148 L114 162 L104 150 L94 162 L84 150Z" fill="#fff"/>
      <path d="M64 168 Q30 186 24 220 M136 168 Q170 186 176 220" stroke="${body}" stroke-width="14" fill="none" stroke-linecap="round"/>`,
    squid: `<path d="M100 30 Q152 54 148 128 Q146 168 128 184 L72 184 Q54 168 52 128 Q48 54 100 30Z" fill="${body}"/>
      <ellipse cx="100" cy="104" rx="40" ry="46" fill="${pale}" opacity="0.75"/>${eyes(82, 118, 100)}
      <path d="M88 134 Q100 142 112 134" stroke="#1c2438" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M62 182 Q48 224 66 244 M88 188 Q82 228 96 246 M114 188 Q120 228 106 246 M138 182 Q152 224 134 244" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    maw: `<path d="M22 120 Q100 40 178 120 Q186 196 140 226 Q100 246 60 226 Q14 196 22 120Z" fill="${dark}"/>
      <ellipse cx="100" cy="152" rx="66" ry="52" fill="#2a0f1e"/>
      <path d="M44 118 l14 30 14 -26 14 30 14 -26 14 30 14 -26 14 30 12 -24" fill="#f4ecd8"/>
      <path d="M52 196 l14 -26 14 22 14 -26 14 22 14 -26 14 22" fill="#e8dcc2"/>${eyes(58, 142, 78)}
      <path d="M34 84 Q14 60 30 40 M166 84 Q186 60 170 40" stroke="${body}" stroke-width="12" fill="none" stroke-linecap="round"/>`,
    boss: `<path d="M100 14 Q168 58 158 150 Q150 226 100 250 Q50 226 42 150 Q32 58 100 14Z" fill="${dark}"/>
      <path d="M100 34 Q146 70 138 146 Q132 206 100 226 Q68 206 62 146 Q54 70 100 34Z" fill="${body}" opacity="0.85"/>
      <path d="M52 84 Q6 56 4 104 Q34 104 50 128 M148 84 Q194 56 196 104 Q166 104 150 128" fill="${dark}"/>
      <circle cx="100" cy="96" r="34" fill="${pale}"/>${eyes(86, 114, 92)}
      <path d="M78 124 Q100 142 122 124 L112 140 L100 128 L88 140Z" fill="#fff"/>
      <path d="M70 176 q10 16 0 32 M100 184 q10 16 0 32 M130 176 q10 16 0 32" stroke="${pale}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M72 40 l10 -22 12 18 12 -24 12 18 10 -20 6 34 Q100 30 72 40Z" fill="#ffd76f"/>`,
  };
  return `<svg class="figure enemy-fig" viewBox="0 0 200 260" aria-label="${esc(enemy.name)}">
    <ellipse cx="100" cy="248" rx="60" ry="11" fill="#000" opacity="0.35"/>${shapes[enemy.shape] || shapes.imp}</svg>`;
}

// -------------------------------------------------------------------- cards
export function cardHtml(instance, opts) {
  const o = opts || {};
  const def = CARDS[instance.id];
  const rarity = RARITY[def.rarity];
  const cost = o.cost !== undefined ? o.cost : def.cost;
  const classes = ['card', 'type-' + def.type.toLowerCase(), o.cls || ''].join(' ');
  const attrs = o.action ? `data-action="${o.action}" data-arg="${o.arg}"` : '';
  const tag = o.action ? 'button' : 'div';
  return `
  <${tag} class="${classes}" ${attrs} style="--hue:${def.hue};--rarity:${rarity.color}"
      ${o.disabled ? 'disabled' : ''} title="${esc(cardName(instance))} — ${esc(cardText(instance))}">
    <span class="cost-gem">${cost}</span>
    ${o.hotkey ? `<span class="hotkey">${o.hotkey}</span>` : ''}
    <span class="card-name">${esc(cardName(instance))}</span>
    <span class="card-art"><span class="card-icon">${def.icon}</span>
      <span class="card-waves">≋ ≋ ≋</span></span>
    <span class="card-type">${def.type} · ${rarity.label}${def.target === 'all' ? ' · ALL' : ''}</span>
    <span class="card-text">${esc(cardText(instance))}</span>
  </${tag}>`;
}

function statusChips(list) {
  return list.filter(Boolean).map((s) => `<span class="chip ${s.cls || ''}">${s.icon} ${s.label}</span>`).join('');
}

function floatersFor(G, anchor) {
  if (!G.combat) return '';
  return G.combat.floaters
    .filter((f) => f.anchor === anchor)
    .map((f, i) => `<span class="floater ${f.cls}" style="--i:${i}">${esc(f.text)}</span>`)
    .join('');
}

// ---------------------------------------------------------------------- HUD
export function topHud(G) {
  const relics = G.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  return `
  <header class="hud">
    <div class="hud-brand">☼ SALTBOUND</div>
    <div class="hud-stat hp-stat"><span class="hud-label">HP</span>
      <span class="hp-bar"><span style="width:${Math.max(0, (G.hp / G.maxHp) * 100)}%"></span></span>
      <b>${G.hp}/${G.maxHp}</b></div>
    <div class="hud-stat">◉ <b>${G.gold}</b> gold</div>
    <div class="hud-stat">Floor <b>${Math.min(G.floor + 1, 9)}/9</b></div>
    <button class="hud-btn" data-action="show-deck">🂠 Deck <b>${G.deck.length}</b></button>
    <div class="hud-relics">${relics || '<span class="hud-dim">no relics yet</span>'}</div>
    <div class="hud-seed">seed ${esc(G.seed)}</div>
    <button class="hud-btn" data-action="mute" title="Toggle sound">${G.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

function deckOverlay(G) {
  if (!G.showDeck) return '';
  const sorted = G.deck.slice().sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || a.id.localeCompare(b.id));
  return `
  <div class="overlay">
    <div class="panel deck-panel">
      <h2>Your Deck — ${G.deck.length} cards</h2>
      <div class="deck-grid">${sorted.map((c) => cardHtml(c, { cls: 'mini' })).join('')}</div>
      <button class="big-btn" data-action="hide-deck">Close (Esc)</button>
    </div>
  </div>`;
}

// ------------------------------------------------------------------ screens
export function renderApp(G) {
  let screen = '';
  if (G.screen === 'title') screen = titleScreen(G);
  else if (G.screen === 'map') screen = mapScreen(G);
  else if (G.screen === 'combat') screen = combatScreen(G);
  else if (G.screen === 'reward') screen = rewardScreen(G);
  else if (G.screen === 'rest') screen = restScreen(G);
  else if (G.screen === 'shop') screen = shopScreen(G);
  else if (G.screen === 'event') screen = eventScreen(G);
  else if (G.screen === 'win' || G.screen === 'lose') screen = endScreen(G);
  return sceneBackdrop(G.screen === 'combat' && G.combat && G.combat.nodeType === 'boss' ? 'boss' : '')
    + (G.screen === 'title' ? '' : topHud(G)) + screen + deckOverlay(G);
}

function titleScreen(G) {
  const preview = ['lighthouseBeam', 'emberOil', 'mirrorSail', 'foghornBlast', 'stokeFlame']
    .map((id, i) => cardHtml({ id, up: false }, { cls: 'preview-card tilt-' + i })).join('');
  return `
  <main class="screen title-screen">
    <div class="title-copy">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER OF TIDE &amp; LANTERNLIGHT</div>
      <h1>SALTBOUND<br/>DECK</h1>
      <p class="title-sub">You are <b>Wren</b>, keeper of the Last Lantern. Storm-spirits climb the rock
      to put out your light. Build a deck of flares, brine and bell-metal, chart a path up the
      drowned coast, and face the <b>Mother of Squalls</b>.</p>
      <div class="title-actions">
        <button class="big-btn primary" data-action="start-run">▶ Start Run</button>
        <label class="seed-box">Seed <input id="seed-input" value="${esc(G.seed)}" maxlength="24"/></label>
        <button class="big-btn" data-action="random-seed">🎲 Random</button>
      </div>
      <div class="howto">
        <span>🖱 Click a card, then click its target</span><span>⌨ 1–9 play cards · E ends turn</span>
        <span>⚔ Read enemy intents, spend 3 Energy wisely</span><span>🗺 Choose your route: rest, shop, elite…</span>
      </div>
    </div>
    <div class="title-keeper">${keeperFigure()}</div>
    <div class="title-cards">${preview}</div>
  </main>`;
}

function mapScreen(G) {
  const reachable = reachableNodes(G.map, G.currentNodeId).map((n) => n.id);
  const all = [...G.map.rows.flat(), G.map.boss];
  const pos = (n) => ({ left: 6 + n.x * 88, top: 94 - (n.row / 8) * 88 });
  let links = '';
  for (const node of all) {
    for (const nextId of node.next) {
      const a = pos(node);
      const b = pos(G.map.byId[nextId]);
      const walked = node.visited && G.map.byId[nextId].visited;
      const open = G.currentNodeId === node.id && reachable.includes(nextId);
      links += `<line x1="${a.left * 10}" y1="${a.top * 6.4}" x2="${b.left * 10}" y2="${b.top * 6.4}"
        class="map-link ${walked ? 'walked' : ''} ${open ? 'open' : ''}"/>`;
    }
  }
  const nodes = all.map((node) => {
    const info = NODE_INFO[node.type];
    const p = pos(node);
    const isCurrent = G.currentNodeId === node.id;
    const canGo = reachable.includes(node.id);
    return `<button class="map-node ${node.type} ${canGo ? 'reachable' : ''} ${node.visited ? 'visited' : ''} ${isCurrent ? 'current' : ''}"
      style="left:${p.left}%;top:${p.top}%;--node:${info.color}"
      ${canGo ? `data-action="enter-node" data-arg="${node.id}"` : 'disabled'}
      title="${info.label}">${info.icon}<span>${node.type === 'boss' ? 'BOSS' : info.label}</span></button>`;
  }).join('');
  const legend = ['battle', 'elite', 'rest', 'shop', 'event', 'boss']
    .map((t) => `<span style="--node:${NODE_INFO[t].color}"><i>${NODE_INFO[t].icon}</i>${NODE_INFO[t].label}</span>`).join('');
  return `
  <main class="screen map-screen">
    <div class="map-head">
      <h2>🗺 Chart of the Drowned Coast</h2>
      <p>${G.currentNodeId ? 'Choose the next room. The light must keep climbing.' : 'Pick your first landing. Every route ends at the Mother of Squalls.'}</p>
    </div>
    <div class="map-chart">
      <svg class="map-links" viewBox="0 0 1000 640" preserveAspectRatio="none">${links}</svg>
      ${nodes}
      <div class="map-start">⚓ The Last Lantern</div>
    </div>
    <div class="map-legend">${legend}</div>
  </main>`;
}

function combatScreen(G) {
  const c = G.combat;
  const selectedCard = c.selected >= 0 ? c.hand[c.selected] : null;
  const targeting = selectedCard && CARDS[selectedCard.id].target === 'enemy';
  const enemies = c.enemies.map((enemy, i) => {
    if (enemy.dead) return `<div class="enemy-slot dead"><div class="dispersed">✦ dispersed ✦</div></div>`;
    const intent = enemy.intent;
    const intentCls = intent ? intent.kind : '';
    const chips = statusChips([
      enemy.block > 0 ? { icon: '🛡', label: enemy.block, cls: 'block-chip' } : null,
      enemy.glow > 0 ? { icon: '⬆', label: 'Glow ' + enemy.glow, cls: 'buff-chip' } : null,
      enemy.vuln > 0 ? { icon: '◆', label: 'Vuln ' + enemy.vuln, cls: 'debuff-chip' } : null,
      enemy.weak > 0 ? { icon: '▼', label: 'Weak ' + enemy.weak, cls: 'debuff-chip' } : null,
      enemy.burn > 0 ? { icon: '♨', label: 'Burn ' + enemy.burn, cls: 'burn-chip' } : null,
    ]);
    return `
    <div class="enemy-slot">
      <button class="enemy ${targeting ? 'targetable' : ''}" data-action="target-enemy" data-arg="${i}"
        title="${esc(enemy.name)} — ${esc(enemy.blurb)}">
        <span class="intent ${intentCls}">${intentIcon(enemy)} ${intentText(enemy)}
          <small>${intent ? esc(intent.label) : ''}</small></span>
        ${enemyFigure(enemy)}
        <span class="enemy-name">${esc(enemy.name)}</span>
        <span class="enemy-hp"><span style="width:${(enemy.hp / enemy.maxHp) * 100}%"></span>
          <b>${enemy.hp}/${enemy.maxHp}</b></span>
        <span class="chips">${chips}</span>
      </button>
      <div class="floaters">${floatersFor(G, 'enemy-' + i)}</div>
    </div>`;
  }).join('');

  const hand = c.hand.map((instance, i) => {
    const cost = effectiveCost(G, instance);
    const playable = cost <= c.energy && !c.over;
    return cardHtml(instance, {
      action: 'play-card', arg: i, cost, hotkey: i + 1,
      cls: 'hand-card ' + (playable ? 'playable' : 'unplayable') + (c.selected === i ? ' selected' : ''),
      disabled: !playable,
    });
  }).join('');

  const potions = G.potions.map((id, i) =>
    `<button class="potion" data-action="use-potion" data-arg="${i}"
       title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}">${POTIONS[id].icon}</button>`).join('');
  const powers = c.powers.map((p) =>
    `<span class="chip buff-chip">✦ ${p === 'secondDawn' ? 'Second Dawn' : 'Kraken Ledger'}</span>`).join('');
  const playerChips = statusChips([
    c.block > 0 ? { icon: '🛡', label: 'Block ' + c.block, cls: 'block-chip' } : null,
    c.glow > 0 ? { icon: '⬆', label: 'Glow ' + c.glow, cls: 'buff-chip' } : null,
    c.ward > 0 ? { icon: '◈', label: 'Ward ' + c.ward, cls: 'buff-chip' } : null,
    c.playerWeak > 0 ? { icon: '▼', label: 'Weak ' + c.playerWeak, cls: 'debuff-chip' } : null,
    c.playerVuln > 0 ? { icon: '◆', label: 'Vuln ' + c.playerVuln, cls: 'debuff-chip' } : null,
  ]) + powers;

  return `
  <main class="screen combat-screen">
    <div class="combat-log">${esc(c.log)}${targeting ? ' <b>Choose a target →</b>' : ''}</div>
    <section class="battlefield">
      <div class="keeper-slot">
        <div class="keeper-name">Wren · Keeper</div>
        ${keeperFigure()}
        <div class="keeper-hp"><span style="width:${Math.max(0, (G.hp / G.maxHp) * 100)}%"></span><b>HP ${G.hp}/${G.maxHp}</b></div>
        <div class="chips">${playerChips}</div>
        <div class="floaters">${floatersFor(G, 'player')}</div>
      </div>
      <div class="enemies enemies-${c.enemies.length}">${enemies}</div>
    </section>
    <section class="combat-bottom">
      <div class="pile-box">
        <div class="energy-orb" title="Energy"><b>${c.energy}</b><small>/${c.maxEnergy} ⚡</small></div>
        <div class="piles">
          <span title="Draw pile">🂠 Draw <b>${c.drawPile.length}</b></span>
          <span title="Discard pile">♻ Discard <b>${c.discard.length}</b></span>
          <span title="Exhausted">✦ Gone <b>${c.exhaustPile.length}</b></span>
        </div>
        <div class="potions">${potions || '<span class="hud-dim">no potions</span>'}</div>
      </div>
      <div class="hand">${hand || '<div class="empty-hand">No cards in hand — end your turn.</div>'}</div>
      <div class="turn-box">
        <div class="turn-label">Turn ${c.turn}</div>
        <button class="end-turn" data-action="end-turn" ${c.over ? 'disabled' : ''}>END<br/>TURN ⏎</button>
      </div>
    </section>
  </main>`;
}

function rewardScreen(G) {
  const r = G.reward;
  const cards = r.cards.map((id, i) =>
    cardHtml({ id, up: false }, { action: 'take-reward-card', arg: i, cls: 'reward-card' })).join('');
  const extras = [
    r.gold ? `<span class="reward-extra">◉ +${r.gold} gold</span>` : '',
    r.mend ? `<span class="reward-extra">♥ Lantern mend +${r.mend} HP</span>` : '',
    r.relic ? `<span class="reward-extra" title="${esc(RELICS[r.relic].text)}">${RELICS[r.relic].icon} Relic: ${esc(RELICS[r.relic].name)}</span>` : '',
    r.potion ? `<span class="reward-extra" title="${esc(POTIONS[r.potion].text)}">${POTIONS[r.potion].icon} ${esc(POTIONS[r.potion].name)}</span>` : '',
  ].join('');
  return `
  <main class="screen center-screen">
    <div class="panel reward-panel">
      <h2>✦ The spirits scatter ✦</h2>
      <div class="reward-extras">${extras}</div>
      <p class="panel-sub">Choose <b>1 of 3</b> cards to add to your deck (${G.deck.length} cards):</p>
      <div class="card-row">${cards}</div>
      <button class="big-btn" data-action="skip-reward">Skip — keep the deck lean</button>
    </div>
  </main>`;
}

function restScreen(G) {
  if (G.restMode === 'upgrade') {
    const choices = G.deck.map((instance, i) => instance.up ? '' :
      cardHtml(instance, { action: 'upgrade-card', arg: i, cls: 'mini pickable' })).join('');
    return `
    <main class="screen center-screen"><div class="panel wide-panel">
      <h2>☾ Trim the Wick</h2>
      <p class="panel-sub">Choose a card to upgrade for the rest of the run:</p>
      <div class="deck-grid">${choices || '<p>Every card is already upgraded.</p>'}</div>
      <button class="big-btn" data-action="rest-back">Back</button>
    </div></main>`;
  }
  const heal = Math.round(G.maxHp * 0.3) + (G.relics.includes('anchorCharm') ? 8 : 0);
  return `
  <main class="screen center-screen"><div class="panel">
    <h2>☾ A Quiet Cove</h2>
    <p class="panel-sub">The storm holds its breath. HP ${G.hp}/${G.maxHp}.</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal"><span class="choice-icon">♥</span>
        <b>Rest</b><small>Heal ${heal} HP</small></button>
      <button class="choice-card" data-action="rest-upgrade"><span class="choice-icon">⬆</span>
        <b>Trim the Wick</b><small>Upgrade a card</small></button>
    </div>
  </div></main>`;
}

function shopScreen(G) {
  const shop = G.shop;
  if (shop.mode === 'remove') {
    const choices = G.deck.map((instance, i) =>
      cardHtml(instance, { action: 'remove-card', arg: i, cls: 'mini pickable' })).join('');
    return `
    <main class="screen center-screen"><div class="panel wide-panel">
      <h2>⚖ Burn a Page</h2>
      <p class="panel-sub">Remove one card from your deck forever (${shop.removePrice} gold):</p>
      <div class="deck-grid">${choices}</div>
      <button class="big-btn" data-action="shop-back">Back</button>
    </div></main>`;
  }
  const wares = shop.cards.map((ware, i) => `
    <div class="ware">
      ${cardHtml({ id: ware.id, up: false }, { cls: 'reward-card ' + (ware.sold ? 'sold' : '') })}
      <button class="big-btn buy-btn" data-action="buy-card" data-arg="${i}"
        ${ware.sold || G.gold < ware.price ? 'disabled' : ''}>${ware.sold ? 'Sold' : '◉ ' + ware.price + ' gold'}</button>
    </div>`).join('');
  return `
  <main class="screen center-screen"><div class="panel wide-panel">
    <h2>⚖ The Gull-Merchant's Raft</h2>
    <p class="panel-sub">"Shiny for secrets, keeper. You have <b>◉ ${G.gold}</b>."</p>
    <div class="card-row">${wares}</div>
    <div class="choice-row">
      <button class="big-btn" data-action="shop-remove" ${shop.removed || G.gold < shop.removePrice ? 'disabled' : ''}>
        🔥 Remove a card — ◉ ${shop.removePrice}</button>
      <button class="big-btn primary" data-action="leave-shop">Sail on →</button>
    </div>
  </div></main>`;
}

function eventScreen(G) {
  const ev = G.event;
  if (ev.result) {
    return `
    <main class="screen center-screen"><div class="panel">
      <h2>? ${esc(ev.def.title)}</h2>
      <p class="event-body">${esc(ev.result)}</p>
      <button class="big-btn primary" data-action="event-continue">Sail on →</button>
    </div></main>`;
  }
  const choices = ev.def.choices.map((choice, i) => {
    const tooPoor = choice.fx.gold && choice.fx.gold < 0 && G.gold < -choice.fx.gold;
    return `<button class="event-choice" data-action="event-choice" data-arg="${i}" ${tooPoor ? 'disabled' : ''}>
      ${esc(choice.label)}${tooPoor ? ' (not enough gold)' : ''}</button>`;
  }).join('');
  return `
  <main class="screen center-screen"><div class="panel">
    <h2>? ${esc(ev.def.title)}</h2>
    <p class="event-body">${esc(ev.def.body)}</p>
    <div class="event-choices">${choices}</div>
  </div></main>`;
}

function endScreen(G) {
  const won = G.screen === 'win';
  return `
  <main class="screen center-screen"><div class="panel end-panel">
    <div class="end-icon">${won ? '☀' : '☾'}</div>
    <h2>${won ? 'THE LIGHT HOLDS' : 'THE LIGHT GOES OUT'}</h2>
    <p class="event-body">${won
      ? 'The Mother of Squalls unravels into ordinary rain. Ships you will never meet steer home by your lantern tonight.'
      : 'The storm takes the rock, the stairs, the lamp room. Somewhere below, a new keeper is already climbing.'}</p>
    <div class="end-stats">
      <span>Seed <b>${esc(G.seed)}</b></span><span>Floor <b>${Math.min(G.floor + 1, 9)}/9</b></span>
      <span>Spirits dispersed <b>${G.stats.kills}</b></span><span>Turns <b>${G.stats.turns}</b></span>
      <span>Deck <b>${G.deck.length} cards</b></span><span>Relics <b>${G.relics.length}</b></span>
      <span>Gold <b>◉ ${G.gold}</b></span>
    </div>
    <div class="choice-row">
      <button class="big-btn primary" data-action="new-run">↻ New Run (new seed)</button>
      <button class="big-btn" data-action="retry-seed">Retry seed ${esc(G.seed)}</button>
    </div>
  </div></main>`;
}

// Emberfall — rendering. Every screen is a pure function of game state;
// main.js owns the state and the click handling (data-action attributes).

import { cardById, relicById, potionById } from './data.js';
import { cardText, intentText, hasRelic } from './engine.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

const NODE_META = {
  battle: { glyph: '⚔', label: 'Battle' },
  elite: { glyph: '♛', label: 'Elite' },
  rest: { glyph: '☀', label: 'Rest' },
  shop: { glyph: '●', label: 'Shop' },
  event: { glyph: '?', label: 'Mystery' },
  treasure: { glyph: '◆', label: 'Treasure' },
  boss: { glyph: '♆', label: 'The Leviathan' },
};

// ------------------------------------------------------------ creatures ----
// Original inline-SVG creatures, tinted per enemy. Eyes always glow amber:
// everything in the drowned lighthouse is lit from inside.
export function creatureSvg(shape, hue, size = 150) {
  const body = `hsl(${hue} 45% 32%)`;
  const dark = `hsl(${hue} 50% 18%)`;
  const light = `hsl(${hue} 70% 55%)`;
  const eye = '#ffd27a';
  const shapes = {
    crab: `<ellipse cx="100" cy="118" rx="58" ry="40" fill="${body}"/>
      <path d="M48 96 Q14 70 26 38 Q58 44 62 82Z" fill="${dark}"/><path d="M152 96 Q186 70 174 38 Q142 44 138 82Z" fill="${dark}"/>
      <path d="M52 148 l-34 22 M70 156 l-24 26 M148 148 l34 22 M130 156 l24 26" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
      <circle cx="82" cy="104" r="8" fill="${eye}"/><circle cx="118" cy="104" r="8" fill="${eye}"/>
      <path d="M70 132 Q100 146 130 132" stroke="${light}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    eel: `<path d="M30 160 Q60 70 108 96 Q150 118 140 52 Q136 22 162 18 Q182 46 168 92 Q150 150 96 138 Q52 128 30 160Z" fill="${body}"/>
      <circle cx="152" cy="44" r="17" fill="${dark}"/><circle cx="157" cy="40" r="6" fill="${eye}"/>
      <path d="M44 148 Q84 116 122 126" stroke="${light}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`,
    moth: `<ellipse cx="52" cy="88" rx="48" ry="30" fill="${light}" opacity=".75" transform="rotate(-28 52 88)"/>
      <ellipse cx="148" cy="88" rx="48" ry="30" fill="${light}" opacity=".75" transform="rotate(28 148 88)"/>
      <ellipse cx="100" cy="112" rx="24" ry="52" fill="${body}"/>
      <path d="M88 66 Q70 34 48 30 M112 66 Q130 34 152 30" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="90" cy="92" r="7" fill="${eye}"/><circle cx="110" cy="92" r="7" fill="${eye}"/>`,
    jelly: `<path d="M42 104 Q42 34 100 34 Q158 34 158 104 Q130 88 100 104 Q70 88 42 104Z" fill="${light}" opacity=".85"/>
      <path d="M58 104 q-8 42 4 66 M84 104 q-6 48 4 74 M112 104 q6 48 -4 74 M140 104 q8 42 -4 66" stroke="${body}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="84" cy="76" r="7" fill="${eye}"/><circle cx="116" cy="76" r="7" fill="${eye}"/>`,
    acolyte: `<path d="M100 22 Q142 52 140 104 L152 182 L48 182 L60 104 Q58 52 100 22Z" fill="${body}"/>
      <ellipse cx="100" cy="78" rx="27" ry="33" fill="${dark}"/>
      <circle cx="90" cy="76" r="6" fill="${eye}"/><circle cx="110" cy="76" r="6" fill="${eye}"/>
      <path d="M64 150 Q100 132 136 150" stroke="${light}" stroke-width="6" fill="none"/>`,
    gull: `<ellipse cx="100" cy="118" rx="46" ry="34" fill="#dfe9ee"/>
      <path d="M60 104 Q14 66 8 30 Q58 44 78 84Z" fill="${body}"/><path d="M140 104 Q186 66 192 30 Q142 44 122 84Z" fill="${body}"/>
      <circle cx="100" cy="76" r="24" fill="#eef5f8"/><path d="M118 78 L152 88 L118 96Z" fill="#f2a541"/>
      <circle cx="106" cy="72" r="6" fill="#18222b"/>`,
    shark: `<path d="M14 108 Q70 58 138 72 L186 44 L172 96 Q190 116 172 140 L140 118 Q70 146 14 108Z" fill="${body}"/>
      <path d="M92 66 L116 30 L128 70Z" fill="${dark}"/>
      <path d="M40 116 Q90 132 150 112" stroke="#e8f2f5" stroke-width="7" fill="none"/>
      <circle cx="152" cy="92" r="7" fill="${eye}"/>`,
    keeper: `<path d="M62 188 L74 92 Q100 78 126 92 L138 188 Q100 176 62 188Z" fill="${dark}"/>
      <path d="M74 92 Q100 104 126 92 L130 150 Q100 140 70 150Z" fill="${body}" opacity=".65"/>
      <circle cx="100" cy="58" r="27" fill="#e8c39a"/>
      <path d="M70 52 Q100 18 130 52 L138 58 L62 58Z" fill="${dark}"/>
      <circle cx="91" cy="60" r="4" fill="#18222b"/><circle cx="109" cy="60" r="4" fill="#18222b"/>
      <path d="M92 74 Q100 79 108 74" stroke="#8a5a34" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M76 108 L40 146 M124 108 L156 138" stroke="${dark}" stroke-width="13" stroke-linecap="round"/>
      <rect x="146" y="132" width="30" height="38" rx="6" fill="#20303c"/>
      <rect x="152" y="139" width="18" height="24" rx="4" fill="#ffca6a"/>
      <circle cx="161" cy="151" r="26" fill="#ffb454" opacity=".28"/>`,
    brute: `<ellipse cx="100" cy="116" rx="66" ry="56" fill="${body}"/>
      <circle cx="58" cy="78" r="18" fill="${light}"/><circle cx="96" cy="62" r="22" fill="${light}"/><circle cx="138" cy="80" r="16" fill="${light}"/>
      <path d="M38 128 Q8 120 12 92 Q40 96 48 118Z" fill="${dark}"/><path d="M162 128 Q192 120 188 92 Q160 96 152 118Z" fill="${dark}"/>
      <circle cx="84" cy="112" r="8" fill="${eye}"/><circle cx="116" cy="112" r="8" fill="${eye}"/>
      <path d="M72 146 Q100 158 128 146" stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    siren: `<path d="M100 18 Q136 44 132 88 Q160 130 138 182 Q116 142 100 182 Q84 142 62 182 Q40 130 68 88 Q64 44 100 18Z" fill="${body}"/>
      <ellipse cx="100" cy="70" rx="24" ry="30" fill="#f0d7c8"/>
      <circle cx="91" cy="68" r="5" fill="#18222b"/><circle cx="109" cy="68" r="5" fill="#18222b"/>
      <path d="M90 88 Q100 94 110 88" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M70 120 Q100 104 130 120" stroke="${light}" stroke-width="6" fill="none"/>`,
    leviathan: `<path d="M6 168 Q16 84 74 58 Q150 26 192 84 Q158 78 138 104 Q176 104 194 140 Q150 188 74 186 Q22 184 6 168Z" fill="${body}"/>
      <path d="M40 74 L58 26 L76 66 M88 54 L112 10 L124 52 M132 48 L158 14 L162 58" fill="${dark}"/>
      <path d="M22 150 Q70 172 128 160" stroke="${light}" stroke-width="7" fill="none" opacity=".65" stroke-linecap="round"/>
      <circle cx="158" cy="88" r="11" fill="${eye}"/><circle cx="161" cy="88" r="5" fill="#3a1404"/>
      <path d="M128 118 Q162 128 192 116" stroke="#ffe9c4" stroke-width="6" fill="none"/>
      <path d="M138 122 l5 18 M156 126 l5 18 M174 122 l5 16" stroke="#ffe9c4" stroke-width="5" stroke-linecap="round"/>
      <path d="M58 118 q14 10 0 24 M82 110 q14 12 0 28" stroke="${dark}" stroke-width="6" fill="none" opacity=".7"/>`,
  };
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">${shapes[shape] || shapes.crab}</svg>`;
}

// ---------------------------------------------------------------- cards ----
export function cardHtml(card, { index = null, playable = false, selected = false, price = null, action = null } = {}) {
  const def = cardById[card.id];
  const attrs = action ? `data-action="${action}" data-index="${index}"` : '';
  return `<div class="card rarity-${def.rarity} type-${def.type} ${playable ? 'playable' : ''} ${selected ? 'selected' : ''}"
      ${attrs} ${index !== null ? `data-hand-index="${index}"` : ''} title="${esc(def.name)}">
    <div class="card-cost">${def.cost}</div>
    <div class="card-name">${esc(def.name)}${card.up ? '<span class="up">+</span>' : ''}</div>
    <div class="card-art" style="--hue:${def.hue}"><span class="card-glyph">${def.glyph}</span></div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text">${esc(cardText(card))}</div>
    ${index !== null && index < 9 ? `<div class="card-key">${index + 1}</div>` : ''}
    ${price !== null ? `<div class="card-price">● ${price}</div>` : ''}
  </div>`;
}

// --------------------------------------------------------------- chrome ----
export function topBar(run, screen) {
  const relics = run.relics.map((id) => {
    const r = relicById[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.glyph}</span>`;
  }).join('');
  const potions = run.potions.map((id, i) => {
    const p = potionById[id];
    return `<button class="potion" data-action="potion" data-index="${i}" ${screen !== 'battle' ? 'disabled' : ''}
      title="${esc(p.name)} — ${esc(p.text)}${screen === 'battle' ? ' (click to use)' : ''}">${p.glyph}</button>`;
  }).join('');
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  return `<header class="topbar">
    <div class="brand">✦ EMBERFALL</div>
    <div class="hpwrap" title="Health">
      <span class="hp-heart">♥</span>
      <div class="hpbar"><div class="hpfill" style="width:${hpPct}%"></div>
      <span class="hptext">${run.hp} / ${run.maxHp}</span></div>
    </div>
    <div class="gold" title="Gold">● ${run.gold}</div>
    <div class="floorlabel">${run.floor >= 0 ? `Floor ${run.floor + 1} / 12` : 'The shore'}</div>
    <div class="relics">${relics || '<span class="dim">no relics</span>'}</div>
    <div class="potions">${potions}</div>
    <button class="chip" data-action="deck">Deck (${run.deck.length})</button>
    <button class="chip" data-action="help">?</button>
    <button class="chip" data-action="sound" title="Toggle sound">♪</button>
  </header>`;
}

// -------------------------------------------------------------- screens ----
export function titleScreen(state) {
  const hasSave = !!state.savedRun;
  return `<div class="screen title-screen">
    <div class="lighthouse" aria-hidden="true">
      <div class="beam beam-a"></div><div class="beam beam-b"></div>
      <div class="tower"><div class="lamp"></div></div>
      <div class="sea"></div>
    </div>
    <div class="title-card">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER</div>
      <h1>EMBERFALL</h1>
      <p class="title-sub">The lighthouse drowned a century ago. Its light still burns —
        and everything below the water wants it. Climb twelve flooded floors with a deck of
        ember-cards, read each enemy's intent, and put out the Ember Leviathan.</p>
      <div class="title-actions">
        <button class="btn primary big" data-action="new-run">▶ New Run</button>
        <button class="btn big" data-action="daily-run">☀ Daily Run</button>
        ${hasSave ? '<button class="btn big" data-action="continue-run">↻ Continue</button>' : ''}
      </div>
      <div class="difficulty" role="group" aria-label="Difficulty">
        ${['easy', 'normal', 'hard'].map((d) => `<button class="chip ${state.difficulty === d ? 'on' : ''}"
          data-action="difficulty" data-value="${d}">${d}</button>`).join('')}
        <span class="dim">seed <input id="seed-input" class="seed" value="${esc(state.seedText)}" maxlength="24"></span>
      </div>
      <div class="title-how">
        <span>🃏 Build a deck</span><span>⚔ Read enemy intents</span><span>♛ Risk elites for relics</span><span>♆ Slay the Leviathan</span>
      </div>
      <p class="dim small">Mouse or keys 1–9 to play cards · E ends the turn · every run is seeded and reproducible</p>
    </div>
  </div>`;
}

export function mapScreen(state) {
  const run = state.run;
  const available = new Set(state.availableNodes);
  const visited = new Set(run.visited);
  const W = 880, H = 486, padX = 90, padY = 40;
  const pos = (node) => ({
    x: padX + node.col * ((W - padX * 2) / 4),
    y: H - padY - node.floor * ((H - padY * 2) / 11),
  });
  let edges = '';
  for (const floor of run.map) for (const node of floor) {
    for (const nextId of node.next) {
      const next = run.map.flat().find((n) => n.id === nextId);
      const a = pos(node), b = pos(next);
      const lit = visited.has(node.id) && (visited.has(nextId) || available.has(nextId));
      edges += `<path d="M${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${(a.y + b.y) / 2 - 14} ${b.x} ${b.y}"
        class="edge ${lit ? 'lit' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const floor of run.map) for (const node of floor) {
    const p = pos(node);
    const meta = NODE_META[node.type];
    const cls = ['mapnode', node.type, visited.has(node.id) ? 'visited' : '',
      available.has(node.id) ? 'available' : '', run.nodeId === node.id ? 'here' : ''].join(' ');
    nodes += `<g class="${cls}" ${available.has(node.id) ? `data-action="node" data-id="${node.id}"` : ''}
        transform="translate(${p.x} ${p.y})">
      <circle r="${node.type === 'boss' ? 30 : 21}"></circle>
      <text y="7">${meta.glyph}</text>
      <title>${meta.label} — floor ${node.floor + 1}</title></g>`;
  }
  return `<div class="screen map-screen">
    ${topBar(run, 'map')}
    <div class="map-wrap panel">
      <h2>The Drowned Lighthouse</h2>
      <p class="dim">${run.nodeId ? 'Choose your next room. Elites guard relics; rest sites heal or upgrade.' : 'Choose where the climb begins.'}</p>
      <svg class="map" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg>
      <div class="legend">${Object.entries(NODE_META).map(([k, m]) =>
        `<span class="legend-item ${k}">${m.glyph} ${m.label}</span>`).join('')}</div>
    </div>
  </div>`;
}

function enemyHtml(state, enemy) {
  const combat = state.combat;
  const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const statuses = [
    enemy.block ? `<span class="status block">◈ ${enemy.block}</span>` : '',
    enemy.str ? `<span class="status str">♜ +${enemy.str}</span>` : '',
    enemy.weak ? `<span class="status weak">☁ Weak ${enemy.weak}</span>` : '',
    enemy.vuln ? `<span class="status vuln">◎ Vuln ${enemy.vuln}</span>` : '',
    enemy.poison ? `<span class="status poison">☠ ${enemy.poison}</span>` : '',
  ].join('');
  const floaters = combat.floaters.filter((f) => f.target === enemy.uid)
    .map((f, i) => `<span class="floater ${f.cls}" style="--i:${i}">${esc(f.text)}</span>`).join('');
  const targetable = state.selectedCard !== null && !enemy.dead;
  return `<div class="enemy ${enemy.dead ? 'dead' : ''} ${targetable ? 'targetable' : ''} ${enemy.boss ? 'boss' : ''}"
      data-action="enemy" data-id="${enemy.uid}">
    ${enemy.dead ? '' : `<div class="intent" title="Enemy intent — what it will do after your turn">${esc(intentText(enemy))}</div>`}
    <div class="creature">${creatureSvg(enemy.shape, enemy.hue, enemy.boss ? 238 : 176)}${floaters}</div>
    <div class="enemy-name">${enemy.elite ? '♛ ' : ''}${esc(enemy.name)}</div>
    <div class="enemy-hp"><div class="enemy-hpfill" style="width:${hpPct}%"></div>
      <span>${enemy.hp} / ${enemy.maxHp}</span></div>
    <div class="statuses">${statuses}</div>
  </div>`;
}

export function battleScreen(state) {
  const run = state.run, combat = state.combat;
  const playerFloaters = combat.floaters.filter((f) => f.target === 'player')
    .map((f, i) => `<span class="floater ${f.cls}" style="--i:${i}">${esc(f.text)}</span>`).join('');
  const playerStatus = [
    combat.block ? `<span class="status block">◈ Block ${combat.block}</span>` : '',
    combat.str ? `<span class="status str">♜ Strength +${combat.str}</span>` : '',
    combat.thorns ? `<span class="status thorns">✿ Thorns ${combat.thorns}</span>` : '',
    combat.regen ? `<span class="status regen">♥ Regen ${combat.regen}</span>` : '',
    combat.weak ? `<span class="status weak">☁ Weak ${combat.weak}</span>` : '',
    combat.vuln ? `<span class="status vuln">◎ Vulnerable ${combat.vuln}</span>` : '',
  ].join('');
  const hand = combat.hand.map((card, i) => cardHtml(card, {
    index: i,
    playable: cardById[card.id].cost <= combat.energy && !combat.over,
    selected: state.selectedCard === i,
    action: 'card',
  })).join('');
  const energyOrbs = Array.from({ length: Math.max(combat.maxEnergy, combat.energy) }, (_, i) =>
    `<span class="orb ${i < combat.energy ? 'full' : ''}"></span>`).join('');
  return `<div class="screen battle-screen">
    ${topBar(run, 'battle')}
    <div class="arena">
      <div class="keeper">
        <div class="keeper-art">${creatureSvg('keeper', 42, 150)}${playerFloaters}</div>
        <div class="enemy-name">You, the Last Keeper</div>
        <div class="statuses">${playerStatus || '<span class="dim small">no status</span>'}</div>
        <div class="energy" title="Energy — spend it to play cards">
          <div class="orbs">${energyOrbs}</div>
          <div class="energy-text">${combat.energy} / ${combat.maxEnergy} energy</div>
        </div>
      </div>
      <div class="enemies">${combat.enemies.map((e) => enemyHtml(state, e)).join('')}</div>
      <aside class="battle-side">
        <div class="turn-label">Turn ${combat.turn}${combat.kind === 'elite' ? ' · ELITE' : combat.kind === 'boss' ? ' · BOSS' : ''}</div>
        <button class="btn primary end-turn" data-action="end-turn" ${combat.over ? 'disabled' : ''}>End Turn ⏎</button>
        <div class="piles">
          <button class="pile" data-action="pile" data-value="draw">🂠 Draw<br><b>${combat.drawPile.length}</b></button>
          <button class="pile" data-action="pile" data-value="discard">♻ Discard<br><b>${combat.discardPile.length}</b></button>
          <button class="pile" data-action="pile" data-value="exhaust">✦ Exhaust<br><b>${combat.exhaustPile.length}</b></button>
        </div>
        <div class="combat-log">${combat.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
      </aside>
    </div>
    <div class="hand-zone">
      <div class="hand-hint">${state.selectedCard !== null
        ? 'Choose a target — or press Esc to cancel.'
        : 'Click a card to play it. Targeted cards then ask for an enemy.'}</div>
      <div class="hand">${hand || '<div class="dim">No cards in hand.</div>'}</div>
    </div>
  </div>`;
}

export function rewardScreen(state) {
  const run = state.run, r = state.reward;
  const relic = r.relic ? relicById[r.relic.id] : null;
  return `<div class="screen reward-screen">
    ${topBar(run, 'reward')}
    <div class="panel center-panel">
      <h2>${state.combat?.kind === 'boss' ? '♆ The Leviathan Falls' : '✦ Victory'}</h2>
      <div class="reward-lines">
        <span>● +${r.gold} gold</span>
        ${r.potion ? `<span>${potionById[r.potion].glyph} ${esc(potionById[r.potion].name)}</span>` : ''}
        ${relic ? `<span class="relic-line">${relic.glyph} Relic: <b>${esc(relic.name)}</b> — ${esc(relic.text)}</span>` : ''}
        ${hasRelic(run, 'pearl') ? '<span>○ Tide Pearl healed 3 HP</span>' : ''}
      </div>
      <h3>Add a card to your deck</h3>
      <div class="card-row">${r.cards.map((c, i) => cardHtml(c, { index: i, action: 'reward-card', playable: true })).join('')}</div>
      <button class="btn" data-action="skip-reward">Skip — keep the deck lean</button>
    </div>
  </div>`;
}

export function shopScreen(state) {
  const run = state.run, shop = state.shop;
  return `<div class="screen shop-screen">
    ${topBar(run, 'shop')}
    <div class="panel wide-panel">
      <h2>● The Ferryman’s Shop</h2>
      <p class="dim">“Coin for the crossing, keeper. Cards, relics, and forgetting — all fairly priced.”</p>
      <div class="card-row">${shop.cards.map((item, i) => item.sold
        ? '<div class="card sold">SOLD</div>'
        : cardHtml(item.card, { index: i, action: 'buy-card', playable: run.gold >= item.price, price: item.price })).join('')}</div>
      <div class="shop-row">
        ${shop.relics.map((item, i) => {
          const r = relicById[item.id];
          return `<button class="shop-item" data-action="buy-relic" data-index="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
            <span class="shop-glyph">${r.glyph}</span><b>${esc(r.name)}</b><small>${esc(r.text)}</small>
            <span class="price">${item.sold ? 'SOLD' : `● ${item.price}`}</span></button>`;
        }).join('')}
        <button class="shop-item" data-action="buy-potion" ${shop.potion.sold || run.gold < shop.potion.price ? 'disabled' : ''}>
          <span class="shop-glyph">${potionById[shop.potion.id].glyph}</span><b>${esc(potionById[shop.potion.id].name)}</b>
          <small>${esc(potionById[shop.potion.id].text)}</small>
          <span class="price">${shop.potion.sold ? 'SOLD' : `● ${shop.potion.price}`}</span></button>
        <button class="shop-item" data-action="remove-card" ${run.gold < shop.removalPrice ? 'disabled' : ''}>
          <span class="shop-glyph">✂</span><b>Forget a Card</b><small>Remove one card from your deck, forever.</small>
          <span class="price">● ${shop.removalPrice}</span></button>
      </div>
      <button class="btn primary" data-action="leave">Leave the shop →</button>
    </div>
  </div>`;
}

export function restScreen(state) {
  const run = state.run;
  const healAmt = Math.round(run.maxHp * 0.3);
  return `<div class="screen rest-screen">
    ${topBar(run, 'rest')}
    <div class="panel center-panel">
      <div class="big-glyph">☀</div>
      <h2>A Dry Landing</h2>
      <p class="dim">For once, the floor is above the water. The lantern steadies. So do you.</p>
      <div class="choice-row">
        <button class="choice" data-action="rest-heal"><span>✚</span><b>Rest</b><small>Heal ${healAmt} HP (30%)</small></button>
        <button class="choice" data-action="rest-upgrade"><span>⚒</span><b>Smith</b><small>Upgrade a card in your deck</small></button>
      </div>
    </div>
  </div>`;
}

export function eventScreen(state) {
  const run = state.run, ev = state.event;
  return `<div class="screen event-screen">
    ${topBar(run, 'event')}
    <div class="panel center-panel">
      <div class="big-glyph">${ev.glyph}</div>
      <h2>${esc(ev.title)}</h2>
      <p class="event-body">${esc(ev.body)}</p>
      ${state.eventResult
        ? `<div class="event-result">${state.eventResult.map(esc).join(' · ')}</div>
           <button class="btn primary" data-action="leave">Climb on →</button>`
        : `<div class="choice-col">${ev.choices.map((c, i) => `
            <button class="choice wide" data-action="event-choice" data-index="${i}"
              ${c.cost && run.gold < c.cost ? 'disabled' : ''}>
              <b>${esc(c.label)}</b><small>${esc(c.hint)}</small></button>`).join('')}</div>`}
    </div>
  </div>`;
}

export function treasureScreen(state) {
  const run = state.run;
  const relic = state.treasureRelic ? relicById[state.treasureRelic.id] : null;
  return `<div class="screen treasure-screen">
    ${topBar(run, 'treasure')}
    <div class="panel center-panel">
      <div class="big-glyph">◆</div>
      <h2>A Keeper’s Cache</h2>
      <p class="dim">Someone climbed this far before you, and left their best behind.</p>
      ${relic ? `<div class="relic-line big">${relic.glyph} <b>${esc(relic.name)}</b> — ${esc(relic.text)}</div>` : '<div>+50 gold</div>'}
      <button class="btn primary" data-action="leave">Take it and climb →</button>
    </div>
  </div>`;
}

export function endScreen(state) {
  const run = state.run;
  const won = state.screen === 'victory';
  const s = run.stats;
  const score = (won ? 1000 : 0) + run.floor * 60 + s.elites * 120 + s.battles * 25
    + run.deck.length * 4 + run.relics.length * 45 + Math.max(0, run.hp) * 2;
  return `<div class="screen end-screen">
    <div class="panel center-panel">
      <div class="big-glyph">${won ? '☀' : '☾'}</div>
      <h2>${won ? 'The Light Holds' : 'The Tide Takes Another Keeper'}</h2>
      <p class="dim">${won
        ? 'Dawn breaks over a quiet sea. Somewhere below, something enormous turns in its sleep — and does not wake.'
        : `You reached floor ${run.floor + 1} of the drowned lighthouse. The lantern sinks, still burning, to wait for the next keeper.`}</p>
      <div class="stats-grid">
        <span>Score<b>${score}</b></span><span>Floors<b>${run.floor + 1} / 12</b></span>
        <span>Battles won<b>${s.battles}</b></span><span>Elites slain<b>${s.elites}</b></span>
        <span>Cards played<b>${s.cardsPlayed}</b></span><span>Damage dealt<b>${s.damageDealt}</b></span>
        <span>Deck size<b>${run.deck.length}</b></span><span>Relics<b>${run.relics.length}</b></span>
      </div>
      <p class="dim small">seed “${esc(run.seedText)}” · ${esc(run.difficulty)}</p>
      <div class="title-actions">
        <button class="btn primary big" data-action="new-run">▶ Climb Again</button>
        <button class="btn big" data-action="to-title">Title</button>
      </div>
    </div>
  </div>`;
}

// --------------------------------------------------------------- modals ----
export function modalHtml(state) {
  if (!state.modal) return '';
  const m = state.modal;
  if (m.kind === 'help') {
    return `<div class="modal-backdrop" data-action="close-modal"><div class="modal panel" data-stop="1">
      <h2>How to play</h2>
      <ul class="help-list">
        <li><b>Goal:</b> climb 12 floors and defeat the Ember Leviathan on top.</li>
        <li><b>Energy:</b> you refill each turn. Cards cost the number in their corner.</li>
        <li><b>Intents:</b> the badge over each enemy is exactly what it does after your turn — plan Block around it.</li>
        <li><b>Block</b> absorbs damage and fades at the start of your next turn.</li>
        <li><b>Weak</b> cuts attack damage by 25%. <b>Vulnerable</b> makes a target take 50% more. <b>Poison</b> ticks through Block.</li>
        <li><b>Deckbuilding:</b> after each fight, add one card or skip. A lean deck draws its best cards more often; shops can remove cards.</li>
        <li><b>Elites</b> (♛) are harder and always drop a relic. Rest sites heal or upgrade a card.</li>
        <li><b>Keys:</b> 1–9 play cards, E ends the turn, Esc cancels targeting, D views the deck.</li>
      </ul>
      <button class="btn primary" data-action="close-modal">Back to the climb</button></div></div>`;
  }
  const titles = {
    deck: 'Your Deck', draw: 'Draw Pile', discard: 'Discard Pile', exhaust: 'Exhaust Pile',
    upgrade: 'Choose a card to upgrade', remove: 'Choose a card to forget',
  };
  const cards = m.cards || [];
  const action = m.kind === 'upgrade' ? 'pick-upgrade' : m.kind === 'remove' ? 'pick-remove' : null;
  return `<div class="modal-backdrop" data-action="close-modal"><div class="modal panel wide" data-stop="1">
    <h2>${titles[m.kind] || 'Cards'} <span class="dim">(${cards.length})</span></h2>
    <div class="card-grid">${cards.map((c, i) => cardHtml(c, {
      index: i, action, playable: !!action && !(m.kind === 'upgrade' && c.up),
    })).join('') || '<p class="dim">Empty.</p>'}</div>
    <button class="btn" data-action="close-modal">Close</button></div></div>`;
}

export function toastHtml(state) {
  return state.toast ? `<div class="toast">${esc(state.toast)}</div>` : '';
}

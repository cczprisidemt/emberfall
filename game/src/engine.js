// Emberfall — run and combat engine. Pure state transitions: render.js draws
// whatever this module holds, main.js feeds it player intent. No DOM here,
// which is what lets the built-in autotest simulate whole runs headlessly.

import { Rng, clamp } from './rng.js';
import { CARDS, cardById, rewardPool, ENEMIES, ENCOUNTERS, RELICS, POTIONS, EVENTS } from './data.js';

let uidCounter = 1;
export const mkCard = (id, up = false) => ({ uid: uidCounter++, id, up });

export function starterDeck() {
  return [
    ...Array.from({ length: 5 }, () => mkCard('strike')),
    ...Array.from({ length: 4 }, () => mkCard('guard')),
    mkCard('flare'),
  ];
}

// ---------------------------------------------------------------- map ------
const FLOORS = 12; // floor 11 is the boss
export function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < FLOORS; f++) {
    if (f === FLOORS - 1) {
      floors.push([{ id: `${f}-0`, floor: f, col: 2, type: 'boss', next: [] }]);
      continue;
    }
    const width = f === 0 ? 3 : rng.int(2, 4);
    const cols = rng.shuffle([0, 1, 2, 3, 4]).slice(0, width).sort((a, b) => a - b);
    floors.push(cols.map((col, i) => ({ id: `${f}-${i}`, floor: f, col, type: nodeType(rng, f), next: [] })));
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    for (const node of floors[f]) {
      const targets = floors[f + 1]
        .map((n) => ({ n, d: Math.abs(n.col - node.col) }))
        .sort((a, b) => a.d - b.d);
      node.next.push(targets[0].n.id);
      if (targets[1] && rng.chance(0.55)) node.next.push(targets[1].n.id);
    }
    // guarantee every node on the next floor is reachable from somewhere
    for (const n of floors[f + 1]) {
      if (!floors[f].some((p) => p.next.includes(n.id))) {
        const nearest = floors[f].slice().sort((a, b) => Math.abs(a.col - n.col) - Math.abs(b.col - n.col))[0];
        nearest.next.push(n.id);
      }
    }
  }
  return floors;
}

function nodeType(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === FLOORS - 2) return 'rest';
  if (floor === 5) return rng.pick(['treasure', 'rest', 'event']);
  return rng.weighted([
    ['battle', 46], ['event', 16], ['elite', floor >= 3 ? 13 : 0],
    ['rest', 12], ['shop', 9], ['treasure', 4],
  ]);
}

export const nodeById = (run, id) => run.map.flat().find((n) => n.id === id);

// ---------------------------------------------------------------- run ------
export function newRun(seedText, difficulty = 'normal') {
  const rng = new Rng(seedText);
  const maxHp = difficulty === 'hard' ? 68 : difficulty === 'easy' ? 90 : 78;
  return {
    seedText, difficulty, rng,
    hp: maxHp, maxHp, gold: 99,
    deck: starterDeck(), relics: [], potions: ['ward'],
    map: generateMap(rng), nodeId: null, visited: [],
    floor: -1, removals: 0, phoenixUsed: false,
    stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 },
  };
}

export const hasRelic = (run, id) => run.relics.includes(id);

export function gainRelic(run, rng) {
  const owned = new Set(run.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id) && r.id !== 'lanternoil');
  if (!pool.length) { run.gold += 50; return null; }
  const relic = rng.pick(pool);
  run.relics.push(relic.id);
  return relic;
}

export function cardRewardChoices(run, rng, count) {
  const n = count ?? (hasRelic(run, 'compass') ? 4 : 3);
  const choices = [];
  const seen = new Set();
  let guard = 0;
  while (choices.length < n && guard++ < 200) {
    const rarity = rng.weighted([['common', 58], ['uncommon', 32], ['rare', 10]]);
    const pool = rewardPool.filter((c) => c.rarity === rarity && !seen.has(c.id));
    if (!pool.length) continue;
    const card = rng.pick(pool);
    seen.add(card.id);
    choices.push(mkCard(card.id));
  }
  return choices;
}

export function randomCard(rng, rarity) {
  const pool = rarity ? rewardPool.filter((c) => c.rarity === rarity) : rewardPool;
  return mkCard(rng.pick(pool).id);
}

// ------------------------------------------------------------- combat ------
export function startCombat(run, kind) {
  const rng = run.rng;
  const tier = kind === 'boss' ? 'boss' : kind === 'elite' ? 'elite'
    : run.floor <= 2 ? 'early' : run.floor <= 6 ? 'mid' : 'late';
  const defIds = rng.pick(ENCOUNTERS[tier]);
  const scale = run.difficulty === 'hard' ? 1.18 : run.difficulty === 'easy' ? 0.88 : 1;
  const enemies = defIds.map((defId, i) => {
    const def = ENEMIES[defId];
    const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale * (1 + run.floor * 0.006));
    return {
      uid: uidCounter++, defId, name: def.name, shape: def.shape, hue: def.hue,
      hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, poison: 0,
      moveIndex: rng.int(0, def.moves.length - 1), intent: null, flash: 0, dead: false,
      elite: !!def.elite, boss: !!def.boss, slot: i,
    };
  });
  const combat = {
    kind, enemies, turn: 0,
    energy: 0, maxEnergy: 3 + (hasRelic(run, 'lanternoil') ? 1 : 0),
    block: hasRelic(run, 'emberheart') ? 6 : 0,
    str: hasRelic(run, 'anchor') ? 1 : 0,
    thorns: hasRelic(run, 'thorncrown') ? 2 : 0,
    regen: 0, weak: 0, vuln: 0,
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    log: [], floaters: [], firstAttackUsed: false, over: null,
  };
  for (const e of enemies) rollIntent(run, combat, e);
  beginPlayerTurn(run, combat, true);
  log(combat, kind === 'boss' ? 'The Ember Leviathan rises from the flooded stairwell!'
    : kind === 'elite' ? 'An elite horror blocks the way!' : 'Enemies approach through the spray.');
  return combat;
}

export function log(combat, text) {
  combat.log.unshift(text);
  combat.log = combat.log.slice(0, 6);
}

function rollIntent(run, combat, enemy) {
  const def = ENEMIES[enemy.defId];
  enemy.intent = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex++;
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  switch (m.kind) {
    case 'attack': {
      const per = Math.max(0, m.dmg + enemy.str);
      const shown = enemy.weak > 0 ? Math.floor(per * 0.75) : per;
      return m.hits > 1 ? `⚔ ${shown}×${m.hits}` : `⚔ ${shown}`;
    }
    case 'block': return `◈ Block ${m.amt}`;
    case 'buff': return `♜ +${m.str} Strength`;
    case 'debuff': return m.weak ? `☁ Weak ${m.weak}` : `◎ Vulnerable ${m.vuln}`;
    case 'poison': return `☠ Poison ${m.amt}`;
    case 'heal': return `✚ Heal ${m.amt}`;
    default: return m.kind;
  }
}

export function drawCards(run, combat, n) {
  for (let i = 0; i < n; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      log(combat, 'The discard pile is shuffled back into the deck.');
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}

export function beginPlayerTurn(run, combat, first = false) {
  combat.turn++;
  run.stats.turns++;
  if (!first) combat.block = 0;
  combat.energy = combat.maxEnergy + (first && hasRelic(run, 'brasskey') ? 1 : 0);
  if (combat.regen > 0) heal(run, combat.regen, combat);
  const draw = 5 + (first && hasRelic(run, 'spyglass') ? 1 : 0);
  drawCards(run, combat, draw);
  if (combat.weak > 0) combat.weak--;
  if (combat.vuln > 0) combat.vuln--;
}

export function heal(run, amt, combat) {
  const before = run.hp;
  run.hp = clamp(run.hp + amt, 0, run.maxHp);
  if (combat && run.hp > before) addFloater(combat, 'player', `+${run.hp - before}`, 'heal');
  return run.hp - before;
}

export function addFloater(combat, target, text, cls) {
  combat.floaters.push({ id: uidCounter++, target, text, cls, at: Date.now() });
  combat.floaters = combat.floaters.slice(-14);
}

// Damage to an enemy, honouring vulnerable / weak / block / poison rules.
export function damageEnemy(run, combat, enemy, base, { fromCard = false } = {}) {
  if (enemy.dead || base <= 0) return 0;
  let dmg = base;
  if (fromCard) {
    dmg += combat.str;
    if (combat.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (hasRelic(run, 'whetstone') && !combat.firstAttackUsed) {
      dmg += 8;
      combat.firstAttackUsed = true;
      log(combat, 'The Whetstone bites: +8 damage.');
    }
  }
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  enemy.flash = Date.now();
  run.stats.damageDealt += dealt;
  addFloater(combat, enemy.uid, blocked && !dealt ? 'Blocked' : `-${dealt}`, dealt ? 'dmg' : 'block');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    log(combat, `${enemy.name} is extinguished.`);
    addFloater(combat, enemy.uid, '✦', 'kill');
  }
  checkCombatEnd(run, combat);
  return dealt;
}

export function damagePlayer(run, combat, base, attacker = null) {
  let dmg = base;
  if (attacker && attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (combat.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  addFloater(combat, 'player', blocked && !dealt ? 'Blocked' : `-${dealt}`, dealt ? 'hurt' : 'block');
  if (attacker && combat.thorns > 0 && dealt >= 0) {
    damageEnemy(run, combat, attacker, combat.thorns);
  }
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenixfeather') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = 15;
      log(combat, 'The Phoenix Feather burns — you rise at 15 HP!');
      addFloater(combat, 'player', 'Reborn!', 'heal');
    } else {
      run.hp = 0;
      combat.over = 'defeat';
    }
  }
  return dealt;
}

function checkCombatEnd(run, combat) {
  if (!combat.over && combat.enemies.every((e) => e.dead)) combat.over = 'victory';
}

export function cardFx(card) {
  const def = cardById[card.id];
  return card.up && def.up ? def.up : def.fx;
}
export function cardText(card) {
  const def = cardById[card.id];
  return card.up && def.upText ? def.upText : def.text;
}

export function canPlay(run, combat, card) {
  return !combat.over && cardById[card.id].cost <= combat.energy;
}

// Play hand[index]; targetUid required for single-target cards.
export function playCard(run, combat, index, targetUid = null) {
  const card = combat.hand[index];
  if (!card || !canPlay(run, combat, card)) return { ok: false, why: 'Not enough energy.' };
  const def = cardById[card.id];
  const fx = cardFx(card);
  const living = combat.enemies.filter((e) => !e.dead);
  let targets = [];
  if (def.target === 'enemy') {
    const t = living.find((e) => e.uid === targetUid) || (living.length === 1 ? living[0] : null);
    if (!t) return { ok: false, why: 'Choose a target.' };
    targets = [t];
  } else if (def.target === 'all') {
    targets = living;
  }
  combat.energy -= def.cost;
  combat.hand.splice(index, 1);
  run.stats.cardsPlayed++;
  const hits = fx.hits || 1;
  const aliveBefore = new Set(targets.filter((e) => !e.dead).map((e) => e.uid));
  for (const enemy of targets) {
    for (let h = 0; h < hits; h++) {
      if (enemy.dead) break;
      if (fx.dmg) {
        let base = fx.dmg;
        if (fx.doubleVsVuln && enemy.vuln > 0) base *= 2;
        damageEnemy(run, combat, enemy, base, { fromCard: true });
      }
      if (fx.dmgFromBlock) damageEnemy(run, combat, enemy, combat.block, { fromCard: false });
    }
    if (fx.weak) enemy.weak += fx.weak;
    if (fx.vuln) enemy.vuln += fx.vuln;
    if (fx.poison) enemy.poison += fx.poison;
  }
  if (fx.energyOnKill && targets.some((e) => e.dead && aliveBefore.has(e.uid))) combat.energy += fx.energyOnKill;
  if (fx.block) { combat.block += fx.block; addFloater(combat, 'player', `◈ +${fx.block}`, 'block'); }
  if (fx.energy) combat.energy += fx.energy;
  if (fx.heal) heal(run, fx.heal, combat);
  if (fx.str) combat.str += fx.str;
  if (fx.thorns) combat.thorns += fx.thorns;
  if (fx.regen) combat.regen += fx.regen;
  if (fx.selfHarm) damagePlayer(run, combat, fx.selfHarm);
  if (fx.draw) drawCards(run, combat, fx.draw);
  log(combat, `You play ${def.name}${card.up ? '+' : ''}.`);
  if (fx.exhaust || def.type === 'power') combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  checkCombatEnd(run, combat);
  return { ok: true, def };
}

export function usePotion(run, combat, index) {
  const id = run.potions[index];
  if (!id || combat.over) return false;
  run.potions.splice(index, 1);
  const living = combat.enemies.filter((e) => !e.dead);
  if (id === 'fire') living.forEach((e) => damageEnemy(run, combat, e, 14));
  if (id === 'ward') combat.block += 12;
  if (id === 'surge') combat.energy += 2;
  if (id === 'elixir') heal(run, 12, combat);
  if (id === 'might') combat.str += 2;
  log(combat, `You quaff a potion.`);
  checkCombatEnd(run, combat);
  return true;
}

// Enemy phase, then a fresh player turn (unless the fight ended).
export function endTurn(run, combat) {
  if (combat.over) return;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  for (const enemy of combat.enemies) {
    if (enemy.dead || combat.over) continue;
    // poison ticks at the start of the enemy's turn, ignoring block
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      addFloater(combat, enemy.uid, `☠ -${enemy.poison}`, 'poison');
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) { enemy.dead = true; enemy.hp = 0; log(combat, `${enemy.name} succumbs to poison.`); }
      checkCombatEnd(run, combat);
      if (enemy.dead || combat.over) continue;
    }
    const m = enemy.intent;
    enemy.block = 0;
    if (m.kind === 'attack') {
      const hits = m.hits || 1;
      for (let h = 0; h < hits; h++) {
        if (enemy.dead || combat.over) break;
        damagePlayer(run, combat, m.dmg + enemy.str, enemy);
      }
      log(combat, `${enemy.name} attacks.`);
    } else if (m.kind === 'block') {
      enemy.block += m.amt;
      log(combat, `${enemy.name} braces behind ${m.amt} Block.`);
    } else if (m.kind === 'buff') {
      enemy.str += m.str;
      log(combat, `${enemy.name} grows stronger (+${m.str} Strength).`);
    } else if (m.kind === 'debuff') {
      if (m.weak) combat.weak += m.weak;
      if (m.vuln) combat.vuln += m.vuln;
      log(combat, `${enemy.name} dims your lantern.`);
    } else if (m.kind === 'poison') {
      // player poison is immediate lantern-sickness: lose HP through block
      damagePlayer(run, combat, m.amt, enemy);
      log(combat, `${enemy.name} stings you for ${m.amt}.`);
    } else if (m.kind === 'heal') {
      enemy.hp = clamp(enemy.hp + m.amt, 0, enemy.maxHp);
      addFloater(combat, enemy.uid, `+${m.amt}`, 'heal');
      log(combat, `${enemy.name} mends itself.`);
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    rollIntent(run, combat, enemy);
  }
  if (!combat.over) beginPlayerTurn(run, combat);
}

// ------------------------------------------------------------- rewards -----
export function combatRewards(run, combat) {
  const rng = run.rng;
  const base = combat.kind === 'boss' ? 120 : combat.kind === 'elite' ? rng.int(35, 55) : rng.int(14, 28);
  const gold = Math.round(base * (hasRelic(run, 'coinpurse') ? 1.4 : 1));
  run.gold += gold;
  run.stats.goldEarned += gold;
  run.stats.battles++;
  if (combat.kind === 'elite') run.stats.elites++;
  if (hasRelic(run, 'pearl')) heal(run, 3);
  const potion = rng.chance(0.38) && run.potions.length < 3 ? rng.pick(POTIONS).id : null;
  if (potion) run.potions.push(potion);
  const relic = combat.kind === 'elite' ? gainRelic(run, rng)
    : combat.kind === 'boss' ? (run.relics.push('lanternoil'), { id: 'lanternoil' }) : null;
  return { gold, potion, relic, cards: cardRewardChoices(run, rng) };
}

export function shopStock(run) {
  const rng = run.rng;
  const discount = hasRelic(run, 'seaglass') ? 0.75 : 1;
  const price = (base) => Math.round(base * discount);
  const cards = cardRewardChoices(run, rng, 5).map((card) => ({
    card, sold: false,
    price: price(cardById[card.id].rarity === 'rare' ? rng.int(140, 170)
      : cardById[card.id].rarity === 'uncommon' ? rng.int(68, 92) : rng.int(42, 62)),
  }));
  const relicPool = RELICS.filter((r) => !run.relics.includes(r.id) && r.id !== 'lanternoil');
  const relics = rng.shuffle(relicPool).slice(0, 2).map((r) => ({ id: r.id, sold: false, price: price(rng.int(130, 175)) }));
  return {
    cards, relics,
    potion: { id: rng.pick(POTIONS).id, sold: false, price: price(48) },
    removalPrice: price(75 + run.removals * 25),
  };
}

export function applyEventChoice(run, choice) {
  const fx = choice.fx || {};
  const notes = [];
  if (choice.cost) { run.gold -= choice.cost; notes.push(`-${choice.cost} gold`); }
  if (fx.gold) { run.gold += fx.gold; run.stats.goldEarned += fx.gold; notes.push(`+${fx.gold} gold`); }
  if (fx.heal) notes.push(`Healed ${heal(run, fx.heal)} HP`);
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp += fx.maxHp; notes.push(`+${fx.maxHp} max HP`); }
  if (fx.selfHarm) { run.hp = Math.max(1, run.hp - fx.selfHarm); notes.push(`-${fx.selfHarm} HP`); }
  if (fx.card) { const c = randomCard(run.rng); run.deck.push(c); notes.push(`Gained ${cardById[c.id].name}`); }
  if (fx.rareCard) { const c = randomCard(run.rng, 'rare'); run.deck.push(c); notes.push(`Gained ${cardById[c.id].name}`); }
  if (fx.potion && run.potions.length < 3) { const p = run.rng.pick(POTIONS); run.potions.push(p.id); notes.push(`Gained ${p.name}`); }
  if (fx.relic) { const r = gainRelic(run, run.rng); notes.push(r ? `Gained relic: ${r.name}` : '+50 gold'); }
  if (fx.removeRandom && run.deck.length > 5) {
    const i = run.rng.int(0, run.deck.length - 1);
    notes.push(`Removed ${cardById[run.deck[i].id].name}`);
    run.deck.splice(i, 1);
  }
  if (fx.upgradeRandom) {
    const pool = run.deck.filter((c) => !c.up);
    for (let i = 0; i < fx.upgradeRandom && pool.length; i++) {
      const c = pool.splice(run.rng.int(0, pool.length - 1), 1)[0];
      c.up = true;
      notes.push(`Upgraded ${cardById[c.id].name}`);
    }
  }
  return notes;
}

export const pickEvent = (run) => run.rng.pick(EVENTS);
export { CARDS };

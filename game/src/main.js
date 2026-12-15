// Emberfall — application shell: state, input, saving, demo scenes, autotest.
// All rules live in engine.js; all markup lives in render.js.

import { Rng, dailySeed } from './rng.js';
import { cardById } from './data.js';
import * as E from './engine.js';
import * as R from './render.js';
import { sfx, setSound, soundOn } from './audio.js';

const SAVE_KEY = 'emberfall-save-v1';
const app = document.getElementById('app');

const state = {
  screen: 'title',
  difficulty: 'normal',
  seedText: 'emberfall',
  run: null,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  eventResult: null,
  treasureRelic: null,
  availableNodes: [],
  selectedCard: null,
  modal: null,
  toast: null,
  savedRun: loadSave(),
};
let toastTimer = null;

function toast(text) {
  state.toast = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { state.toast = null; draw(); }, 2600);
}

function draw() {
  const screens = {
    title: R.titleScreen, map: R.mapScreen, battle: R.battleScreen,
    reward: R.rewardScreen, shop: R.shopScreen, rest: R.restScreen,
    event: R.eventScreen, treasure: R.treasureScreen,
    victory: R.endScreen, defeat: R.endScreen,
  };
  app.innerHTML = (screens[state.screen] || R.titleScreen)(state) + R.modalHtml(state) + R.toastHtml(state);
}

// ---------------------------------------------------------------- saving ---
// The RNG state is a single integer, so a run serialises whole.
function save() {
  if (!state.run || state.screen === 'victory' || state.screen === 'defeat') {
    localStorage.removeItem(SAVE_KEY);
    state.savedRun = null;
    return;
  }
  const run = state.run;
  const data = {
    ...run, rng: undefined, rngState: run.rng.state,
    screen: state.screen === 'battle' ? 'map' : state.screen,
    availableNodes: state.availableNodes,
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    state.savedRun = data;
  } catch { /* private mode: play on without saving */ }
}
function loadSave() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { return null; }
}
function restore(data) {
  const run = { ...data };
  run.rng = new Rng(1);
  run.rng.state = data.rngState >>> 0;
  delete run.rngState;
  state.run = run;
  state.availableNodes = data.availableNodes || [];
  state.screen = data.screen || 'map';
  state.combat = null;
}

// ------------------------------------------------------------- run flow ----
function startRun(seedText) {
  state.run = E.newRun(seedText || 'emberfall', state.difficulty);
  state.combat = null;
  state.selectedCard = null;
  state.modal = null;
  state.availableNodes = state.run.map[0].map((n) => n.id);
  state.screen = 'map';
  save();
  draw();
}

function enterNode(nodeId) {
  const run = state.run;
  const node = E.nodeById(run, nodeId);
  if (!node || !state.availableNodes.includes(nodeId)) return;
  run.nodeId = nodeId;
  run.floor = node.floor;
  run.visited.push(nodeId);
  state.availableNodes = node.next.slice();
  sfx.select();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    state.combat = E.startCombat(run, node.type);
    state.screen = 'battle';
    sfx.turn();
  } else if (node.type === 'shop') {
    state.shop = E.shopStock(run);
    state.screen = 'shop';
  } else if (node.type === 'rest') {
    state.screen = 'rest';
  } else if (node.type === 'event') {
    state.event = E.pickEvent(run);
    state.eventResult = null;
    state.screen = 'event';
  } else if (node.type === 'treasure') {
    state.treasureRelic = E.gainRelic(run, run.rng);
    state.screen = 'treasure';
    sfx.reward();
  }
  save();
  draw();
}

function afterCombat() {
  const run = state.run;
  if (state.combat.over === 'defeat') {
    state.screen = 'defeat';
    sfx.death();
  } else if (state.combat.kind === 'boss') {
    state.reward = E.combatRewards(run, state.combat);
    state.screen = 'victory';
    sfx.reward();
  } else {
    state.reward = E.combatRewards(run, state.combat);
    state.screen = 'reward';
    sfx.reward();
  }
  state.selectedCard = null;
  save();
  draw();
}

function toMap() {
  state.screen = 'map';
  state.reward = null;
  state.shop = null;
  state.event = null;
  state.eventResult = null;
  save();
  draw();
}

// ---------------------------------------------------------------- input ----
function playHandCard(index, targetUid = null) {
  const card = state.combat.hand[index];
  if (!card) return;
  const def = cardById[card.id];
  if (def.cost > state.combat.energy) { toast('Not enough energy.'); return; }
  const living = state.combat.enemies.filter((e) => !e.dead);
  if (def.target === 'enemy' && !targetUid && living.length > 1) {
    state.selectedCard = state.selectedCard === index ? null : index;
    sfx.select();
    draw();
    return;
  }
  const result = E.playCard(state.run, state.combat, index, targetUid);
  if (!result.ok) { toast(result.why); return; }
  state.selectedCard = null;
  if (def.type === 'attack') (def.cost >= 2 ? sfx.heavy : sfx.attack)();
  else if (E.cardFx(card).block) sfx.block();
  else sfx.card();
  if (state.combat.over) { afterCombat(); return; }
  draw();
}

const actions = {
  'new-run': () => {
    const input = document.getElementById('seed-input');
    startRun(input ? input.value.trim() || 'emberfall' : state.seedText);
  },
  'daily-run': () => startRun(dailySeed()),
  'continue-run': () => { if (state.savedRun) { restore(state.savedRun); draw(); } },
  'difficulty': (el) => { state.difficulty = el.dataset.value; draw(); },
  'to-title': () => { state.screen = 'title'; state.savedRun = loadSave(); draw(); },
  'node': (el) => enterNode(el.dataset.id),
  'card': (el) => playHandCard(Number(el.dataset.index)),
  'enemy': (el) => {
    if (state.selectedCard !== null) playHandCard(state.selectedCard, Number(el.dataset.id));
  },
  'end-turn': () => {
    state.selectedCard = null;
    E.endTurn(state.run, state.combat);
    sfx.turn();
    if (state.combat.over) afterCombat(); else draw();
  },
  'potion': (el) => {
    if (state.screen !== 'battle') return;
    if (E.usePotion(state.run, state.combat, Number(el.dataset.index))) {
      sfx.buff();
      if (state.combat.over) afterCombat(); else draw();
    }
  },
  'reward-card': (el) => {
    const card = state.reward.cards[Number(el.dataset.index)];
    state.run.deck.push(card);
    toast(`Added ${cardById[card.id].name} to your deck.`);
    sfx.card();
    toMap();
  },
  'skip-reward': () => toMap(),
  'buy-card': (el) => {
    const item = state.shop.cards[Number(el.dataset.index)];
    if (item.sold || state.run.gold < item.price) return;
    state.run.gold -= item.price;
    item.sold = true;
    state.run.deck.push(item.card);
    sfx.coin();
    save(); draw();
  },
  'buy-relic': (el) => {
    const item = state.shop.relics[Number(el.dataset.index)];
    if (item.sold || state.run.gold < item.price) return;
    state.run.gold -= item.price;
    item.sold = true;
    state.run.relics.push(item.id);
    sfx.coin();
    save(); draw();
  },
  'buy-potion': () => {
    const item = state.shop.potion;
    if (item.sold || state.run.gold < item.price) return;
    if (state.run.potions.length >= 3) { toast('Potion belt is full (3).'); return; }
    state.run.gold -= item.price;
    item.sold = true;
    state.run.potions.push(item.id);
    sfx.coin();
    save(); draw();
  },
  'remove-card': () => {
    if (state.run.gold < state.shop.removalPrice) return;
    state.modal = { kind: 'remove', cards: state.run.deck.slice() };
    draw();
  },
  'pick-remove': (el) => {
    const card = state.modal.cards[Number(el.dataset.index)];
    const i = state.run.deck.findIndex((c) => c.uid === card.uid);
    if (i >= 0) state.run.deck.splice(i, 1);
    state.run.gold -= state.shop.removalPrice;
    state.run.removals++;
    state.shop.removalPrice = Math.round((75 + state.run.removals * 25)
      * (E.hasRelic(state.run, 'seaglass') ? 0.75 : 1));
    state.modal = null;
    sfx.coin();
    save(); draw();
  },
  'rest-heal': () => {
    const healed = E.heal(state.run, Math.round(state.run.maxHp * 0.3));
    toast(`Rested. Healed ${healed} HP.`);
    sfx.buff();
    toMap();
  },
  'rest-upgrade': () => {
    state.modal = { kind: 'upgrade', cards: state.run.deck.slice() };
    draw();
  },
  'pick-upgrade': (el) => {
    const card = state.modal.cards[Number(el.dataset.index)];
    const target = state.run.deck.find((c) => c.uid === card.uid);
    if (!target || target.up) return;
    target.up = true;
    state.modal = null;
    toast(`Upgraded ${cardById[target.id].name}.`);
    sfx.buff();
    toMap();
  },
  'event-choice': (el) => {
    const choice = state.event.choices[Number(el.dataset.index)];
    if (choice.cost && state.run.gold < choice.cost) return;
    state.eventResult = E.applyEventChoice(state.run, choice);
    if (!state.eventResult.length) state.eventResult = ['Nothing happens. The tide keeps its secrets.'];
    sfx.select();
    save(); draw();
  },
  'leave': () => toMap(),
  'deck': () => {
    if (!state.run) return;
    const sorted = state.run.deck.slice().sort((a, b) =>
      cardById[a.id].cost - cardById[b.id].cost || cardById[a.id].name.localeCompare(cardById[b.id].name));
    state.modal = { kind: 'deck', cards: sorted };
    draw();
  },
  'pile': (el) => {
    const piles = { draw: state.combat.drawPile, discard: state.combat.discardPile, exhaust: state.combat.exhaustPile };
    state.modal = { kind: el.dataset.value, cards: (piles[el.dataset.value] || []).slice() };
    draw();
  },
  'help': () => { state.modal = { kind: 'help' }; draw(); },
  'sound': () => { setSound(!soundOn()); toast(soundOn() ? 'Sound on.' : 'Sound off.'); draw(); },
  'close-modal': (el, event) => {
    if (event.target.closest('[data-stop]') && !event.target.closest('[data-action="close-modal"]')) return;
    if (state.modal?.kind === 'upgrade' || state.modal?.kind === 'remove') {
      // backing out of a rest/shop choice keeps the room open
      state.modal = null;
      draw();
      return;
    }
    state.modal = null;
    draw();
  },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el, event);
});
app.addEventListener('contextmenu', (event) => {
  if (state.selectedCard !== null) { event.preventDefault(); state.selectedCard = null; draw(); }
});
document.addEventListener('keydown', (event) => {
  if (event.target.tagName === 'INPUT') return;
  if (event.key === 'Escape') {
    if (state.modal) { state.modal = null; draw(); }
    else if (state.selectedCard !== null) { state.selectedCard = null; draw(); }
    return;
  }
  if (state.screen !== 'battle' || state.modal) {
    if ((event.key === 'd' || event.key === 'D') && state.run) actions.deck();
    return;
  }
  if (event.key >= '1' && event.key <= '9') playHandCard(Number(event.key) - 1);
  else if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') actions['end-turn']();
  else if (event.key === 'd' || event.key === 'D') actions.deck();
});

// ---------------------------------------------------------- demo scenes ----
// ?scene=map|battle|reward|shop|boss builds a deterministic mid-run state.
// Used for the entry screenshots — real renders of the real game code.
function demoScene(name) {
  state.difficulty = 'normal';
  startRun('emberfall-demo');
  const run = state.run;
  run.deck.push(E.mkCard('harpoon'), E.mkCard('cascade'), E.mkCard('stoke', true),
    E.mkCard('aegis'), E.mkCard('venom'), E.mkCard('oracle'));
  run.relics.push('emberheart', 'spyglass', 'coinpurse');
  run.potions = ['fire', 'surge'];
  run.gold = 187;
  run.hp = 54;
  // walk a plausible path so the map shows visited + available rooms
  let node = run.map[0][1];
  for (let f = 0; f < 4; f++) {
    run.visited.push(node.id);
    run.nodeId = node.id;
    run.floor = node.floor;
    const nextId = node.next[0];
    node = E.nodeById(run, nextId);
  }
  state.availableNodes = [node.id, ...(E.nodeById(run, run.nodeId).next.filter((id) => id !== node.id))];
  if (name === 'map') { state.screen = 'map'; draw(); return; }
  if (name === 'shop') { state.shop = E.shopStock(run); state.screen = 'shop'; draw(); return; }
  run.floor = name === 'boss' ? 11 : 5;
  state.combat = E.startCombat(run, name === 'boss' ? 'boss' : 'elite');
  state.screen = 'battle';
  // a lively mid-fight: some block up, a status or two, damage showing
  const combat = state.combat;
  combat.block = 9;
  combat.str = 2;
  combat.enemies[0].hp = Math.round(combat.enemies[0].maxHp * 0.62);
  combat.enemies[0].vuln = 2;
  combat.enemies[0].poison = 3;
  combat.enemies[0].intent = { kind: 'attack', dmg: name === 'boss' ? 14 : 12 };
  E.log(combat, 'You play Stoke the Flame+. Strength rises.');
  E.log(combat, 'The lantern flares — the whole stairwell holds its breath.');
  if (name === 'reward') {
    state.reward = { gold: 46, potion: 'fire', relic: { id: 'thorncrown' }, cards: E.cardRewardChoices(run, run.rng) };
    run.relics.push('thorncrown');
    state.screen = 'reward';
  }
  draw();
}

// --------------------------------------------------------------- autotest --
// ?autotest=1 simulates greedy full runs and reports into the DOM. This is
// the balance smoke test: a run must be winnable, losable, and never hang.
function autotest() {
  const results = [];
  for (let seed = 1; seed <= 60; seed++) {
    const run = E.newRun(`autotest-${seed}`, 'normal');
    let available = run.map[0].map((n) => n.id);
    let outcome = 'stuck';
    for (let step = 0; step < 40; step++) {
      // greedy path: prefer rest when hurt, elites when healthy
      const nodes = available.map((id) => E.nodeById(run, id));
      const pick = nodes.sort((a, b) => scoreNode(run, b) - scoreNode(run, a))[0];
      run.nodeId = pick.id;
      run.floor = pick.floor;
      run.visited.push(pick.id);
      available = pick.next.slice();
      if (pick.type === 'battle' || pick.type === 'elite' || pick.type === 'boss') {
        const combat = E.startCombat(run, pick.type);
        let guard = 0;
        while (!combat.over && guard++ < 200) {
          // the greedy bot quaffs potions when hurt or facing the boss
          for (let i = run.potions.length - 1; i >= 0; i--) {
            const p = run.potions[i];
            if ((p === 'elixir' && run.hp < 30) || (p === 'ward' && run.hp < 22)
              || (pick.type === 'boss' && (p === 'fire' || p === 'might' || p === 'surge'))) {
              E.usePotion(run, combat, i);
            }
          }
          let played = true;
          while (played && !combat.over) {
            played = false;
            for (let i = 0; i < combat.hand.length; i++) {
              const card = combat.hand[i];
              if (!E.canPlay(run, combat, card)) continue;
              const target = combat.enemies.filter((e) => !e.dead)
                .sort((a, b) => a.hp - b.hp)[0];
              if (E.playCard(run, combat, i, target?.uid).ok) { played = true; break; }
            }
          }
          if (!combat.over) E.endTurn(run, combat);
        }
        if (combat.over === 'defeat') { outcome = `died-floor-${run.floor + 1}`; break; }
        if (guard >= 200) { outcome = 'combat-hang'; break; }
        const reward = E.combatRewards(run, combat);
        if (pick.type === 'boss') { outcome = 'won'; break; }
        if (reward.cards.length && run.rng.chance(0.8)) run.deck.push(reward.cards[0]);
      } else if (pick.type === 'rest') {
        if (run.hp < run.maxHp * 0.65) E.heal(run, Math.round(run.maxHp * 0.3));
        else { const c = run.deck.find((x) => !x.up); if (c) c.up = true; }
      } else if (pick.type === 'shop') {
        const shop = E.shopStock(run);
        const affordable = shop.cards.find((i) => run.gold >= i.price);
        if (affordable) { run.gold -= affordable.price; run.deck.push(affordable.card); }
      } else if (pick.type === 'event') {
        const ev = E.pickEvent(run);
        E.applyEventChoice(run, ev.choices[0]);
      } else if (pick.type === 'treasure') {
        E.gainRelic(run, run.rng);
      }
      if (run.hp <= 0) { outcome = 'died-event'; break; }
    }
    results.push({ seed, outcome, floor: run.floor + 1, hp: run.hp, deck: run.deck.length });
  }
  const wins = results.filter((r) => r.outcome === 'won').length;
  const hangs = results.filter((r) => r.outcome.includes('hang') || r.outcome === 'stuck').length;
  const summary = `AUTOTEST wins=${wins}/60 hangs=${hangs} ` +
    results.map((r) => `${r.seed}:${r.outcome}`).join(' ');
  document.title = summary;
  app.innerHTML = `<pre id="autotest">${summary}</pre>`;
  console.log(summary);
}
function scoreNode(run, node) {
  const hurt = run.hp < run.maxHp * 0.45;
  return { battle: 3, elite: hurt ? -2 : 5, rest: hurt ? 8 : 2, shop: run.gold > 120 ? 6 : 2, event: 4, treasure: 7, boss: 9 }[node.type] ?? 0;
}

// ------------------------------------------------------------------ boot ---
const params = new URLSearchParams(location.search);
if (params.has('autotest')) autotest();
else if (params.has('scene')) demoScene(params.get('scene'));
else draw();

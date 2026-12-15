// Emberfall — content tables: cards, enemies, relics, potions, events.
// Card effects are plain data; engine.js resolves them generically, so a new
// card is one row here. `fx` is the base effect, `up` replaces it when the
// card is upgraded at a rest site. Numbers in `text` mirror `fx`.

export const CARDS = [
  // ---- starter ----
  { id: 'strike', name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', glyph: '✦', hue: 18,
    text: 'Deal 6 damage.', fx: { dmg: 6 }, upText: 'Deal 9 damage.', up: { dmg: 9 } },
  { id: 'guard', name: 'Tide Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', glyph: '◈', hue: 190,
    text: 'Gain 5 Block.', fx: { block: 5 }, upText: 'Gain 8 Block.', up: { block: 8 } },
  { id: 'flare', name: 'Signal Flare', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', glyph: '☀', hue: 42,
    text: 'Deal 4 damage. Apply 1 Weak.', fx: { dmg: 4, weak: 1 }, upText: 'Deal 6 damage. Apply 2 Weak.', up: { dmg: 6, weak: 2 } },

  // ---- common attacks ----
  { id: 'cleave', name: 'Harbor Cleave', cost: 1, type: 'attack', rarity: 'common', target: 'all', glyph: '⚓', hue: 205,
    text: 'Deal 5 damage to ALL enemies.', fx: { dmg: 5 }, upText: 'Deal 8 damage to ALL enemies.', up: { dmg: 8 } },
  { id: 'twin', name: 'Twin Lanterns', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '✧', hue: 36,
    text: 'Deal 3 damage twice.', fx: { dmg: 3, hits: 2 }, upText: 'Deal 4 damage twice.', up: { dmg: 4, hits: 2 } },
  { id: 'hook', name: 'Grappling Hook', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '⚙', hue: 160,
    text: 'Deal 5 damage. Draw 1 card.', fx: { dmg: 5, draw: 1 }, upText: 'Deal 7 damage. Draw 1 card.', up: { dmg: 7, draw: 1 } },
  { id: 'salt', name: 'Salt in the Wound', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', glyph: '❖', hue: 280,
    text: 'Deal 3 damage. Apply 2 Poison.', fx: { dmg: 3, poison: 2 }, upText: 'Deal 4 damage. Apply 3 Poison.', up: { dmg: 4, poison: 3 } },
  { id: 'shove', name: 'Breakwater Shove', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '≈', hue: 195,
    text: 'Deal 7 damage. Gain 3 Block.', fx: { dmg: 7, block: 3 }, upText: 'Deal 10 damage. Gain 4 Block.', up: { dmg: 10, block: 4 } },
  { id: 'brand', name: 'Branding Iron', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '♨', hue: 8,
    text: 'Deal 6 damage. Apply 1 Vulnerable.', fx: { dmg: 6, vuln: 1 }, upText: 'Deal 8 damage. Apply 2 Vulnerable.', up: { dmg: 8, vuln: 2 } },

  // ---- common skills ----
  { id: 'brace', name: 'Brace the Door', cost: 1, type: 'skill', rarity: 'common', target: 'self', glyph: '▣', hue: 210,
    text: 'Gain 8 Block. Exhaust.', fx: { block: 8, exhaust: true }, upText: 'Gain 12 Block. Exhaust.', up: { block: 12, exhaust: true } },
  { id: 'chart', name: 'Chart the Shoals', cost: 1, type: 'skill', rarity: 'common', target: 'self', glyph: '✎', hue: 150,
    text: 'Draw 2 cards.', fx: { draw: 2 }, upText: 'Draw 3 cards.', up: { draw: 3 } },
  { id: 'oil', name: 'Lamp Oil', cost: 0, type: 'skill', rarity: 'common', target: 'self', glyph: '♦', hue: 48,
    text: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaust: true }, upText: 'Gain 2 Energy. Exhaust.', up: { energy: 2, exhaust: true } },
  { id: 'fog', name: 'Fog Bank', cost: 1, type: 'skill', rarity: 'common', target: 'all', glyph: '☁', hue: 220,
    text: 'Apply 1 Weak to ALL enemies. Gain 4 Block.', fx: { weak: 1, block: 4 }, upText: 'Apply 2 Weak to ALL enemies. Gain 6 Block.', up: { weak: 2, block: 6 } },
  { id: 'mend', name: 'Mend the Wick', cost: 1, type: 'skill', rarity: 'common', target: 'self', glyph: '✚', hue: 130,
    text: 'Heal 4 HP. Exhaust.', fx: { heal: 4, exhaust: true }, upText: 'Heal 7 HP. Exhaust.', up: { heal: 7, exhaust: true } },
  { id: 'venom', name: 'Venom Vial', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', glyph: '☠', hue: 110,
    text: 'Apply 5 Poison.', fx: { poison: 5 }, upText: 'Apply 8 Poison.', up: { poison: 8 } },

  // ---- uncommon ----
  { id: 'harpoon', name: 'Whaler’s Harpoon', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '➶', hue: 350,
    text: 'Deal 14 damage.', fx: { dmg: 14 }, upText: 'Deal 19 damage.', up: { dmg: 19 } },
  { id: 'barrage', name: 'Cannon Barrage', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', glyph: '✸', hue: 24,
    text: 'Deal 9 damage to ALL enemies.', fx: { dmg: 9 }, upText: 'Deal 12 damage to ALL enemies.', up: { dmg: 12 } },
  { id: 'riposte', name: 'Lantern Riposte', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '♞', hue: 260,
    text: 'Deal damage equal to your Block.', fx: { dmgFromBlock: true }, upText: 'Deal damage equal to your Block. Gain 4 Block.', up: { dmgFromBlock: true, block: 4 } },
  { id: 'feint', name: 'Feint and Flourish', cost: 0, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '♠', hue: 300,
    text: 'Deal 4 damage. Draw 1 card.', fx: { dmg: 4, draw: 1 }, upText: 'Deal 6 damage. Draw 1 card.', up: { dmg: 6, draw: 1 } },
  { id: 'aegis', name: 'Aegis of Gulls', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', glyph: '🕊', hue: 200,
    text: 'Gain 13 Block.', fx: { block: 13 }, upText: 'Gain 17 Block.', up: { block: 17 } },
  { id: 'secondwind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', glyph: '↻', hue: 170,
    text: 'Gain 2 Energy. Draw 1 card. Exhaust.', fx: { energy: 2, draw: 1, exhaust: true }, upText: 'Gain 2 Energy. Draw 2 cards. Exhaust.', up: { energy: 2, draw: 2, exhaust: true } },
  { id: 'expose', name: 'Expose the Reef', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', glyph: '◎', hue: 330,
    text: 'Apply 2 Vulnerable to ALL enemies.', fx: { vuln: 2 }, upText: 'Apply 3 Vulnerable to ALL enemies.', up: { vuln: 3 } },
  { id: 'stoke', name: 'Stoke the Flame', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', glyph: '♜', hue: 14,
    text: 'Gain 2 Strength.', fx: { str: 2 }, upText: 'Gain 3 Strength.', up: { str: 3 } },
  { id: 'thornmail', name: 'Barnacle Mail', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', glyph: '✿', hue: 90,
    text: 'Gain 3 Thorns: attackers take 3 damage.', fx: { thorns: 3 }, upText: 'Gain 5 Thorns: attackers take 5 damage.', up: { thorns: 5 } },
  { id: 'regen', name: 'Tide’s Mercy', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', glyph: '♥', hue: 340,
    text: 'Gain 3 Regeneration: heal 3 each turn.', fx: { regen: 3 }, upText: 'Gain 4 Regeneration: heal 4 each turn.', up: { regen: 4 } },
  { id: 'cascade', name: 'Cascade', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '≋', hue: 185,
    text: 'Deal 2 damage 4 times.', fx: { dmg: 2, hits: 4 }, upText: 'Deal 3 damage 4 times.', up: { dmg: 3, hits: 4 } },
  { id: 'bloodprice', name: 'Blood Price', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', glyph: '♣', hue: 0,
    text: 'Lose 3 HP. Gain 2 Energy. Draw 1 card.', fx: { selfHarm: 3, energy: 2, draw: 1 }, upText: 'Lose 2 HP. Gain 2 Energy. Draw 2 cards.', up: { selfHarm: 2, energy: 2, draw: 2 } },

  { id: 'undertow', name: 'Undertow', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '↯', hue: 198,
    text: 'Deal 8 damage. If this kills, gain 1 Energy.', fx: { dmg: 8, energyOnKill: 1 }, upText: 'Deal 11 damage. If this kills, gain 1 Energy.', up: { dmg: 11, energyOnKill: 1 } },
  { id: 'keeperstance', name: 'Keeper’s Stance', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', glyph: '♝', hue: 40,
    text: 'Gain 6 Block. Draw 1 card.', fx: { block: 6, draw: 1 }, upText: 'Gain 9 Block. Draw 1 card.', up: { block: 9, draw: 1 } },

  // ---- rare ----
  { id: 'leviathan', name: 'Call the Leviathan', cost: 3, type: 'attack', rarity: 'rare', target: 'all', glyph: '♆', hue: 230,
    text: 'Deal 18 damage to ALL enemies. Apply 2 Weak.', fx: { dmg: 18, weak: 2 }, upText: 'Deal 24 damage to ALL enemies. Apply 2 Weak.', up: { dmg: 24, weak: 2 } },
  { id: 'nova', name: 'Supernova Wick', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', glyph: '✺', hue: 45,
    text: 'Deal 22 damage. Exhaust.', fx: { dmg: 22, exhaust: true }, upText: 'Deal 30 damage. Exhaust.', up: { dmg: 30, exhaust: true } },
  { id: 'phoenix', name: 'Phoenix Oil', cost: 2, type: 'skill', rarity: 'rare', target: 'self', glyph: '♛', hue: 28,
    text: 'Heal 12 HP. Gain 8 Block. Exhaust.', fx: { heal: 12, block: 8, exhaust: true }, upText: 'Heal 16 HP. Gain 12 Block. Exhaust.', up: { heal: 16, block: 12, exhaust: true } },
  { id: 'storm', name: 'Storm Lantern', cost: 2, type: 'power', rarity: 'rare', target: 'self', glyph: '⚡', hue: 55,
    text: 'Gain 3 Strength and 2 Thorns.', fx: { str: 3, thorns: 2 }, upText: 'Gain 4 Strength and 3 Thorns.', up: { str: 4, thorns: 3 } },
  { id: 'maelstrom', name: 'Maelstrom', cost: 2, type: 'attack', rarity: 'rare', target: 'all', glyph: '🌀', hue: 215,
    text: 'Deal 7 damage to ALL enemies twice. Draw 1 card.', fx: { dmg: 7, hits: 2, draw: 1 }, upText: 'Deal 9 damage to ALL enemies twice. Draw 1 card.', up: { dmg: 9, hits: 2, draw: 1 } },
  { id: 'oracle', name: 'Oracle of the Deep', cost: 1, type: 'skill', rarity: 'rare', target: 'self', glyph: '☾', hue: 265,
    text: 'Draw 3 cards. Gain 1 Energy. Exhaust.', fx: { draw: 3, energy: 1, exhaust: true }, upText: 'Draw 4 cards. Gain 1 Energy. Exhaust.', up: { draw: 4, energy: 1, exhaust: true } },
  { id: 'executioner', name: 'Executioner’s Bell', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', glyph: '♟', hue: 320,
    text: 'Deal 12 damage. Double if the enemy is Vulnerable.', fx: { dmg: 12, doubleVsVuln: true }, upText: 'Deal 16 damage. Double if the enemy is Vulnerable.', up: { dmg: 16, doubleVsVuln: true } },
];

export const cardById = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const rewardPool = CARDS.filter((c) => c.rarity !== 'starter');

// Enemy moves: {kind:'attack',dmg,hits} {kind:'block',amt} {kind:'buff',str}
// {kind:'debuff',weak|vuln} {kind:'poison',amt} {kind:'heal',amt} {kind:'summon'}
// Patterns cycle in order with a little seeded jitter, so intents are honest.
export const ENEMIES = {
  crab: { name: 'Rustback Crab', hp: [24, 30], shape: 'crab', hue: 16,
    moves: [{ kind: 'attack', dmg: 6 }, { kind: 'block', amt: 7 }, { kind: 'attack', dmg: 8 }] },
  eel: { name: 'Lantern Eel', hp: [20, 26], shape: 'eel', hue: 190,
    moves: [{ kind: 'attack', dmg: 4, hits: 2 }, { kind: 'debuff', weak: 1 }, { kind: 'attack', dmg: 9 }] },
  moth: { name: 'Cinder Moth', hp: [18, 24], shape: 'moth', hue: 38,
    moves: [{ kind: 'attack', dmg: 5 }, { kind: 'buff', str: 2 }, { kind: 'attack', dmg: 6 }] },
  jelly: { name: 'Bell Jelly', hp: [26, 34], shape: 'jelly', hue: 300,
    moves: [{ kind: 'poison', amt: 2 }, { kind: 'attack', dmg: 7 }, { kind: 'block', amt: 9 }] },
  cultist: { name: 'Drowned Acolyte', hp: [28, 36], shape: 'acolyte', hue: 250,
    moves: [{ kind: 'buff', str: 2 }, { kind: 'attack', dmg: 7 }, { kind: 'attack', dmg: 7 }, { kind: 'debuff', vuln: 1 }] },
  gull: { name: 'Screaming Gull', hp: [16, 22], shape: 'gull', hue: 205,
    moves: [{ kind: 'attack', dmg: 3, hits: 3 }, { kind: 'attack', dmg: 8 }] },
  shark: { name: 'Reef Shark', hp: [34, 42], shape: 'shark', hue: 215,
    moves: [{ kind: 'attack', dmg: 11 }, { kind: 'attack', dmg: 6, hits: 2 }, { kind: 'buff', str: 2 }] },
  keeper: { name: 'Hollow Keeper', hp: [40, 48], shape: 'keeper', hue: 45,
    moves: [{ kind: 'attack', dmg: 10 }, { kind: 'block', amt: 12 }, { kind: 'attack', dmg: 7, hits: 2 }, { kind: 'heal', amt: 8 }] },
  // elites
  barnacle: { name: 'Barnacle Brute', hp: [64, 74], shape: 'brute', hue: 100, elite: true,
    moves: [{ kind: 'attack', dmg: 13 }, { kind: 'block', amt: 14 }, { kind: 'attack', dmg: 8, hits: 2 }, { kind: 'buff', str: 3 }] },
  siren: { name: 'Siren of the Shoals', hp: [56, 66], shape: 'siren', hue: 330, elite: true,
    moves: [{ kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 12 }, { kind: 'poison', amt: 4 }, { kind: 'attack', dmg: 6, hits: 3 }] },
  // boss
  leviathan: { name: 'The Ember Leviathan', hp: [122, 122], shape: 'leviathan', hue: 12, boss: true,
    moves: [
      { kind: 'attack', dmg: 14 }, { kind: 'debuff', vuln: 2 }, { kind: 'attack', dmg: 8, hits: 3 },
      { kind: 'buff', str: 3 }, { kind: 'attack', dmg: 20 }, { kind: 'block', amt: 18 },
    ] },
};

export const ENCOUNTERS = {
  early: [['crab'], ['eel'], ['moth', 'moth'], ['gull', 'gull'], ['jelly']],
  mid: [['cultist'], ['crab', 'eel'], ['shark'], ['keeper'], ['moth', 'jelly'], ['gull', 'gull', 'gull']],
  late: [['shark', 'eel'], ['keeper', 'moth'], ['cultist', 'cultist'], ['shark', 'jelly'], ['keeper', 'crab']],
  elite: [['barnacle'], ['siren']],
  boss: [['leviathan']],
};

export const RELICS = [
  { id: 'emberheart', name: 'Ember Heart', glyph: '♥', text: 'At the start of combat, gain 6 Block.' },
  { id: 'brasskey', name: 'Brass Key', glyph: '⚿', text: 'Gain 1 extra Energy on your first turn of each combat.' },
  { id: 'spyglass', name: 'Spyglass', glyph: '◎', text: 'Draw 1 extra card on your first turn of each combat.' },
  { id: 'anchor', name: 'Iron Anchor', glyph: '⚓', text: 'Start each combat with 1 Strength.' },
  { id: 'pearl', name: 'Tide Pearl', glyph: '○', text: 'Heal 3 HP after each combat.' },
  { id: 'coinpurse', name: 'Coin Purse', glyph: '●', text: 'Enemies drop 40% more gold.' },
  { id: 'whetstone', name: 'Whetstone', glyph: '▲', text: 'Your first Attack each combat deals 8 extra damage.' },
  { id: 'seaglass', name: 'Sea Glass', glyph: '◆', text: 'Shop prices are 25% lower.' },
  { id: 'thorncrown', name: 'Thorn Crown', glyph: '♛', text: 'Start each combat with 2 Thorns.' },
  { id: 'lanternoil', name: 'Everlit Oil', glyph: '☀', text: 'Gain 1 extra Energy every turn. (Boss relic)' },
  { id: 'phoenixfeather', name: 'Phoenix Feather', glyph: '✿', text: 'Once per run, survive death at 15 HP.' },
  { id: 'compass', name: 'Drowned Compass', glyph: '✦', text: 'Card rewards offer 4 choices instead of 3.' },
];
export const relicById = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'fire', name: 'Fire Potion', glyph: '♨', text: 'Deal 14 damage to ALL enemies.' },
  { id: 'ward', name: 'Ward Potion', glyph: '◈', text: 'Gain 12 Block.' },
  { id: 'surge', name: 'Surge Potion', glyph: '⚡', text: 'Gain 2 Energy.' },
  { id: 'elixir', name: 'Elixir', glyph: '✚', text: 'Heal 12 HP.' },
  { id: 'might', name: 'Might Potion', glyph: '♜', text: 'Gain 2 Strength this combat.' },
];
export const potionById = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

export const EVENTS = [
  { id: 'shrine', title: 'The Sunken Shrine', glyph: '⛩',
    body: 'A shrine to a forgotten tide-god glows under black water. Coins glitter in its basin, and something older glitters back.',
    choices: [
      { label: 'Pray at the shrine', hint: 'Heal 15 HP', fx: { heal: 15 } },
      { label: 'Rob the basin', hint: 'Gain 75 gold, lose 6 HP', fx: { gold: 75, selfHarm: 6 } },
      { label: 'Offer a card', hint: 'Remove a random card, gain a relic', fx: { removeRandom: true, relic: true } },
    ] },
  { id: 'wreck', title: 'The Wreck of the Meridian', glyph: '⚓',
    body: 'A merchant brig lies broken on the rocks, its hold still sealed. Gulls watch you with professional interest.',
    choices: [
      { label: 'Pry open the hold', hint: 'Gain 60 gold', fx: { gold: 60 } },
      { label: 'Search the cabins', hint: 'Gain a random card and a potion', fx: { card: true, potion: true } },
      { label: 'Leave it to the tide', hint: 'Heal 8 HP', fx: { heal: 8 } },
    ] },
  { id: 'mirror', title: 'The Mirror Pool', glyph: '☾',
    body: 'The pool shows you older, stronger, and holding a better deck. Your reflection winks first.',
    choices: [
      { label: 'Step through', hint: 'Upgrade 2 random cards, lose 5 HP', fx: { upgradeRandom: 2, selfHarm: 5 } },
      { label: 'Study the reflection', hint: 'Gain a rare card', fx: { rareCard: true } },
      { label: 'Walk away', hint: 'Nothing happens', fx: {} },
    ] },
  { id: 'beggar', title: 'The Lantern Beggar', glyph: '☀',
    body: 'An old keeper tends a lantern with no flame. “A little gold,” she says, “and I’ll show you where the light hides.”',
    choices: [
      { label: 'Give 50 gold', hint: 'Gain a relic', cost: 50, fx: { relic: true } },
      { label: 'Give 20 gold', hint: 'Heal 12 HP', cost: 20, fx: { heal: 12 } },
      { label: 'Keep your gold', hint: 'Nothing happens', fx: {} },
    ] },
  { id: 'forge', title: 'The Drowned Forge', glyph: '⚒',
    body: 'The forge still burns beneath the waves, fed by something that is not coal. The anvil hums when you approach.',
    choices: [
      { label: 'Forge your deck', hint: 'Upgrade a random card', fx: { upgradeRandom: 1 } },
      { label: 'Quench in seawater', hint: 'Gain 6 max HP', fx: { maxHp: 6 } },
      { label: 'Take the ingots', hint: 'Gain 45 gold, lose 4 HP', fx: { gold: 45, selfHarm: 4 } },
    ] },
  { id: 'choir', title: 'The Choir Below', glyph: '♪',
    body: 'Singing rises through the flooded stairwell — beautiful, patient, and unmistakably hungry.',
    choices: [
      { label: 'Sing along', hint: 'Gain a potion and 30 gold', fx: { potion: true, gold: 30 } },
      { label: 'Cover your ears', hint: 'Heal 6 HP', fx: { heal: 6 } },
      { label: 'Answer with the bell', hint: 'Lose 8 HP, gain a rare card', fx: { selfHarm: 8, rareCard: true } },
    ] },
];

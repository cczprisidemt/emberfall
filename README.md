# 灰烬灯塔 · Emberfall

**▶ [Play online](https://cczprisidemt.github.io/emberfall/game/)** — runs in your browser, no install.

A roguelike deckbuilder in vanilla JavaScript — no dependencies, no build step. Climb a 12-floor branching map, build a deck from 36 cards, and bring down the boss at the top of the lighthouse.

![Map](screenshots/2-map.jpg)
![Battle](screenshots/3-battle.jpg)

## Play

Open `game/index.html` in any modern browser and click through the map, battles, and events.

## Highlights

- **Branching 12-floor map** with battles, events, and a boss fight (`game/src/engine.js`).
- **36-card pool** with intent-telegraphed enemies, so every turn is a readable decision.
- **Deterministic RNG** (`game/src/rng.js`) — runs are reproducible from a seed.
- **Simulation-validated balance**: 60 automated runs, 14 wins, 0 soft-locks before release.

## License

MIT

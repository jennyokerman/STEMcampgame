# STEM Camp Game

A config-driven 2D browser game scaffold built with Phaser 3, TypeScript, and Vite.

## Quick start

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Controls

- **Arrow keys** — move left/right, jump (up)
- **Space** — jump
- **Esc** — pause

## Customize the game

Edit **`src/config/gameConfig.ts`** to change:

- Theme colors, sizes, and asset keys
- Level layout (platforms, collectibles, goal, enemies)
- Win conditions (`reachGoal`, `collectAll`, `surviveTimer`, `defeatAllEnemies`)
- Timer, lives, score, physics, and camera settings

No game logic changes needed — just update the config object.

## Project structure

```
src/
├── config/          # Theme + gameplay config (edit this!)
├── scenes/          # Boot, Menu, Game, GameOver
├── entities/        # Player, collectibles, goal, level builder
├── systems/         # Reusable game systems
└── ui/              # Tailwind HTML overlays (HUD, menus)
```

## Build for production

```bash
npm run build
npm run preview
```

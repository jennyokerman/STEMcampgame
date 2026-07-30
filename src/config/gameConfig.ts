import type { GameConfig } from './types';

/**
 * Single source of truth for theme + gameplay tuning.
 * Swap colors, sizes, asset keys, level layout, and win conditions here —
 * game logic stays untouched.
 */
export const gameConfig: GameConfig = {
  theme: {
    name: 'default',
    title: 'STEM Camp Game',
    subtitle: 'Edit src/config/gameConfig.ts to change the theme!',
    colors: {
      background: '#1e293b',
      player: '#4ade80',
      enemy: '#f87171',
      enemyProjectile: '#fb923c',
      collectible: '#fbbf24',
      goal: '#60a5fa',
      ground: '#334155',
      platform: '#475569',
      particle: '#f472b6',
      uiAccent: '#38bdf8',
    },
    sizes: {
      player: { width: 32, height: 48 },
      enemy: { width: 28, height: 28 },
      collectible: { width: 20, height: 20 },
      goal: { width: 40, height: 56 },
      ground: { height: 48 },
    },
    assets: {
      player: 'tex_player',
      enemy: 'tex_enemy',
      enemyProjectile: 'tex_projectile',
      collectible: 'tex_collectible',
      goal: 'tex_goal',
      ground: 'tex_ground',
      platform: 'tex_platform',
      particle: 'tex_particle',
    },
  },

  physics: {
    engine: 'arcade',
    gravity: { x: 0, y: 900 },
    worldBounds: { width: 2000, height: 720 },
    player: {
      maxSpeed: 220,
      acceleration: 1200,
      deceleration: 1400,
      jumpForce: -420,
      bounce: 0.05,
      drag: 0,
    },
  },

  timer: {
    enabled: true,
    mode: 'countdown',
    duration: 90,
    winOnExpiry: false,
  },

  lives: {
    startingLives: 3,
    invincibilityMs: 1200,
  },

  score: {
    enabled: true,
    collectPoints: 100,
    defeatEnemyPoints: 50,
    surviveBonus: 500,
  },

  camera: {
    lerpX: 0.08,
    lerpY: 0.08,
    deadzoneX: 80,
    deadzoneY: 60,
  },

  winConditions: ['collectAll', 'reachGoal'],

  level: {
    spawn: { x: 120, y: 500 },
    platforms: [
      { x: 0, y: 672, width: 2000, height: 48 },
      { x: 280, y: 560, width: 160, height: 24 },
      { x: 520, y: 470, width: 140, height: 24 },
      { x: 760, y: 390, width: 180, height: 24 },
      { x: 1040, y: 480, width: 200, height: 24 },
      { x: 1320, y: 400, width: 160, height: 24 },
      { x: 1560, y: 520, width: 200, height: 24 },
    ],
    collectibles: [
      { x: 340, y: 520 },
      { x: 580, y: 430 },
      { x: 820, y: 350 },
      { x: 1100, y: 440 },
      { x: 1380, y: 360 },
    ],
    goal: { x: 1680, y: 460 },
    enemies: [
      {
        id: 'patrol_1',
        pattern: 'patrol',
        x: 400,
        y: 640,
        patrolDistance: 120,
        speed: 70,
      },
      {
        id: 'stationary_1',
        pattern: 'stationary',
        x: 900,
        y: 350,
      },
      {
        id: 'chase_1',
        pattern: 'chase',
        x: 1200,
        y: 440,
        speed: 90,
      },
      {
        id: 'shooter_1',
        pattern: 'projectile',
        x: 600,
        y: 430,
        speed: 0,
        projectileInterval: 2200,
      },
    ],
  },
};

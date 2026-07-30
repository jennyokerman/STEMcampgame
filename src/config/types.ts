export type PhysicsEngine = 'arcade' | 'matter';

export type TimerMode = 'countdown' | 'countup';

export type EnemyMovementPattern = 'patrol' | 'chase' | 'stationary' | 'projectile';

export type WinConditionType =
  | 'reachGoal'
  | 'collectAll'
  | 'surviveTimer'
  | 'defeatAllEnemies';

export interface ThemeColors {
  background: string;
  player: string;
  enemy: string;
  enemyProjectile: string;
  collectible: string;
  goal: string;
  ground: string;
  platform: string;
  particle: string;
  uiAccent: string;
}

export interface ThemeSizes {
  player: { width: number; height: number };
  enemy: { width: number; height: number };
  collectible: { width: number; height: number };
  goal: { width: number; height: number };
  ground: { height: number };
}

export interface ThemeAssets {
  player: string;
  enemy: string;
  enemyProjectile: string;
  collectible: string;
  goal: string;
  ground: string;
  platform: string;
  particle: string;
}

export interface ThemeConfig {
  name: string;
  title: string;
  subtitle: string;
  colors: ThemeColors;
  sizes: ThemeSizes;
  assets: ThemeAssets;
}

export interface PhysicsPlayerConfig {
  maxSpeed: number;
  acceleration: number;
  deceleration: number;
  jumpForce: number;
  bounce: number;
  drag: number;
}

export interface PhysicsConfig {
  engine: PhysicsEngine;
  gravity: { x: number; y: number };
  worldBounds: { width: number; height: number };
  player: PhysicsPlayerConfig;
}

export interface TimerConfig {
  enabled: boolean;
  mode: TimerMode;
  duration: number;
  winOnExpiry: boolean;
}

export interface LivesConfig {
  startingLives: number;
  invincibilityMs: number;
}

export interface ScoreConfig {
  enabled: boolean;
  collectPoints: number;
  defeatEnemyPoints: number;
  surviveBonus: number;
}

export interface CameraConfig {
  lerpX: number;
  lerpY: number;
  deadzoneX: number;
  deadzoneY: number;
}

export interface PlatformDef {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CollectibleDef {
  x: number;
  y: number;
}

export interface GoalDef {
  x: number;
  y: number;
}

export interface EnemyDef {
  id: string;
  pattern: EnemyMovementPattern;
  x: number;
  y: number;
  patrolDistance?: number;
  speed?: number;
  projectileInterval?: number;
  health?: number;
}

export interface LevelConfig {
  spawn: { x: number; y: number };
  platforms: PlatformDef[];
  collectibles: CollectibleDef[];
  goal: GoalDef;
  enemies: EnemyDef[];
}

export interface GameConfig {
  theme: ThemeConfig;
  physics: PhysicsConfig;
  timer: TimerConfig;
  lives: LivesConfig;
  score: ScoreConfig;
  camera: CameraConfig;
  winConditions: WinConditionType[];
  level: LevelConfig;
}

export interface GameSessionResult {
  won: boolean;
  score: number;
  timeElapsed: number;
  livesRemaining: number;
}

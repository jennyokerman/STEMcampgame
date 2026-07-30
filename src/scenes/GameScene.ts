import Phaser from 'phaser';
import { gameConfig } from '../config';
import type { GameSessionResult } from '../config/types';
import { CollectibleManager } from '../entities/Collectible';
import { Goal } from '../entities/Goal';
import { LevelBuilder } from '../entities/Level';
import { Player } from '../entities/Player';
import {
  EffectsSystem,
  EnemySystem,
  LivesSystem,
  PhysicsSystem,
  ScoreSystem,
  TimerSystem,
  WinConditionSystem,
} from '../systems';
import { hideAllOverlays, hideOverlay, showOverlay, updateHud } from '../ui/overlay';

export class GameScene extends Phaser.Scene {
  private config = gameConfig;
  private physicsSystem!: PhysicsSystem;
  private player!: Player;
  private level!: LevelBuilder;
  private collectibles!: CollectibleManager;
  private goal!: Goal;
  private enemySystem!: EnemySystem;
  private timerSystem!: TimerSystem;
  private livesSystem!: LivesSystem;
  private winSystem!: WinConditionSystem;
  private scoreSystem!: ScoreSystem;
  private effects!: EffectsSystem;
  private paused = false;
  private gameEnded = false;
  private escKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    this.config = this.registry.get('gameConfig') ?? gameConfig;
    this.paused = false;
    this.gameEnded = false;

    const { theme, physics, level, camera: camConfig } = this.config;

    this.cameras.main.setBackgroundColor(theme.colors.background);
    hideAllOverlays();
    this.setupHud();

    this.physicsSystem = new PhysicsSystem(this, physics);
    this.physicsSystem.configureWorld();

    this.level = new LevelBuilder(this, this.physicsSystem, theme, level.platforms);
    this.player = new Player(this, this.physicsSystem, theme, level.spawn);
    this.collectibles = new CollectibleManager(this, this.physicsSystem, theme, level.collectibles);
    this.goal = new Goal(this, this.physicsSystem, theme, level.goal);

    this.enemySystem = new EnemySystem(this, this.physicsSystem, theme.assets.enemyProjectile);
    this.enemySystem.setPlayerTarget(this.player.sprite);
    for (const enemyDef of level.enemies) {
      this.enemySystem.spawn(enemyDef, theme.assets.enemy);
    }

    this.timerSystem = new TimerSystem(this, this.config.timer);
    this.livesSystem = new LivesSystem(this.config.lives);
    this.winSystem = new WinConditionSystem(this.config.winConditions);
    this.scoreSystem = new ScoreSystem(this.config.score);
    this.effects = new EffectsSystem(this, theme.colors, theme.assets.particle);

    this.setupCamera(camConfig.lerpX, camConfig.lerpY);
    this.setupCollisions();
    this.setupSystemCallbacks();
    this.setupInput();

    this.player.controller.onLand = () => {
      this.effects.playLand(this.player.sprite.x, this.player.sprite.y, theme.assets.particle);
    };

    this.timerSystem.start();
    this.refreshHud();
  }

  update(time: number, delta: number): void {
    if (this.paused || this.gameEnded) return;

    this.player.update(time, delta);
    this.enemySystem.update();
    this.timerSystem.update(time, delta);
    this.updateCamera();
    this.refreshHud();
  }

  private setupCamera(lerpX: number, lerpY: number): void {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.config.physics.worldBounds.width, this.config.physics.worldBounds.height);
    cam.startFollow(this.player.sprite, true, lerpX, lerpY);
    cam.setDeadzone(this.config.camera.deadzoneX, this.config.camera.deadzoneY);
  }

  private updateCamera(): void {
    // Phaser's startFollow with lerp handles smooth follow; no extra work needed.
  }

  private setupCollisions(): void {
    const { player, collectibles, goal, enemySystem, level, physicsSystem } = this;

    physicsSystem.addCollider(player.sprite, level.staticGroup);
    physicsSystem.addCollider(enemySystem.getEnemyGroup(), level.staticGroup);

    physicsSystem.addOverlap(
      player.sprite,
      collectibles.getGroup(),
      (_player, item) => this.handleCollect(item as Phaser.GameObjects.Sprite),
    );

    physicsSystem.addOverlap(player.sprite, goal.sprite, () => {
      this.winSystem.markGoalReached();
    });

    physicsSystem.addOverlap(player.sprite, enemySystem.getEnemyGroup(), (_p, enemy) => {
      this.handleEnemyTouch(enemy as Phaser.GameObjects.Sprite);
    });

    physicsSystem.addOverlap(player.sprite, enemySystem.getProjectileGroup(), (_p, proj) => {
      (proj as Phaser.GameObjects.Sprite).destroy();
      this.handlePlayerDamage();
    });
  }

  private setupSystemCallbacks(): void {
    this.livesSystem.onLivesChanged = () => this.refreshHud();
    this.livesSystem.onDamage = () => {
      this.effects.playDamage(
        this.player.sprite.x,
        this.player.sprite.y,
        this.config.theme.assets.particle,
      );
      this.flashPlayer();
    };
    this.livesSystem.onGameOver = () => this.endGame(false);

    this.scoreSystem.onScoreChanged = () => this.refreshHud();

    this.timerSystem.onExpire = () => {
      if (this.config.timer.winOnExpiry) {
        this.winSystem.markTimerSurvived();
      } else if (!this.winSystem.isWon()) {
        this.endGame(false);
      }
    };

    this.winSystem.onWin = () => {
      if (this.config.score.enabled) {
        this.scoreSystem.addSurviveBonus();
      }
      this.effects.playWin(
        this.player.sprite.x,
        this.player.sprite.y,
        this.config.theme.assets.particle,
      );
      this.endGame(true);
    };

    this.enemySystem.onEnemyDefeated = () => {
      this.scoreSystem.addDefeatPoints();
      if (this.enemySystem.getAliveCount() === 0) {
        this.winSystem.markAllEnemiesDefeated();
      }
    };
  }

  private setupInput(): void {
    this.escKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.escKey.on('down', () => {
      if (this.gameEnded) return;
      this.togglePause();
    });
  }

  private handleCollect(item: Phaser.GameObjects.Sprite): void {
    if (!item.active) return;

    this.effects.playCollect(item.x, item.y, this.config.theme.assets.particle);
    this.effects.tweenFadeOut(item, () => {
      this.collectibles.collect(item);
      this.scoreSystem.addCollectPoints();

      if (this.collectibles.getRemainingCount() === 0) {
        this.winSystem.markAllCollected();
      }
    });
  }

  private handleEnemyTouch(enemySprite: Phaser.GameObjects.Sprite): void {
    const enemy = this.enemySystem.getEnemies().find((e) => e.sprite === enemySprite);
    if (!enemy?.alive) return;

    const playerBody = this.player.sprite.body as Phaser.Physics.Arcade.Body;

    if (playerBody.velocity.y > 0 && this.player.sprite.y < enemySprite.y - 10) {
      this.enemySystem.defeatEnemy(enemy);
      this.player.body.setVelocityY(this.config.physics.player.jumpForce * 0.6);
      this.effects.tweenPop(enemySprite);
    } else {
      this.handlePlayerDamage();
    }
  }

  private handlePlayerDamage(): void {
    if (this.livesSystem.isInvincible()) return;
    this.livesSystem.takeDamage();
  }

  private flashPlayer(): void {
    this.tweens.add({
      targets: this.player.sprite,
      alpha: 0.3,
      duration: 80,
      yoyo: true,
      repeat: 5,
      onComplete: () => this.player.sprite.setAlpha(1),
    });
  }

  private togglePause(): void {
    this.paused = !this.paused;

    if (this.paused) {
      this.physics.pause();
      this.timerSystem.pause();
      this.showPauseOverlay();
    } else {
      this.physics.resume();
      this.timerSystem.resume();
      hideOverlay('pause');
    }
  }

  private setupHud(): void {
    const accent = this.config.theme.colors.uiAccent;

    showOverlay(
      'hud',
      `
      <div class="absolute top-0 left-0 right-0 flex justify-between items-start p-4 pointer-events-none">
        <div class="flex gap-3 text-white text-sm md:text-base">
          <span class="bg-slate-800/80 px-3 py-1.5 rounded-lg">Lives: <strong id="hud-lives">0</strong></span>
          <span class="bg-slate-800/80 px-3 py-1.5 rounded-lg">Score: <strong id="hud-score">0</strong></span>
        </div>
        <div class="flex gap-3 text-white text-sm md:text-base">
          <span class="bg-slate-800/80 px-3 py-1.5 rounded-lg">Items: <strong id="hud-collectibles">0/0</strong></span>
          <span class="bg-slate-800/80 px-3 py-1.5 rounded-lg" style="color: ${accent}">Time: <strong id="hud-timer">0:00</strong></span>
        </div>
      </div>
    `,
    );
  }

  private refreshHud(): void {
    const timerDisplay = this.config.timer.enabled
      ? this.timerSystem.formatTime(this.timerSystem.getRemaining())
      : '--:--';

    updateHud({
      lives: this.livesSystem.getLives(),
      score: this.scoreSystem.getScore(),
      timer: timerDisplay,
      collectibles: `${this.collectibles.getTotalCount() - this.collectibles.getRemainingCount()}/${this.collectibles.getTotalCount()}`,
    });
  }

  private showPauseOverlay(): void {
    const accent = this.config.theme.colors.uiAccent;

    showOverlay(
      'pause',
      `
      <div class="text-center text-white bg-slate-900/90 rounded-2xl px-10 py-8 shadow-2xl">
        <h2 class="text-3xl font-bold mb-6" style="color: ${accent}">Paused</h2>
        <div class="flex flex-col gap-3">
          <button id="btn-resume"
            class="px-6 py-2.5 rounded-lg font-semibold text-slate-900"
            style="background-color: ${accent}">
            Resume
          </button>
          <button id="btn-quit"
            class="px-6 py-2.5 rounded-lg font-semibold bg-slate-700 hover:bg-slate-600 transition-colors">
            Quit to Menu
          </button>
        </div>
      </div>
    `,
    );

    document.getElementById('btn-resume')?.addEventListener('click', () => this.togglePause());
    document.getElementById('btn-quit')?.addEventListener('click', () => {
      hideAllOverlays();
      this.scene.start('MenuScene');
    });
  }

  private endGame(won: boolean): void {
    if (this.gameEnded) return;
    this.gameEnded = true;
    this.physics.pause();
    this.timerSystem.pause();

    const result: GameSessionResult = {
      won,
      score: this.scoreSystem.getScore(),
      timeElapsed: this.timerSystem.getElapsed(),
      livesRemaining: this.livesSystem.getLives(),
    };

    this.registry.set('lastResult', result);
    this.time.delayedCall(600, () => {
      hideOverlay('hud');
      this.scene.start('GameOverScene');
    });
  }

  shutdown(): void {
    hideOverlay('hud');
    hideOverlay('pause');
    this.enemySystem?.destroy();
  }
}

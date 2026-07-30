import Phaser from 'phaser';
import type { EnemyDef, EnemyMovementPattern } from '../config/types';
import type { PhysicsSystem } from './PhysicsSystem';

export interface EnemyInstance {
  id: string;
  sprite: Phaser.GameObjects.Sprite;
  pattern: EnemyMovementPattern;
  patrolOriginX: number;
  patrolDistance: number;
  speed: number;
  direction: 1 | -1;
  health: number;
  alive: boolean;
  projectileTimer?: Phaser.Time.TimerEvent;
}

/**
 * Spawns and updates enemies with configurable movement patterns.
 */
export class EnemySystem {
  private scene: Phaser.Scene;
  private physics: PhysicsSystem;
  private enemies: EnemyInstance[] = [];
  private enemyGroup: Phaser.Physics.Arcade.Group;
  private projectiles: Phaser.Physics.Arcade.Group;
  private playerTarget?: Phaser.GameObjects.Sprite;
  private projectileTexture: string;

  onEnemyDefeated?: (enemy: EnemyInstance) => void;
  onProjectileHit?: () => void;

  constructor(
    scene: Phaser.Scene,
    physics: PhysicsSystem,
    projectileTexture: string,
  ) {
    this.scene = scene;
    this.physics = physics;
    this.projectileTexture = projectileTexture;
    this.enemyGroup = physics.addGroup();
    this.projectiles = physics.addGroup();
  }

  setPlayerTarget(player: Phaser.GameObjects.Sprite): void {
    this.playerTarget = player;
  }

  spawn(def: EnemyDef, textureKey: string): EnemyInstance {
    const sprite = this.scene.add.sprite(def.x, def.y, textureKey);
    sprite.setOrigin(0.5, 1);

    const body = this.physics.enableBody(sprite);
    body.setCollideWorldBounds(true);
    body.setBounce(0);

    const enemy: EnemyInstance = {
      id: def.id,
      sprite,
      pattern: def.pattern,
      patrolOriginX: def.x,
      patrolDistance: def.patrolDistance ?? 100,
      speed: def.speed ?? 60,
      direction: 1,
      health: def.health ?? 1,
      alive: true,
    };

    if (def.pattern === 'projectile' && def.projectileInterval) {
      enemy.projectileTimer = this.scene.time.addEvent({
        delay: def.projectileInterval,
        loop: true,
        callback: () => this.fireProjectile(enemy),
      });
    }

    this.enemyGroup.add(sprite);
    this.enemies.push(enemy);
    return enemy;
  }

  getEnemies(): EnemyInstance[] {
    return this.enemies;
  }

  getAliveCount(): number {
    return this.enemies.filter((e) => e.alive).length;
  }

  getEnemyGroup(): Phaser.Physics.Arcade.Group {
    return this.enemyGroup;
  }

  getProjectileGroup(): Phaser.Physics.Arcade.Group {
    return this.projectiles;
  }

  damageEnemy(enemy: EnemyInstance, amount = 1): boolean {
    if (!enemy.alive) return false;

    enemy.health -= amount;
    if (enemy.health <= 0) {
      this.defeatEnemy(enemy);
      return true;
    }
    return false;
  }

  defeatEnemy(enemy: EnemyInstance): void {
    if (!enemy.alive) return;
    enemy.alive = false;
    enemy.projectileTimer?.destroy();
    enemy.sprite.setActive(false).setVisible(false);
    (enemy.sprite.body as Phaser.Physics.Arcade.Body).enable = false;
    this.onEnemyDefeated?.(enemy);
  }

  update(): void {
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;

      switch (enemy.pattern) {
        case 'patrol':
          this.updatePatrol(enemy);
          break;
        case 'chase':
          this.updateChase(enemy);
          break;
        case 'stationary':
          break;
        case 'projectile':
          break;
      }
    }
  }

  private updatePatrol(enemy: EnemyInstance): void {
    const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(enemy.speed * enemy.direction);

    const leftBound = enemy.patrolOriginX - enemy.patrolDistance;
    const rightBound = enemy.patrolOriginX + enemy.patrolDistance;

    if (enemy.sprite.x <= leftBound) {
      enemy.direction = 1;
      enemy.sprite.setFlipX(false);
    } else if (enemy.sprite.x >= rightBound) {
      enemy.direction = -1;
      enemy.sprite.setFlipX(true);
    }
  }

  private updateChase(enemy: EnemyInstance): void {
    if (!this.playerTarget) return;

    const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
    const dx = this.playerTarget.x - enemy.sprite.x;
    const direction = dx >= 0 ? 1 : -1;

    body.setVelocityX(enemy.speed * direction);
    enemy.sprite.setFlipX(direction < 0);
  }

  private fireProjectile(enemy: EnemyInstance): void {
    if (!enemy.alive || !this.playerTarget) return;

    const projectile = this.scene.add.sprite(enemy.sprite.x, enemy.sprite.y - 20, this.projectileTexture);
    projectile.setDisplaySize(12, 12);
    this.physics.enableBody(projectile);
    this.projectiles.add(projectile);

    const body = projectile.body as Phaser.Physics.Arcade.Body;
    body.allowGravity = false;

    const angle = Phaser.Math.Angle.Between(
      enemy.sprite.x,
      enemy.sprite.y,
      this.playerTarget.x,
      this.playerTarget.y,
    );

    const speed = 200;
    body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);

    this.scene.time.delayedCall(3000, () => projectile.destroy());
  }

  destroy(): void {
    for (const enemy of this.enemies) {
      enemy.projectileTimer?.destroy();
      enemy.sprite.destroy();
    }
    this.enemies = [];
    this.projectiles.clear(true, true);
  }
}

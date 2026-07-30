import Phaser from 'phaser';
import { HeartsHud } from '../ui/HeartsHud';
import {
  getLives,
  getPlayerProfile,
  goToResult,
  PLAYER_RUN_SPEED,
  setLives,
} from '../utils/gameState';
import type { CharacterType } from '../utils/gameState';
import {
  AirplaneLevel,
  ENEMY_SPAWNS,
  EXIT_DOOR_X,
  PLANE_FLOOR_TOP,
  PLANE_WORLD_HEIGHT,
  PLANE_WORLD_WIDTH,
} from './airplane/AirplaneLevel';
import { addDropShadow } from '../utils/LightingEffects';
import {
  applyAirplanePlayerHitbox,
  createAirplanePlayer,
  syncPhysicsBody,
} from '../utils/playerSetup';

type PlayerState = 'standing' | 'ducking' | 'jumping';

interface EnemyData {
  sprite: Phaser.Physics.Arcade.Sprite;
  shootTimer: number;
  alive: boolean;
  playerInRange: boolean;
  quickDraw: boolean;
}

export class AirplaneScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private playerState: PlayerState = 'standing';
  private playerBullets!: Phaser.Physics.Arcade.Group;
  private enemyBullets!: Phaser.Physics.Arcade.Group;
  private enemies: EnemyData[] = [];
  private lives = 3;
  private heartsHud!: HeartsHud;
  private invincible = false;
  private canJumpOut = false;
  private jumpPrompt?: Phaser.GameObjects.Text;
  private enemyCountText!: Phaser.GameObjects.Text;
  private objectiveText!: Phaser.GameObjects.Text;
  private controlsText!: Phaser.GameObjects.Text;
  private exploreHint?: Phaser.GameObjects.Text;
  private kickCooldown = false;
  private shootCooldownMs = 0;
  private level!: AirplaneLevel;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private jKey!: Phaser.Input.Keyboard.Key;
  private coyoteTimeMs = 0;
  private jumpBufferMs = 0;
  private readonly maxRunSpeed = PLAYER_RUN_SPEED;
  private readonly playerBulletRange = 260;
  private readonly shootIntervalMs = 300;
  private readonly playerBulletSpeed = 700;
  // Enemy combat — one bullet every 1-2 seconds from the nearest enemy
  private readonly enemyEngageRange = 380;
  private readonly enemyMaxShooters = 2;
  private readonly enemyShootIntervalMinMs = 1000;
  private readonly enemyShootIntervalMaxMs = 2000;
  private readonly enemyBulletRange = 420;
  private readonly enemyBulletSpeedMin = 195;
  private readonly enemyBulletSpeedMax = 230;
  private readonly enemyAimSpread = 0.13;

  constructor() {
    super({ key: 'AirplaneScene' });
  }

  create(): void {
    const profile = getPlayerProfile(this);
    this.lives = getLives(this);
    this.canJumpOut = false;
    this.playerState = 'standing';

    this.physics.world.gravity.y = 620;
    this.physics.world.setBounds(0, 0, PLANE_WORLD_WIDTH, PLANE_WORLD_HEIGHT);

    this.level = new AirplaneLevel(this);
    this.level.build();
    const staticGroup = this.level.createFloorsAndWalls();
    this.level.createSeatColliders();

    this.createGroups();
    this.createPlayer(profile.character);
    this.playerShadow = addDropShadow(this, 160, PLANE_FLOOR_TOP + 4, 40, 12, 5);
    this.spawnEnemies();
    this.createHud();
    this.setupCamera();

    this.physics.add.collider(this.player, staticGroup);
    // No seat colliders — open aisle through every compartment

    this.physics.add.overlap(
      this.player,
      this.enemyBullets,
      this.hitPlayer as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this,
    );

    this.setupInput();
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.jKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.J);

    this.exploreHint = this.add
      .text(480, 455, 'Goal: defeat all bad guys, then go to the REAR EXIT and press J', {
        fontSize: '14px',
        color: '#fde68a',
        fontStyle: 'bold',
        backgroundColor: '#00000088',
        padding: { x: 10, y: 6 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(100);

    this.time.delayedCall(6000, () => this.exploreHint?.destroy());
  }

  private setupCamera(): void {
    this.cameras.main.setBounds(0, 0, PLANE_WORLD_WIDTH, PLANE_WORLD_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.32, 0.08);
    this.cameras.main.setDeadzone(30, 20);
  }

  private createGroups(): void {
    this.playerBullets = this.physics.add.group({
      defaultKey: 'tex_player_bullet',
      maxSize: 12,
    });
    this.enemyBullets = this.physics.add.group({
      defaultKey: 'tex_enemy_bullet_high',
      maxSize: 18,
    });
  }

  private createPlayer(character: CharacterType): void {
    this.player = createAirplanePlayer(
      this,
      160,
      PLANE_FLOOR_TOP,
      character,
      this.maxRunSpeed,
    );
  }

  private applyPlayerHitbox(state: 'standing' | 'ducking'): void {
    applyAirplanePlayerHitbox(this.player.body as Phaser.Physics.Arcade.Body, state);
    syncPhysicsBody(this.player);
  }

  private spawnEnemies(): void {
    for (const pos of ENEMY_SPAWNS) {
      const sprite = this.physics.add.sprite(pos.x, pos.y, 'tex_bad_guy');
      sprite.setOrigin(0.5, 1);
      sprite.setImmovable(true);
      sprite.body!.setAllowGravity(false);
      sprite.setDepth(8);
      this.enemies.push({
        sprite,
        shootTimer: 0,
        alive: true,
        playerInRange: false,
        quickDraw: Math.random() < 0.4,
      });
    }
  }

  private createHud(): void {
    const profile = getPlayerProfile(this);
    this.add
      .text(16, 12, profile.name, {
        fontSize: '18px',
        color: '#38bdf8',
        fontStyle: 'bold',
      })
      .setScrollFactor(0)
      .setDepth(100);

    this.heartsHud = new HeartsHud(this, 16, 40, this.lives);
    this.enemyCountText = this.add
      .text(480, 16, `Bad guys left: ${this.enemies.length}`, {
        fontSize: '18px',
        color: '#f87171',
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(100);

    this.objectiveText = this.add
      .text(480, 42, 'Clear every cabin and reach the REAR EXIT on the far right', {
        fontSize: '13px',
        color: '#fde68a',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(100);

    this.controlsText = this.add
      .text(480, 500, '← → run   ↑ jump   ↓ duck   SPACE shoot   A kick', {
        fontSize: '12px',
        color: '#94a3b8',
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(100);
  }

  private setupInput(): void {
    const keys = this.input.keyboard!;
    keys.on('keydown-A', () => this.kick());
  }

  private tryJumpOut(): void {
    if (!this.canJumpOut) return;
    if (this.player.x < EXIT_DOOR_X - 120) return;

    setLives(this, this.lives);
    this.scene.start('ParachuteScene');
  }

  private isAtExitDoor(): boolean {
    return this.player.x >= EXIT_DOOR_X - 120;
  }

  update(_time: number, delta: number): void {
    if (!this.player.active) return;

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const grounded = this.isGrounded();

    if (grounded) {
      this.coyoteTimeMs = 130;
    } else {
      this.coyoteTimeMs = Math.max(0, this.coyoteTimeMs - delta);
    }

    if (Phaser.Input.Keyboard.JustDown(this.cursors.up!)) {
      this.jumpBufferMs = 150;
    } else {
      this.jumpBufferMs = Math.max(0, this.jumpBufferMs - delta);
    }

    this.handleRunMovement(body);

    this.shootCooldownMs = Math.max(0, this.shootCooldownMs - delta);
    if (this.spaceKey.isDown && this.shootCooldownMs <= 0) {
      this.shoot();
      this.shootCooldownMs = this.shootIntervalMs;
    }

    if (this.cursors.down?.isDown && grounded) {
      this.setPlayerState('ducking');
    } else if (this.jumpBufferMs > 0 && (grounded || this.coyoteTimeMs > 0)) {
      body.setVelocityY(-430);
      this.setPlayerState('jumping');
      this.coyoteTimeMs = 0;
      this.jumpBufferMs = 0;
    } else if (grounded && this.playerState === 'jumping') {
      this.setPlayerState('standing');
    } else if (grounded && !this.cursors.down?.isDown && this.playerState !== 'ducking') {
      this.setPlayerState('standing');
    }

    this.recoverIfStuck();
    this.playerShadow.setPosition(this.player.x, PLANE_FLOOR_TOP + 4);
    this.cleanupBullets();
    this.updateEnemies(delta);
    this.checkBulletEnemyHits();
    this.updateJumpPrompt();

    if (Phaser.Input.Keyboard.JustDown(this.jKey)) {
      this.tryJumpOut();
    }
  }

  private updateJumpPrompt(): void {
    if (!this.canJumpOut) return;

    if (this.isAtExitDoor()) {
      this.objectiveText.setText('You made it! Press J to JUMP OUT of the plane!');
      this.controlsText.setText('Press J to jump out!');
      if (!this.jumpPrompt) {
        this.jumpPrompt = this.add
          .text(480, 68, 'PRESS J NOW!', {
            fontSize: '22px',
            color: '#4ade80',
            fontStyle: 'bold',
            backgroundColor: '#14532d',
            padding: { x: 14, y: 8 },
          })
          .setOrigin(0.5)
          .setScrollFactor(0)
          .setDepth(100);
        this.tweens.add({
          targets: this.jumpPrompt,
          alpha: 0.35,
          duration: 500,
          yoyo: true,
          repeat: -1,
        });
      }
    } else {
      this.objectiveText.setText('All clear! Run to the REAR EXIT door on the far right →');
      this.controlsText.setText('← → run to the exit   then press J to jump out');
      if (this.jumpPrompt) {
        this.jumpPrompt.destroy();
        this.jumpPrompt = undefined;
      }
    }
  }

  private cleanupBullets(): void {
    this.playerBullets.getChildren().forEach((b) => {
      const bullet = b as Phaser.Physics.Arcade.Sprite;
      if (!bullet.active) return;

      const originX = bullet.getData('originX') as number;
      const originY = bullet.getData('originY') as number;
      const traveled = Phaser.Math.Distance.Between(bullet.x, bullet.y, originX, originY);
      const outOfRange = traveled >= this.playerBulletRange;
      const outOfBounds =
        bullet.x < 0 ||
        bullet.x > PLANE_WORLD_WIDTH ||
        bullet.y < 0 ||
        bullet.y > PLANE_WORLD_HEIGHT;

      if (outOfRange || outOfBounds) {
        bullet.setActive(false).setVisible(false);
        bullet.setVelocity(0, 0);
      }
    });

    this.enemyBullets.getChildren().forEach((b) => {
      const bullet = b as Phaser.Physics.Arcade.Sprite;
      if (!bullet.active) return;

      const originX = bullet.getData('originX') as number | undefined;
      const originY = bullet.getData('originY') as number | undefined;
      const traveled =
        originX !== undefined && originY !== undefined
          ? Phaser.Math.Distance.Between(bullet.x, bullet.y, originX, originY)
          : 0;
      const outOfRange = traveled >= this.enemyBulletRange;
      const outOfBounds =
        bullet.x < 0 ||
        bullet.x > PLANE_WORLD_WIDTH ||
        bullet.y < 0 ||
        bullet.y > PLANE_WORLD_HEIGHT;

      if (outOfRange || outOfBounds) {
        bullet.setActive(false).setVisible(false);
        bullet.setVelocity(0, 0);
      }
    });
  }

  private handleRunMovement(body: Phaser.Physics.Arcade.Body): void {
    if (this.cursors.left?.isDown) {
      body.setVelocityX(-this.maxRunSpeed);
      this.player.setFlipX(true);
    } else if (this.cursors.right?.isDown) {
      body.setVelocityX(this.maxRunSpeed);
      this.player.setFlipX(false);
    } else {
      body.setVelocityX(0);
    }
  }

  private setPlayerState(state: PlayerState): void {
    if (this.playerState === state) return;
    this.playerState = state;
    this.applyPlayerHitbox(state === 'ducking' ? 'ducking' : 'standing');
  }

  private isGrounded(): boolean {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (body.blocked.down || body.touching.down) return true;
    return (
      this.player.y >= PLANE_FLOOR_TOP - 4 &&
      this.player.y <= PLANE_FLOOR_TOP + 6 &&
      Math.abs(body.velocity.y) < 80
    );
  }

  /** Rescue only if clearly fallen through the floor. */
  private recoverIfStuck(): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (this.player.y > PLANE_FLOOR_TOP + 20 && body.velocity.y >= 0) {
      this.player.y = PLANE_FLOOR_TOP;
      body.setVelocityY(0);
      if (this.playerState === 'jumping') {
        this.setPlayerState('standing');
      }
    }
  }

  private shoot(): void {
    const facingRight = !this.player.flipX;
    const spawnX = this.player.x + (facingRight ? 24 : -24);
    const spawnY = this.player.y - 36;

    const bullet = this.playerBullets.get(
      spawnX,
      spawnY,
      'tex_player_bullet',
    ) as Phaser.Physics.Arcade.Sprite;
    if (!bullet) return;

    bullet.setActive(true).setVisible(true);
    const body = bullet.body as Phaser.Physics.Arcade.Body;
    body.enable = true;
    body.allowGravity = false;
    body.setSize(18, 6);
    body.setOffset(3, 3);
    bullet.setDepth(5);

    const speed = this.playerBulletSpeed;
    const target = this.findShootTarget(facingRight);
    let angle = facingRight ? 0 : Math.PI;
    if (target) {
      angle = Phaser.Math.Angle.Between(spawnX, spawnY, target.x, target.y);
    }
    bullet.setRotation(angle);
    bullet.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    bullet.setData('originX', spawnX);
    bullet.setData('originY', spawnY);
  }

  private findShootTarget(facingRight: boolean): Phaser.Math.Vector2 | null {
    let nearest: EnemyData | null = null;
    let nearestDist = Infinity;

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const inFront = facingRight
        ? enemy.sprite.x >= this.player.x - 20
        : enemy.sprite.x <= this.player.x + 20;
      if (!inFront) continue;

      const dist = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        enemy.sprite.x,
        enemy.sprite.y,
      );
      if (dist > this.playerBulletRange) continue;

      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = enemy;
      }
    }

    return nearest ? new Phaser.Math.Vector2(nearest.sprite.x, nearest.sprite.y) : null;
  }

  private kick(): void {
    if (this.kickCooldown) return;
    this.kickCooldown = true;
    this.time.delayedCall(400, () => {
      this.kickCooldown = false;
    });

    const kickX = this.player.flipX ? this.player.x - 40 : this.player.x + 40;
    const kickY = this.player.y;

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const dist = Phaser.Math.Distance.Between(
        kickX,
        kickY,
        enemy.sprite.x,
        enemy.sprite.y,
      );
      if (dist < 90) this.defeatEnemy(enemy);
    }

    const kickFx = this.add
      .text(kickX, kickY - 20, 'KICK!', { fontSize: '16px', color: '#fbbf24' })
      .setOrigin(0.5)
      .setDepth(20);
    this.tweens.add({
      targets: kickFx,
      alpha: 0,
      y: kickY - 50,
      duration: 400,
      onComplete: () => kickFx.destroy(),
    });
  }

  private checkBulletEnemyHits(): void {
    this.playerBullets.getChildren().forEach((b) => {
      const bullet = b as Phaser.Physics.Arcade.Sprite;
      if (!bullet.active) return;
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;
        if (
          Phaser.Geom.Rectangle.Overlaps(bullet.getBounds(), enemy.sprite.getBounds())
        ) {
          bullet.setActive(false).setVisible(false);
          bullet.setVelocity(0, 0);
          this.defeatEnemy(enemy);
          break;
        }
      }
    });
  }

  private defeatEnemy(enemy: EnemyData): void {
    if (!enemy.alive) return;
    enemy.alive = false;
    enemy.sprite.destroy();
    this.updateEnemyCount();
  }

  private updateEnemyCount(): void {
    const remaining = this.enemies.filter((e) => e.alive).length;
    this.enemyCountText.setText(`Bad guys left: ${remaining}`);
    if (remaining === 0 && !this.canJumpOut) {
      this.canJumpOut = true;
      this.objectiveText.setText('All clear! Run to the REAR EXIT door on the far right →');
      this.controlsText.setText('← → run to the exit   then press J to jump out');
    }
  }

  private getActiveShooters(): Set<EnemyData> {
    const inRange = this.enemies
      .filter((enemy) => {
        if (!enemy.alive) return false;
        const dist = Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          enemy.sprite.x,
          enemy.sprite.y,
        );
        return dist <= this.enemyEngageRange;
      })
      .sort((a, b) => {
        const distA = Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          a.sprite.x,
          a.sprite.y,
        );
        const distB = Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          b.sprite.x,
          b.sprite.y,
        );
        return distA - distB;
      });

    return new Set(inRange.slice(0, this.enemyMaxShooters));
  }

  private updateEnemies(delta: number): void {
    const activeShooters = this.getActiveShooters();

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;

      const dist = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        enemy.sprite.x,
        enemy.sprite.y,
      );

      if (dist > this.enemyEngageRange) {
        enemy.playerInRange = false;
        continue;
      }

      if (!activeShooters.has(enemy)) {
        continue;
      }

      if (!enemy.playerInRange) {
        enemy.playerInRange = true;
        enemy.shootTimer = enemy.quickDraw
          ? Phaser.Math.Between(250, 550)
          : Phaser.Math.Between(
              this.enemyShootIntervalMinMs,
              this.enemyShootIntervalMaxMs,
            );
      }

      enemy.shootTimer -= delta;
      if (enemy.shootTimer <= 0) {
        this.enemyShoot(enemy);
        enemy.shootTimer = Phaser.Math.Between(
          this.enemyShootIntervalMinMs,
          this.enemyShootIntervalMaxMs,
        );
      }
    }
  }

  private enemyShoot(enemy: EnemyData): void {
    const isHigh = Math.random() < 0.5;
    const texture = isHigh ? 'tex_enemy_bullet_high' : 'tex_enemy_bullet_low';
    const bulletY = isHigh ? enemy.sprite.y - 30 : enemy.sprite.y + 20;

    const bullet = this.enemyBullets.get(
      enemy.sprite.x,
      bulletY,
      texture,
    ) as Phaser.Physics.Arcade.Sprite;
    if (!bullet) return;

    bullet.setData('isHigh', isHigh);
    bullet.setData('isLow', !isHigh);
    bullet.setActive(true).setVisible(true);
    bullet.body!.enable = true;
    (bullet.body as Phaser.Physics.Arcade.Body).allowGravity = false;
    bullet.setDepth(5);

    const angle =
      Phaser.Math.Angle.Between(bullet.x, bullet.y, this.player.x, this.player.y) +
      Phaser.Math.FloatBetween(-this.enemyAimSpread, this.enemyAimSpread);
    bullet.setRotation(angle);
    const speed =
      this.enemyBulletSpeedMin +
      Math.random() * (this.enemyBulletSpeedMax - this.enemyBulletSpeedMin);
    bullet.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    bullet.setData('originX', bullet.x);
    bullet.setData('originY', bullet.y);
  }

  private hitPlayer(
    _player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    bulletObj: Phaser.Types.Physics.Arcade.GameObjectWithBody,
  ): void {
    if (this.invincible) return;

    const bullet = bulletObj as Phaser.Physics.Arcade.Sprite;
    const isHigh = bullet.getData('isHigh') as boolean;
    const isLow = bullet.getData('isLow') as boolean;

    if (isHigh && this.playerState === 'ducking') {
      bullet.setActive(false).setVisible(false);
      return;
    }
    if (isLow && this.playerState === 'jumping') {
      bullet.setActive(false).setVisible(false);
      return;
    }

    bullet.setActive(false).setVisible(false);
    this.takeDamage();
  }

  private takeDamage(): void {
    this.lives -= 1;
    this.heartsHud.setLives(this.lives);
    setLives(this, this.lives);

    if (this.lives <= 0) {
      goToResult(this, false);
      return;
    }

    this.invincible = true;
    this.tweens.add({
      targets: this.player,
      alpha: 0.3,
      duration: 130,
      yoyo: true,
      repeat: 10,
      onComplete: () => {
        this.player.setAlpha(1);
        this.invincible = false;
      },
    });
  }
}

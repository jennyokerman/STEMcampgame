import Phaser from 'phaser';
import { getPlayerProfile, goToResult, PLAYER_SWIM_SPEED } from '../utils/gameState';
import {
  createSwimPlayer,
  getSwimObstacleHitRect,
  getSwimPlayerHitRect,
} from '../utils/playerSetup';

interface Obstacle {
  sprite: Phaser.GameObjects.Sprite | Phaser.Physics.Arcade.Sprite;
  type: 'rock' | 'seaweed' | 'fish' | 'octopus' | 'jellyfish';
  vx?: number;
  vy?: number;
}

export class SwimScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private obstacles: Obstacle[] = [];
  private island!: Phaser.GameObjects.Sprite;
  private timeLeft = 45;
  private timerText!: Phaser.GameObjects.Text;
  private swimSpeed = PLAYER_SWIM_SPEED;
  private slowUntil = 0;
  private gameEnded = false;
  private worldWidth = 3200;
  private worldHeight = 540;

  constructor() {
    super({ key: 'SwimScene' });
  }

  create(): void {
    const profile = getPlayerProfile(this);

    this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0c4a6e, 0x0c4a6e, 0x164e63, 0x164e63, 1);
    bg.fillRect(0, 0, this.worldWidth, this.worldHeight);

    for (let i = 0; i < 60; i++) {
      this.add.circle(
        Phaser.Math.Between(0, this.worldWidth),
        Phaser.Math.Between(0, this.worldHeight),
        Phaser.Math.Between(1, 3),
        0xffffff,
        0.25,
      );
    }

    this.spawnObstacles();
    this.island = this.add.sprite(this.worldWidth - 100, 270, 'tex_island');

    this.player = createSwimPlayer(this, 80, 270, profile.character);

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    this.timerText = this.add
      .text(16, 16, `Time: ${this.timeLeft}s`, {
        fontSize: '20px',
        color: '#fbbf24',
        fontStyle: 'bold',
      })
      .setScrollFactor(0)
      .setDepth(100);

    this.add
      .text(480, 510, '← → ↑ ↓ swim to the island! Avoid jellyfish, fish, and octopus!', {
        fontSize: '14px',
        color: '#94a3b8',
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(100);

    this.time.addEvent({
      delay: 1000,
      repeat: 44,
      callback: () => {
        this.timeLeft -= 1;
        this.timerText.setText(`Time: ${this.timeLeft}s`);
        if (this.timeLeft <= 0) {
          this.endGame(false);
        }
      },
    });
  }

  private spawnObstacles(): void {
    const defs: Array<{ type: Obstacle['type']; count: number }> = [
      { type: 'rock', count: 10 },
      { type: 'seaweed', count: 8 },
      { type: 'fish', count: 6 },
      { type: 'octopus', count: 5 },
      { type: 'jellyfish', count: 5 },
    ];

    const textureMap: Record<Obstacle['type'], string> = {
      rock: 'tex_rock',
      seaweed: 'tex_seaweed',
      fish: 'tex_fish',
      octopus: 'tex_octopus',
      jellyfish: 'tex_jellyfish',
    };

    for (const def of defs) {
      for (let i = 0; i < def.count; i++) {
        const isDeadly =
          def.type === 'fish' || def.type === 'octopus' || def.type === 'jellyfish';
        const minX = isDeadly ? 520 : 350;
        const x = Phaser.Math.Between(minX, this.worldWidth - 250);
        const y = Phaser.Math.Between(80, this.worldHeight - 80);
        const sprite = this.add.sprite(x, y, textureMap[def.type]);
        sprite.setOrigin(0.5, 0.5);
        const obs: Obstacle = { sprite, type: def.type };

        if (def.type === 'fish') {
          obs.vx = Phaser.Math.Between(40, 80) * (Math.random() < 0.5 ? 1 : -1);
        } else if (def.type === 'octopus') {
          obs.vx = Phaser.Math.Between(25, 50) * (Math.random() < 0.5 ? 1 : -1);
          obs.vy = Phaser.Math.Between(-20, 20);
        } else if (def.type === 'jellyfish') {
          obs.vy = Phaser.Math.Between(30, 55);
        }

        this.obstacles.push(obs);
      }
    }
  }

  update(): void {
    if (this.gameEnded) return;

    const cursors = this.input.keyboard!.createCursorKeys();
    const now = this.time.now;
    let speed = this.swimSpeed;
    if (now < this.slowUntil) speed *= 0.45;

    let vx = 0;
    let vy = 0;
    if (cursors.left?.isDown) vx = -speed;
    else if (cursors.right?.isDown) vx = speed;
    if (cursors.up?.isDown) vy = -speed;
    else if (cursors.down?.isDown) vy = speed;

    if (vx !== 0 && vy !== 0) {
      vx *= 0.707;
      vy *= 0.707;
    }

    this.player.setVelocity(vx, vy);
    if (vx < 0) this.player.setFlipX(true);
    else if (vx > 0) this.player.setFlipX(false);

    this.updateObstacles();
    this.checkCollisions();

    if (this.player.x >= this.island.x - 60) {
      this.endGame(true);
    }
  }

  private endGame(won: boolean): void {
    if (this.gameEnded) return;
    this.gameEnded = true;
    goToResult(this, won);
  }

  private getPlayerHitRect(): Phaser.Geom.Rectangle {
    return getSwimPlayerHitRect(this.player);
  }

  private getObstacleHitRect(obs: Obstacle): Phaser.Geom.Rectangle {
    return getSwimObstacleHitRect(obs.sprite, obs.type);
  }

  private updateObstacles(): void {
    for (const obs of this.obstacles) {
      if (obs.vx) {
        obs.sprite.x += obs.vx * (this.game.loop.delta / 1000);
        if (obs.sprite.x < 300 || obs.sprite.x > this.worldWidth - 200) {
          obs.vx *= -1;
          obs.sprite.setFlipX(obs.vx < 0);
        }
      }
      if (obs.vy) {
        obs.sprite.y += obs.vy * (this.game.loop.delta / 1000);
        if (obs.type === 'jellyfish') {
          if (obs.sprite.y < 60 || obs.sprite.y > this.worldHeight - 60) {
            obs.vy *= -1;
          }
        }
      }
    }
  }

  private checkCollisions(): void {
    const now = this.time.now;
    const playerRect = this.getPlayerHitRect();

    for (const obs of this.obstacles) {
      if (!Phaser.Geom.Rectangle.Overlaps(playerRect, this.getObstacleHitRect(obs))) {
        continue;
      }

      if (obs.type === 'rock') {
        this.player.setVelocity(0);
        const pushX = this.player.x < obs.sprite.x ? -8 : 8;
        this.player.x += pushX;
      } else if (obs.type === 'seaweed') {
        this.slowUntil = now + 800;
      } else if (obs.type === 'jellyfish' || obs.type === 'fish' || obs.type === 'octopus') {
        this.endGame(false);
        return;
      }
    }
  }
}

import Phaser from 'phaser';
import type { ThemeConfig } from '../config/types';
import type { PhysicsBodyAdapter, PhysicsSystem } from '../systems/PhysicsSystem';
import { PlayerController } from '../systems/PlayerController';

export class Player {
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly body: PhysicsBodyAdapter;
  readonly controller: PlayerController;

  constructor(
    scene: Phaser.Scene,
    physics: PhysicsSystem,
    theme: ThemeConfig,
    spawn: { x: number; y: number },
  ) {
    this.sprite = scene.add.sprite(spawn.x, spawn.y, theme.assets.player);
    this.sprite.setOrigin(0.5, 1);

    this.body = physics.enableBody(this.sprite);
    this.body.setCollideWorldBounds(true);
    this.body.setBounce(scene.registry.get('physicsPlayerBounce') ?? 0.05);

    this.controller = new PlayerController(
      scene,
      this.sprite,
      this.body,
      scene.registry.get('physicsPlayerConfig'),
    );
  }

  update(time: number, delta: number): void {
    this.controller.update(time, delta);
  }
}

import Phaser from 'phaser';
import type { PhysicsConfig, PhysicsEngine } from '../config/types';

export interface PhysicsBodyAdapter {
  readonly gameObject: Phaser.GameObjects.GameObject;
  setVelocity(x: number, y: number): void;
  setVelocityX(x: number): void;
  setVelocityY(y: number): void;
  getVelocity(): { x: number; y: number };
  setBounce(value: number): void;
  setCollideWorldBounds(value: boolean): void;
  setGravity(x: number, y: number): void;
  isOnFloor(): boolean;
}

class ArcadeBodyAdapter implements PhysicsBodyAdapter {
  constructor(public readonly gameObject: Phaser.GameObjects.GameObject) {}

  private get body(): Phaser.Physics.Arcade.Body {
    return (this.gameObject as Phaser.Types.Physics.Arcade.GameObjectWithBody).body as Phaser.Physics.Arcade.Body;
  }

  setVelocity(x: number, y: number): void {
    this.body.setVelocity(x, y);
  }

  setVelocityX(x: number): void {
    this.body.setVelocityX(x);
  }

  setVelocityY(y: number): void {
    this.body.setVelocityY(y);
  }

  getVelocity(): { x: number; y: number } {
    return { x: this.body.velocity.x, y: this.body.velocity.y };
  }

  setBounce(value: number): void {
    this.body.setBounce(value);
  }

  setCollideWorldBounds(value: boolean): void {
    this.body.setCollideWorldBounds(value);
  }

  setGravity(x: number, y: number): void {
    this.body.setGravity(x, y);
  }

  isOnFloor(): boolean {
    return this.body.onFloor();
  }
}

/**
 * Thin wrapper around Phaser physics so the engine can be swapped later.
 * Arcade Physics is the default; Matter.js can plug in behind the same API.
 */
export class PhysicsSystem {
  readonly engine: PhysicsEngine;
  private scene: Phaser.Scene;
  private config: PhysicsConfig;

  constructor(scene: Phaser.Scene, config: PhysicsConfig) {
    this.scene = scene;
    this.config = config;
    this.engine = config.engine;
  }

  configureWorld(): void {
    const { worldBounds, gravity } = this.config;

    if (this.engine === 'arcade') {
      this.scene.physics.world.setBounds(0, 0, worldBounds.width, worldBounds.height);
      this.scene.physics.world.gravity.set(gravity.x, gravity.y);
    }
    // Matter.js branch: scene.matter.world.setBounds(...) when engine is swapped
  }

  addStaticGroup(): Phaser.Physics.Arcade.StaticGroup {
    return this.scene.physics.add.staticGroup();
  }

  addGroup(): Phaser.Physics.Arcade.Group {
    return this.scene.physics.add.group();
  }

  enableBody(
    gameObject: Phaser.GameObjects.GameObject,
    isStatic = false,
  ): PhysicsBodyAdapter {
    if (this.engine !== 'arcade') {
      throw new Error(`Physics engine "${this.engine}" is not implemented yet.`);
    }

    if (isStatic) {
      this.scene.physics.add.existing(gameObject, true);
    } else {
      this.scene.physics.add.existing(gameObject);
    }

    return new ArcadeBodyAdapter(gameObject);
  }

  addCollider(
    object1: Phaser.Types.Physics.Arcade.ArcadeColliderType,
    object2: Phaser.Types.Physics.Arcade.ArcadeColliderType,
    callback?: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
  ): Phaser.Physics.Arcade.Collider {
    return this.scene.physics.add.collider(object1, object2, callback);
  }

  addOverlap(
    object1: Phaser.Types.Physics.Arcade.ArcadeColliderType,
    object2: Phaser.Types.Physics.Arcade.ArcadeColliderType,
    callback?: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
  ): Phaser.Physics.Arcade.Collider {
    return this.scene.physics.add.overlap(object1, object2, callback);
  }
}

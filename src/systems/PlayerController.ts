import Phaser from 'phaser';
import type { PhysicsPlayerConfig } from '../config/types';
import type { PhysicsBodyAdapter } from './PhysicsSystem';

export interface PlayerInputState {
  left: boolean;
  right: boolean;
  jump: boolean;
}

/**
 * Smooth acceleration/deceleration movement with jump and sprite flipping.
 * Decoupled from theme — only needs a physics body + sprite reference.
 */
export class PlayerController {
  private body: PhysicsBodyAdapter;
  private sprite: Phaser.GameObjects.Sprite;
  private config: PhysicsPlayerConfig;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private jumpKey: Phaser.Input.Keyboard.Key;
  private wasOnFloor = false;
  private facingRight = true;

  onLand?: () => void;

  constructor(
    scene: Phaser.Scene,
    sprite: Phaser.GameObjects.Sprite,
    body: PhysicsBodyAdapter,
    config: PhysicsPlayerConfig,
  ) {
    this.sprite = sprite;
    this.body = body;
    this.config = config;
    this.cursors = scene.input.keyboard!.createCursorKeys();
    this.jumpKey = scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }

  update(_time: number, delta: number): void {
    const input = this.readInput();
    this.applyHorizontalMovement(input, delta);
    this.applyJump(input);
    this.updateFacing(input);
    this.detectLanding();
  }

  private readInput(): PlayerInputState {
    return {
      left: this.cursors.left.isDown,
      right: this.cursors.right.isDown,
      jump: Phaser.Input.Keyboard.JustDown(this.cursors.up) || Phaser.Input.Keyboard.JustDown(this.jumpKey),
    };
  }

  private applyHorizontalMovement(input: PlayerInputState, delta: number): void {
    const dt = delta / 1000;
    const { maxSpeed, acceleration, deceleration } = this.config;
    const velocity = this.body.getVelocity();
    let targetVx = 0;

    if (input.left) targetVx = -maxSpeed;
    if (input.right) targetVx = maxSpeed;

    let newVx = velocity.x;

    if (targetVx !== 0) {
      const rate = acceleration * dt;
      if (targetVx > velocity.x) {
        newVx = Math.min(velocity.x + rate, targetVx);
      } else if (targetVx < velocity.x) {
        newVx = Math.max(velocity.x - rate, targetVx);
      }
    } else {
      const rate = deceleration * dt;
      if (velocity.x > 0) {
        newVx = Math.max(velocity.x - rate, 0);
      } else if (velocity.x < 0) {
        newVx = Math.min(velocity.x + rate, 0);
      }
    }

    this.body.setVelocityX(newVx);
  }

  private applyJump(input: PlayerInputState): void {
    if (input.jump && this.body.isOnFloor()) {
      this.body.setVelocityY(this.config.jumpForce);
    }
  }

  private updateFacing(input: PlayerInputState): void {
    if (input.right) {
      this.facingRight = true;
      this.sprite.setFlipX(false);
    } else if (input.left) {
      this.facingRight = false;
      this.sprite.setFlipX(true);
    }
  }

  private detectLanding(): void {
    const onFloor = this.body.isOnFloor();
    if (onFloor && !this.wasOnFloor) {
      this.onLand?.();
    }
    this.wasOnFloor = onFloor;
  }

  getFacingRight(): boolean {
    return this.facingRight;
  }
}

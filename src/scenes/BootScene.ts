import Phaser from 'phaser';
import { generateGameTextures } from '../entities/GameTextures';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create(): void {
    generateGameTextures(this);
    this.scene.start('MenuScene');
  }
}

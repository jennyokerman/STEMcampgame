import Phaser from 'phaser';
import type { ThemeConfig } from '../config/types';

/**
 * Generates placeholder colored-rectangle textures from theme config.
 * Replace with real sprite loading in BootScene when assets are ready.
 */
export function generatePlaceholderTextures(
  scene: Phaser.Scene,
  theme: ThemeConfig,
): void {
  const { colors, sizes, assets } = theme;

  createRectTexture(scene, assets.player, colors.player, sizes.player.width, sizes.player.height);
  createRectTexture(scene, assets.enemy, colors.enemy, sizes.enemy.width, sizes.enemy.height);
  createCircleTexture(scene, assets.collectible, colors.collectible, sizes.collectible.width);
  createRectTexture(scene, assets.goal, colors.goal, sizes.goal.width, sizes.goal.height, 0.3);
  createRectTexture(scene, assets.ground, colors.ground, 64, sizes.ground.height);
  createRectTexture(scene, assets.platform, colors.platform, 64, 24);
  createRectTexture(scene, assets.enemyProjectile, colors.enemyProjectile, 12, 12);
  createCircleTexture(scene, assets.particle, colors.particle, 8);
}

function createRectTexture(
  scene: Phaser.Scene,
  key: string,
  color: string,
  width: number,
  height: number,
  alpha = 1,
): void {
  if (scene.textures.exists(key)) return;

  const gfx = scene.make.graphics({ x: 0, y: 0 });
  gfx.fillStyle(Phaser.Display.Color.HexStringToColor(color).color, alpha);
  gfx.fillRoundedRect(0, 0, width, height, 4);
  gfx.generateTexture(key, width, height);
  gfx.destroy();
}

function createCircleTexture(
  scene: Phaser.Scene,
  key: string,
  color: string,
  diameter: number,
): void {
  if (scene.textures.exists(key)) return;

  const gfx = scene.make.graphics({ x: 0, y: 0 });
  gfx.fillStyle(Phaser.Display.Color.HexStringToColor(color).color, 1);
  gfx.fillCircle(diameter / 2, diameter / 2, diameter / 2);
  gfx.generateTexture(key, diameter, diameter);
  gfx.destroy();
}

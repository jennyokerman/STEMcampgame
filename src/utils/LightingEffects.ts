import Phaser from 'phaser';

/** Soft oval shadow on the ground / seabed. */
export function addDropShadow(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  depth = 1,
): Phaser.GameObjects.Ellipse {
  return scene.add
    .ellipse(x, y, width, height, 0x000000, 0.35)
    .setDepth(depth);
}

/** Darkened edges for depth. */
export function addVignette(scene: Phaser.Scene, depth = 50): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setDepth(depth).setScrollFactor(0);
  g.fillStyle(0x000000, 0.45);
  g.fillRect(0, 0, 960, 28);
  g.fillRect(0, 512, 960, 28);
  g.fillRect(0, 0, 36, 540);
  g.fillRect(924, 0, 36, 540);
  g.fillStyle(0x000000, 0.2);
  g.fillRect(0, 0, 960, 60);
  g.fillRect(0, 480, 960, 60);
  return g;
}

/** Downward light cone (cabin windows, underwater rays). */
export function addLightBeam(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  color = 0xfffbeb,
  alpha = 0.08,
  depth = 1,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setDepth(depth);
  g.fillStyle(color, alpha);
  g.fillTriangle(x - width / 2, y, x + width / 2, y, x, y + height);
  return g;
}

/** Warm overhead pool of light on the floor. */
export function addFloorLightPool(
  scene: Phaser.Scene,
  x: number,
  y: number,
  radius: number,
  depth = 1,
): Phaser.GameObjects.Ellipse {
  return scene.add.ellipse(x, y, radius * 2, radius * 0.55, 0xfef9c3, 0.1).setDepth(depth);
}

import Phaser from 'phaser';
import type { CharacterType } from '../utils/gameState';
import { PLAYER_FRAME_HEIGHT, PLAYER_FRAME_WIDTH } from '../utils/gameState';

// Girl and boy must share the same frame size so gameplay stays identical.
const CHARACTER_W = PLAYER_FRAME_WIDTH;
const CHARACTER_H = PLAYER_FRAME_HEIGHT;

export function generateGameTextures(scene: Phaser.Scene): void {
  createGirlTexture(scene);
  createBoyTexture(scene);
  createEnemyTexture(scene);
  createPlayerBulletTexture(scene);
  createEnemyBulletTexture(scene, 'tex_enemy_bullet_high', 0xfb923c);
  createEnemyBulletTexture(scene, 'tex_enemy_bullet_low', 0xf97316);
  createParachuteTexture(scene);
  createCookieTexture(scene);
  createSharkTexture(scene);
  createIslandTexture(scene);
  createRockTexture(scene);
  createSeaweedTexture(scene);
  createFishTexture(scene);
  createOctopusTexture(scene);
  createJellyfishTexture(scene);
}

function createGirlTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_girl')) {
    scene.textures.remove('tex_girl');
  }

  const W = CHARACTER_W;
  const H = CHARACTER_H;
  const g = scene.make.graphics({ x: 0, y: 0 });

  // Ground shadow
  g.fillStyle(0x000000, 0.22);
  g.fillEllipse(32, 77, 36, 8);

  // --- Legs (jeans) ---
  g.fillStyle(0x1e3a5f, 1);
  g.fillRoundedRect(22, 54, 11, 18, 3);
  g.fillRoundedRect(34, 54, 11, 18, 3);
  g.fillStyle(0x0f172a, 0.5);
  g.fillRect(22, 54, 5, 18);
  g.fillRect(34, 54, 5, 18);

  // Shoes
  g.fillStyle(0x292524, 1);
  g.fillRoundedRect(20, 70, 14, 7, 2);
  g.fillRoundedRect(33, 70, 14, 7, 2);
  g.fillStyle(0x57534e, 1);
  g.fillRect(20, 70, 14, 2);
  g.fillRect(33, 70, 14, 2);

  // --- Torso (fitted top) ---
  g.fillStyle(0x9333ea, 1);
  g.fillRoundedRect(20, 32, 24, 24, 6);
  g.fillStyle(0x7e22ce, 1);
  g.fillRect(20, 32, 8, 24);
  g.fillStyle(0xa855f7, 0.45);
  g.fillRect(34, 34, 6, 18);

  // Waist / belt line
  g.fillStyle(0x581c87, 1);
  g.fillRect(21, 52, 22, 3);

  // --- Neck ---
  g.fillStyle(0xe8b796, 1);
  g.fillRect(30, 26, 8, 8);
  g.fillStyle(0xc9956d, 0.6);
  g.fillRect(30, 26, 3, 8);

  // --- Arm (near side) ---
  g.fillStyle(0xe8b796, 1);
  g.fillRoundedRect(14, 34, 8, 20, 4);
  g.fillStyle(0xc9956d, 0.5);
  g.fillRect(14, 34, 3, 20);
  g.fillStyle(0x9333ea, 1);
  g.fillRoundedRect(13, 34, 9, 10, 3);

  // --- Head (profile, facing right) ---
  g.fillStyle(0xe8b796, 1);
  g.fillEllipse(36, 18, 18, 20);
  g.fillStyle(0xc9956d, 0.45);
  g.fillEllipse(32, 20, 8, 14);

  // Ear
  g.fillStyle(0xd4a574, 1);
  g.fillCircle(27, 18, 3);

  // --- Dark curly hair ---
  g.fillStyle(0x2c1810, 1);
  // Back volume
  g.fillEllipse(30, 14, 22, 22);
  g.fillEllipse(24, 18, 14, 18);
  // Curls on top
  for (const [cx, cy, r] of [
    [22, 6, 6],
    [30, 4, 7],
    [38, 5, 6],
    [44, 10, 5],
    [18, 12, 5],
    [26, 10, 5],
    [34, 8, 6],
    [40, 14, 5],
    [20, 20, 5],
    [28, 22, 5],
  ] as [number, number, number][]) {
    g.fillCircle(cx, cy, r);
  }
  // Hair shadows
  g.fillStyle(0x1a0f0a, 0.55);
  g.fillEllipse(28, 16, 16, 14);

  // Face back on top of hair (forehead + profile)
  g.fillStyle(0xe8b796, 1);
  g.fillEllipse(38, 18, 12, 17);
  g.fillStyle(0xc9956d, 0.35);
  g.fillRect(36, 14, 6, 12);

  // Eyebrow
  g.fillStyle(0x2c1810, 1);
  g.fillEllipse(42, 12, 6, 2);

  // Eye
  g.fillStyle(0xffffff, 1);
  g.fillEllipse(44, 16, 5, 4);
  g.fillStyle(0x3b2217, 1);
  g.fillCircle(45, 16, 2.2);
  g.fillStyle(0xffffff, 0.9);
  g.fillCircle(46, 15, 0.8);

  // Nose profile
  g.fillStyle(0xc9956d, 1);
  g.fillTriangle(46, 18, 50, 20, 46, 21);

  // Lips
  g.fillStyle(0xc26b6b, 1);
  g.fillEllipse(47, 23, 4, 2.5);

  // Cheek blush
  g.fillStyle(0xe8a0a0, 0.35);
  g.fillCircle(40, 21, 3);

  // Hair strand over forehead
  g.fillStyle(0x2c1810, 1);
  g.fillEllipse(36, 10, 8, 4);
  g.fillCircle(32, 12, 4);

  // Ponytail / curl behind
  g.fillStyle(0x2c1810, 1);
  g.fillEllipse(18, 22, 8, 12);
  g.fillCircle(14, 28, 5);
  g.fillCircle(16, 34, 4);

  g.generateTexture('tex_girl', W, H);
  g.destroy();
}

function createBoyTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_boy')) {
    scene.textures.remove('tex_boy');
  }

  const W = CHARACTER_W;
  const H = CHARACTER_H;
  const g = scene.make.graphics({ x: 0, y: 0 });

  g.fillStyle(0x000000, 0.22);
  g.fillEllipse(32, 77, 36, 8);

  // Boots
  g.fillStyle(0x1c1917, 1);
  g.fillRoundedRect(20, 70, 14, 8, 2);
  g.fillRoundedRect(33, 70, 14, 8, 2);
  g.fillStyle(0x44403c, 1);
  g.fillRect(20, 70, 14, 2);
  g.fillRect(33, 70, 14, 2);

  // Camo pants
  g.fillStyle(0x3f6212, 1);
  g.fillRoundedRect(22, 54, 11, 18, 3);
  g.fillRoundedRect(34, 54, 11, 18, 3);
  g.fillStyle(0x365314, 1);
  g.fillRect(24, 56, 4, 6);
  g.fillRect(36, 60, 4, 5);
  g.fillStyle(0x4d7c0f, 1);
  g.fillRect(28, 62, 3, 4);
  g.fillRect(38, 58, 3, 4);

  // Camo jacket / torso
  g.fillStyle(0x3f6212, 1);
  g.fillRoundedRect(18, 32, 28, 24, 5);
  g.fillStyle(0x365314, 1);
  g.fillRect(20, 34, 8, 8);
  g.fillRect(32, 38, 10, 6);
  g.fillStyle(0x4d7c0f, 1);
  g.fillRect(26, 42, 6, 5);
  g.fillRect(38, 34, 5, 5);
  g.fillStyle(0x292524, 1);
  g.fillRect(20, 52, 24, 3);

  // Neck
  g.fillStyle(0xe8b796, 1);
  g.fillRect(30, 26, 8, 8);

  // Arm + rifle
  g.fillStyle(0x3f6212, 1);
  g.fillRoundedRect(12, 36, 9, 18, 3);
  g.fillStyle(0xe8b796, 1);
  g.fillCircle(14, 52, 4);
  g.fillStyle(0x292524, 1);
  g.fillRect(34, 40, 22, 5);
  g.fillRect(52, 38, 8, 9);
  g.fillStyle(0x1c1917, 1);
  g.fillRect(34, 44, 18, 2);

  // Head
  g.fillStyle(0xe8b796, 1);
  g.fillEllipse(36, 18, 17, 19);
  g.fillStyle(0xc9956d, 0.4);
  g.fillEllipse(32, 20, 8, 13);

  // Baseball cap
  g.fillStyle(0x1e3a5f, 1);
  g.fillRoundedRect(22, 6, 30, 10, 3);
  g.fillRect(38, 12, 18, 4);
  g.fillStyle(0x0f172a, 1);
  g.fillRect(24, 6, 26, 3);

  // Sunglasses
  g.fillStyle(0x111827, 1);
  g.fillRoundedRect(36, 14, 14, 6, 2);
  g.lineStyle(1, 0x374151, 1);
  g.lineBetween(36, 17, 50, 17);

  // Ear
  g.fillStyle(0xd4a574, 1);
  g.fillCircle(27, 18, 3);

  // Jaw / mouth hint
  g.fillStyle(0xc9956d, 0.5);
  g.fillEllipse(44, 22, 5, 4);

  g.generateTexture('tex_boy', W, H);
  g.destroy();
}

function createEnemyTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_bad_guy')) {
    scene.textures.remove('tex_bad_guy');
  }

  const W = 58;
  const H = 76;
  const g = scene.make.graphics({ x: 0, y: 0 });

  g.fillStyle(0x000000, 0.28);
  g.fillEllipse(29, 73, 38, 8);

  // Boots
  g.fillStyle(0x1c1917, 1);
  g.fillRoundedRect(16, 64, 12, 8, 2);
  g.fillRoundedRect(30, 64, 12, 8, 2);

  // Tactical pants
  g.fillStyle(0x292524, 1);
  g.fillRoundedRect(18, 48, 10, 18, 3);
  g.fillRoundedRect(30, 48, 10, 18, 3);
  g.fillStyle(0x1c1917, 1);
  g.fillRect(20, 52, 4, 10);
  g.fillRect(34, 54, 4, 8);

  // Body armor / vest
  g.fillStyle(0x44403c, 1);
  g.fillRoundedRect(14, 28, 30, 24, 5);
  g.fillStyle(0x57534e, 1);
  g.fillRect(18, 30, 10, 14);
  g.fillRect(30, 30, 10, 14);
  g.fillStyle(0x7f1d1d, 1);
  g.fillRect(22, 36, 14, 8);
  g.fillStyle(0x1c1917, 1);
  g.fillRect(16, 50, 26, 3);

  // Arm holding rifle
  g.fillStyle(0x44403c, 1);
  g.fillRoundedRect(8, 32, 8, 18, 3);
  g.fillStyle(0x1c1917, 1);
  g.fillRect(36, 38, 24, 5);
  g.fillRect(54, 36, 6, 10);
  g.fillStyle(0x292524, 1);
  g.fillRect(40, 42, 14, 3);

  // Neck
  g.fillStyle(0xd4a574, 1);
  g.fillRect(26, 24, 8, 6);

  // Head + balaclava / mask
  g.fillStyle(0xd4a574, 1);
  g.fillEllipse(29, 16, 16, 17);
  g.fillStyle(0x1c1917, 1);
  g.fillRoundedRect(20, 10, 22, 18, 6);
  g.fillStyle(0xd4a574, 1);
  g.fillEllipse(34, 18, 10, 12);

  // Eyes (menacing)
  g.fillStyle(0xffffff, 1);
  g.fillCircle(32, 16, 3);
  g.fillCircle(40, 16, 3);
  g.fillStyle(0x7f1d1d, 1);
  g.fillCircle(33, 16, 1.5);
  g.fillCircle(41, 16, 1.5);

  // Helmet
  g.fillStyle(0x292524, 1);
  g.fillRoundedRect(18, 4, 26, 12, 4);
  g.fillStyle(0x57534e, 0.5);
  g.fillRect(20, 6, 22, 3);

  // Ammo strap
  g.lineStyle(2, 0x1c1917, 0.8);
  g.lineBetween(16, 30, 42, 46);

  g.generateTexture('tex_bad_guy', W, H);
  g.destroy();
}

function createPlayerBulletTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_player_bullet')) {
    scene.textures.remove('tex_player_bullet');
  }
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(0x57534e, 1);
  g.fillRect(0, 4, 8, 4);
  g.fillStyle(0xd97706, 1);
  g.fillRoundedRect(6, 3, 12, 6, 2);
  g.fillStyle(0xfbbf24, 1);
  g.fillCircle(20, 6, 4);
  g.fillStyle(0xfffbeb, 0.8);
  g.fillCircle(19, 5, 1.5);
  g.generateTexture('tex_player_bullet', 24, 12);
  g.destroy();
}

function createEnemyBulletTexture(
  scene: Phaser.Scene,
  key: string,
  color: number,
): void {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(0x44403c, 1);
  g.fillRect(0, 4, 7, 4);
  g.fillStyle(color, 1);
  g.fillRoundedRect(5, 3, 11, 6, 2);
  g.fillStyle(0x1c1917, 1);
  g.fillCircle(18, 6, 3.5);
  g.generateTexture(key, 22, 12);
  g.destroy();
}

function createParachuteTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_parachute')) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(0xef4444, 1);
  g.fillEllipse(40, 20, 76, 36);
  g.lineStyle(2, 0x1e293b, 1);
  g.lineBetween(10, 30, 40, 50);
  g.lineBetween(70, 30, 40, 50);
  g.generateTexture('tex_parachute', 80, 56);
  g.destroy();
}

function createCookieTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_cookie')) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(0xd97706, 1);
  g.fillCircle(16, 16, 14);
  g.fillStyle(0x451a03, 1);
  g.fillCircle(10, 12, 3);
  g.fillCircle(20, 18, 3);
  g.fillCircle(14, 22, 2);
  g.generateTexture('tex_cookie', 32, 32);
  g.destroy();
}

function createSharkTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_shark')) return;
  const W = 200;
  const H = 88;
  const g = scene.make.graphics({ x: 0, y: 0 });

  // Shadow on belly (drawn into texture for depth)
  g.fillStyle(0x0f172a, 0.25);
  g.fillEllipse(100, 72, 150, 18);

  // Tail fin (right / away from player when facing left)
  g.fillStyle(0x475569, 1);
  g.fillTriangle(168, 44, 196, 18, 196, 72);
  g.fillStyle(0x64748b, 1);
  g.fillTriangle(158, 44, 182, 28, 182, 60);

  // Body — darker back, lighter belly
  g.fillStyle(0x334155, 1);
  g.fillEllipse(95, 46, 148, 52);
  g.fillStyle(0x64748b, 1);
  g.fillEllipse(92, 50, 130, 38);
  g.fillStyle(0x94a3b8, 0.55);
  g.fillEllipse(88, 54, 100, 22);

  // Dorsal fin
  g.fillStyle(0x475569, 1);
  g.fillTriangle(88, 22, 102, 22, 95, 4);

  // Pectoral fin
  g.fillStyle(0x64748b, 1);
  g.fillTriangle(72, 58, 58, 72, 80, 66);

  // Gill slits
  g.lineStyle(1, 0x334155, 0.7);
  for (let i = 0; i < 4; i++) {
    g.lineBetween(48 + i * 5, 38, 44 + i * 5, 52);
  }

  // Head / snout (left — faces the player)
  g.fillStyle(0x475569, 1);
  g.fillEllipse(32, 46, 52, 36);
  g.fillStyle(0x64748b, 1);
  g.fillEllipse(22, 48, 28, 24);

  // Eye
  g.fillStyle(0xffffff, 1);
  g.fillCircle(38, 40, 6);
  g.fillStyle(0x0f172a, 1);
  g.fillCircle(40, 40, 3);
  g.fillStyle(0xffffff, 0.9);
  g.fillCircle(41, 38, 1.2);

  // Mouth line + teeth
  g.lineStyle(2, 0x1e293b, 0.9);
  g.lineBetween(8, 50, 28, 54);
  g.fillStyle(0xf8fafc, 1);
  for (let i = 0; i < 5; i++) {
    g.fillTriangle(10 + i * 4, 52, 12 + i * 4, 58, 14 + i * 4, 52);
  }

  // Highlight along back (rim light)
  g.lineStyle(2, 0xcbd5e1, 0.35);
  g.lineBetween(50, 28, 140, 30);

  g.generateTexture('tex_shark', W, H);
  g.destroy();
}

function createIslandTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_island')) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(0xca8a04, 1);
  g.fillEllipse(60, 50, 110, 60);
  g.fillStyle(0x16a34a, 1);
  g.fillEllipse(60, 35, 70, 40);
  g.fillStyle(0x15803d, 1);
  g.fillCircle(45, 30, 12);
  g.fillCircle(70, 25, 10);
  g.generateTexture('tex_island', 120, 80);
  g.destroy();
}

function createRockTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_rock')) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(0x57534e, 1);
  g.fillCircle(20, 22, 18);
  g.fillStyle(0x78716c, 1);
  g.fillCircle(14, 16, 6);
  g.generateTexture('tex_rock', 40, 40);
  g.destroy();
}

function createSeaweedTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_seaweed')) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(0x15803d, 1);
  for (let i = 0; i < 4; i++) {
    g.fillTriangle(10 + i * 8, 50, 14 + i * 8, 10, 18 + i * 8, 50);
  }
  g.generateTexture('tex_seaweed', 40, 52);
  g.destroy();
}

function createFishTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_fish')) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(0x38bdf8, 1);
  g.fillEllipse(20, 12, 28, 14);
  g.fillTriangle(34, 12, 44, 4, 44, 20);
  g.fillStyle(0xffffff, 1);
  g.fillCircle(8, 10, 3);
  g.generateTexture('tex_fish', 48, 24);
  g.destroy();
}

function createOctopusTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_octopus')) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(0xa855f7, 1);
  g.fillCircle(16, 14, 12);
  for (let i = 0; i < 4; i++) {
    g.fillEllipse(6 + i * 7, 28, 5, 14);
  }
  g.fillStyle(0xffffff, 1);
  g.fillCircle(12, 12, 2);
  g.fillCircle(20, 12, 2);
  g.generateTexture('tex_octopus', 32, 44);
  g.destroy();
}

function createJellyfishTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('tex_jellyfish')) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(0xf472b6, 0.85);
  g.fillEllipse(18, 14, 30, 22);
  g.lineStyle(2, 0xf9a8d4, 0.9);
  for (let i = 0; i < 5; i++) {
    g.lineBetween(8 + i * 5, 24, 6 + i * 5, 44);
  }
  g.generateTexture('tex_jellyfish', 36, 48);
  g.destroy();
}

export function getCharacterTextureKey(character: CharacterType): string {
  return character === 'girl' ? 'tex_girl' : 'tex_boy';
}

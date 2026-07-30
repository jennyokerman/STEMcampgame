import Phaser from 'phaser';
import { getCharacterTextureKey } from '../entities/GameTextures';
import type { CharacterType } from './gameState';
import { PLAYER_FRAME_HEIGHT, PLAYER_FRAME_WIDTH } from './gameState';

/**
 * Boy and girl share one gameplay rig. `character` only picks the sprite texture.
 * Do not branch gameplay logic on character type anywhere else.
 */
export function normalizeCharacterSprite(sprite: Phaser.GameObjects.Sprite): void {
  sprite.setDisplaySize(PLAYER_FRAME_WIDTH, PLAYER_FRAME_HEIGHT);
}

export function syncPhysicsBody(sprite: Phaser.Physics.Arcade.Sprite): void {
  const body = sprite.body as Phaser.Physics.Arcade.Body;
  body.updateFromGameObject();
}

export function applyAirplanePlayerHitbox(
  body: Phaser.Physics.Arcade.Body,
  state: 'standing' | 'ducking',
): void {
  const bodyW = 26;
  const bodyH = state === 'ducking' ? 22 : 50;
  const offsetX = (PLAYER_FRAME_WIDTH - bodyW) / 2;
  const offsetY = PLAYER_FRAME_HEIGHT - bodyH;
  body.setSize(bodyW, bodyH);
  body.setOffset(offsetX, offsetY);
}

export function applySwimPlayerHitbox(body: Phaser.Physics.Arcade.Body): void {
  const bodyW = 28;
  const bodyH = 40;
  body.setSize(bodyW, bodyH);
  body.setOffset(
    (PLAYER_FRAME_WIDTH - bodyW) / 2,
    (PLAYER_FRAME_HEIGHT - bodyH) / 2,
  );
}

export function createAirplanePlayer(
  scene: Phaser.Scene,
  x: number,
  y: number,
  character: CharacterType,
  maxRunSpeed: number,
): Phaser.Physics.Arcade.Sprite {
  const player = scene.physics.add.sprite(x, y, getCharacterTextureKey(character));
  player.setOrigin(0.5, 1);
  normalizeCharacterSprite(player);
  player.setCollideWorldBounds(true);
  player.setBounce(0);
  player.setDepth(10);

  const body = player.body as Phaser.Physics.Arcade.Body;
  body.setDrag(0, 0);
  body.setMaxVelocity(maxRunSpeed, 520);
  body.setFriction(0, 0);
  applyAirplanePlayerHitbox(body, 'standing');
  syncPhysicsBody(player);

  return player;
}

export function createSwimPlayer(
  scene: Phaser.Scene,
  x: number,
  y: number,
  character: CharacterType,
): Phaser.Physics.Arcade.Sprite {
  const player = scene.physics.add.sprite(x, y, getCharacterTextureKey(character));
  player.setOrigin(0.5, 0.5);
  normalizeCharacterSprite(player);
  player.setCollideWorldBounds(true);
  applySwimPlayerHitbox(player.body as Phaser.Physics.Arcade.Body);
  syncPhysicsBody(player);

  return player;
}

export function createParachutePlayer(
  scene: Phaser.Scene,
  x: number,
  y: number,
  character: CharacterType,
): Phaser.GameObjects.Sprite {
  const player = scene.add.sprite(x, y, getCharacterTextureKey(character));
  player.setOrigin(0.5, 0.5);
  normalizeCharacterSprite(player);
  player.setDepth(5);
  return player;
}

export function createSharkScenePlayer(
  scene: Phaser.Scene,
  x: number,
  y: number,
  character: CharacterType,
): Phaser.GameObjects.Sprite {
  const player = scene.add.sprite(x, y, getCharacterTextureKey(character));
  player.setOrigin(0.5, 1);
  normalizeCharacterSprite(player);
  player.setFlipX(false);
  player.setDepth(6);
  return player;
}

export function getSwimPlayerHitRect(
  player: Phaser.Physics.Arcade.Sprite,
): Phaser.Geom.Rectangle {
  const body = player.body as Phaser.Physics.Arcade.Body;
  return new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
}

export type SwimObstacleType = 'rock' | 'seaweed' | 'fish' | 'octopus' | 'jellyfish';

export function getSwimObstacleHitRect(
  sprite: Phaser.GameObjects.Sprite,
  type: SwimObstacleType,
): Phaser.Geom.Rectangle {
  const sizes: Record<SwimObstacleType, { w: number; h: number }> = {
    rock: { w: 26, h: 26 },
    seaweed: { w: 22, h: 34 },
    fish: { w: 26, h: 12 },
    octopus: { w: 20, h: 26 },
    jellyfish: { w: 20, h: 28 },
  };
  const size = sizes[type];
  return new Phaser.Geom.Rectangle(
    sprite.x - size.w / 2,
    sprite.y - size.h / 2,
    size.w,
    size.h,
  );
}

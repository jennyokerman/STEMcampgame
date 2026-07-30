/**
 * CHARACTER RULE: `character` only picks girl vs boy sprite art.
 * All speeds, hitboxes, and scene logic must use shared constants/helpers here
 * and in playerSetup.ts — never branch gameplay on character type.
 */
export type CharacterType = 'girl' | 'boy';
export const PLAYER_RUN_SPEED = 530;
export const PLAYER_SWIM_SPEED = 195;
export const PLAYER_FRAME_WIDTH = 64;
export const PLAYER_FRAME_HEIGHT = 80;

export interface PlayerProfile {
  name: string;
  character: CharacterType;
}

const PROFILE_KEY = 'playerProfile';
const LIVES_KEY = 'livesRemaining';

export function setPlayerProfile(scene: Phaser.Scene, profile: PlayerProfile): void {
  scene.registry.set(PROFILE_KEY, profile);
}

export function getPlayerProfile(scene: Phaser.Scene): PlayerProfile {
  return (
    scene.registry.get(PROFILE_KEY) ?? {
      name: 'Survivor',
      character: 'girl' as CharacterType,
    }
  );
}

export function setLives(scene: Phaser.Scene, lives: number): void {
  scene.registry.set(LIVES_KEY, lives);
}

export function getLives(scene: Phaser.Scene): number {
  return scene.registry.get(LIVES_KEY) ?? 3;
}

export function goToResult(scene: Phaser.Scene, won: boolean): void {
  scene.registry.set('lastWon', won);
  scene.scene.start('ResultScene');
}

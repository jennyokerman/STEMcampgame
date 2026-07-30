import Phaser from 'phaser';
import { addFloorLightPool, addLightBeam } from '../../utils/LightingEffects';

export const PLANE_WORLD_WIDTH = 5200;
export const PLANE_WORLD_HEIGHT = 540;
export const PLANE_FLOOR_TOP = 460;
export const PLANE_GROUND_Y = 432;

export interface PlaneSection {
  name: string;
  startX: number;
  endX: number;
  carpet: number;
  wall: number;
}

export const PLANE_SECTIONS: PlaneSection[] = [
  { name: 'COCKPIT', startX: 0, endX: 900, carpet: 0x3f3f46, wall: 0x52525b },
  { name: 'FIRST CLASS', startX: 900, endX: 1900, carpet: 0x4c1d95, wall: 0x5b21b6 },
  { name: 'MAIN CABIN', startX: 1900, endX: 3100, carpet: 0x1e3a5f, wall: 0x334155 },
  { name: 'GALLEY', startX: 3100, endX: 3900, carpet: 0x44403c, wall: 0x57534e },
  { name: 'REAR CABIN', startX: 3900, endX: 5200, carpet: 0x1e3a5f, wall: 0x334155 },
];

export const ENEMY_SPAWNS: { x: number; y: number }[] = [
  { x: 480, y: 400 },
  { x: 1050, y: 430 },
  { x: 1380, y: 350 },
  { x: 1680, y: 410 },
  { x: 2150, y: 340 },
  { x: 2480, y: 420 },
  { x: 3050, y: 400 },
  { x: 3280, y: 350 },
  { x: 3550, y: 410 },
  { x: 3850, y: 380 },
  { x: 4100, y: 360 },
  { x: 4850, y: 420 },
];

export const EXIT_DOOR_X = 5050;

export class AirplaneLevel {
  private scene: Phaser.Scene;
  private staticBodies: Phaser.GameObjects.GameObject[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  build(): void {
    this.drawExteriorParallax();
    for (const section of PLANE_SECTIONS) {
      this.drawSection(section);
    }
    this.drawSeatRows();
    this.drawDoorwayCurtains();
    this.drawOverheadBins();
    this.drawExitDoor();
    this.drawCabinLighting();
  }

  createFloorsAndWalls(): Phaser.Physics.Arcade.StaticGroup {
    const group = this.scene.physics.add.staticGroup();

    const floor = this.scene.add.rectangle(
      PLANE_WORLD_WIDTH / 2,
      PLANE_FLOOR_TOP + 40,
      PLANE_WORLD_WIDTH,
      80,
      0x000000,
      0,
    );
    this.scene.physics.add.existing(floor, true);
    group.add(floor);

    // Ceiling
    const ceiling = this.scene.add.rectangle(
      PLANE_WORLD_WIDTH / 2,
      30,
      PLANE_WORLD_WIDTH,
      60,
      0x000000,
      0,
    );
    this.scene.physics.add.existing(ceiling, true);
    group.add(ceiling);

    return group;
  }

  createSeatColliders(): Phaser.Physics.Arcade.StaticGroup {
    return this.scene.physics.add.staticGroup();
  }

  private drawExteriorParallax(): void {
    const sky = this.scene.add.graphics().setDepth(-10);
    sky.fillGradientStyle(0x7dd3fc, 0x7dd3fc, 0xbae6fd, 0xbae6fd, 1);
    sky.fillRect(0, 0, PLANE_WORLD_WIDTH, PLANE_WORLD_HEIGHT);

    for (let i = 0; i < 40; i++) {
      const cx = Phaser.Math.Between(0, PLANE_WORLD_WIDTH);
      const cy = Phaser.Math.Between(40, 200);
      sky.fillStyle(0xffffff, 0.35);
      sky.fillEllipse(cx, cy, Phaser.Math.Between(60, 140), Phaser.Math.Between(20, 40));
    }
  }

  private drawSection(section: PlaneSection): void {
    const g = this.scene.add.graphics().setDepth(0);
    const w = section.endX - section.startX;

    g.fillStyle(section.wall, 1);
    g.fillRect(section.startX, 0, w, PLANE_FLOOR_TOP);

    g.fillStyle(section.carpet, 1);
    g.fillRect(section.startX, PLANE_FLOOR_TOP, w, 80);

    // Aisle carpet stripe
    g.fillStyle(0x1e293b, 0.45);
    g.fillRect(section.startX, PLANE_FLOOR_TOP + 10, w, 50);

    // Section label on floor
    const label = this.scene.add
      .text(section.startX + w / 2, PLANE_FLOOR_TOP + 38, section.name, {
        fontSize: '11px',
        color: '#94a3b8',
        fontFamily: 'sans-serif',
      })
      .setOrigin(0.5)
      .setAlpha(0.55)
      .setDepth(1);

    this.staticBodies.push(label);

    // Windows along top
    for (let wx = section.startX + 60; wx < section.endX - 40; wx += 130) {
      this.drawWindow(g, wx, 70);
    }

    // Overhead lighting strip
    g.fillStyle(0xfef3c7, 0.12);
    g.fillRect(section.startX, 175, w, 14);
  }

  private drawWindow(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    g.fillStyle(0x0c4a6e, 1);
    g.fillRoundedRect(x, y, 70, 42, 6);
    g.fillStyle(0x38bdf8, 0.35);
    g.fillRoundedRect(x + 6, y + 6, 58, 30, 4);
    g.lineStyle(2, 0x64748b, 0.8);
    g.strokeRoundedRect(x, y, 70, 42, 6);
    g.lineBetween(x + 35, y + 6, x + 35, y + 36);
  }

  private drawSeatRows(): void {
    const g = this.scene.add.graphics().setDepth(2);
    for (let x = 200; x < PLANE_WORLD_WIDTH - 150; x += 200) {
      if ([880, 1880, 3080, 3880].some((d) => Math.abs(x - d) < 100)) continue;
      this.drawSeatPair(g, x, 385);
    }
  }

  private drawSeatPair(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    for (const side of [-1, 1]) {
      const sx = x + side * 58;
      // Seat shadow
      g.fillStyle(0x000000, 0.28);
      g.fillEllipse(sx, y + 50, 72, 14);
      g.fillStyle(0x292524, 1);
      g.fillRoundedRect(sx - 38, y, 76, 52, 6);
      g.fillStyle(side === -1 ? 0x4c1d95 : 0x1e40af, 1);
      g.fillRoundedRect(sx - 34, y + 4, 68, 38, 4);
      g.fillStyle(0x000000, 0.2);
      g.fillRect(sx - 34, y + 4, 68, 10);
      g.fillStyle(0x1c1917, 0.5);
      g.fillRect(sx - 38, y + 44, 76, 10);
    }
  }

  private drawDoorwayCurtains(): void {
    const g = this.scene.add.graphics().setDepth(4);
    const doorways = [900, 1900, 3100, 3900];
    for (const dx of doorways) {
      g.fillStyle(0x1e293b, 0.85);
      g.fillRect(dx - 3, 120, 6, 280);
      g.fillStyle(0x7c3aed, 0.35);
      g.fillTriangle(dx - 40, 120, dx + 40, 120, dx, 200);
      g.fillStyle(0x7c3aed, 0.35);
      g.fillTriangle(dx - 40, 400, dx + 40, 400, dx, 320);
      this.scene.add
        .text(dx, PLANE_FLOOR_TOP + 20, '→', {
          fontSize: '22px',
          color: '#fde68a',
          fontStyle: 'bold',
        })
        .setOrigin(0.5)
        .setAlpha(0.7)
        .setDepth(5);
    }
  }

  private drawOverheadBins(): void {
    const g = this.scene.add.graphics().setDepth(3);
    for (let x = 120; x < PLANE_WORLD_WIDTH - 80; x += 160) {
      g.fillStyle(0xd4d4d8, 1);
      g.fillRoundedRect(x, 155, 100, 36, 4);
      g.fillStyle(0xa1a1aa, 1);
      g.fillRect(x + 4, 183, 92, 4);
      g.lineStyle(1, 0x71717a, 0.6);
      g.strokeRoundedRect(x, 155, 100, 36, 4);
    }
  }

  private drawExitDoor(): void {
    const g = this.scene.add.graphics().setDepth(4);
    const x = EXIT_DOOR_X;
    g.fillStyle(0xef4444, 1);
    g.fillRoundedRect(x - 30, 120, 60, 200, 4);
    g.fillStyle(0xfca5a5, 1);
    g.fillRect(x - 22, 200, 44, 80);
    g.lineStyle(3, 0xfef08a, 1);
    g.strokeRect(x - 28, 130, 56, 180);

    this.scene.add
      .text(x, 108, 'EXIT', {
        fontSize: '14px',
        color: '#fef08a',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(5);
  }

  private drawCabinLighting(): void {
    for (const section of PLANE_SECTIONS) {
      const mid = (section.startX + section.endX) / 2;
      addFloorLightPool(this.scene, mid, PLANE_FLOOR_TOP + 28, 180, 1);

      for (let wx = section.startX + 100; wx < section.endX - 60; wx += 260) {
        addLightBeam(this.scene, wx, 95, 60, 370, 0xfffbeb, 0.07, 1);
      }
    }

    // Wall shading — darker at floor, lighter near windows
    const shade = this.scene.add.graphics().setDepth(1);
    for (const section of PLANE_SECTIONS) {
      const w = section.endX - section.startX;
      shade.fillStyle(0x000000, 0.12);
      shade.fillRect(section.startX, PLANE_FLOOR_TOP - 60, w, 60);
    }
  }
}

import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { AirplaneScene } from './scenes/AirplaneScene';
import { ParachuteScene } from './scenes/ParachuteScene';
import { SharkScene } from './scenes/SharkScene';
import { SwimScene } from './scenes/SwimScene';
import { ResultScene } from './scenes/ResultScene';
import './style.css';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 960,
  height: 540,
  backgroundColor: '#0f172a',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [
    BootScene,
    MenuScene,
    AirplaneScene,
    ParachuteScene,
    SharkScene,
    SwimScene,
    ResultScene,
  ],
};

new Phaser.Game(config);

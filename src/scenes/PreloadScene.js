import * as Phaser from "phaser/dist/phaser.esm.js";

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super("PreloadScene");
  }

  preload() {
    this.createGeneratedTextures();
  }

  create() {
    this.scene.start("MenuScene");
  }

  createGeneratedTextures() {
    const graphics = this.make.graphics({ x: 0, y: 0, add: false });

    this.createRobotTexture(graphics, "robot-idle", 0x9fb4ba, 0x33f2ff, 0);
    this.createRobotTexture(graphics, "robot-run-a", 0xb9d0d5, 0x33f2ff, -3);
    this.createRobotTexture(graphics, "robot-run-b", 0xb9d0d5, 0x33f2ff, 3);
    this.createRobotTexture(graphics, "robot-jump", 0xd7fbff, 0x55ff9a, 0);
    this.createRobotTexture(graphics, "robot-overheat", 0xffb238, 0xff4d5e, 0);

    graphics.fillStyle(0x172125, 1);
    graphics.fillRect(0, 0, 64, 32);
    graphics.fillStyle(0x263a40, 1);
    graphics.fillRect(0, 0, 64, 7);
    graphics.fillStyle(0x0d1518, 1);
    graphics.fillRect(0, 25, 64, 7);
    graphics.fillStyle(0x33f2ff, 0.55);
    graphics.fillRect(5, 4, 18, 2);
    graphics.fillRect(41, 4, 13, 2);
    graphics.fillStyle(0x526d74, 1);
    graphics.fillCircle(12, 17, 2);
    graphics.fillCircle(32, 17, 2);
    graphics.fillCircle(52, 17, 2);
    graphics.lineStyle(1, 0x45656d, 1);
    graphics.strokeRect(0.5, 0.5, 63, 31);
    graphics.generateTexture("machine-tile", 64, 32);
    graphics.clear();

    graphics.fillStyle(0x102025, 1);
    graphics.fillRect(0, 0, 96, 22);
    graphics.fillStyle(0x263a40, 1);
    graphics.fillRect(0, 4, 96, 6);
    graphics.fillRect(0, 15, 96, 3);
    graphics.lineStyle(1, 0x33f2ff, 0.36);
    graphics.strokeRect(0.5, 0.5, 95, 21);
    graphics.generateTexture("pipe-segment", 96, 22);
    graphics.clear();

    graphics.fillStyle(0x10191d, 1);
    graphics.fillRect(0, 0, 88, 70);
    graphics.fillStyle(0x1a2a30, 1);
    graphics.fillRect(6, 6, 76, 58);
    graphics.lineStyle(1, 0x45656d, 0.85);
    graphics.strokeRect(0.5, 0.5, 87, 69);
    graphics.strokeRect(6.5, 6.5, 75, 57);
    graphics.fillStyle(0xffb238, 0.82);
    graphics.fillRect(13, 14, 18, 3);
    graphics.fillStyle(0x33f2ff, 0.45);
    graphics.fillRect(48, 42, 24, 3);
    graphics.generateTexture("wall-panel", 88, 70);
    graphics.clear();

    graphics.lineStyle(7, 0x2a3f46, 1);
    graphics.strokeCircle(40, 40, 28);
    graphics.lineStyle(5, 0x516d74, 0.8);
    graphics.strokeCircle(40, 40, 12);
    graphics.fillStyle(0x2a3f46, 1);
    for (let i = 0; i < 10; i += 1) {
      const angle = (Math.PI * 2 * i) / 10;
      graphics.fillRect(40 + Math.cos(angle) * 30 - 4, 40 + Math.sin(angle) * 30 - 4, 8, 8);
    }
    graphics.generateTexture("gear-large", 80, 80);
    graphics.clear();

    graphics.fillStyle(0xffb238, 1);
    graphics.fillCircle(8, 8, 8);
    graphics.fillStyle(0x061013, 0.45);
    graphics.fillCircle(8, 8, 3);
    graphics.generateTexture("warning-light", 16, 16);
    graphics.clear();

    graphics.fillStyle(0xffb238, 1);
    graphics.fillCircle(3, 3, 3);
    graphics.generateTexture("spark", 6, 6);
    graphics.clear();

    graphics.fillStyle(0x55ff9a, 1);
    graphics.fillCircle(4, 4, 4);
    graphics.fillStyle(0x33f2ff, 0.85);
    graphics.fillCircle(4, 4, 2);
    graphics.generateTexture("coolant-dot", 8, 8);
    graphics.clear();

    graphics.fillStyle(0xffb238, 1);
    graphics.fillRect(0, 2, 8, 2);
    graphics.fillRect(2, 0, 2, 8);
    graphics.lineStyle(1, 0xff4d5e, 1);
    graphics.strokeRect(0.5, 0.5, 7, 7);
    graphics.generateTexture("impact-shard", 8, 8);
    graphics.clear();

    graphics.fillStyle(0x33f2ff, 1);
    graphics.fillRect(0, 0, 24, 24);
    graphics.fillStyle(0x061013, 1);
    graphics.fillRect(4, 4, 16, 16);
    graphics.generateTexture("start-core", 24, 24);
    graphics.destroy();
  }

  createRobotTexture(graphics, key, bodyColor, eyeColor, footOffset) {
    graphics.clear();
    graphics.fillStyle(0x657b80, 1);
    graphics.fillRect(0, 20, 5, 16);
    graphics.fillRect(31, 20, 5, 16);
    graphics.fillStyle(bodyColor, 1);
    graphics.fillRect(4, 8, 28, 36);
    graphics.fillStyle(0x162329, 1);
    graphics.fillRect(8, 14, 20, 11);
    graphics.fillStyle(eyeColor, 1);
    graphics.fillRect(11, 18, 4, 4);
    graphics.fillRect(21, 18, 4, 4);
    graphics.fillStyle(0x31474e, 1);
    graphics.fillRect(7, 6, 22, 3);
    graphics.fillStyle(0x657b80, 1);
    graphics.fillRect(8 + footOffset, 44, 8, 4);
    graphics.fillRect(20 - footOffset, 44, 8, 4);
    graphics.lineStyle(1, 0x061013, 0.5);
    graphics.strokeRect(4.5, 8.5, 27, 35);
    graphics.generateTexture(key, 36, 48);
    graphics.clear();
  }
}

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
    this.createRobotTexture(graphics, "robot-disabled", 0x8fa0a4, 0xffb238, 0);
    this.createRobotTexture(graphics, "robot-overheat", 0xffb238, 0xff4d5e, 0);

    graphics.fillStyle(0x0f2432, 1);
    graphics.fillRect(0, 0, 64, 32);
    graphics.fillStyle(0x163444, 1);
    graphics.fillRect(0, 0, 64, 7);
    graphics.fillRect(0, 25, 64, 7);
    graphics.fillStyle(0x4cf0ff, 0.88);
    graphics.fillRect(6, 7, 52, 6);
    graphics.fillStyle(0xc0fdff, 0.6);
    graphics.fillRect(10, 9, 44, 2);
    graphics.fillStyle(0x4cf0ff, 0.18);
    graphics.fillRect(6, 13, 52, 8);
    graphics.fillStyle(0xffc452, 1);
    graphics.fillRect(6, 3, 8, 2);
    graphics.fillRect(50, 3, 8, 2);
    graphics.lineStyle(1, 0x2f5368, 1);
    graphics.strokeRect(0.5, 0.5, 63, 31);
    graphics.generateTexture("machine-tile", 64, 32);
    graphics.clear();

    graphics.fillStyle(0xd8cde9, 1);
    graphics.fillRect(0, 0, 96, 22);
    graphics.fillStyle(0xf0eafb, 1);
    graphics.fillRect(0, 4, 96, 6);
    graphics.fillRect(0, 15, 96, 3);
    graphics.lineStyle(1, 0xa48fc1, 0.65);
    graphics.strokeRect(0.5, 0.5, 95, 21);
    graphics.generateTexture("pipe-segment", 96, 22);
    graphics.clear();

    graphics.fillStyle(0x8f77b2, 1);
    graphics.fillRect(0, 0, 88, 70);
    graphics.fillStyle(0xb99fd7, 1);
    graphics.fillRect(6, 6, 76, 58);
    graphics.lineStyle(1, 0x755c97, 0.85);
    graphics.strokeRect(0.5, 0.5, 87, 69);
    graphics.strokeRect(6.5, 6.5, 75, 57);
    graphics.fillStyle(0xf1eafb, 0.9);
    graphics.fillRect(13, 14, 18, 3);
    graphics.fillStyle(0xd8cde9, 0.6);
    graphics.fillRect(48, 42, 24, 3);
    graphics.generateTexture("wall-panel", 88, 70);
    graphics.clear();

    graphics.lineStyle(7, 0x8565ab, 1);
    graphics.strokeCircle(40, 40, 28);
    graphics.lineStyle(5, 0xc7b6df, 0.8);
    graphics.strokeCircle(40, 40, 12);
    graphics.fillStyle(0x8565ab, 1);
    for (let i = 0; i < 10; i += 1) {
      const angle = (Math.PI * 2 * i) / 10;
      graphics.fillRect(40 + Math.cos(angle) * 30 - 4, 40 + Math.sin(angle) * 30 - 4, 8, 8);
    }
    graphics.generateTexture("gear-large", 80, 80);
    graphics.clear();

    graphics.fillStyle(0xf6f0ff, 1);
    graphics.fillCircle(8, 8, 8);
    graphics.fillStyle(0xb99fd7, 0.75);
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

    graphics.fillStyle(0xe7def5, 1);
    graphics.fillRect(0, 0, 24, 24);
    graphics.fillStyle(0x725592, 1);
    graphics.fillRect(4, 4, 16, 16);
    graphics.generateTexture("start-core", 24, 24);
    graphics.clear();

    graphics.fillStyle(0x8e74b0, 1);
    graphics.fillRect(0, 0, 64, 80);
    graphics.fillStyle(0xcab8e0, 1);
    graphics.fillRect(10, 0, 14, 80);
    graphics.fillRect(40, 0, 14, 80);
    graphics.fillStyle(0x745996, 1);
    graphics.fillRect(0, 70, 64, 10);
    graphics.lineStyle(1, 0x6f5590, 0.8);
    graphics.strokeRect(0.5, 0.5, 63, 79);
    graphics.generateTexture("support-column", 64, 80);
    graphics.clear();

    graphics.fillStyle(0xe8e1f5, 1);
    graphics.fillRoundedRect(0, 0, 52, 18, 4);
    graphics.fillStyle(0xffffff, 0.95);
    graphics.fillRect(6, 6, 40, 6);
    graphics.generateTexture("glow-strip", 52, 18);
    graphics.clear();

    graphics.lineStyle(4, 0x7e63a1, 1);
    graphics.beginPath();
    graphics.moveTo(8, 0);
    graphics.lineTo(6, 14);
    graphics.lineTo(10, 28);
    graphics.lineTo(7, 42);
    graphics.lineTo(9, 56);
    graphics.strokePath();
    graphics.generateTexture("hanging-cable", 16, 56);
    graphics.clear();

    graphics.fillStyle(0xaa92c8, 1);
    graphics.fillCircle(14, 14, 14);
    graphics.fillStyle(0x7e63a1, 1);
    graphics.fillCircle(14, 14, 8);
    graphics.lineStyle(2, 0xe8e1f5, 0.8);
    graphics.strokeCircle(14, 14, 12);
    graphics.generateTexture("vent-fan", 28, 28);
    graphics.clear();

    graphics.fillStyle(0xd8f7fb, 0.8);
    graphics.fillEllipse(16, 10, 24, 14);
    graphics.fillEllipse(8, 14, 14, 10);
    graphics.fillEllipse(24, 15, 16, 10);
    graphics.generateTexture("steam-puff", 32, 24);
    graphics.clear();

    graphics.fillStyle(0xc8b8df, 1);
    graphics.fillRect(0, 0, 96, 132);
    graphics.fillStyle(0xece3fa, 0.92);
    for (let col = 0; col < 3; col += 1) {
      for (let row = 0; row < 4; row += 1) {
        graphics.fillRect(12 + col * 25, 10 + row * 28, 16, 22);
      }
    }
    graphics.lineStyle(2, 0xa48cc1, 0.8);
    graphics.strokeRect(0.5, 0.5, 95, 131);
    graphics.generateTexture("factory-window", 96, 132);
    graphics.clear();

    graphics.fillStyle(0xe9e2f7, 0.95);
    graphics.fillRoundedRect(0, 36, 108, 92, 18);
    graphics.fillCircle(54, 36, 36);
    graphics.lineStyle(2, 0xc3b0dc, 0.8);
    graphics.strokeRoundedRect(0.5, 36.5, 107, 91, 18);
    graphics.strokeCircle(54, 36, 35);
    graphics.generateTexture("tank-shell", 108, 128);
    graphics.clear();

    graphics.fillStyle(0x6f5590, 1);
    graphics.fillRect(0, 24, 64, 4);
    for (let x = 4; x < 64; x += 8) {
      graphics.fillRect(x, 0, 2, 28);
    }
    graphics.generateTexture("fence-strip", 64, 28);
    graphics.clear();

    graphics.fillStyle(0x2f3040, 1);
    graphics.fillRect(0, 0, 96, 96);
    graphics.lineStyle(4, 0x1e1f2b, 1);
    graphics.strokeRect(2, 2, 92, 92);
    graphics.lineStyle(3, 0x181925, 1);
    graphics.strokeLineShape(new Phaser.Geom.Line(6, 6, 90, 90));
    graphics.strokeLineShape(new Phaser.Geom.Line(90, 6, 6, 90));
    graphics.strokeLineShape(new Phaser.Geom.Line(48, 2, 48, 94));
    graphics.strokeLineShape(new Phaser.Geom.Line(2, 48, 94, 48));
    graphics.generateTexture("scaffold-block", 96, 96);
    graphics.clear();

    graphics.fillStyle(0x2f3040, 1);
    graphics.fillRect(0, 0, 64, 64);
    graphics.lineStyle(3, 0x1e1f2b, 1);
    graphics.strokeRect(1.5, 1.5, 61, 61);
    graphics.lineStyle(2, 0x1a1b26, 1);
    graphics.strokeLineShape(new Phaser.Geom.Line(4, 4, 60, 60));
    graphics.strokeLineShape(new Phaser.Geom.Line(60, 4, 4, 60));
    graphics.strokeLineShape(new Phaser.Geom.Line(32, 2, 32, 62));
    graphics.strokeLineShape(new Phaser.Geom.Line(2, 32, 62, 32));
    graphics.generateTexture("scaffold-tile", 64, 64);
    graphics.clear();

    graphics.fillStyle(0xe7e2eb, 1);
    graphics.fillRoundedRect(0, 0, 92, 132, 14);
    graphics.fillStyle(0x0e0f18, 1);
    graphics.fillRoundedRect(18, 18, 56, 78, 10);
    graphics.fillStyle(0xd9b62c, 1);
    graphics.fillRoundedRect(32, 6, 28, 10, 4);
    graphics.fillStyle(0xcfc9d5, 1);
    graphics.fillRect(16, 104, 60, 6);
    graphics.lineStyle(2, 0xb6aebc, 1);
    graphics.strokeRoundedRect(1, 1, 90, 130, 14);
    graphics.generateTexture("sealed-door", 92, 132);
    graphics.clear();

    graphics.fillStyle(0xf1edf7, 1);
    graphics.fillRoundedRect(0, 0, 72, 104, 10);
    graphics.fillStyle(0xc4bdca, 1);
    graphics.fillRect(10, 14, 52, 26);
    graphics.fillStyle(0x8b8593, 1);
    graphics.fillRect(18, 22, 36, 10);
    graphics.lineStyle(2, 0xbbb2c2, 1);
    graphics.strokeRoundedRect(1, 1, 70, 102, 10);
    graphics.generateTexture("crate-box", 72, 104);
    graphics.clear();

    graphics.fillStyle(0xaa2b35, 1);
    graphics.fillRoundedRect(8, 0, 48, 72, 8);
    graphics.fillStyle(0x8e2029, 1);
    graphics.fillRect(8, 12, 48, 8);
    graphics.fillRect(8, 52, 48, 8);
    graphics.lineStyle(2, 0xd36a74, 0.7);
    graphics.strokeRoundedRect(9, 1, 46, 70, 8);
    graphics.generateTexture("barrel-red", 64, 72);
    graphics.clear();

    graphics.fillStyle(0x5f8d3b, 1);
    graphics.fillRoundedRect(8, 0, 48, 72, 8);
    graphics.fillStyle(0x4e7430, 1);
    graphics.fillRect(8, 12, 48, 8);
    graphics.fillRect(8, 52, 48, 8);
    graphics.lineStyle(2, 0x9ec56b, 0.7);
    graphics.strokeRoundedRect(9, 1, 46, 70, 8);
    graphics.generateTexture("barrel-green", 64, 72);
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

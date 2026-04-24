import * as Phaser from "phaser/dist/phaser.esm.js";

export class ExitGate {
  constructor(scene, config) {
    this.scene = scene;
    this.config = config;
    this.zone = scene.add.zone(
      config.x + config.width / 2,
      config.y + config.height / 2,
      config.width,
      config.height
    );
    scene.physics.add.existing(this.zone, true);

    this.outerFrame = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + config.height / 2,
      config.width + 64,
      config.height + 58,
      0x102535,
      0.98
    );
    this.outerFrame.setStrokeStyle(4, 0x63f1ff, 0.62);
    this.outerFrame.setDepth(8);

    this.frame = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + config.height / 2,
      config.width + 18,
      config.height + 16,
      0x173042,
      1
    );
    this.frame.setStrokeStyle(3, 0x3ecdf2, 0.95);
    this.frame.setDepth(9);

    this.header = scene.add.rectangle(
      config.x + config.width / 2,
      config.y - 32,
      config.width + 38,
      24,
      0x152635,
      1
    );
    this.header.setStrokeStyle(2, 0xffc95f, 0.9);
    this.header.setDepth(11);

    this.headerText = scene.add.text(config.x + config.width / 2, config.y - 33, "EXIT ->", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "16px",
      color: "#e8fbff",
      fontStyle: "900"
    }).setOrigin(0.5).setDepth(12);

    this.core = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + config.height / 2,
      config.width - 10,
      config.height - 4,
      0x4ef0ff,
      0.13
    );
    this.core.setDepth(7);

    this.outerGlow = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + config.height / 2,
      config.width + 80,
      config.height + 74,
      0x69f6ff,
      0.12
    );
    this.outerGlow.setBlendMode(Phaser.BlendModes.ADD);
    this.outerGlow.setDepth(6);

    this.leftDoor = scene.add.rectangle(
      config.x + config.width / 2 - config.width / 4,
      config.y + config.height / 2,
      config.width / 2 - 8,
      config.height - 14,
      0x102634,
      1
    );
    this.rightDoor = scene.add.rectangle(
      config.x + config.width / 2 + config.width / 4,
      config.y + config.height / 2,
      config.width / 2 - 8,
      config.height - 14,
      0x102634,
      1
    );
    this.leftDoor.setStrokeStyle(2, 0x52ddff, 0.82);
    this.rightDoor.setStrokeStyle(2, 0x52ddff, 0.82);
    this.leftDoor.setDepth(10);
    this.rightDoor.setDepth(10);

    this.centerSeam = scene.add.rectangle(config.x + config.width / 2, config.y + config.height / 2, 4, config.height - 12, 0x45d7ff, 0.85);
    this.centerSeam.setDepth(10);

    this.threshold = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + config.height + 18,
      config.width + 44,
      18,
      0x102535,
      1
    );
    this.threshold.setStrokeStyle(2, 0x4addff, 0.6);
    this.threshold.setDepth(9);

    this.capTop = scene.add.rectangle(config.x + config.width / 2, config.y - 12, config.width + 26, 14, 0x1a2c31, 1);
    this.capBottom = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + config.height + 12,
      config.width + 26,
      14,
      0x1a2c31,
      1
    );
    this.capTop.setFillStyle(0x11283a, 1);
    this.capBottom.setFillStyle(0x11283a, 1);
    this.capTop.setStrokeStyle(1, 0x63f1ff, 0.7);
    this.capBottom.setStrokeStyle(1, 0x63f1ff, 0.7);
    this.capTop.setDepth(8);
    this.capBottom.setDepth(8);

    this.scanLine = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + 18,
      config.width - 22,
      5,
      0x6cf5ff,
      0.95
    );
    this.scanLine.setDepth(9);

    this.arrowPanel = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + 12,
      config.width - 18,
      26,
      0x173042,
      1
    ).setStrokeStyle(1, 0x31cfff, 0.7).setDepth(9);
    this.arrowText = scene.add.text(config.x + config.width / 2, config.y + 11, "->", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "22px",
      color: "#b8fdff",
      fontStyle: "900"
    }).setOrigin(0.5).setDepth(10);

    scene.tweens.add({
      targets: this.scanLine,
      y: config.y + config.height - 18,
      duration: 1180,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut"
    });

    scene.tweens.add({
      targets: this.outerGlow,
      alpha: 0.14,
      duration: 960,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut"
    });
  }

  setComplete() {
    this.outerFrame.setStrokeStyle(4, 0xffffff, 1);
    this.frame.setStrokeStyle(3, 0xbfffff, 1);
    this.core.setFillStyle(0x9dffea, 0.3);
    this.outerGlow.setFillStyle(0xbfffff, 0.2);
    this.header.setFillStyle(0x1a3343, 1);
    this.headerText.setColor("#ffffff");
    this.leftDoor.setFillStyle(0x163446, 1);
    this.rightDoor.setFillStyle(0x163446, 1);
    this.scanLine.setFillStyle(0xffffff, 1);
    this.arrowText.setText("OPEN");
    this.capTop.setStrokeStyle(1, 0xffffff, 0.8);
    this.capBottom.setStrokeStyle(1, 0xffffff, 0.8);
  }
}

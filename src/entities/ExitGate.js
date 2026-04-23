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

    this.frame = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + config.height / 2,
      config.width,
      config.height,
      0x061013,
      0.95
    );
    this.frame.setStrokeStyle(3, 0x55ff9a, 1);

    this.core = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + config.height / 2,
      config.width - 28,
      config.height - 26,
      0x55ff9a,
      0.18
    );

    this.scanLine = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + 18,
      config.width - 22,
      5,
      0x55ff9a,
      0.78
    );

    scene.tweens.add({
      targets: this.scanLine,
      y: config.y + config.height - 18,
      duration: 1180,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut"
    });
  }

  setComplete() {
    this.frame.setStrokeStyle(4, 0xf1fdff, 1);
    this.core.setFillStyle(0xf1fdff, 0.28);
    this.scanLine.setFillStyle(0xf1fdff, 1);
  }
}

import * as Phaser from "phaser/dist/phaser.esm.js";

export class UpgradePickup {
  constructor(scene, config) {
    this.scene = scene;
    this.config = config;
    this.collected = false;

    this.zone = scene.add.zone(config.x, config.y, config.radius * 2, config.radius * 2);
    scene.physics.add.existing(this.zone, true);
    this.zone.setData("pickup", this);

    this.shell = scene.add.rectangle(config.x, config.y, config.radius * 2, config.radius * 2, 0x061013, 0.96);
    this.shell.setStrokeStyle(2, config.color, 1);
    this.core = scene.add.rectangle(config.x, config.y, config.radius, config.radius, config.color, 0.72);
    this.core.setBlendMode(Phaser.BlendModes.ADD);
    this.label = scene.add.text(config.x, config.y + 1, config.shortLabel, {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "15px",
      color: "#061013",
      fontStyle: "900"
    }).setOrigin(0.5);

    scene.tweens.add({
      targets: [this.shell, this.core, this.label],
      y: "-=7",
      duration: 980,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut"
    });
  }

  collect() {
    if (this.collected) return false;

    this.collected = true;
    this.zone.setActive(false);
    this.zone.body.enable = false;
    this.scene.tweens.killTweensOf([this.shell, this.core, this.label]);
    this.scene.tweens.add({
      targets: [this.shell, this.core, this.label],
      alpha: 0,
      scale: 1.6,
      duration: 170,
      ease: "Sine.easeOut",
      onComplete: () => {
        this.shell.destroy();
        this.core.destroy();
        this.label.destroy();
      }
    });

    return true;
  }
}

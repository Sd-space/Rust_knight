import * as Phaser from "phaser/dist/phaser.esm.js";

const CHIP_SIZE = 34;

export class UpgradeDisplay {
  constructor(scene, x, y, upgrades) {
    this.scene = scene;
    this.chips = new Map();
    this.container = scene.add.container(x, y);
    this.container.setScrollFactor(0);

    upgrades.forEach((upgrade, index) => {
      const chip = this.createChip(upgrade, index);
      this.chips.set(upgrade.id, chip);
    });
  }

  createChip(upgrade, index) {
    const x = index * (CHIP_SIZE + 8);
    const box = this.scene.add.rectangle(x, 0, CHIP_SIZE, CHIP_SIZE, 0x10191d, 0.92).setOrigin(0, 0);
    box.setStrokeStyle(1, 0x304a51, 1);
    const glow = this.scene.add.rectangle(x + CHIP_SIZE / 2, CHIP_SIZE / 2, CHIP_SIZE + 8, CHIP_SIZE + 8, upgrade.color, 0.04);
    glow.setBlendMode(Phaser.BlendModes.ADD);
    const label = this.scene.add.text(x + CHIP_SIZE / 2, CHIP_SIZE / 2 + 1, upgrade.shortLabel, {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "15px",
      color: "#49676e",
      fontStyle: "900"
    }).setOrigin(0.5);
    const title = this.scene.add.text(x, CHIP_SIZE + 5, upgrade.shortLabel, {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "10px",
      color: "#49676e",
      fontStyle: "700"
    }).setOrigin(0, 0);

    this.container.add([glow, box, label, title]);

    return { box, glow, label, title, color: upgrade.color };
  }

  collect(id) {
    const chip = this.chips.get(id);
    if (!chip) return;

    chip.box.setFillStyle(chip.color, 1);
    chip.box.setStrokeStyle(1, 0xf1fdff, 1);
    chip.glow.setAlpha(0.18);
    chip.label.setColor("#061013");
    chip.title.setColor("#d8f7fb");
  }

  reset() {
    this.chips.forEach((chip) => {
      chip.box.setFillStyle(0x10191d, 0.92);
      chip.box.setStrokeStyle(1, 0x304a51, 1);
      chip.glow.setAlpha(0.04);
      chip.label.setColor("#49676e");
      chip.title.setColor("#49676e");
    });
  }
}

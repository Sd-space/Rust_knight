import * as Phaser from "phaser/dist/phaser.esm.js";

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super("GameOverScene");
  }

  create(data) {
    const { width, height } = this.scale;
    const reason = data?.reason ?? "The machine reclaimed this chassis.";

    this.add.rectangle(width / 2, height / 2, width, height, 0x070b0d, 0.92);
    this.add.text(width / 2, height / 2 - 48, "System interrupted", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "44px",
      color: "#ff4d5e",
      fontStyle: "700"
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 24, "Press Enter to retry", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "24px",
      color: "#d8f7fb"
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 82, reason, {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "18px",
      color: "#9ab3b8",
      align: "center",
      wordWrap: { width: 680 }
    }).setOrigin(0.5);

    this.input.keyboard.once("keydown-ENTER", () => {
      this.scene.start("GameScene");
    });
  }
}

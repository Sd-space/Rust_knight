import * as Phaser from "phaser/dist/phaser.esm.js";
import { AudioSystem } from "../systems/AudioSystem.js";

export class MenuScene extends Phaser.Scene {
  constructor() {
    super("MenuScene");
  }

  create() {
    const { width, height } = this.scale;
    this.audioSystem = AudioSystem.get(this);
    this.hasStarted = false;
    this.cameras.main.setBackgroundColor("#070b0d");

    this.add.rectangle(width / 2, height / 2, width, height, 0x070b0d);
    this.add.grid(width / 2, height / 2, width, height, 64, 64, 0x10191d, 0.35, 0x203238, 0.35);

    this.add.text(width / 2, 190, "Rust Knight", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "72px",
      color: "#f1fdff",
      fontStyle: "700"
    }).setOrigin(0.5);

    this.add.text(width / 2, 270, "You are not a hero. You are a machine trying to survive inside another machine.", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "20px",
      color: "#9ab3b8",
      align: "center",
      wordWrap: { width: 760 }
    }).setOrigin(0.5);

    const startText = this.add.text(width / 2, 410, "Press Enter or Space", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "28px",
      color: "#33f2ff",
      fontStyle: "700"
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    this.tweens.add({
      targets: startText,
      alpha: 0.35,
      duration: 760,
      yoyo: true,
      repeat: -1
    });

    this.add.text(width / 2, 502, "Desktop controls: A/D or arrows to move, W/Space/Up to jump, R to restart.", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "18px",
      color: "#c5dde2"
    }).setOrigin(0.5);

    this.add.text(width / 2, 544, "Press M to mute machine audio.", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "16px",
      color: "#7ea0a7"
    }).setOrigin(0.5);

    this.input.once("pointerdown", () => this.startGame());
    startText.on("pointerdown", () => this.startGame());
    this.input.keyboard.once("keydown-ENTER", () => this.startGame());
    this.input.keyboard.once("keydown-SPACE", () => this.startGame());
    this.input.keyboard.on("keydown-M", () => this.audioSystem.toggleMuted());
  }

  startGame() {
    if (this.hasStarted) return;
    this.hasStarted = true;
    this.audioSystem.ensureUnlocked();
    this.audioSystem.playStart();
    this.scene.start("GameScene");
  }
}

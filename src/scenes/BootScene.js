import * as Phaser from "phaser/dist/phaser.esm.js";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create() {
    this.scene.start("PreloadScene");
  }
}

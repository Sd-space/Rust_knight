import * as Phaser from "phaser/dist/phaser.esm.js";

export class HeatMeter {
  constructor(scene, x, y) {
    this.scene = scene;
    this.x = x;
    this.y = y;

    this.container = scene.add.container(x, y);
    this.container.setScrollFactor(0);

    this.panel = scene.add.rectangle(112, 0, 272, 56, 0x071014, 0.82).setOrigin(0.5, 0.5);
    this.panel.setStrokeStyle(1, 0x264047, 0.9);
    this.back = scene.add.rectangle(0, 0, 236, 20, 0x162329, 0.96).setOrigin(0, 0.5);
    this.back.setStrokeStyle(1, 0x39535a, 1);
    this.fillGlow = scene.add.rectangle(2, 0, 0, 14, 0x33f2ff, 0.18).setOrigin(0, 0.5);
    this.fillGlow.setBlendMode(Phaser.BlendModes.ADD);
    this.fill = scene.add.rectangle(2, 0, 0, 14, 0x33f2ff, 1).setOrigin(0, 0.5);
    this.recoverMarker = scene.add.rectangle(2, 0, 2, 20, 0xffffff, 0.4).setOrigin(0.5, 0.5);
    this.border = scene.add.rectangle(0, 0, 236, 20).setOrigin(0, 0.5);
    this.border.setStrokeStyle(1, 0x45656d, 1);
    this.label = scene.add.text(0, -32, "Core Heat", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "15px",
      color: "#d8f7fb",
      fontStyle: "700"
    });
    this.value = scene.add.text(246, -10, "0%", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "17px",
      color: "#33f2ff",
      fontStyle: "700"
    });

    this.container.add([
      this.panel,
      this.back,
      this.fillGlow,
      this.fill,
      this.recoverMarker,
      this.border,
      this.label,
      this.value
    ]);
  }

  update(state) {
    const heatPercent = Math.round(state.heatRatio * 100);
    const fillWidth = Math.max(0, Math.min(232, 232 * state.heatRatio));
    const markerX = 2 + 232 * state.recoverRatio;
    const fillColor = this.getFillColor(state.heatRatio, state.overheated);

    this.fill.setSize(fillWidth, 14);
    this.fillGlow.setSize(fillWidth, 20);
    this.fill.setFillStyle(fillColor, 1);
    this.fillGlow.setFillStyle(fillColor, 0.18);
    this.recoverMarker.x = markerX;
    this.value.setText(`${heatPercent}%`);
    this.value.setColor(state.overheated ? "#ff4d5e" : this.colorToHex(fillColor));
    this.label.setColor(state.overheated ? "#ffb238" : "#d8f7fb");
  }

  getFillColor(ratio, overheated) {
    if (overheated) return 0xff4d5e;
    if (ratio >= 0.72) return 0xffb238;
    return 0x33f2ff;
  }

  colorToHex(color) {
    return `#${color.toString(16).padStart(6, "0")}`;
  }
}

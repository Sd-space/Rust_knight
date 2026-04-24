import * as Phaser from "phaser/dist/phaser.esm.js";
import { AudioSystem } from "../systems/AudioSystem.js";
import { AUDIO_EVENTS } from "../systems/AudioEvents.js";
import { LEVEL_EVENTS } from "../systems/LevelEvents.js";
import { OVERHEAT_EVENTS } from "../systems/OverheatSystem.js";
import { UPGRADE_EVENTS } from "../systems/UpgradeEvents.js";
import { HeatMeter } from "../ui/HeatMeter.js";
import { UpgradeDisplay } from "../ui/UpgradeDisplay.js";

export class UIScene extends Phaser.Scene {
  constructor() {
    super("UIScene");
    this.heatMeter = null;
    this.upgradeDisplay = null;
    this.statusText = null;
    this.lifeIcons = [];
    this.audioText = null;
    this.completeBanner = null;
  }

  create(data) {
    const message = data?.message ?? "Systems waking.";

    this.add.rectangle(640, 32, 1280, 64, 0x070b0d, 0.72);
    this.add.text(24, 18, "Rust Knight", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "22px",
      color: "#f1fdff",
      fontStyle: "700"
    });

    this.statusText = this.add.text(214, 22, message, {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "17px",
      color: "#9ab3b8"
    });

    this.heatMeter = new HeatMeter(this, 920, 36);
    this.createLifeDisplay(1068, 18);
    this.audioText = this.add.text(1086, 60, "Audio: On [M]", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "16px",
      color: "#d8f7fb"
    }).setInteractive({ useHandCursor: true });
    this.upgradeDisplay = new UpgradeDisplay(this, 28, 70, this.scene.get("GameScene").level.pickups);
    this.completeBanner = this.add.text(640, 276, "", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "42px",
      color: "#d8fff7",
      fontStyle: "900",
      stroke: "#12303d",
      strokeThickness: 8
    }).setOrigin(0.5).setDepth(50).setVisible(false);

    const gameScene = this.scene.get("GameScene");
    const audioSystem = AudioSystem.get(this);
    gameScene.events.on(OVERHEAT_EVENTS.changed, this.handleHeatChanged, this);
    gameScene.events.on(OVERHEAT_EVENTS.started, this.handleOverheatStarted, this);
    gameScene.events.on(OVERHEAT_EVENTS.recovered, this.handleOverheatRecovered, this);
    gameScene.events.on(LEVEL_EVENTS.message, this.handleLevelMessage, this);
    gameScene.events.on(LEVEL_EVENTS.complete, this.handleLevelComplete, this);
    gameScene.events.on(LEVEL_EVENTS.livesChanged, this.handleLivesChanged, this);
    gameScene.events.on(AUDIO_EVENTS.muteChanged, this.handleMuteChanged, this);
    gameScene.events.on(UPGRADE_EVENTS.collected, this.handleUpgradeCollected, this);
    gameScene.events.on(UPGRADE_EVENTS.reset, this.handleUpgradeReset, this);

    this.audioText.on("pointerdown", () => {
      const muted = audioSystem.toggleMuted();
      if (!muted) {
        audioSystem.startAmbience("game");
      } else {
        audioSystem.stopAmbience();
      }
      this.handleMuteChanged(muted);
      gameScene.events.emit(AUDIO_EVENTS.muteChanged, muted);
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      gameScene.events.off(OVERHEAT_EVENTS.changed, this.handleHeatChanged, this);
      gameScene.events.off(OVERHEAT_EVENTS.started, this.handleOverheatStarted, this);
      gameScene.events.off(OVERHEAT_EVENTS.recovered, this.handleOverheatRecovered, this);
      gameScene.events.off(LEVEL_EVENTS.message, this.handleLevelMessage, this);
      gameScene.events.off(LEVEL_EVENTS.complete, this.handleLevelComplete, this);
      gameScene.events.off(LEVEL_EVENTS.livesChanged, this.handleLivesChanged, this);
      gameScene.events.off(AUDIO_EVENTS.muteChanged, this.handleMuteChanged, this);
      gameScene.events.off(UPGRADE_EVENTS.collected, this.handleUpgradeCollected, this);
      gameScene.events.off(UPGRADE_EVENTS.reset, this.handleUpgradeReset, this);
    });

    this.statusText.setText(message);

    if (gameScene.overheat) {
      this.heatMeter.update(gameScene.overheat.getState());
    }

    if (gameScene.getLivesState) {
      this.handleLivesChanged(gameScene.getLivesState());
    }

    this.handleMuteChanged(audioSystem.isMuted());
  }

  handleHeatChanged(state) {
    this.heatMeter.update(state);
  }

  handleOverheatStarted() {
    this.statusText.setText("Overheated: controls disabled while the core cools.");
    this.statusText.setColor("#ffb238");
  }

  handleOverheatRecovered() {
    this.statusText.setText("Controls restored. Move with intent.");
    this.statusText.setColor("#9ab3b8");
  }

  handleLevelMessage(message) {
    this.statusText.setText(message);
    this.statusText.setColor("#9ab3b8");
  }

  handleLevelComplete(message) {
    this.statusText.setText(`${message} Press R to run it again.`);
    this.statusText.setColor("#55ff9a");
    this.completeBanner.setText(message.toUpperCase());
    this.completeBanner.setVisible(true);
  }

  handleLivesChanged(state) {
    this.lifeIcons.forEach((icon, index) => {
      const active = index < state.current;
      icon.setAlpha(active ? 1 : 0.18);
      icon.setTint(active ? 0xffffff : 0x5f6772);
      icon.y = active ? 27 : 30;
    });
  }

  handleMuteChanged(muted) {
    this.audioText.setText(`Audio: ${muted ? "Off" : "On"} [M]`);
    this.audioText.setColor(muted ? "#7ea0a7" : "#d8f7fb");
  }

  handleUpgradeCollected(upgrade) {
    this.upgradeDisplay.collect(upgrade.id);
    this.statusText.setText(`${upgrade.name} installed. ${upgrade.description}`);
    this.statusText.setColor("#d8f7fb");
  }

  handleUpgradeReset() {
    this.upgradeDisplay.reset();
  }

  createLifeDisplay(x, y) {
    this.add.text(x, y - 2, "Bodies", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "15px",
      color: "#d8f7fb",
      fontStyle: "700"
    });

    for (let i = 0; i < 5; i += 1) {
      const icon = this.add.image(x + 20 + i * 34, y + 13, "robot-idle")
        .setOrigin(0, 0)
        .setScale(0.62)
        .setDepth(20);
      this.lifeIcons.push(icon);
    }
  }
}

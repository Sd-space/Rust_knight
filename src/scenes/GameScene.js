import * as Phaser from "phaser/dist/phaser.esm.js";
import { ExitGate } from "../entities/ExitGate.js";
import { ConveyorHazard, CrusherHazard, LaserHazard, SpikeHazard } from "../entities/Hazard.js";
import { Player } from "../entities/Player.js";
import { UpgradePickup } from "../entities/UpgradePickup.js";
import { level01 } from "../levels/level01.js";
import { LEVEL_EVENTS } from "../systems/LevelEvents.js";
import { OverheatSystem, OVERHEAT_EVENTS } from "../systems/OverheatSystem.js";
import { UPGRADE_EVENTS } from "../systems/UpgradeEvents.js";

export class GameScene extends Phaser.Scene {
  constructor() {
    super("GameScene");
    this.maxLives = 3;
    this.lives = 3;
    this.player = null;
    this.keys = null;
    this.platforms = null;
    this.playerPlatformCollider = null;
    this.checkpoints = null;
    this.hazardZones = null;
    this.hazards = [];
    this.conveyors = [];
    this.pickups = null;
    this.upgradePickups = [];
    this.collectedUpgrades = new Set();
    this.exitGate = null;
    this.overheat = null;
    this.lastUpdateTime = 0;
    this.level = level01;
    this.respawnPoint = { ...level01.playerStart };
    this.activatedCheckpoints = new Set();
    this.completed = false;
    this.worldWidth = level01.world.width;
  }

  create() {
    this.cameras.main.setBackgroundColor("#081013");
    this.completed = false;
    this.maxLives = 3;
    this.lives = this.maxLives;
    this.level = level01;
    this.worldWidth = this.level.world.width;
    this.respawnPoint = { ...this.level.playerStart };
    this.activatedCheckpoints.clear();
    this.collectedUpgrades.clear();
    this.physics.world.setBounds(0, 0, this.level.world.width, this.level.world.height);

    this.createBackdropSafely();
    this.add.text(48, 48, this.level.name, {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "24px",
      color: "#d8f7fb"
    }).setScrollFactor(0);

    this.platforms = this.physics.add.staticGroup();
    this.createPlatforms();
    this.createLevelNotes();
    this.createCheckpoints();
    this.createHazards();
    this.createPickups();

    this.player = new Player(this, this.level.playerStart.x, this.level.playerStart.y);
    this.overheat = new OverheatSystem(this);
    this.overheat.reset();
    this.player.on("player:jumped", () => this.overheat.addJumpHeat());

    this.playerPlatformCollider = this.physics.add.collider(this.player, this.platforms);
    this.physics.add.overlap(this.player, this.checkpoints, this.activateCheckpoint, null, this);
    this.physics.add.overlap(this.player, this.hazardZones, this.handleHazardOverlap, null, this);
    this.physics.add.overlap(this.player, this.pickups, this.collectPickup, null, this);

    this.exitGate = new ExitGate(this, this.level.exit);
    this.physics.add.overlap(this.player, this.exitGate.zone, this.completeLevel, null, this);

    this.cameras.main.setBounds(0, 0, this.level.world.width, this.level.world.height);
    this.cameras.main.startFollow(this.player, true, 0.11, 0.14, -110, 40);
    this.cameras.main.setDeadzone(220, 100);

    this.keys = this.input.keyboard.addKeys({
      restart: Phaser.Input.Keyboard.KeyCodes.R
    });

    this.scene.launch("UIScene", {
      message: "Collect modules to improve traversal, then reach the exit."
    });
    this.events.emit(LEVEL_EVENTS.livesChanged, this.getLivesState());

    this.events.on(OVERHEAT_EVENTS.started, () => {
      this.cameras.main.shake(180, 0.004);
      if (this.loseLife("Core overheated. One chassis cell burned out.", { respawn: false })) {
        if (this.playerPlatformCollider) {
          this.playerPlatformCollider.active = false;
        }
        this.player.setInputLocked(true);
        this.player.setOverheated(true);
      }
    });
    this.events.on(OVERHEAT_EVENTS.recovered, () => {
      this.player.setOverheated(false);
      this.player.setInputLocked(false);
      if (this.playerPlatformCollider) {
        this.playerPlatformCollider.active = true;
      }
      this.player.emitCoolantBurst();
    });
  }

  update(time) {
    if (Phaser.Input.Keyboard.JustDown(this.keys.restart)) {
      this.scene.stop("UIScene");
      this.scene.restart();
      return;
    }

    if (this.completed) return;

    const deltaMs = this.lastUpdateTime === 0 ? 16.67 : time - this.lastUpdateTime;
    this.lastUpdateTime = time;

    this.player.update(time);
    this.hazards.forEach((hazard) => hazard.update(time, deltaMs));
    this.conveyors.forEach((conveyor) => {
      conveyor.update(time, deltaMs);
      conveyor.applyTo(this.player, deltaMs);
    });
    this.overheat.update(deltaMs, this.player.getActivity());

    if (!this.player.isOverheated() && this.player.y > this.level.world.fallY) {
      this.loseLife("Signal lost below the machine. One life spent.");
    }

  }

  createBackdropSafely() {
    try {
      this.createMachineBackdrop();
    } catch (error) {
      console.error("Machine backdrop failed to render; using fallback.", error);
      this.createFallbackBackdrop();
    }
  }

  createFallbackBackdrop() {
    this.add.grid(this.worldWidth / 2, 360, this.worldWidth, 720, 64, 64, 0x0f171a, 0.45, 0x24363c, 0.3);
  }

  createMachineBackdrop() {
    const farPipes = [];
    const midPanels = [];
    this.add.grid(this.worldWidth / 2, 360, this.worldWidth, 720, 64, 64, 0x0f171a, 0.45, 0x24363c, 0.3);
    const gears = [];
    const warningLights = [];
    const pistons = [];

    for (let x = 40; x < this.worldWidth; x += 360) {
      const panel = this.add.image(x, 176 + (x % 720 === 40 ? 42 : 0), "wall-panel").setAlpha(0.82).setDepth(-10);
      midPanels.push(panel);
      farPipes.push(this.add.image(x + 120, 84, "pipe-segment").setAlpha(0.72).setDepth(-12));
      farPipes.push(this.add.image(x + 218, 84, "pipe-segment").setAlpha(0.72).setDepth(-12));
    }

    for (let x = 120; x < this.worldWidth; x += 360) {
      this.add.rectangle(x, 360, 28, 720, 0x10191d, 0.62);
      this.add.rectangle(x + 108, 116, 130, 16, 0x17272d, 0.74);
      this.add.rectangle(x + 180, 682, 220, 18, 0x1b2a2f, 0.86);
      gears.push(this.add.image(x + 220, 220, "gear-large").setAlpha(0.46).setDepth(-9));
      warningLights.push(this.add.image(x + 74, 548, "warning-light").setAlpha(0.85).setDepth(1));
      const pistonBody = this.add.rectangle(x + 290, 196, 18, 124, 0x1c2d33, 0.8).setDepth(-7);
      const pistonHead = this.add.rectangle(x + 290, 260, 36, 18, 0xffb238, 0.72).setDepth(-6);
      pistons.push({ pistonBody, pistonHead });
    }

    farPipes.forEach((pipe) => pipe.setScrollFactor(0.28, 1));
    midPanels.forEach((panel) => panel.setScrollFactor(0.46, 1));
    gears.forEach((gear) => gear.setScrollFactor(0.62, 1));

    this.tweens.add({
      targets: gears,
      angle: 360,
      duration: 8200,
      repeat: -1
    });

    this.tweens.add({
      targets: warningLights,
      alpha: 0.22,
      duration: 520,
      yoyo: true,
      repeat: -1
    });

    this.tweens.add({
      targets: pistons.map((piston) => piston.pistonHead),
      y: "-=22",
      duration: 920,
      ease: "Sine.inOut",
      yoyo: true,
      repeat: -1
    });
  }

  createPlatforms() {
    this.level.platforms.forEach((platform) => {
      this.createPlatform(platform.x, platform.y, platform.tiles);
    });
  }

  createLevelNotes() {
    this.level.notes.forEach((note) => {
      this.add.text(note.x, note.y, note.text, {
        fontFamily: "Inter, Arial, sans-serif",
        fontSize: "17px",
        color: "#7ea0a7",
        wordWrap: { width: 360 }
      });
    });
  }

  createCheckpoints() {
    this.checkpoints = this.physics.add.staticGroup();

    this.level.checkpoints.forEach((checkpoint) => {
      const zone = this.add.zone(
        checkpoint.x + checkpoint.width / 2,
        checkpoint.y + checkpoint.height / 2,
        checkpoint.width,
        checkpoint.height
      );
      zone.setData("checkpoint", checkpoint);
      this.physics.add.existing(zone, true);
      this.checkpoints.add(zone);

      const post = this.add.rectangle(
        checkpoint.x + checkpoint.width / 2,
        checkpoint.y + checkpoint.height / 2,
        18,
        checkpoint.height,
        0x33f2ff,
        0.22
      );
      post.setStrokeStyle(1, 0x33f2ff, 0.8);
    });
  }

  createHazards() {
    this.hazards = [];
    this.conveyors = [];
    this.hazardZones = this.physics.add.staticGroup();

    this.level.hazards.forEach((hazardConfig) => {
      const hazard = this.createHazard(hazardConfig);
      this.hazards.push(hazard);
      this.hazardZones.add(hazard.zone);
    });

    this.level.conveyors.forEach((conveyorConfig) => {
      this.conveyors.push(new ConveyorHazard(this, conveyorConfig));
    });
  }

  createPickups() {
    this.upgradePickups = [];
    this.pickups = this.physics.add.staticGroup();

    this.level.pickups.forEach((pickupConfig) => {
      const pickup = new UpgradePickup(this, pickupConfig);
      this.upgradePickups.push(pickup);
      this.pickups.add(pickup.zone);
    });
  }

  createHazard(hazardConfig) {
    if (hazardConfig.type === "spikes") return new SpikeHazard(this, hazardConfig);
    if (hazardConfig.type === "laser") return new LaserHazard(this, hazardConfig);
    if (hazardConfig.type === "crusher") return new CrusherHazard(this, hazardConfig);

    throw new Error(`Unknown hazard type: ${hazardConfig.type}`);
  }

  createPlatform(x, y, tileCount) {
    for (let i = 0; i < tileCount; i += 1) {
      const tile = this.platforms.create(x + i * 64, y, "machine-tile");
      tile.setOrigin(0, 0);
      tile.refreshBody();
    }
  }

  activateCheckpoint(_player, zone) {
    const checkpoint = zone.getData("checkpoint");

    if (!checkpoint || this.activatedCheckpoints.has(checkpoint.id)) return;

    this.activatedCheckpoints.add(checkpoint.id);
    this.respawnPoint = { ...checkpoint.spawn };
    this.events.emit(LEVEL_EVENTS.message, checkpoint.message);
  }

  handleHazardOverlap(_player, zone) {
    if (this.player.isOverheated()) return;

    const hazard = zone.getData("hazard");

    if (!hazard?.isLethal()) return;

    this.loseLife("Chassis ruptured. One life spent.");
  }

  collectPickup(_player, zone) {
    const pickup = zone.getData("pickup");
    if (!pickup?.collect()) return;

    const upgrade = pickup.config;
    this.collectedUpgrades.add(upgrade.id);
    this.player.applyUpgrade(upgrade.id);
    this.overheat.applyUpgrade(upgrade.id);
    this.events.emit(UPGRADE_EVENTS.collected, upgrade);
    this.events.emit(LEVEL_EVENTS.message, `${upgrade.name} installed. ${upgrade.description}`);
  }

  respawnPlayer(message = "Signal lost. Rebuilding from last stable memory.") {
    this.cameras.main.shake(160, 0.003);
    this.overheat.reset();
    this.player.respawnAt(this.respawnPoint.x, this.respawnPoint.y);
    this.events.emit(LEVEL_EVENTS.message, message);
  }

  loseLife(message, options = {}) {
    const shouldRespawn = options.respawn ?? true;

    if (this.completed || this.lives <= 0) return false;

    this.lives = Math.max(0, this.lives - 1);
    this.events.emit(LEVEL_EVENTS.livesChanged, this.getLivesState());

    if (this.lives <= 0) {
      this.gameOver(message);
      return false;
    }

    if (shouldRespawn) {
      this.respawnPlayer(`${message} ${this.lives} lives remain.`);
    } else {
      this.events.emit(LEVEL_EVENTS.message, `${message} ${this.lives} lives remain.`);
    }

    return true;
  }

  getLivesState() {
    return {
      current: this.lives,
      max: this.maxLives
    };
  }

  gameOver(reason) {
    this.completed = true;
    this.player.setInputLocked(true);
    this.player.setOverheated(false);
    this.overheat.reset();
    this.cameras.main.shake(280, 0.006);
    this.scene.stop("UIScene");
    this.scene.start("GameOverScene", { reason });
  }

  completeLevel() {
    if (this.completed) return;

    this.completed = true;
    this.player.setInputLocked(true);
    this.player.setOverheated(false);
    this.overheat.reset();
    this.exitGate.setComplete();
    this.cameras.main.flash(260, 85, 255, 154);
    this.events.emit(LEVEL_EVENTS.complete, "Exit reached. The core opens.");
  }
}

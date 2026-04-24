import * as Phaser from "phaser/dist/phaser.esm.js";
import { ExitGate } from "../entities/ExitGate.js";
import { ConveyorHazard, CoolantPoolHazard, CrusherHazard, LaserHazard, SpikeHazard } from "../entities/Hazard.js";
import { Player } from "../entities/Player.js";
import { UpgradePickup } from "../entities/UpgradePickup.js";
import { level01 } from "../levels/level01.js";
import { AUDIO_EVENTS } from "../systems/AudioEvents.js";
import { AudioSystem } from "../systems/AudioSystem.js";
import { LEVEL_EVENTS } from "../systems/LevelEvents.js";
import { OverheatSystem, OVERHEAT_EVENTS } from "../systems/OverheatSystem.js";
import { UPGRADE_EVENTS } from "../systems/UpgradeEvents.js";

export class GameScene extends Phaser.Scene {
  constructor() {
    super("GameScene");
    this.maxLives = 5;
    this.lives = 5;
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
    this.audioSystem = null;
  }

  create() {
    this.audioSystem = AudioSystem.get(this);
    this.audioSystem.startAmbience("game");
    this.cameras.main.setBackgroundColor("#d8c4f0");
    this.completed = false;
    this.maxLives = 5;
    this.lives = this.maxLives;
    this.lastUpdateTime = 0;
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
    this.createMachineArchitecture();
    this.createBoundaryDoors();
    this.createLevelNotes();
    this.createCheckpoints();
    this.createHazards();
    this.createPickups();
    this.createMachineAnchors();

    this.player = new Player(this, this.level.playerStart.x, this.level.playerStart.y);
    this.overheat = new OverheatSystem(this);
    this.overheat.reset();
    this.player.on("player:jumped", () => this.overheat.addJumpHeat());
    this.player.on("player:jumped", () => this.audioSystem.playJump());
    this.player.on("player:landed", ({ impact }) => this.audioSystem.playLand(impact));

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
      restart: Phaser.Input.Keyboard.KeyCodes.R,
      mute: Phaser.Input.Keyboard.KeyCodes.M
    });

    this.scene.launch("UIScene", {
      message: "Collect modules, survive the machine, and reach the exit."
    });
    this.events.emit(LEVEL_EVENTS.livesChanged, this.getLivesState());
    this.events.emit(AUDIO_EVENTS.muteChanged, this.audioSystem.isMuted());

    this.events.on(OVERHEAT_EVENTS.started, () => {
      this.cameras.main.shake(180, 0.004);
      this.audioSystem.playOverheat();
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
      this.audioSystem.playRecovered();
      if (this.playerPlatformCollider) {
        this.playerPlatformCollider.active = true;
      }
      this.player.emitCoolantBurst();
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.audioSystem.stopAmbience();
    });
  }

  update(time) {
    if (Phaser.Input.Keyboard.JustDown(this.keys.mute)) {
      const muted = this.audioSystem.toggleMuted();
      if (muted) {
        this.audioSystem.stopAmbience();
      } else {
        this.audioSystem.startAmbience("game");
      }
      this.events.emit(AUDIO_EVENTS.muteChanged, muted);
    }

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
      this.loseLife("Signal lost below the machine. One body spent.");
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
    this.add.rectangle(this.worldWidth / 2, 160, this.worldWidth, 320, 0xd7c2ef, 1).setDepth(-20);
    this.add.rectangle(this.worldWidth / 2, 470, this.worldWidth, 500, 0xa884c5, 1).setDepth(-19);
  }

  createMachineBackdrop() {
    const parallaxImages = [];
    const glowStrips = [];
    const steamStacks = [];

    this.add.rectangle(this.worldWidth / 2, 170, this.worldWidth, 360, 0xd8c4f0, 1).setDepth(-30);
    this.add.rectangle(this.worldWidth / 2, 340, this.worldWidth, 260, 0xc3a8e0, 0.55).setDepth(-29);
    this.add.rectangle(this.worldWidth / 2, 520, this.worldWidth, 400, 0x8c6ab0, 1).setDepth(-24);

    for (let x = 0; x < this.worldWidth; x += 240) {
      const tower = this.add.image(x + 56, 118 + ((x / 240) % 2) * 18, "factory-window").setOrigin(0, 0).setAlpha(0.6).setDepth(-28);
      parallaxImages.push({ image: tower, x: 0.2 });

      const rearBlock = this.add.rectangle(x + 120, 366, 170, 320 - ((x / 120) % 4) * 34, 0x9f7ac1, 0.34).setDepth(-26);
      rearBlock.setOrigin(0.5, 1);
    }

    for (let x = 40; x < this.worldWidth; x += 280) {
      const tank = this.add.image(x, 462 - ((x / 280) % 3) * 12, "tank-shell").setOrigin(0, 0).setAlpha(0.92).setDepth(-18);
      parallaxImages.push({ image: tank, x: 0.45 });

      const stack = this.add.rectangle(x + 82, 452, 22, 208, 0x6b508c, 0.85).setOrigin(0.5, 1).setDepth(-19);
      const cap = this.add.circle(x + 82, 238, 12, 0x5d447d, 1).setDepth(-19);
      parallaxImages.push({ image: stack, x: 0.44 });
      parallaxImages.push({ image: cap, x: 0.44 });

      steamStacks.push({ x: x + 82, y: 220, depth: -17 });
    }

    for (let x = 0; x < this.worldWidth; x += 176) {
      const fence = this.add.image(x, 616, "fence-strip").setOrigin(0, 1).setDepth(5).setAlpha(0.88);
      const pipe = this.add.image(x + 12, 574 - ((x / 176) % 2) * 14, "pipe-segment").setOrigin(0, 0.5).setDepth(-7).setAlpha(0.96);
      const light = this.add.image(x + 34, 596, "glow-strip").setScale(0.72, 0.9).setDepth(4).setAlpha(0.25);
      glowStrips.push(light);
      parallaxImages.push({ image: pipe, x: 0.72 });
      parallaxImages.push({ image: fence, x: 0.88 });
    }

    for (let x = 120; x < this.worldWidth; x += 320) {
      const cable = this.add.image(x, 42, "hanging-cable").setOrigin(0.5, 0).setDepth(-12).setAlpha(0.6);
      parallaxImages.push({ image: cable, x: 0.55 });
      const vent = this.add.image(x + 68, 520, "vent-fan").setScale(1.4).setDepth(-10).setAlpha(0.32);
      this.tweens.add({
        targets: vent,
        angle: 360,
        duration: 9000,
        repeat: -1
      });
    }

    this.add.rectangle(this.worldWidth / 2, 690, this.worldWidth, 68, 0x6f5590, 1).setDepth(-1);
    this.add.rectangle(this.worldWidth / 2, 642, this.worldWidth, 16, 0xe5d9f4, 0.45).setDepth(0);

    parallaxImages.forEach(({ image, x }) => image.setScrollFactor(x, 1));

    this.tweens.add({
      targets: glowStrips,
      alpha: 0.85,
      duration: 1600,
      yoyo: true,
      repeat: -1
    });

    steamStacks.forEach((stack, index) => {
      this.time.addEvent({
        delay: 900 + index * 180,
        loop: true,
        callback: () => this.emitSteam(stack.x, stack.y, stack.depth)
      });
    });
  }

  createPlatforms() {
    this.level.platforms.forEach((platform) => {
      this.createPlatform(platform.x, platform.y, platform.tiles);
    });
  }

  createMachineArchitecture() {
    this.level.platforms.forEach((platform) => {
      const width = platform.tiles * 64;

      this.add.rectangle(platform.x + width / 2, platform.y + 10, width, 8, 0x7a5d9c, 0.92).setDepth(2);
      this.add.rectangle(platform.x + width / 2, platform.y + 28, width, 4, 0xffffff, 0.18)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(1);

      this.createScaffoldWall(platform.x, platform.y + 32, platform.tiles);
    });
  }

  createScaffoldWall(x, startY, columns) {
    const rows = Math.max(1, Math.ceil((720 - startY) / 64));

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < columns; col += 1) {
        const tile = this.platforms.create(x + col * 64, startY + row * 64, "scaffold-tile");
        tile.setOrigin(0, 0);
        tile.setDepth(-1);
        tile.refreshBody();
      }
    }
  }

  createBoundaryDoors() {
    const doors = [
      { x: 28, y: 528 },
      { x: 3460, y: 484 }
    ];

    doors.forEach((door) => {
      this.add.image(door.x, door.y, "sealed-door").setOrigin(0, 0).setDepth(6);
    });
  }

  createLevelNotes() {
    this.level.notes.forEach((note) => {
      const panel = this.add.rectangle(note.x + 6, note.y + 18, 308, 68, 0x7a5d9c, 0.5).setOrigin(0, 0).setDepth(3);
      panel.setStrokeStyle(1, 0xe8def7, 0.5);

      this.add.text(note.x, note.y, note.text, {
        fontFamily: "Inter, Arial, sans-serif",
        fontSize: "17px",
        color: "#f4effb",
        wordWrap: { width: 360 }
      }).setDepth(4);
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
        0xf3ecff,
        0.22
      );
      post.setStrokeStyle(1, 0xffffff, 0.85);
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
    if (hazardConfig.type === "coolant-pool") return new CoolantPoolHazard(this, hazardConfig);

    throw new Error(`Unknown hazard type: ${hazardConfig.type}`);
  }

  createPlatform(x, y, tileCount) {
    for (let i = 0; i < tileCount; i += 1) {
      const tile = this.platforms.create(x + i * 64, y, "machine-tile");
      tile.setOrigin(0, 0);
      tile.refreshBody();
    }
  }

  createMachineAnchors() {
    const start = this.level.playerStart;
    const exit = this.level.exit;

    const startRoom = this.add.rectangle(start.x + 84, start.y - 24, 180, 168, 0x8d72b1, 0.38).setDepth(-2);
    startRoom.setStrokeStyle(2, 0xe6dbf6, 0.7);
    this.add.circle(start.x + 84, start.y + 6, 40, 0xffffff, 0.14)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(-1);
    this.add.image(start.x + 84, start.y - 34, "start-core").setScale(2.2).setDepth(4);

    const exitRoom = this.add.rectangle(exit.x + exit.width / 2, exit.y + exit.height / 2 - 4, 230, 188, 0x8d72b1, 0.4).setDepth(5);
    exitRoom.setStrokeStyle(2, 0xf2ebfe, 0.85);
    this.add.rectangle(exit.x + exit.width / 2, exit.y - 34, 164, 10, 0xffffff, 0.22)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(5);

    const signX = exit.x - 134;
    const signY = exit.y - 76;
    const sign = this.add.rectangle(signX, signY, 122, 34, 0x142534, 0.98).setDepth(10);
    sign.setStrokeStyle(2, 0x63f1ff, 0.8);
    const signGlow = this.add.rectangle(signX, signY, 122, 34, 0x63f1ff, 0.12)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(9);
    this.add.text(signX, signY, "EXIT ->", {
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "15px",
      color: "#d7fbff",
      fontStyle: "800"
    }).setOrigin(0.5).setDepth(11);
    this.tweens.add({
      targets: signGlow,
      alpha: 0.22,
      duration: 920,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut"
    });
  }

  emitSteam(x, y, depth = -2) {
    const puff = this.add.image(x + Phaser.Math.Between(-8, 8), y + Phaser.Math.Between(-6, 6), "steam-puff");
    puff.setDepth(depth);
    puff.setAlpha(0.18);
    puff.setScale(Phaser.Math.FloatBetween(0.8, 1.25));

    this.tweens.add({
      targets: puff,
      y: y - Phaser.Math.Between(36, 72),
      x: puff.x + Phaser.Math.Between(-18, 18),
      alpha: 0,
      scale: puff.scaleX * 1.6,
      duration: Phaser.Math.Between(1400, 2000),
      ease: "Sine.easeOut",
      onComplete: () => puff.destroy()
    });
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

    this.loseLife(hazard.getFailureMessage?.() ?? "Chassis ruptured. One body spent.");
  }

  collectPickup(_player, zone) {
    const pickup = zone.getData("pickup");
    if (!pickup?.collect()) return;

    const upgrade = pickup.config;
    this.collectedUpgrades.add(upgrade.id);
    this.player.applyUpgrade(upgrade.id);
    this.overheat.applyUpgrade(upgrade.id);
    this.audioSystem.playPickup();
    this.events.emit(UPGRADE_EVENTS.collected, upgrade);
    this.events.emit(LEVEL_EVENTS.message, `${upgrade.name} installed. ${upgrade.description}`);
  }

  respawnPlayer(message = "Signal lost. Rebuilding from last stable memory.") {
    this.cameras.main.shake(160, 0.003);
    this.audioSystem.playHazardHit();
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
      this.respawnPlayer(`${message} ${this.lives} bodies remain.`);
    } else {
      this.events.emit(LEVEL_EVENTS.message, `${message} ${this.lives} bodies remain.`);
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
    this.audioSystem.playGameOver();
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
    this.audioSystem.playExit();
    this.cameras.main.flash(260, 85, 255, 154);
    this.events.emit(LEVEL_EVENTS.complete, "Level Cleared.");
  }
}

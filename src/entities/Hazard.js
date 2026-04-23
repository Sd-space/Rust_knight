import * as Phaser from "phaser/dist/phaser.esm.js";

export class SpikeHazard {
  constructor(scene, config) {
    this.scene = scene;
    this.config = config;
    this.zone = scene.add.zone(config.x + config.width / 2, config.y + config.height / 2, config.width, config.height);
    scene.physics.add.existing(this.zone, true);
    this.zone.setData("hazard", this);

    const toothWidth = config.toothWidth ?? 22;
    for (let x = config.x; x < config.x + config.width; x += toothWidth) {
      scene.add.triangle(
        x + toothWidth / 2,
        config.y + config.height / 2,
        0,
        config.height,
        toothWidth / 2,
        0,
        toothWidth,
        config.height,
        0xff4d5e,
        0.9
      ).setStrokeStyle(1, 0xffb238, 0.55).setDepth(6);
    }
  }

  update() {}

  isLethal() {
    return true;
  }
}

export class LaserHazard {
  constructor(scene, config) {
    this.scene = scene;
    this.config = {
      cycleMs: 2300,
      activeMs: 1250,
      warningMs: 360,
      phaseMs: 0,
      ...config
    };
    this.active = false;
    this.warning = false;
    this.zone = scene.add.zone(
      this.config.x + this.config.width / 2,
      this.config.y + this.config.height / 2,
      this.config.width,
      this.config.height
    );
    scene.physics.add.existing(this.zone, true);
    this.zone.setData("hazard", this);

    this.emitterTop = scene.add.rectangle(this.zone.x, this.config.y - 10, this.config.width + 26, 20, 0x24383e, 1);
    this.emitterBottom = scene.add.rectangle(
      this.zone.x,
      this.config.y + this.config.height + 10,
      this.config.width + 26,
      20,
      0x24383e,
      1
    );
    this.warningBeam = scene.add.rectangle(this.zone.x, this.zone.y, this.config.width, this.config.height, 0xffb238, 0.22);
    this.beam = scene.add.rectangle(this.zone.x, this.zone.y, this.config.width, this.config.height, 0xff4d5e, 0.82);
    this.warningBeam.setBlendMode(Phaser.BlendModes.ADD);
    this.beam.setBlendMode(Phaser.BlendModes.ADD);
  }

  update(time) {
    const cycleTime = (time + this.config.phaseMs) % this.config.cycleMs;
    this.active = cycleTime < this.config.activeMs;
    this.warning = cycleTime > this.config.cycleMs - this.config.warningMs;

    this.beam.setVisible(this.active);
    this.warningBeam.setVisible(!this.active && this.warning);
    this.emitterTop.setFillStyle(this.active ? 0xff4d5e : 0x24383e, 1);
    this.emitterBottom.setFillStyle(this.active ? 0xff4d5e : 0x24383e, 1);
  }

  isLethal() {
    return this.active;
  }
}

export class CrusherHazard {
  constructor(scene, config) {
    this.scene = scene;
    this.config = {
      travel: 148,
      cycleMs: 2600,
      phaseMs: 0,
      ...config
    };
    this.zone = scene.add.zone(
      this.config.x + this.config.width / 2,
      this.config.y + this.config.height / 2,
      this.config.width,
      this.config.height
    );
    scene.physics.add.existing(this.zone, true);
    this.zone.setData("hazard", this);

    this.rail = scene.add.rectangle(this.zone.x, this.config.y - 80, 16, 172, 0x263940, 0.9);
    this.warningPad = scene.add.rectangle(
      this.zone.x,
      this.config.y + this.config.travel + this.config.height + 6,
      this.config.width + 18,
      8,
      0xffb238,
      0.44
    );
    this.warningPad.setBlendMode(Phaser.BlendModes.ADD);
    this.block = scene.add.rectangle(this.zone.x, this.zone.y, this.config.width, this.config.height, 0xffb238, 1);
    this.block.setStrokeStyle(2, 0x6a2d24, 1);
    this.lastImpactCycle = -1;
  }

  update(time) {
    const cycleElapsed = time + this.config.phaseMs;
    const cycle = Math.floor(cycleElapsed / this.config.cycleMs);
    const cycleTime = (cycleElapsed % this.config.cycleMs) / this.config.cycleMs;
    let offset;

    if (cycleTime < 0.34) {
      offset = Phaser.Math.Easing.Cubic.In(cycleTime / 0.34) * this.config.travel;
    } else if (cycleTime < 0.52) {
      offset = this.config.travel;
    } else {
      offset = (1 - Phaser.Math.Easing.Sine.Out((cycleTime - 0.52) / 0.48)) * this.config.travel;
    }

    const y = this.config.y + this.config.height / 2 + offset;
    this.zone.y = y;
    this.block.y = y;
    this.zone.body.updateFromGameObject();

    const impactWindowStart = 0.335;
    const impactWindowEnd = 0.375;
    if (cycle !== this.lastImpactCycle && cycleTime >= impactWindowStart && cycleTime <= impactWindowEnd) {
      this.lastImpactCycle = cycle;
      this.emitImpactShards();
    }
  }

  isLethal() {
    return true;
  }

  emitImpactShards() {
    const shardY = this.block.y + this.config.height / 2;

    for (let i = 0; i < 8; i += 1) {
      const shard = this.scene.add.image(
        this.block.x + Phaser.Math.Between(-this.config.width / 2, this.config.width / 2),
        shardY,
        "impact-shard"
      );
      shard.setDepth(8);
      shard.setBlendMode(Phaser.BlendModes.ADD);
      this.scene.tweens.add({
        targets: shard,
        x: shard.x + Phaser.Math.Between(-26, 26),
        y: shard.y + Phaser.Math.Between(-16, 8),
        angle: Phaser.Math.Between(-180, 180),
        alpha: 0,
        scale: Phaser.Math.FloatBetween(0.4, 0.8),
        duration: Phaser.Math.Between(180, 280),
        ease: "Sine.easeOut",
        onComplete: () => shard.destroy()
      });
    }
  }
}

export class ConveyorHazard {
  constructor(scene, config) {
    this.scene = scene;
    this.config = {
      direction: 1,
      speed: 120,
      ...config
    };
    this.zone = scene.add.zone(config.x + config.width / 2, config.y + config.height / 2, config.width, config.height);
    scene.physics.add.existing(this.zone, true);

    this.belt = scene.add.rectangle(this.zone.x, this.zone.y, config.width, config.height, 0x1a2c31, 0.95);
    this.belt.setStrokeStyle(1, 0x33f2ff, 0.72);
    this.arrows = [];

    for (let x = config.x + 18; x < config.x + config.width; x += 32) {
      const arrow = scene.add.triangle(
        x,
        this.zone.y,
        this.config.direction > 0 ? 0 : 14,
        0,
        this.config.direction > 0 ? 14 : 0,
        7,
        this.config.direction > 0 ? 0 : 14,
        14,
        0x33f2ff,
        0.82
      );
      this.arrows.push(arrow);
    }
  }

  update(time) {
    const drift = ((time * 0.055 * this.config.direction) % 32 + 32) % 32;
    this.arrows.forEach((arrow, index) => {
      arrow.x = this.config.x + 18 + index * 32 + drift;
      if (arrow.x > this.config.x + this.config.width - 10) arrow.x -= this.config.width;
      if (arrow.x < this.config.x + 10) arrow.x += this.config.width;
    });
  }

  applyTo(player, deltaMs) {
    if (!player.isGrounded()) return;
    if (!this.isPlayerStandingOnBelt(player)) return;

    player.applyConveyorPush(this.config.direction * this.config.speed, deltaMs);
  }

  isPlayerStandingOnBelt(player) {
    const body = player.body;
    const beltLeft = this.config.x;
    const beltRight = this.config.x + this.config.width;
    const playerLeft = body.x;
    const playerRight = body.x + body.width;
    const feetY = body.y + body.height;
    const horizontallyOverlapping = playerRight > beltLeft && playerLeft < beltRight;
    const feetOnBelt = feetY >= this.config.y - 4 && feetY <= this.config.y + this.config.height + 10;

    return horizontallyOverlapping && feetOnBelt;
  }
}

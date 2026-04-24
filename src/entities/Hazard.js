import * as Phaser from "phaser/dist/phaser.esm.js";

export class SpikeHazard {
  constructor(scene, config) {
    this.scene = scene;
    this.config = config;
    this.zone = scene.add.zone(config.x + config.width / 2, config.y + config.height / 2, config.width, config.height);
    scene.physics.add.existing(this.zone, true);
    this.zone.setData("hazard", this);

    this.base = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + config.height - 6,
      config.width + 12,
      14,
      0x173042,
      0.98
    ).setStrokeStyle(2, 0x4fdcff, 0.55).setDepth(5);

    const cap = scene.add.rectangle(
      config.x + config.width / 2,
      config.y + 4,
      config.width + 18,
      8,
      0x0c1d29,
      1
    ).setStrokeStyle(1, 0xffd36c, 0.75).setDepth(5);
    cap.setFillStyle(0x172b37, 1);

    const toothWidth = config.toothWidth ?? 20;
    for (let x = config.x; x < config.x + config.width; x += toothWidth) {
      const tooth = scene.add.triangle(
        x + toothWidth / 2,
        config.y + config.height / 2 + 2,
        0,
        config.height,
        toothWidth / 2,
        0,
        toothWidth,
        config.height,
        0xf7f9ff,
        0.96
      ).setStrokeStyle(1, 0xc7cfda, 0.9).setDepth(6);
      tooth.setFillStyle(0xf7f9ff, 0.96);
      scene.add.rectangle(x + toothWidth / 2, config.y + 5, toothWidth - 7, 3, 0xffffff, 0.42)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(7);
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

    if (!this._wasWarning && !this.active && this.warning) {
      this.scene.audioSystem?.playLaserWarning();
    }

    if (!this._wasActive && this.active) {
      this.scene.audioSystem?.playLaserActive();
    }

    this.beam.setVisible(this.active);
    this.warningBeam.setVisible(!this.active && this.warning);
    this.emitterTop.setFillStyle(this.active ? 0xff4d5e : 0x24383e, 1);
    this.emitterBottom.setFillStyle(this.active ? 0xff4d5e : 0x24383e, 1);
    this._wasActive = this.active;
    this._wasWarning = this.warning;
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

    this.rail = scene.add.rectangle(this.zone.x, this.config.y - 84, 20, 182, 0x0f2430, 0.95);
    this.rail.setStrokeStyle(2, 0x39d9ff, 0.4);

    this.cableLeft = scene.add.rectangle(this.zone.x - this.config.width / 2 - 12, this.config.y - 18, 6, 90, 0x071118, 1);
    this.cableRight = scene.add.rectangle(this.zone.x + this.config.width / 2 + 12, this.config.y - 18, 6, 90, 0x071118, 1);

    this.warningPad = scene.add.rectangle(
      this.zone.x,
      this.config.y + this.config.travel + this.config.height + 6,
      this.config.width + 18,
      8,
      0x3df0ff,
      0.4
    );
    this.warningPad.setBlendMode(Phaser.BlendModes.ADD);

    this.outerShell = scene.add.rectangle(this.zone.x, this.zone.y, this.config.width, this.config.height, 0x0e2430, 1);
    this.outerShell.setStrokeStyle(2, 0x295069, 1);
    this.outerShell.setDepth(6);

    this.topBand = scene.add.rectangle(this.zone.x, this.zone.y - this.config.height / 2 + 12, this.config.width - 10, 16, 0x182a35, 1);
    this.topBand.setDepth(7);

    this.cautionBand = scene.add.rectangle(this.zone.x, this.zone.y - this.config.height / 2 + 12, this.config.width - 42, 10, 0x111820, 1);
    this.cautionBand.setDepth(8);

    this.glowPanel = scene.add.rectangle(this.zone.x, this.zone.y + 4, this.config.width - 26, this.config.height - 34, 0x35f0ff, 0.18);
    this.glowPanel.setStrokeStyle(2, 0x6cf6ff, 0.95);
    this.glowPanel.setDepth(7);
    this.glowPanel.setBlendMode(Phaser.BlendModes.ADD);

    this.lightLeft = scene.add.rectangle(this.zone.x - this.config.width / 2 + 16, this.zone.y - this.config.height / 2 + 12, 10, 10, 0xffb85a, 1).setDepth(9);
    this.lightRight = scene.add.rectangle(this.zone.x + this.config.width / 2 - 16, this.zone.y - this.config.height / 2 + 12, 10, 10, 0xffb85a, 1).setDepth(9);

    this.spikeTeeth = [];
    for (let x = this.config.x + 12; x < this.config.x + this.config.width - 6; x += 22) {
      const tooth = scene.add.triangle(
        x,
        this.config.y + this.config.height / 2 - 2,
        -8,
        0,
        0,
        18,
        8,
        0,
        0xffa93a,
        0.96
      ).setDepth(8);
      tooth.setStrokeStyle(1, 0xffda8d, 0.75);
      this.spikeTeeth.push(tooth);
    }

    this.addCautionStripe(scene);
    this.lastImpactCycle = -1;
  }

  addCautionStripe(scene) {
    this.cautionStripes = [];
    const stripeWidth = 14;
    for (let x = this.config.x + 18; x < this.config.x + this.config.width - 18; x += stripeWidth) {
      const stripe = scene.add.rectangle(x + stripeWidth / 2, this.config.y - this.config.height / 2 + 12, stripeWidth - 4, 10, 0xffc049, 1);
      stripe.setAngle(-28);
      stripe.setDepth(9);
      stripe.setAlpha(0.85);
      this.cautionStripes.push(stripe);
    }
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
    this.outerShell.y = y;
    this.topBand.y = y - this.config.height / 2 + 12;
    this.cautionBand.y = y - this.config.height / 2 + 12;
    this.glowPanel.y = y + 4;
    this.lightLeft.y = y - this.config.height / 2 + 12;
    this.lightRight.y = y - this.config.height / 2 + 12;
    this.cautionStripes.forEach((stripe) => {
      stripe.y = y - this.config.height / 2 + 12;
    });
    this.spikeTeeth.forEach((tooth) => {
      tooth.y = y + this.config.height / 2 - 2;
    });
    this.zone.body.updateFromGameObject();

    const impactWindowStart = 0.335;
    const impactWindowEnd = 0.375;
    if (cycle !== this.lastImpactCycle && cycleTime >= impactWindowStart && cycleTime <= impactWindowEnd) {
      this.lastImpactCycle = cycle;
      this.emitImpactShards();
      this.scene.audioSystem?.playCrusherImpact();
    }
  }

  isLethal() {
    return true;
  }

  emitImpactShards() {
    const shardY = this.outerShell.y + this.config.height / 2;

    for (let i = 0; i < 8; i += 1) {
      const shard = this.scene.add.image(
        this.outerShell.x + Phaser.Math.Between(-this.config.width / 2, this.config.width / 2),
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
    this.scene.audioSystem?.playConveyor();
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

export class CoolantPoolHazard {
  constructor(scene, config) {
    this.scene = scene;
    this.config = config;
    this.zone = scene.add.zone(
      config.x + config.width / 2,
      config.y + config.height / 2,
      config.width,
      config.height
    );
    scene.physics.add.existing(this.zone, true);
    this.zone.setData("hazard", this);

    this.pool = scene.add.rectangle(this.zone.x, this.zone.y, config.width, config.height, 0x37c83f, 0.9).setDepth(2);
    this.pool.setStrokeStyle(2, 0x84ff8a, 0.75);
    this.poolGlow = scene.add.rectangle(this.zone.x, config.y + 10, config.width, 14, 0xc2ff8e, 0.4).setDepth(3);
    this.poolGlow.setBlendMode(Phaser.BlendModes.ADD);
    this.wallLeft = scene.add.rectangle(config.x + 8, config.y + config.height / 2, 16, config.height, 0x1e3324, 1).setDepth(1);
    this.wallRight = scene.add.rectangle(config.x + config.width - 8, config.y + config.height / 2, 16, config.height, 0x1e3324, 1).setDepth(1);
    this.nextDripAt = 0;

    this.bubbles = [];
    for (let i = 0; i < 7; i += 1) {
      const bubble = scene.add.circle(
        config.x + Phaser.Math.Between(18, config.width - 18),
        config.y + Phaser.Math.Between(18, config.height - 16),
        Phaser.Math.Between(3, 7),
        0x9dff9d,
        0.42
      ).setDepth(4);
      this.bubbles.push(bubble);
    }
  }

  update(time) {
    const wave = 0.16 + Math.sin(time * 0.0045) * 0.06;
    this.poolGlow.setAlpha(0.26 + wave);

    if (time >= this.nextDripAt) {
      this.nextDripAt = time + Phaser.Math.Between(180, 320);
      this.emitDrip();
    }

    this.bubbles.forEach((bubble, index) => {
      const bob = Math.sin(time * 0.002 + index) * 6;
      bubble.y = this.config.y + this.config.height - 14 - ((time * 0.015 + index * 9) % (this.config.height - 22)) + bob * 0.15;
      bubble.alpha = 0.18 + Math.abs(Math.sin(time * 0.0024 + index)) * 0.26;
    });
  }

  isLethal() {
    return true;
  }

  getFailureMessage() {
    return "Coolant flood breached the chassis.";
  }

  emitDrip() {
    const drip = this.scene.add.circle(
      this.config.x + Phaser.Math.Between(22, this.config.width - 22),
      this.config.y - Phaser.Math.Between(26, 74),
      Phaser.Math.Between(3, 5),
      0x8dff8a,
      0.85
    ).setDepth(4);
    drip.setBlendMode(Phaser.BlendModes.ADD);

    this.scene.tweens.add({
      targets: drip,
      y: this.config.y + Phaser.Math.Between(8, 16),
      alpha: 0.18,
      scaleX: 0.72,
      duration: Phaser.Math.Between(280, 420),
      ease: "Quad.easeIn",
      onComplete: () => {
        drip.destroy();
        const splash = this.scene.add.circle(drip.x, this.config.y + 8, 6, 0xc3ff96, 0.4).setDepth(4);
        splash.setBlendMode(Phaser.BlendModes.ADD);
        this.scene.tweens.add({
          targets: splash,
          scale: 2,
          alpha: 0,
          duration: 180,
          ease: "Sine.easeOut",
          onComplete: () => splash.destroy()
        });
      }
    });
  }
}

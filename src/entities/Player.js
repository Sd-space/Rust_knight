import * as Phaser from "phaser/dist/phaser.esm.js";

const PLAYER_TUNING = {
  accelerationGround: 2350,
  accelerationAir: 1500,
  dragGround: 2150,
  dragAir: 120,
  maxSpeedX: 355,
  maxSpeedY: 900,
  jumpVelocity: 610,
  jumpCutVelocity: 250,
  coyoteMs: 115,
  jumpBufferMs: 125,
  fallGravityY: 260,
  lowJumpGravityY: 140
};

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, "robot-idle");

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.controls = scene.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      jump: Phaser.Input.Keyboard.KeyCodes.W
    });
    this.cursors = scene.input.keyboard.createCursorKeys();
    this.lastGroundedAt = Number.NEGATIVE_INFINITY;
    this.jumpQueuedAt = Number.NEGATIVE_INFINITY;
    this.facing = 1;
    this.overheated = false;
    this.inputLocked = false;
    this.upgrades = new Set();
    this.lastSparkAt = 0;
    this.respawnTween = null;
    this.runFrame = false;
    this.wasGroundedLastFrame = false;
    this.lastActivity = {
      isMoving: false,
      isCoasting: false,
      isGrounded: false,
      moveIntensity: 0
    };

    this.setCollideWorldBounds(true);
    this.setDragX(PLAYER_TUNING.dragGround);
    this.setMaxVelocity(PLAYER_TUNING.maxSpeedX, PLAYER_TUNING.maxSpeedY);
    this.body.setSize(26, 42);
    this.body.setOffset(5, 6);
  }

  update(time) {
    const incomingVerticalSpeed = this.body.velocity.y;
    const direction = this.getMovementDirection();
    const grounded = this.isGrounded();
    const jumpPressed = this.wasJumpPressed();
    const jumpReleased = this.wasJumpReleased();

    if (this.overheated || this.inputLocked) {
      this.applyOverheatedState(grounded);
      this.updateActivity(0, grounded);
      this.updatePose(0, grounded, time);
      this.emitLandingIfNeeded(grounded, incomingVerticalSpeed);
      return;
    }

    if (grounded) {
      this.lastGroundedAt = time;
    }

    if (jumpPressed) {
      this.jumpQueuedAt = time;
    }

    this.applyHorizontalMovement(direction, grounded);
    this.applyJumping(time, grounded, jumpReleased);
    this.applyAirGravity(jumpReleased);
    this.updateActivity(direction, grounded);
    this.updatePose(direction, grounded, time);
    this.emitLandingIfNeeded(grounded, incomingVerticalSpeed);
  }

  setOverheated(overheated) {
    this.overheated = overheated;

    if (overheated) {
      this.jumpQueuedAt = Number.NEGATIVE_INFINITY;
      this.setAccelerationX(0);
      this.setVelocityX(0);
    }
  }

  isOverheated() {
    return this.overheated;
  }

  setInputLocked(locked) {
    this.inputLocked = locked;
    this.setAccelerationX(0);

    if (locked) {
      this.setVelocityX(0);
    }
  }

  respawnAt(x, y) {
    this.setInputLocked(false);
    this.setOverheated(false);
    this.setPosition(x, y);
    this.setVelocity(0, 0);
    this.setAcceleration(0, 0);
    this.setGravityY(0);
    this.lastGroundedAt = Number.NEGATIVE_INFINITY;
    this.jumpQueuedAt = Number.NEGATIVE_INFINITY;
    this.lastActivity = {
      isMoving: false,
      isCoasting: false,
      isGrounded: false,
      moveIntensity: 0
    };
    this.wasGroundedLastFrame = false;
    this.clearTint();
    this.playRespawnAnimation();
  }

  applyUpgrade(id) {
    this.upgrades.add(id);
  }

  hasUpgrade(id) {
    return this.upgrades.has(id);
  }

  applyConveyorPush(pushVelocity, deltaMs) {
    if (this.overheated || this.inputLocked) return;

    const pushRatio = Math.min(1, deltaMs / 16.67);
    const currentVelocity = this.body.velocity.x;
    const targetVelocity = pushVelocity;
    const nextVelocity = Phaser.Math.Linear(currentVelocity, targetVelocity, 0.42 * pushRatio);
    const minimumCarry = Math.abs(targetVelocity) * 0.72;
    const carriedVelocity = Math.sign(targetVelocity) * Math.max(Math.abs(nextVelocity), minimumCarry);

    this.setVelocityX(Phaser.Math.Clamp(
      carriedVelocity,
      -PLAYER_TUNING.maxSpeedX * 1.08,
      PLAYER_TUNING.maxSpeedX * 1.08
    ));
  }

  getActivity() {
    return this.lastActivity;
  }

  getMovementDirection() {
    const leftHeld = this.cursors.left.isDown || this.controls.left.isDown;
    const rightHeld = this.cursors.right.isDown || this.controls.right.isDown;

    if (leftHeld && !rightHeld) return -1;
    if (rightHeld && !leftHeld) return 1;
    return 0;
  }

  wasJumpPressed() {
    return Phaser.Input.Keyboard.JustDown(this.cursors.up)
      || Phaser.Input.Keyboard.JustDown(this.cursors.space)
      || Phaser.Input.Keyboard.JustDown(this.controls.jump);
  }

  wasJumpReleased() {
    return Phaser.Input.Keyboard.JustUp(this.cursors.up)
      || Phaser.Input.Keyboard.JustUp(this.cursors.space)
      || Phaser.Input.Keyboard.JustUp(this.controls.jump);
  }

  isGrounded() {
    return this.body.blocked.down || this.body.touching.down;
  }

  applyHorizontalMovement(direction, grounded) {
    const acceleration = grounded ? PLAYER_TUNING.accelerationGround : PLAYER_TUNING.accelerationAir;
    const drag = grounded ? PLAYER_TUNING.dragGround : PLAYER_TUNING.dragAir;

    this.setDragX(drag);
    this.setAccelerationX(direction * acceleration);

    if (direction !== 0) {
      this.facing = direction;
    }
  }

  applyJumping(time, grounded, jumpReleased) {
    const hasBufferedJump = time - this.jumpQueuedAt <= PLAYER_TUNING.jumpBufferMs;
    const hasCoyoteTime = grounded || time - this.lastGroundedAt <= PLAYER_TUNING.coyoteMs;
    const jumpVelocity = this.hasUpgrade("jump-servo") ? PLAYER_TUNING.jumpVelocity * 1.12 : PLAYER_TUNING.jumpVelocity;

    if (hasBufferedJump && hasCoyoteTime) {
      this.setVelocityY(-jumpVelocity);
      this.jumpQueuedAt = Number.NEGATIVE_INFINITY;
      this.lastGroundedAt = Number.NEGATIVE_INFINITY;
      this.emit("player:jumped");
      return;
    }

    if (jumpReleased && this.body.velocity.y < -PLAYER_TUNING.jumpCutVelocity) {
      this.setVelocityY(-PLAYER_TUNING.jumpCutVelocity);
    }
  }

  applyAirGravity(jumpReleased) {
    if (this.body.velocity.y > 30) {
      this.setGravityY(PLAYER_TUNING.fallGravityY);
      return;
    }

    if (jumpReleased && this.body.velocity.y < 0) {
      this.setGravityY(PLAYER_TUNING.lowJumpGravityY);
      return;
    }

    this.setGravityY(0);
  }

  applyOverheatedState(grounded) {
    this.setAccelerationX(0);
    this.setDragX(0);

    if (this.body.velocity.y < 420) {
      this.setVelocityY(420);
    }

    if (grounded && Math.abs(this.body.velocity.x) < 18) {
      this.setVelocityX(0);
    }
  }

  updateActivity(direction, grounded) {
    const speedRatio = Math.min(1, Math.abs(this.body.velocity.x) / PLAYER_TUNING.maxSpeedX);
    const commandedMove = direction !== 0;

    this.lastActivity = {
      isMoving: commandedMove && speedRatio > 0.08,
      isCoasting: !commandedMove && grounded && speedRatio > 0.18,
      isGrounded: grounded,
      moveIntensity: Math.max(0.25, speedRatio)
    };
  }

  updatePose(direction, grounded, time) {
    this.setFlipX(this.facing < 0);

    if (this.overheated) {
      this.setTexture("robot-overheat");
      this.setTint(0xff4d5e);
      this.emitSparks(time);
      return;
    }

    if (this.inputLocked) {
      this.setTexture("robot-disabled");
      this.setTint(0x55ff9a);
      return;
    }

    if (!grounded) {
      this.setTexture("robot-jump");
      this.setTint(0xb8f7ff);
      return;
    }

    if (direction !== 0) {
      this.runFrame = Math.floor(time / 130) % 2 === 0;
      this.setTexture(this.runFrame ? "robot-run-a" : "robot-run-b");
      this.setTint(0xd7fbff);
      return;
    }

    this.setTexture("robot-idle");
    this.clearTint();
  }

  emitLandingIfNeeded(grounded, incomingVerticalSpeed) {
    if (grounded && !this.wasGroundedLastFrame && incomingVerticalSpeed > 150) {
      this.emit("player:landed", {
        impact: Phaser.Math.Clamp(incomingVerticalSpeed / PLAYER_TUNING.maxSpeedY, 0.35, 1)
      });
    }

    this.wasGroundedLastFrame = grounded;
  }

  emitSparks(time) {
    if (time - this.lastSparkAt < 80) return;
    this.lastSparkAt = time;

    for (let i = 0; i < 2; i += 1) {
      const spark = this.scene.add.image(
        this.x + Phaser.Math.Between(-10, 10),
        this.y + Phaser.Math.Between(0, 28),
        "spark"
      );
      spark.setDepth(20);
      spark.setBlendMode(Phaser.BlendModes.ADD);
      this.scene.tweens.add({
        targets: spark,
        x: spark.x + Phaser.Math.Between(-24, 24),
        y: spark.y - Phaser.Math.Between(18, 42),
        alpha: 0,
        scale: 0.25,
        duration: 320,
        ease: "Sine.easeOut",
        onComplete: () => spark.destroy()
      });
    }
  }

  emitCoolantBurst() {
    for (let i = 0; i < 12; i += 1) {
      const droplet = this.scene.add.image(
        this.x + Phaser.Math.Between(-12, 12),
        this.y + Phaser.Math.Between(-8, 16),
        "coolant-dot"
      );
      droplet.setDepth(19);
      droplet.setBlendMode(Phaser.BlendModes.ADD);
      droplet.setScale(Phaser.Math.FloatBetween(0.7, 1.25));
      this.scene.tweens.add({
        targets: droplet,
        x: droplet.x + Phaser.Math.Between(-34, 34),
        y: droplet.y + Phaser.Math.Between(-26, -8),
        alpha: 0,
        duration: Phaser.Math.Between(260, 430),
        ease: "Sine.easeOut",
        onComplete: () => droplet.destroy()
      });
    }
  }

  playRespawnAnimation() {
    if (this.respawnTween) {
      this.respawnTween.stop();
      this.respawnTween = null;
    }

    this.setAlpha(0);
    this.setScale(0.86);
    this.setTint(0x33f2ff);
    this.respawnTween = this.scene.tweens.add({
      targets: this,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 260,
      ease: "Cubic.easeOut",
      onComplete: () => {
        this.clearTint();
        this.respawnTween = null;
      }
    });
  }
}

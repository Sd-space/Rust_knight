export const OVERHEAT_EVENTS = {
  changed: "overheat:changed",
  started: "overheat:started",
  recovered: "overheat:recovered"
};

const DEFAULT_TUNING = {
  maxHeat: 100,
  overheatAt: 100,
  recoverAt: 38,
  moveHeatPerSecond: 18,
  airHeatPerSecond: 8,
  jumpHeat: 12,
  idleCoolPerSecond: 24,
  coastCoolPerSecond: 10,
  overheatedCoolPerSecond: 34,
  epsilon: 0.01
};

export class OverheatSystem {
  constructor(scene, tuning = {}) {
    this.scene = scene;
    this.tuning = { ...DEFAULT_TUNING, ...tuning };
    this.heat = 0;
    this.overheated = false;
    this.lastPayload = null;
    this.upgrades = new Set();
  }

  reset() {
    this.heat = 0;
    this.overheated = false;
    this.emitChanged(true);
  }

  update(deltaMs, activity) {
    const dt = deltaMs / 1000;
    const idleCooling = this.hasUpgrade("cooling-coil")
      ? this.tuning.idleCoolPerSecond * 1.38
      : this.tuning.idleCoolPerSecond;
    const overheatedCooling = this.hasUpgrade("cooling-coil")
      ? this.tuning.overheatedCoolPerSecond * 1.35
      : this.tuning.overheatedCoolPerSecond;

    if (this.overheated) {
      this.addHeat(-overheatedCooling * dt);

      if (this.heat <= this.tuning.recoverAt) {
        this.overheated = false;
        this.scene.events.emit(OVERHEAT_EVENTS.recovered, this.getState());
      }

      this.emitChanged();
      return;
    }

    if (activity.isMoving) {
      this.addHeat(this.tuning.moveHeatPerSecond * dt * activity.moveIntensity);
    } else if (activity.isGrounded) {
      this.addHeat(-idleCooling * dt);
    } else {
      this.addHeat(this.tuning.airHeatPerSecond * dt);
    }

    if (activity.isCoasting) {
      this.addHeat(-this.tuning.coastCoolPerSecond * dt);
    }

    if (this.heat >= this.tuning.overheatAt) {
      this.heat = this.tuning.maxHeat;
      this.overheated = true;
      this.scene.events.emit(OVERHEAT_EVENTS.started, this.getState());
    }

    this.emitChanged();
  }

  addJumpHeat() {
    if (this.overheated) return;
    const jumpHeat = this.hasUpgrade("thermal-boots")
      ? this.tuning.jumpHeat * 0.45
      : this.tuning.jumpHeat;

    this.addHeat(jumpHeat);
    this.emitChanged();
  }

  applyUpgrade(id) {
    this.upgrades.add(id);
  }

  hasUpgrade(id) {
    return this.upgrades.has(id);
  }

  addHeat(amount) {
    this.heat = Math.max(0, Math.min(this.tuning.maxHeat, this.heat + amount));
  }

  getState() {
    return {
      heat: this.heat,
      heatRatio: this.heat / this.tuning.maxHeat,
      overheated: this.overheated,
      recoverRatio: this.tuning.recoverAt / this.tuning.maxHeat
    };
  }

  emitChanged(force = false) {
    const payload = this.getState();

    if (
      !force
      && this.lastPayload
      && Math.abs(payload.heat - this.lastPayload.heat) < this.tuning.epsilon
      && payload.overheated === this.lastPayload.overheated
    ) {
      return;
    }

    this.lastPayload = payload;
    this.scene.events.emit(OVERHEAT_EVENTS.changed, payload);
  }
}

export const level01 = {
  key: "level-01",
  name: "Machine Core Access",
  world: {
    width: 3840,
    height: 720,
    fallY: 820
  },
  playerStart: {
    x: 96,
    y: 590
  },
  exit: {
    x: 3664,
    y: 560,
    width: 92,
    height: 104
  },
  checkpoints: [
    {
      id: "mid-core",
      x: 1850,
      y: 548,
      width: 90,
      height: 110,
      spawn: { x: 1848, y: 496 },
      message: "Checkpoint synced. The machine remembers this body."
    }
  ],
  platforms: [
    { x: 0, y: 664, tiles: 9 },
    { x: 640, y: 616, tiles: 3 },
    { x: 920, y: 548, tiles: 2 },
    { x: 1170, y: 486, tiles: 3 },
    { x: 1510, y: 592, tiles: 4 },
    { x: 1840, y: 548, tiles: 3 },
    { x: 2120, y: 492, tiles: 2 },
    { x: 2390, y: 606, tiles: 4 },
    { x: 2770, y: 536, tiles: 3 },
    { x: 3100, y: 472, tiles: 3 },
    { x: 3370, y: 616, tiles: 7 }
  ],
  notes: [
    {
      x: 720,
      y: 568,
      text: "Stop on safe plates to cool before the next jump."
    },
    {
      x: 2260,
      y: 448,
      text: "Moving belts are not malicious. They simply continue."
    },
    {
      x: 2860,
      y: 492,
      text: "Lasers cycle. Crushers commit. Watch, then move."
    },
    {
      x: 3460,
      y: 572,
      text: "Exit gate detected."
    }
  ],
  hazards: [
    {
      type: "spikes",
      x: 704,
      y: 596,
      width: 98,
      height: 20
    },
    {
      type: "coolant-pool",
      x: 1360,
      y: 664,
      width: 146,
      height: 56
    },
    {
      type: "laser",
      x: 1308,
      y: 246,
      width: 18,
      height: 240,
      cycleMs: 2300,
      activeMs: 1180,
      phaseMs: 300
    },
    {
      type: "crusher",
      x: 1648,
      y: 314,
      width: 112,
      height: 86,
      travel: 156,
      cycleMs: 2700,
      phaseMs: 200
    },
    {
      type: "spikes",
      x: 2172,
      y: 472,
      width: 68,
      height: 20
    },
    {
      type: "laser",
      x: 2878,
      y: 260,
      width: 18,
      height: 276,
      cycleMs: 2450,
      activeMs: 1050,
      phaseMs: 980
    },
    {
      type: "crusher",
      x: 3180,
      y: 212,
      width: 120,
      height: 94,
      travel: 158,
      cycleMs: 2850,
      phaseMs: 1200
    }
  ],
  conveyors: [
    {
      x: 2396,
      y: 588,
      width: 232,
      height: 18,
      direction: -1,
      speed: 135
    },
    {
      x: 3378,
      y: 598,
      width: 236,
      height: 18,
      direction: 1,
      speed: 115
    }
  ],
  pickups: [
    {
      id: "jump-servo",
      shortLabel: "J",
      name: "Jump Servo",
      description: "Jump height increased.",
      x: 1244,
      y: 438,
      radius: 18,
      color: 0x33f2ff
    },
    {
      id: "cooling-coil",
      shortLabel: "C",
      name: "Cooling Coil",
      description: "Cooling and recovery improved.",
      x: 2160,
      y: 444,
      radius: 18,
      color: 0x55ff9a
    },
    {
      id: "thermal-boots",
      shortLabel: "B",
      name: "Thermal Boots",
      description: "Jumping generates less heat.",
      x: 3142,
      y: 424,
      radius: 18,
      color: 0xffb238
    }
  ]
};

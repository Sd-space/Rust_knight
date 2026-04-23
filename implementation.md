# Rust Knight Implementation Plan

## Direction

Rust Knight will be rebuilt as a Phaser 3 HTML5 platformer instead of a hand-rolled canvas prototype. Phaser gives us a reliable game loop, Arcade Physics, scene management, camera control, input handling, tilemaps, animation, audio, and collision systems while still exporting cleanly as a browser game.

The current `index.html` prototype is useful as a proof of concept, but the production version should be structured as a small Phaser project with clear modules for scenes, player behavior, hazards, upgrades, UI, and audio.

## Suggested Stack

- Phaser 3 for the game engine.
- Vite for local development and browser reloads.
- JavaScript modules first, with an easy path to TypeScript later if needed.
- Arcade Physics for responsive platformer movement.
- Tiled or JSON tilemaps for level layout once the first playable scene is stable.
- Procedural placeholder art in Phaser graphics during early phases.
- Sprite sheets and audio assets added after mechanics are proven.

## Target Project Structure

```text
rustknight/
  implementation.md
  package.json
  index.html
  src/
    main.js
    scenes/
      BootScene.js
      PreloadScene.js
      MenuScene.js
      GameScene.js
      UIScene.js
      GameOverScene.js
    entities/
      Player.js
      Hazard.js
      Crusher.js
      Laser.js
      UpgradePickup.js
      ExitGate.js
    systems/
      OverheatSystem.js
      AudioSystem.js
      SaveSystem.js
    levels/
      level01.js
    ui/
      HeatMeter.js
      UpgradeDisplay.js
    styles/
      page.css
    assets/
      sprites/
      audio/
      tilemaps/
```

## Phase 1: Project Foundation

Goal: Create a clean Phaser project that runs locally.

Work:

- Add `package.json` with Vite and Phaser dependencies.
- Replace the current single-file prototype with a Phaser entrypoint.
- Create `src/main.js` and base Phaser config.
- Add `BootScene`, `PreloadScene`, `MenuScene`, and `GameScene`.
- Add simple page CSS so the game fills the browser cleanly.

Acceptance:

- `npm install` completes successfully.
- `npm run dev` starts a local dev server.
- Browser shows a Phaser canvas.
- Menu scene can start the game scene.

## Phase 2: Core Platformer Movement

Goal: Make the robot feel good to control before adding complexity.

Work:

- Implement `Player.js` as a Phaser Arcade Physics sprite or container.
- Add left/right movement, jump, gravity, ground detection, and coyote-time tuning.
- Add camera follow with bounds.
- Add temporary platform geometry directly in `GameScene`.
- Add restart key.

Acceptance:

- Player can move, jump, land, and restart reliably.
- Movement feels responsive at desktop refresh rates.
- Camera follows without jitter.
- Player cannot pass through platforms.

## Phase 3: Overheat System

Goal: Implement the defining mechanic.

Work:

- Create `OverheatSystem.js`.
- Generate heat from movement and jumping.
- Cool while idle or moving slowly.
- Trigger overheated state at max heat.
- Temporarily disable movement during overheat.
- Add recovery behavior and tuning constants.
- Create `HeatMeter.js` in the UI scene.

Acceptance:

- Heat rises during movement and jumping.
- Heat falls when idle.
- At max heat, player is disabled briefly.
- UI meter accurately reflects heat.
- Overheat changes player feedback visually.

## Phase 4: First Playable Level

Goal: Build a complete level from start to exit.

Work:

- Create `levels/level01.js` with platform, hazard, pickup, and exit data.
- Add scrolling industrial-machine layout.
- Add exit gate and win trigger.
- Add simple checkpoints if the level becomes long enough.
- Keep all art as placeholder geometry for now.

Acceptance:

- Level has a readable start, middle, and exit.
- Player can finish the level.
- Failure returns player to start or checkpoint.
- Level layout teaches overheat management naturally.

## Phase 5: Environmental Hazards

Goal: Shift challenge from enemies to the machine itself.

Work:

- Implement spikes as static hazards.
- Implement lasers with timed on/off cycles.
- Implement crushers with repeated mechanical motion.
- Implement conveyors that push the player.
- Add warning timing and visual telegraphs before dangerous cycles.

Acceptance:

- Each hazard has clear collision behavior.
- Lasers and crushers operate predictably enough to learn.
- Conveyors affect movement without feeling unfair.
- Hazard contact causes respawn or damage consistently.

## Phase 6: Upgrades

Goal: Add modular robot improvements that change traversal.

Work:

- Implement `UpgradePickup.js`.
- Add jump upgrade.
- Add cooling upgrade.
- Add thermal boots or heat-resistance upgrade.
- Add `UpgradeDisplay.js`.
- Make upgrades persistent within a run.

Acceptance:

- Pickups can be collected once.
- Each upgrade visibly changes gameplay.
- UI reflects collected upgrades.
- Level design includes at least one place where an upgrade matters.

## Phase 7: Visual Identity

Goal: Move from placeholder shapes to minimal neon industrial sci-fi.

Work:

- Create or add player sprite.
- Add platform tiles, pipes, gears, pistons, panels, and warning lights.
- Add simple sprite animations for idle, run, jump, disabled, and respawn.
- Add particles for heat, sparks, coolant venting, and crusher impact.
- Add parallax machine background.

Acceptance:

- The world reads as a decaying industrial machine.
- Player state is visible at a glance.
- Hazards are visually distinct.
- Effects improve readability instead of hiding gameplay.

## Phase 8: Sound Design

Goal: Make the machine feel alive.

Work:

- Add `AudioSystem.js`.
- Add looping machine ambience.
- Add jump, land, overheat, cooling, pickup, laser, crusher, conveyor, death, and exit sounds.
- Add volume controls or mute toggle.
- Use synthesized placeholders first if final assets are unavailable.

Acceptance:

- Important gameplay events have clear sound feedback.
- Loops do not become harsh or distracting.
- Audio starts only after user interaction.
- Mute works.

## Phase 9: Menus, UX, and Game Flow

Goal: Make the game feel complete around the core play.

Work:

- Add title menu.
- Add pause menu.
- Add game over/retry flow.
- Add win screen.
- Add controls screen.
- Add keyboard and gamepad support if time allows.

Acceptance:

- Player can start, pause, restart, and replay without refreshing.
- UI fits desktop and smaller browser windows.
- Controls are discoverable.
- Win and failure states are clear.

## Phase 10: Level Authoring and Expansion

Goal: Make content easier to add.

Work:

- Move from hardcoded geometry to JSON or Tiled maps.
- Define reusable object layers for platforms, hazards, pickups, exits, and checkpoints.
- Add a second test chamber if the first level is complete.
- Tune heat values per chamber.

Acceptance:

- A new level can be created without rewriting game logic.
- Level data is separated from entity behavior.
- Existing hazards and pickups can be placed from map data.

## Phase 11: Polish and Balancing

Goal: Make the game feel intentional.

Work:

- Tune movement acceleration, jump height, gravity, heat gain, cooling rate, and hazard timing.
- Add screen shake carefully for impacts and overheat.
- Add hitstop or slow-motion moments only if they improve clarity.
- Improve checkpoint placement.
- Fix edge cases around moving platforms, crushers, and overheat transitions.

Acceptance:

- Deaths feel understandable.
- Heat management creates interesting choices without constant waiting.
- Movement remains responsive.
- First level can be completed by a new player after learning the rules.

## Phase 12: Build and Release

Goal: Prepare a shareable browser build.

Work:

- Add `npm run build`.
- Output static files to `.dist` or `dist`.
- Verify the production build locally.
- Add basic README instructions.
- Optionally package for itch.io or GitHub Pages.

Acceptance:

- Production build runs without dev server assumptions.
- No missing assets or console errors.
- Game can be distributed as static files.

## Development Order

Recommended order for the next coding pass:

1. Create the Phaser/Vite scaffold.
2. Implement `GameScene` with platforms and player movement.
3. Add the overheat system and heat UI.
4. Add hazards and exit.
5. Add upgrades.
6. Replace placeholder visuals and audio.

## Initial Playable Milestone

The first meaningful milestone should be a one-level vertical slice:

- Phaser canvas loads.
- Player can move and jump through a small industrial level.
- Heat rises, cools, and can overheat the robot.
- At least three hazards exist: spikes, laser, crusher.
- At least two upgrades exist.
- Exit can be reached.
- Restart works.

This milestone should come before spending significant time on final art, menus, or extra levels.

## Notes for Implementation

- Keep gameplay constants in one place so balancing is fast.
- Prefer small scene/entity modules over one large `GameScene`.
- Use Phaser events for communication between gameplay and UI scenes.
- Keep placeholder assets simple until the mechanics are fun.
- Avoid adding combat until the machine-navigation loop feels strong.
- Save gamepad support and level editor polish for later phases.

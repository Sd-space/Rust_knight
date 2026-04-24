# Rust Knight Agent Guide

## Project Brief

Rust Knight is a 2D HTML5 platformer about a small broken robot escaping a decaying industrial machine. The game should be developed as a Phaser 3 browser game with responsive platforming, environmental hazards, modular upgrades, and an overheat mechanic that rewards controlled movement.

The central design idea is that the machine is not an enemy with intent. It is a dangerous system that keeps operating. The player survives by learning its rhythm.

## Expected Deliverables

The project should eventually include:

- A playable Phaser 3 game that runs in the browser.
- A local development setup using Vite.
- A production build that can be shared as static files.
- A first complete level with a start, hazards, upgrades, and exit.
- A working overheat system with HUD feedback.
- Player movement with jump, collision, camera follow, and restart.
- Environmental hazards such as spikes, lasers, crushers, and conveyors.
- Modular upgrades such as improved jump, cooling, and heat resistance.
- Minimal neon industrial sci-fi visual direction.
- Mechanical sound feedback and ambience.
- Basic menus for start, pause, retry, and win flow.
- Clear project documentation for setup, development, and build.

## Working Principles

- Follow `implementation.md` as the primary phase plan.
- Keep each phase playable before moving to the next phase.
- Prefer Phaser systems and APIs over custom engine code.
- Keep gameplay constants easy to find and tune.
- Separate gameplay behavior from level data wherever practical.
- Use placeholder graphics and sounds early; polish only after mechanics work.
- Avoid adding combat unless the machine-navigation loop is already strong.
- Keep files small enough that future agents can understand them quickly.
- Do not remove existing work without a clear reason.
- If a phase changes direction, update this guide or `implementation.md`.

## Current Phase Tracker

| Phase | Name | Status | Notes |
| --- | --- | --- | --- |
| 1 | Project Foundation | Complete | Phaser/Vite scaffold, base scenes, desktop controls, build verified. |
| 2 | Core Platformer Movement | Complete | Player entity, responsive desktop controls, coyote time, jump buffering, camera tuning. |
| 3 | Overheat System | Complete | Heat generation, idle cooling, overheat lockout, recovery, and HUD meter. |
| 4 | First Playable Level | Complete | Level data, scrolling route, checkpoint, fall respawn, exit gate, win trigger. |
| 5 | Environmental Hazards | Complete | Spikes, timed lasers, moving crushers, conveyors, telegraphs, and hazard respawn. |
| 6 | Upgrades | Complete | Jump, cooling, and thermal boot pickups with gameplay effects and HUD chips. |
| 7 | Visual Identity | Complete | Generated robot states, industrial tiles, pipes, panels, gears, warning lights, and sparks. |
| 8 | Sound Design | Complete | Synth ambience, gameplay cues, hazard audio, and mute controls wired into HUD and keyboard. |
| 9 | Menus, UX, and Game Flow | Pending | Add pause, retry, controls, and win screens. |
| 10 | Level Authoring and Expansion | Pending | Move toward JSON or Tiled level data. |
| 11 | Polish and Balancing | Pending | Tune difficulty, feel, timing, effects, and checkpoints. |
| 12 | Build and Release | Pending | Verify static production build and release instructions. |

## Phase 1 Deliverables

Phase 1 is complete when:

- `package.json` exists with useful scripts.
- Phaser and Vite are installed as dependencies.
- The browser loads a Phaser canvas.
- `src/main.js` creates the Phaser game instance.
- Base scenes exist under `src/scenes/`.
- The menu scene can start the game scene.
- The page has basic styling and scales cleanly.
- A dev server can run successfully.

## File Ownership Guide

Expected code organization:

- `package.json`: project scripts and dependencies.
- `index.html`: Vite HTML entrypoint.
- `src/main.js`: Phaser game configuration.
- `src/scenes/`: scene lifecycle and flow.
- `src/entities/`: player, hazards, pickups, exit.
- `src/systems/`: reusable mechanics such as overheat and audio.
- `src/ui/`: HUD components.
- `src/levels/`: level data.
- `src/styles/`: page-level styles.
- `src/assets/`: game assets.
- `implementation.md`: long-form development plan.
- `agents.md`: agent coordination and project status.

## Development Workflow

Before coding:

1. Read `implementation.md`.
2. Read this `agents.md`.
3. Inspect the current workspace.
4. Identify the active phase.

During coding:

1. Make the smallest useful change for the current phase.
2. Keep the game runnable.
3. Prefer simple Phaser-native solutions.
4. Update documentation when phase scope or status changes.
5. Run the most relevant verification command.

After coding:

1. Summarize changed files.
2. Mention verification results.
3. Note anything intentionally deferred.
4. Update the phase tracker when a phase is complete.

## Quality Bar

The game should feel:

- Responsive rather than floaty.
- Tense without being unfair.
- Industrial and readable rather than visually noisy.
- Strategic through heat management rather than constant enemy pressure.
- Easy to restart and iterate.

The code should be:

- Modular.
- Readable.
- Tunable.
- Compatible with static web deployment.
- Friendly to future Phaser features like tilemaps and animation.

## Open Decisions

These can be decided later unless needed for the active phase:

- Whether to migrate from JavaScript to TypeScript.
- Whether to use Tiled maps or plain JSON level data.
- Whether final art will be pixel art, vector-like sprites, or painted sprites.
- Whether mobile controls are required.
- Whether gamepad support is required.
- Whether upgrades persist across multiple levels or only within a run.

## Current Assumptions

- Use JavaScript modules for the first implementation.
- Use Phaser 3 Arcade Physics.
- Use Vite for development and production builds.
- Build desktop keyboard support first.
- Keep the existing prototype only as reference during the Phaser rebuild.
- Build one strong vertical slice before expanding levels.

## Tooling Notes

- Vite is launched through `scripts/patch-vite-net-use.cjs` so Windows sandboxed environments do not fail on Vite's `net use` real-path probe.
- Vite config uses the native config loader and an `esnext` build target to avoid unnecessary helper-process spawns during local verification.
- Production output currently goes to `dist/`; the older `.dist/` folder may contain previous prototype build artifacts.

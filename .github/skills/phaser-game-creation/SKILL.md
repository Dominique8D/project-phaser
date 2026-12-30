---
name: phaser-game-creation
description: Use when creating and integrating a new Phaser game in Project Phaser, following the repository's existing integration patterns.
---

# Phaser Game Creation

Use this skill to add a new, distinct Phaser game to Project Phaser. Study an existing game's setup to learn the repository's integration patterns, then apply those patterns to the new game's own requirements.

## Before implementation

1. Inspect an existing game's React wrapper, Phaser entry point, and React page. Trace how it uses `src/custom-hooks/use-phaser-life-cycle.ts` and is registered in `src/config/game-config.ts`.
2. Check `src/game-consts/`, `src/theme/game-colors.ts`, the translation resources, and existing game assets for reusable shared conventions.
3. Confirm the new game's requested behavior and scope. Keep its scenes, assets, IDs, and game logic in a dedicated game folder.

## Phaser and React integration

1. Create a Phaser entry point that builds a `Phaser.Game` configuration for the new game's container and registers only its own scenes. Configure dimensions, renderer, physics, and scaling for this game.
2. Use a React game wrapper that mounts a container element and calls the shared `usePhaserLifecycle` hook with the new game factory, `EventBus`, and event types. Reuse shared interfaces where appropriate.
3. Give the game container and scenes distinct IDs. Put shared IDs in `src/game-consts/` when they are used across React and Phaser.
4. Organize scenes by their actual responsibilities. A boot scene, asset preloader, menu, gameplay scene, or HUD are useful when needed, but do not add empty or unnecessary scenes to imitate another game.
5. Load assets from the new game's asset directory with the project's asset-path helper. Add only assets the game uses.
6. Add game-specific EventBus event names only for communication the game needs. Remove scene listeners on shutdown, and remove React listeners when their components unmount.
7. Send translated Phaser text through the existing translation event flow. Put user-facing React and Phaser text in both Dutch and English resources.
8. Keep Phaser colors in `src/theme/game-colors.ts`. Use CSS Modules and shared UI conventions for any React-side presentation.

## Page and route

1. Add a React page for the game that owns the wrapper and any game-specific React panels.
2. Reuse shared layout and controls when they fit; do not add a new abstraction solely to imitate another game's page.
3. Register the page in `src/config/game-config.ts` with its own route, translation key, and value. The homepage game selector is generated from `GAME_ROUTES`, so this registration automatically adds the new game there; do not maintain a separate homepage list.
4. Ensure the Phaser instance is destroyed on unmount through the shared lifecycle hook. Keep React-to-Phaser subscriptions scoped and cleaned up.

## Tests, docs, and validation

1. Add focused Vitest tests for new game behavior or integration that has meaningful logic to verify.
2. Update the most relevant project documentation to describe the new game's current behavior and any setup that future contributors need.
3. Run `npm test` when tests are added or behavior changes, and run `npm run build-nolog` after implementation.
4. For shipped assets or substantial game code, consider the production bundle impact and report meaningful changes.

## Apply the reference appropriately

Use the existing game implementation to learn the repository's React/Phaser lifecycle, event, translation, and route conventions. Treat its gameplay and technical choices as specific to that game; select scenes, mechanics, visuals, assets, and configuration based on the new game's requirements.

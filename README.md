# Project Phaser

Based on: https://github.com/phaserjs/template-react-ts
In this repo Phaser 3 is used to add a playable webgame to a React page.

## Project Structure

- `src/components/` contains shared React UI and game controls.
- `src/components/icons/` contains the project's reusable SVG icons.
- `src/theme/` contains theme state, CSS design tokens, and Phaser color tokens.
- `src/utils/` contains Dutch and English translation resources.
- `src/endless_game/` contains the Phaser game and scenes.

The React interface uses CSS Modules and native HTML controls. Shared icon buttons and popover menus live in `src/components/`; avoid adding a component library for routine UI.

## UI Conventions

- Use CSS Modules for component styles and the variables in `src/global.css` for colors, spacing, sizes, and shadows.
- Use `IconButton`, `IconLink`, and `PopoverMenu` for repeated controls. Add vector icons to `src/components/icons/` instead of using text glyphs as icons.
- Name boolean variables and props with a boolean prefix, such as `isOpen`, `hasBeenOpened`, or `canBeOpened`.
- Put user-visible strings and accessible labels in both `src/utils/dutch-lang.tsx` and `src/utils/english-lang.tsx`.
- For formatted translations, use `<strong>`, `<accent>`, and `<warning>` tags with `Trans`; keep the text in both language resources.
- Keep Phaser color constants in `src/theme/game-colors.ts`. Send translated game text through the existing translation event flow.
- Prefer `rem` and shared CSS variables over literal pixel dimensions. Phaser's logical canvas coordinates are an exception.

## React Side Panels and Phaser Events

`GameLayout` places a left and right React panel around the Phaser canvas. Its `startContent` prop fills the left panel, and `endContent` fills the right. During the main Endless game, the right panel shows a manual popover with translated, paginated instructions. The trigger toggles the popover, and clicking outside it or pressing Escape closes it.

The React and Phaser sides share the Endless game's `EventBus`. When a Phaser scene emits `SCENE_READY`, `usePhaserLifecycle` updates the active scene held by the React page and emits `UPDATE_TRANSLATIONS` back to Phaser. The left panel uses that active scene to show `ScoreComponent` only while the main game scene is running.

`ScoreComponent` subscribes to `SCORE_UPDATED` and `HIGHSCORE_UPDATED`. The Phaser game emits score updates after increases, decreases, and resets; it emits a high-score update when a reset confirms a new record. The React component stores those values in state and renders them with translated labels. It removes its event listeners when it unmounts.

The Endless page also listens for pointer input: clicking outside the Phaser canvas emits `GAME_PAUSE`, while clicking the canvas resumes a paused game with `GAME_RESUME`. The game scene, HUD, and music manager respond to those events. To add React content to the right panel, provide `endContent` to `GameLayout` and have any event-driven component subscribe to and clean up its relevant `EventBus` listeners.

The Endless game draws its grassy ground and lunar ceiling with Phaser graphics, so these visuals do not require additional image assets. Its title screen uses the same procedural approach for the moon, stars, and start button.

When the player lands on the ground or hits the ceiling, the game stops the music and scales the camera shake and particle effects by the player's vertical speed just before impact. Low-speed spring landings use a minimal shake; hard falls after a spring scale with impact speed. The existing landing sound effect still plays, and music starts again on the next jump. Both impacts create colored debris in front of a soft gray dust cloud. The background extends beyond the viewport so shakes do not reveal the canvas color, and the ground and ceiling extend past the edges to hide their ends.

## Available Commands

| Command               | Description                                                                                  |
| --------------------- | -------------------------------------------------------------------------------------------- |
| `npm install`         | Install all project dependencies from `package.json`                                         |
| `npm run dev`         | Launch a development server with logging via `log.js` server runs on `http://localhost:8080` |
| `npm run build`       | Create a production build in the `dist` folder with logging via `log.js`                     |
| `npm run dev-nolog`   | Launch a development server without sending anonymous data (skips `log.js`)                  |
| `npm run build-nolog` | Create a production build without sending anonymous data (skips `log.js`)                    |
| `npm test`            | Run the Vitest test suite                                                                    |
| `npm run deploy`      | Build the project and publish the `dist` folder to GitHub Pages                              |

## OpenCode in GitHub Codespaces

Start OpenCode from this project's Codespace terminal:

```sh
npm run opencode
```

On first use, connect a provider with `/connect` and choose a model with
`/models`. The built-in Plan and Build agents are available through `/agents`
or `Shift+Tab`.

OpenCode reads project instructions from [AGENTS.md](AGENTS.md) and task
workflows from
[.opencode/skills/project-workflows/SKILL.md](.opencode/skills/project-workflows/SKILL.md).

## Agent Guidance

See [AGENTS.md](AGENTS.md) for workspace-specific contribution instructions and [SKILLS.md](SKILLS.md) for the available project skills.

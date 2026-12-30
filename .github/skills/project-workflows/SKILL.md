---
name: project-workflows
description: Use when changing this project's React UI, translations, Phaser scenes, tests, or project documentation.
---

# Project Workflows

## React UI

1. Reuse `IconButton`, `IconLink`, and `PopoverMenu` from `src/components/`.
2. Put component styles in adjacent CSS Modules and reuse shared variables from `src/global.css`.
3. Prefer `rem` and shared CSS variables over fixed pixel dimensions. Keep one-off layout values and inline styles out of components unless a value is genuinely dynamic.
4. Add named SVG icon components under `src/components/icons/`; do not use Unicode or emoji as icons.
5. Check narrow viewports, keyboard access, visible focus, and both theme modes.

## Translations

1. Put user-facing text and accessible labels in both `src/utils/dutch-lang.tsx` and `src/utils/english-lang.tsx`.
2. Use the existing translation and event-bus patterns instead of hardcoded visible copy.
3. For visible Phaser scene text, use the existing translation event flow.
4. For translation tasks, use the `translation` skill and follow its review workflow.

## Phaser

1. The active game is in `src/endless_game/`, with its React page in `src/pages/endless.tsx`.
2. Register game routes in `src/config/game-config.ts`.
3. Keep Phaser color constants in `src/theme/game-colors.ts`.
4. Reuse the existing `EventBus` events and remove subscriptions when React components unmount.

## Tests and documentation

1. Add focused Vitest tests beside the code they cover using `.test.ts` or `.test.tsx`.
2. When adding, changing, or removing a feature, update [README.md](../../../README.md) or the most relevant project documentation.
3. Keep documented commands and validation steps in sync with `package.json`.

## Validation

- Tests: `npm test`
- Production build: `npm run build-nolog`
- Search touched UI for hardcoded copy, icon glyphs, one-off color values, and literal pixel dimensions.

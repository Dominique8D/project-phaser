# Agent Instructions

Keep changes scoped to the request and follow the existing React, Phaser, and TypeScript patterns.

## React UI

- Style components with adjacent CSS Modules and reuse shared variables from `src/global.css`.
- Reuse `IconButton`, `IconLink`, and `PopoverMenu` before adding another control abstraction.
- Add named SVG icons under `src/components/icons/`; do not use Unicode or emoji as icons.
- Put user-facing text and accessible labels in both Dutch and English resources under `src/utils/`.

## Phaser

- The active game is in `src/endless_game/`, with its React page in `src/pages/endless.tsx`.
- Register game routes in `src/config/game-config.ts`.
- Keep Phaser color constants in `src/theme/game-colors.ts` and send visible scene text through the translation event bus.

## Tests

- Add focused Vitest tests beside the code they cover, using `.test.ts` or `.test.tsx` filenames.
- Run them with `npm test`.

## Documentation

- When adding, changing, or removing a feature, update the README or the most relevant project documentation to describe the current behavior.

## Validation

- Run `npm run build-nolog` after changes.
- Do not start or leave a development server running unless requested.

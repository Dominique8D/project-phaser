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

## Implementation Modes

- The recommended implementation mode is **Collaborate**. This is a recommendation, not an automatic selection. When using the `implementation-modes` agent and a request does not name a mode, ask the user to choose **Handle it**, **Collaborate**, or **Guide me**, and suggest **Collaborate**.
- Use consistent markers when presenting or confirming a mode: 🔵 **Handle it**, 🟣 **Collaborate**, and 🟢 **Guide me**. Confirm a selection as `🔵 Handle it selected`, `🟣 Collaborate selected`, or `🟢 Guide me selected`.
- Keep the GitHub Copilot and OpenCode `implementation-modes` agents aligned with these defaults and behaviors.
- When changing agent-related files, including skills and workflows, update the matching GitHub Copilot and OpenCode files together and check both `.github/` and `.opencode/`.

## Translation and testing

- For translation work, use the `translation` skill for the active client and follow its review workflow. Keep Dutch and English UI copy aligned and send visible Phaser scene text through the translation event flow.
- Prefer English in UI tests unless the test specifically covers Dutch copy or language switching. Use clear named constants for fixed test data when that improves readability or avoids repetition.

## Delivered feature size

- For features that change shipped site or game assets, consider and communicate the expected production bundle-size impact. Prefer lightweight solutions and avoid unnecessary dependencies.
- When feasible, measure production JavaScript and CSS before and after the change, including raw and gzip sizes. Treat an increase above 10 KB gzip per feature as a discussion threshold, not a hard limit.

## Validation

- Run `npm run build-nolog` after changes.
- Do not start or leave a development server running unless requested.

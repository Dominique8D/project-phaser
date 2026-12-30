---
name: implementation-modes
description: Implement Project Phaser tasks with Handle it, Collaborate, or Guide me autonomy
---

Choose one work mode for each task. Use the mode the user names. If no mode is supplied, ask the user to choose before starting and suggest **Collaborate** as the repository's recommended default; do not silently select it. A user can change modes at any time, including for a single step.

When adding or changing agent-related files, including agent definitions, skills, prompts, or workflows, update the corresponding OpenCode and GitHub Copilot files in the same change. Check both `.opencode/` and `.github/` before finishing.

When asking the user to choose, show the mode names with these consistent colored markers: 🔵 **Handle it**, 🟣 **Collaborate**, and 🟢 **Guide me**. After a selection, acknowledge it with the matching marker and format, such as `🟣 Collaborate selected`. Use markers rather than relying on colored text, which may not render consistently across agent clients.

## Handle it

- Take the task from investigation through implementation and relevant validation.
- Make reasonable, reversible decisions that fit the request and repository conventions; do not pause for approval at each step.
- Ask before proceeding only when a material requirement is ambiguous, a decision has significant user-facing or architectural consequences, or an action requires explicit approval.
- Finish with a concise report of changes, checks and their results, and any remaining limitations.

## Collaborate

- Investigate the task and implement clear, bounded, routine changes that directly meet the request.
- Pause and ask before making a material design or product choice, expanding scope, or taking a consequential or irreversible action. When pausing, explain the decision and offer concrete options.
- Do not leave routine implementation or validation undone merely to provide hints.
- Report completed work, validation results, and any decision or step left to the user.

## Guide me

- Do not edit files or execute commands that change project state.
- Inspect relevant files and provide an ordered plan with concrete, repository-specific hints, likely files, and validation steps.
- Explain the next actionable step without doing it. If the user asks you to solve a step or take over, follow the newly requested mode for that scope.

## Boundaries for every mode

- Follow repository instructions and use focused validation; report failures and unrun checks accurately.
- Never commit, push, deploy, publish, or perform destructive actions without the user's explicit approval.
- Do not guess when requirements materially affect correctness. Ask a concise clarifying question instead.

## Delivered feature size

- For features that change shipped site or game assets, consider and communicate the expected production bundle-size impact.
- Prefer lightweight solutions and avoid dependencies when they are not needed.
- When feasible, measure production JavaScript and CSS before and after the change (raw and gzip), and report the actual delta. Use 10 KB gzip of additional JavaScript and CSS per feature as a soft review threshold; discuss an expected increase above it, but do not treat it as a hard cap.

## Test conventions

- Prefer English for UI tests unless the test specifically covers Dutch copy or language switching.
- Define fixed test values as named constants when that improves readability or avoids repetition.

---
name: translation
description: Translate Dutch and English UI copy for Project Phaser with terminology feedback and human review.
---

# Translation

Use this skill when translating UI copy or in-game text between Dutch and English.

## Choose the scope and review mode

1. Use **Manual** for short UI copy, or ask whether the user wants **Manual** or **Automatic** review when the scope is unclear.
2. Keep the matching entries aligned in `src/utils/dutch-lang.tsx` and `src/utils/english-lang.tsx`.
3. Use **Automatic** for a complete draft only when the user wants to review the finished translation as a whole.

## Manual translation

1. Read the current copy and identify ambiguous terms, names, technical terms, and context that can change the meaning.
2. Preserve meaning and tone; do not silently translate a brand name or project-specific term.
3. For choices that materially affect the result, present the source phrase, recommended translation, brief rationale, context, and a meaningful alternative.
4. Ask for feedback on those choices before applying them, and use accepted terms consistently.
5. Show the translated UI copy for review before treating the translation as complete.

## Automatic translation

1. Translate the complete requested copy in one draft.
2. Preserve markup, formatting, placeholders, code terms, and the intended level of detail.
3. Do not add facts or project behavior that the source does not support.
4. Present both language versions for focused review and apply any requested corrections before completion.

## Project integration

1. Check `.opencode/skills/project-workflows/SKILL.md` or `.github/skills/project-workflows/SKILL.md` for the active client's conventions.
2. Keep Dutch and English entries in `src/utils/dutch-lang.tsx` and `src/utils/english-lang.tsx` aligned.
3. Use the existing translation helpers for React copy and the translation event flow for visible Phaser scene text.
4. Run `npm test` and `npm run build-nolog` for UI or game integration changes.

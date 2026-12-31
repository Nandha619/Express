---
name: ui-ux-optimization
description: Audit and improve ExpressMedia's UI/UX with a mobile-first, minimal, consistent design system. Use when consolidating duplicate settings, buttons, controls, forms, navigation, or shared components across Mobile TV, Book, News Card, Article, and other content modules.
---

# UI/UX Optimization for ExpressMedia

## Mission

Make ExpressMedia easier to learn and faster to use through **minimum settings, maximum usability**. Prefer a clean, premium, accessible interface over decorative complexity.

## Mandatory workflow

1. **Audit before editing.**
   - Inspect the existing app structure, routes, components, styles, state management, and data flow.
   - Locate all settings screens and identify duplicated controls, labels, options, validation, and save behavior.
   - Map which settings are genuinely shared and which are module-specific.
   - Report findings and a concise implementation plan before making broad or risky changes.
2. **Preserve existing behavior.**
   - Do not remove or silently change working features.
   - Do not change Supabase schemas, authentication, permissions, API contracts, storage formats, or publishing behavior unless explicitly requested and justified.
   - Preserve existing saved values and backward compatibility.
   - Never replace real functionality with mock data or placeholder controls.
3. **Consolidate deliberately.**
   - Create reusable shared components for genuinely common settings.
   - Use one source of truth for shared values and validation.
   - Keep module-specific controls in their own modules.
   - Avoid duplicate buttons, repeated options, and multiple controls that perform the same action.
   - Do not over-abstract components that only look similar but have different semantics.
4. **Simplify the information architecture.**
   - Use a small number of clear groups, such as Content, Appearance, Layout, and Advanced when relevant.
   - Put the most frequently used settings first.
   - Hide infrequent or technical controls under clearly labelled expandable Advanced Settings.
   - Use plain, consistent labels and helpful short descriptions.
   - Make save, cancel, reset, and destructive actions unambiguous; do not add controls that do nothing.
5. **Design mobile-first.**
   - Ensure layouts work on narrow Android screens as well as desktop.
   - Use touch-friendly controls, readable typography, clear spacing, visible focus states, and accessible contrast.
   - Avoid horizontal overflow, cramped forms, and unnecessary modal layers.
6. **Validate.**
   - Run available lint, type-check, and build/test commands.
   - Check every affected module and its save/load behavior.
   - Summarize changed files, behavior preserved, tests run, and any remaining risks.

## ExpressMedia consistency rules

- Mobile TV, Book, News Card, and Article should share a consistent settings structure wherever their needs overlap.
- Shared groups should use the same naming, ordering, spacing, control styles, and interaction patterns.
- Theme and appearance controls should behave consistently across modules.
- Content settings should be shared only when the underlying meaning and data are the same.
- Keep module-specific capabilities available; simplification must not reduce publishing or editing capability.
- Prefer a common settings shell with module-specific configuration sections over four unrelated settings implementations.
- Use existing project conventions and UI libraries before introducing dependencies.

## Design quality bar

Aim for:
- Minimal, uncluttered, professional visual hierarchy.
- Consistent design tokens for color, typography, spacing, borders, and radii.
- Clear distinction between primary and secondary actions.
- Responsive states for loading, empty, error, disabled, and success.
- Accessible labels and keyboard interaction.
- No unnecessary animation, gradients, cards, or decorative elements.

## Safety checks before merging

- Inspect the diff for accidental deletions or unrelated formatting churn.
- Confirm no secrets, credentials, or environment values are exposed.
- Confirm existing role-based access and admin-only controls remain protected.
- Do not deploy or merge changes without explicit user instruction.
- If a requested simplification conflicts with existing functionality, explain the trade-off and ask before removing it.

## Expected response format

After a task, provide:
1. Audit findings.
2. Proposed or completed changes.
3. Shared versus module-specific settings.
4. Validation results.
5. Any user decision still needed.

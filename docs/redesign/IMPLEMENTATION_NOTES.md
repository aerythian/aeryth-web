# Implementation Notes

## Scope of this branch

This branch implements the monumental architectural direction across the theme foundation, protected application shell, dashboard composition, and shared UI primitives. It preserves existing routing, permission checks, workspace behavior, translations, data queries, and light/dark theme switching.

## Token strategy

The color custom properties in `src/ui-elements/styles/globals.css` now resolve to neutral values in both themes. The old accent custom property remains temporarily because many feature screens reference it directly. It aliases the foreground rather than a brand color, making those screens monochrome without a high-risk all-at-once API migration.

New variables add an explicit inverse surface and a secondary neutral. TypeScript status tokens and shared status primitives also resolve to grayscale values. Future work should rename the `accent` compatibility API to `emphasis` or `inverse` once all feature references can be migrated together.

## Shell

The sidebar grows from a conventional product rail into a 292px indexed structural core. Every route has a stable two-digit coordinate, hard selection inversion, a square state glyph, and a heavier separation rule. Its collapse behavior and persisted preference are unchanged.

The header becomes an inverted horizontal beam with the workspace and alert context on the dark mass and user utilities in a contrasting end bay. Dropdown behavior, theme and locale toggles, profile navigation, and logout remain unchanged.

The routed content region no longer applies generic padding. Each page can claim the full structural canvas. Existing pages retain their own padding; the redesigned dashboard uses full-bleed shared borders.

## Dashboard

The dashboard hero is an asymmetric twelve-column facade. A large inverted AERY slab occupies eight columns and a context/filter bay occupies four. Below it, KPI values form a narrow vertical pier beside wide chart bays. The activity region introduces substantial negative space before the dense table or personal panels.

Charts retain series color where it represents data. Their containers, headers, tooltip framing, and surrounding UI are monochrome. The usage chart no longer uses a gradient fill; it uses a solid series color at low opacity.

## Shared components

Cards use four-pixel frames and larger, heavier title bars. Buttons use immediate monochrome inversion and square geometry. Inputs have stronger two-pixel frames and explicit offset focus. Metrics no longer scale on hover; they behave as numbered architectural bays with oversized values. Badges, model badges, risk badges, and status tokens no longer rely on hue.

Base primitives used by feature work were tightened where they most visibly contradicted the direction: buttons, inputs, badges, and skeletons are square and mechanically framed. The global base also establishes zero radius as the default.

## Follow-up opportunities

- Migrate remaining feature references from `colors.accent` and `--brutalist-accent` to semantic emphasis/inverse tokens.
- Apply full-bleed section composition to high-traffic secondary routes individually; their current functionality and monochrome treatment are already preserved by the global system.
- Audit data visualizations with product stakeholders to determine which multi-series colors remain necessary and which can become grayscale patterns.
- Add screenshot regression coverage for both themes at desktop and narrow breakpoints.

## Validation expectations

Run `pnpm lint` and `pnpm build`. Visual QA should cover expanded and collapsed navigation, light and dark modes, regular-user and privileged dashboards, workspace switching, alert ticker overflow, and responsive stacking below the large breakpoints.

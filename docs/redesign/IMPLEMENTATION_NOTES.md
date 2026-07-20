# Aeryth Command Center — Implementation Notes

## Scope of this branch

This branch establishes the command-center direction across the theme foundation, app shell, navigation, header, dashboard composition, charts, status badges, buttons, cards, and metrics. Existing routes, permissions, API behavior, responsive behavior, and internationalized product copy are preserved.

## Token strategy

The existing `--brutalist-*` names remain to avoid a risky whole-application migration. Their values now form a neutral semantic ramp. `--brutalist-panel` and `--brutalist-dim` were added for framed surfaces and patterns. `colors.accent` remains available to legacy components, but resolves to foreground and therefore cannot introduce a brand color.

Future work should rename `accent` usages based on intent:

- Active/primary UI → `foreground` or a dedicated `selected` alias.
- Focus → `focus-ring`.
- Data category → a chart-local series palette.
- Risk/status → the monochrome status grammar.

Do not create another global chromatic accent during that migration.

## Theme behavior

Dark is the first-run default for this variant. A stored user preference still wins, and light/system modes remain available through the existing theme toggle. Both themes use the same hierarchy and state logic; light mode is not a separate visual concept.

## Component decisions

### Shell

The shell uses hard one-pixel dividers and a small bottom status rail. The sidebar is narrower and denser, with square active indicators and a fully inverted selected row. The header introduces a clear nominal-system indicator and divides identity/context controls into instrument-like zones.

### Dashboard

The large centered hero became a compact command summary. A hatched status block reports the current viewing mode. Team filtering has a dedicated rail. KPIs form a narrow telemetry bank beside the main analysis field, reducing scroll and supporting stable scan paths.

### Shared primitives

Cards use `.command-panel`, square corner marks, and a mechanical offset shadow. Buttons use hard borders and one-pixel pressed feedback. Metrics stop scaling on hover and instead use full neutral inversion. Risk badges use glyph/fill distinctions rather than green, amber, and red.

### Charts

Series colors were intentionally retained and strengthened because multiple plotted categories require differentiation. The plotting chrome remains monochrome. The dashboard palettes are scoped constants rather than global UI tokens.

## Accessibility

- Text labels remain present for all risk levels and theme controls.
- Active navigation has marker, fill, contrast, and current-route position cues.
- Focus outlines use maximum neutral contrast.
- Status meaning survives grayscale and does not depend on red/green perception.
- Dark and light themes both expose an explicit browser `color-scheme`.
- Reduced ornamental motion keeps operational scanning stable.

## Extension checklist

When migrating another screen:

1. Replace standalone page heroes with compact command headers.
2. Use `command-panel` for primary grouped surfaces.
3. Remove rounded geometry, soft shadows, gradients, and hover scaling.
4. Replace chromatic states with label + marker + fill/pattern.
5. Keep any necessary colors within actual plots and legends.
6. Check both dark and light modes.
7. Verify keyboard focus, narrow widths, routing, and translated copy.

## Validation expectations

Run `pnpm lint` and `pnpm build` after dependencies are available. Also run `git diff --check` and inspect the dashboard at narrow, laptop, and wide desktop widths in both themes. This branch adds no network dependency and makes no API or data-schema changes.

# Implementation Notes

## Scope completed

This branch establishes a coherent monochrome editorial direction across the application rather than applying a single palette substitution.

- Global color, typography, geometry, focus, table, form, link, badge, frame, and risk styles were revised.
- Theme tokens now map the former accent role to theme ink and provide an explicit inverse token.
- Shared Button, Card, Metric, MetricCard, RiskBadge, and ModelBadge primitives were refined.
- The application shell was rebalanced with a taller header, a wider editorial sidebar, natural-case account information, a compact system signature, and black selected navigation.
- The dashboard was recomposed around a large typographic opening, scope markers, shared-edge data compartments, and a wider activity section.
- Core dashboard chart panels lost decorative shadow/scale effects while retaining their series colors.
- The animated authentication backdrop now falls back to black rather than the former purple.

Routing, data hooks, permissions, workspace selection, sidebar persistence, authentication, localization, theme switching, chart semantics, and existing actions are unchanged.

## Compatibility strategy

Many pages already consume `--brutalist-accent`. Removing that custom property would create a broad regression surface and broken inline styles. It is therefore retained as a compatibility alias whose value is identical to `--brutalist-fg`: black in light mode and white in dark mode. This removes chromatic branding immediately while allowing incremental migration toward clearer semantic token names.

The Button API still accepts the `accent` variant, and badges still accept an `accent` flag. These names are public component semantics in the current codebase; in this concept they mean “primary ink emphasis,” not a chromatic accent. Renaming them can be handled separately without coupling a visual experiment to a large API migration.

## Chart exception

Existing Recharts series palettes are intentionally preserved. Their colors distinguish categories or time-series marks and are not reused in navigation, buttons, page headings, or general chrome. The model and insight visualization palettes remain data-specific. Tooltips themselves use monochrome borders and text through the global tokens.

## Accessibility and verification notes

The palette uses strong foreground/background contrast, and selected states invert both fill and text. Focus remains a visible two-pixel outline. Risk badges were neutralized so their border weight and label remain the meaningful signal. Provider badges use the same gray surface rather than brand-colored fills. Core metrics no longer scale on hover.

Responsive behavior relies on existing Tailwind breakpoints plus fluid heading sizes. At mobile widths the dashboard becomes a single column and shared panel borders remain visible. At desktop widths it uses a four/eight split within a twelve-column frame. The existing sidebar can still collapse to 64 pixels.

## Deliberate boundaries

No packages, fonts, routes, API contracts, translation architecture, or backend behavior were added. This branch does not redesign every page layout independently; instead it changes global primitives and the persistent shell so all pages inherit the system, then uses the dashboard as the most complete expression of the concept. Semantic chart colors remain in visualization modules by design.

Future follow-up work could migrate the compatibility `accent` naming, normalize remaining page-local two-pixel borders, and give secondary pages their own macro editorial introductions. Those are intentionally separated from this concept branch to keep review focused and reversible.

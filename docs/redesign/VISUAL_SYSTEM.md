# Visual System

## Palette

The non-chart interface uses achromatic theme tokens only.

| Role      | Light     | Dark      | Purpose                                |
| --------- | --------- | --------- | -------------------------------------- |
| Substrate | `#f7f7f4` | `#0b0b0b` | Main canvas and cards                  |
| Ink       | `#0a0a0a` | `#f2f2ed` | Primary copy, controls, selected fill  |
| Panel     | `#edede8` | `#181818` | Secondary surfaces and table bands     |
| Rule      | `#bdbdb6` | `#454545` | Borders, separators, grid construction |
| Muted     | `#62625d` | `#999994` | Supporting copy and inactive controls  |

`--brutalist-accent` remains as a compatibility alias to ink so existing components become monochrome without losing behavior. New work should prefer semantic roles such as foreground, muted, border, and inverse. Chart palettes are the explicit exception: series may remain colored when hue materially helps distinguish data.

## Typography

The interface typeface is a system neo-grotesque stack: Helvetica Neue, Helvetica, Arial, then sans-serif. This avoids a network dependency while producing the broad, calm editorial voice required by the concept. The technical stack remains JetBrains Mono, IBM Plex Mono, then monospace.

- Macro headings use fluid `clamp()` sizing, tight negative tracking, and compact leading.
- Section headings use proportional sans-serif at medium or semibold weight.
- Body copy uses natural casing and relaxed line height.
- Labels use proportional type unless the content is operational metadata.
- Metrics and system markers use monospace with deliberate tracking.
- Uppercase is reserved for short telemetry markers and inherited product labels, not paragraphs.

## Geometry and borders

Every corner is forced to zero radius. Standard structure uses one-pixel rules. Components sharing a boundary should use a grid with one shared rule rather than floating cards with repeated gaps. Two-pixel borders are reserved for rare emphasis, not the default container treatment.

There are no shadows or gradients in interface chrome. Hover states change fill and foreground with a fast, hard transition. The principal action is ink-filled with inverse text. Secondary actions use the substrate with a visible outline. Focus uses a two-pixel ink outline and does not depend on hue.

## Spatial rhythm

Page chrome uses compact, stable dimensions. Content regions use wider margins and a maximum editorial measure. Large opening fields establish page identity; subsequent data grids become denser. Spacing expands at medium and large breakpoints while core controls remain comfortably targetable.

The dashboard demonstrates the rhythm:

1. A large identity field introduces scope and purpose.
2. A shared-edge twelve-column grid combines summary metrics with charts.
3. A full-width activity region returns to macro typography before detailed data.

## Iconography and marks

Lucide icons remain thin, utilitarian annotations. They inherit ink or muted gray rather than provider or feature colors. The Aeryth eye remains a structural signature, rendered from the same monochrome token as the surrounding interface. Icons never substitute for a text label where the action could be ambiguous.

## Accessibility

Primary ink/substrate pairs provide very high contrast in both themes. Muted text is selected to remain readable on its associated substrate. Keyboard focus is explicit and geometric. Color is not the only indicator for navigation, badges, risk, or controls; fill, borders, labels, and weight communicate state. Chart color remains paired with labels and tooltips.

Motion is limited to short state transitions and existing functional chart behavior. Transform-based hover enlargement has been removed from core metrics to reduce visual instability. The system respects browser zoom because macro typography is fluid and body text remains relative.

## Responsive behavior

The editorial hierarchy compresses without changing meaning. Dashboard grids collapse to one column, shared vertical rules become horizontal rules, macro type scales down through `clamp()`, and page padding reduces on narrow viewports. The collapsible sidebar behavior remains intact. Content does not rely on hover to expose essential information.

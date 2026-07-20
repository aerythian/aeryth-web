# Aeryth Command Center — Visual System

## Palette

The system uses semantic neutral tokens rather than a brand accent.

| Role       | Dark      | Light     | Use                                   |
| ---------- | --------- | --------- | ------------------------------------- |
| Background | `#070707` | `#f2f2ee` | App canvas                            |
| Foreground | `#f4f4ef` | `#080808` | Primary text, active fill, hard focus |
| Grid       | `#111111` | `#e5e5df` | Secondary surfaces and striped rows   |
| Panel      | `#0b0b0b` | `#fafaf7` | Primary instrument panels             |
| Border     | `#464646` | `#171717` | Exposed structure                     |
| Muted      | `#92928c` | `#5f5f5a` | Metadata and passive labels           |
| Dim        | `#242424` | `#c8c8c1` | Hatching and mechanical shadow        |

`--brutalist-accent` remains as a compatibility alias to foreground while older surfaces migrate. It is deliberately neutral in both themes and must not be changed back to a chromatic brand token.

## Typography

JetBrains Mono is the main instrument face. IBM Plex Mono remains the fallback. Tabular figures are preferred for telemetry. The hierarchy is built through scale, weight, and tracking:

- Page command: compact, heavy, tightly tracked, generally `CTRL / SUBJECT`.
- Panel title: 12–14px, bold, uppercase.
- Body and control copy: 11–12px, uppercase where operational.
- Telemetry label: 9px, bold, 0.16em tracking.
- Values: 20–36px depending on panel priority, tabular numerals.

Long explanatory prose may use natural casing. System labels and controls remain terse and uppercase.

## Geometry

All primary geometry is square. Panels use one-pixel borders, with corner registration marks and an offset four-pixel mechanical shadow on major surfaces. Nested regions share edges where practical. The base spacing unit is four pixels; common intervals are 8, 12, 16, and 20 pixels.

The `.command-panel` class is the canonical framed surface. `.telemetry-label` is the canonical micro-label. `.status-hatch` provides a neutral diagonal pattern for secondary state. `.command-scrollbar` keeps scroll affordances consistent with the rest of the instrument.

## Interaction states

| State    | Treatment                                                 |
| -------- | --------------------------------------------------------- |
| Active   | Foreground fill with background text; solid square marker |
| Hover    | Neutral inversion or grid fill; no chromatic highlight    |
| Focus    | Two-pixel foreground outline inset by one pixel           |
| Pressed  | One-pixel x/y translation                                 |
| Disabled | Reduced opacity while retaining border and label          |
| Loading  | Neutral block pulse or scan pattern                       |

## Status grammar

- `□ LOW` — hollow marker, muted label.
- `▨ MEDIUM` — hatched marker, full-contrast label.
- `■ HIGH` — solid marker, inverted badge.
- `[ ONLINE ]` — explicit bracketed state for machine/system conditions.

Text is mandatory. Glyph and fill reinforce the text; neither replaces it.

## Layout

The application shell is a fixed operations frame:

1. A 216px indexed sidebar (52px collapsed).
2. A 56px top telemetry and context rail.
3. A compact scrollable command canvas.
4. A desktop-only 24px system footer.

The dashboard begins with a command summary instead of a promotional hero. Filters occupy their own rail. At wide breakpoints a 280px KPI bank stays adjacent to the graph field. Panel gaps are 12px, keeping every surface visually related without merging their content.

## Data color exception

Charts may use distinct, high-contrast series colors. These colors live inside the plotting area and legends only. Tooltips, panel chrome, headings, filters, badges, tables, navigation, and actions stay neutral. Never promote a chart color into an application accent.

## Texture and motion

A 32px background grid, extremely low-opacity grain, and four-pixel scan lines create mechanical depth without competing with data. Motion is sparse: live state may pulse and loading may animate. Layout panels do not float, scale, blur, or spring.

# Visual System

## Palette

The interface has no chromatic accent.

| Role   | Light     | Dark      | Use                                    |
| ------ | --------- | --------- | -------------------------------------- |
| Ground | `#f2f2ef` | `#0a0a0a` | Main working surface                   |
| Ink    | `#080808` | `#f0f0eb` | Type, structural rules, inverted slabs |
| Grid   | `#deded9` | `#202020` | Secondary bays and utility surfaces    |
| Muted  | `#62625e` | `#9a9a94` | Metadata and supporting copy           |
| Subtle | `#b8b8b1` | `#454541` | Quiet dividers and dormant information |

`--brutalist-accent` remains as a compatibility alias to the current ink color. It does not introduce hue. New code should prefer semantic foreground, inverse, grid, and muted tokens.

## Typography

JetBrains Mono remains the primary face to preserve Aeryth's technical voice. The system uses three scales:

- monumental: compressed line height, very tight negative tracking, and viewport-responsive sizing for product and section statements;
- operational: bold labels and values for working information;
- indexed microtype: 9–10px, wide tracking, tabular numbers for section coordinates and navigation order.

Sentence case is allowed for explanatory copy. Uppercase remains appropriate for controls, indexes, system labels, and short headings. This gives prose room to breathe without making the product feel editorially soft.

## Geometry and rules

- Corner radius is zero.
- Primary structural rules are 4px.
- Component frames are generally 2–4px.
- Adjacent modules should share an edge where practical.
- Shadows are not part of the elevation model.
- Gradients are not used; even chart fills use controlled solid opacity.

The thickness hierarchy is intentional: four pixels describes architecture, two pixels describes a component or control, and one pixel is reserved for dense internal data separation.

## Layout grammar

The shell uses a wide indexed navigation rail and a deep header beam. Major dashboard sections span edge to edge instead of sitting inside one repeated centered container.

The standard composition is intentionally unequal:

1. a dominant black slab occupying roughly two thirds of the hero;
2. a narrow white context bay;
3. a metric pier occupying one third of the data region;
4. broad chart panels occupying the remaining span;
5. large negative-space transitions before dense tables.

On smaller screens, bays stack in reading order. Borders remain visible so the architecture survives responsive collapse.

## Interaction

Active navigation and primary actions use full foreground/background inversion. Hover states are immediate, with no soft fades or lifts. Focus uses an explicit offset outline. Selected and high-risk states may use filled black, outlined boxes, underlines, and solid glyphs; hue is never required.

## Data visualization

Series color is allowed only inside plots, legends, and marks when it materially improves differentiation. The surrounding chart frame, title bar, tooltip structure, axes, and controls remain monochrome. A single-series plot may use one restrained series color, but it must not leak into buttons, icons, borders, or headings.

## Prohibited treatments

No rounded cards, pills as decoration, glass, blurred surfaces, drop shadows, gradients, floating panels, colorful icon accents, soft elevation, or ornamental illustrations. Circular geometry is limited to data marks or inherently circular identity elements, never used as a general component language.

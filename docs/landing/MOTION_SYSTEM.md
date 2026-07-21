# Motion system

Motion is intentionally limited to orientation and sequencing.

- The hero copy enters once with a short upward reveal.
- The governance map draws its two paths as the section enters view, then introduces connected nodes with small staggered reveals.
- Capability panels reveal in reading order. Their hover state changes only the existing black and paper fields; nothing floats or rotates.
- The closing operating statement moves from low contrast to full contrast as it enters the reader’s viewport.

The implementation uses the existing `motion` package, with `useReducedMotion` passed to every animated transition. The accompanying CSS removes transitions and animation when the operating system requests reduced motion. There are no auto-playing videos, continuous carousels, parallax layers, or decorative ambient effects.

type AeryLogoProps = {
  /** Rendered width/height in px. Mark keeps its 200:120 aspect ratio. */
  size?: number;
  className?: string;
};

/**
 * Aery "eye" brand mark — the almond eye + iris + aperture ticks from the
 * pitch deck. Colors follow the brutalist theme:
 *   - eye outline → --brutalist-fg
 *   - iris / pupil / ticks → --brutalist-accent
 */
export function AeryLogo({ size = 24, className }: AeryLogoProps) {
  return (
    <svg
      viewBox="0 0 200 120"
      width={size}
      height={(size * 120) / 200}
      className={className}
      aria-label="Aery"
      role="img"
    >
      <g fill="none" strokeWidth={6} strokeLinecap="round">
        {/* almond eye outline */}
        <path
          d="M 30 60 Q 100 12 170 60 Q 100 108 30 60 Z"
          stroke="var(--brutalist-fg)"
        />
        {/* iris ring */}
        <circle cx={100} cy={60} r={26} stroke="var(--brutalist-accent)" />
        {/* pupil */}
        <circle cx={100} cy={60} r={9} fill="var(--brutalist-accent)" />
        {/* aperture ticks */}
        <line x1={30} y1={60} x2={14} y2={60} stroke="var(--brutalist-accent)" strokeWidth={4} />
        <line x1={170} y1={60} x2={186} y2={60} stroke="var(--brutalist-accent)" strokeWidth={4} />
        <line x1={100} y1={12} x2={100} y2={0} stroke="var(--brutalist-accent)" strokeWidth={3} />
        <line x1={100} y1={108} x2={100} y2={120} stroke="var(--brutalist-accent)" strokeWidth={3} />
      </g>
    </svg>
  );
}

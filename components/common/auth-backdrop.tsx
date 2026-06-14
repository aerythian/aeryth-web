'use client';

import { useEffect, useRef } from 'react';

/**
 * Auth visuals — split into two pieces so the eye anchors to the CARD, not the
 * viewport (a fixed viewport % can't clear both the short login card and the
 * taller register card):
 *
 *   <AuthBackdrop/>  full-screen z-0 layer behind the card: grid wash + a
 *                    GitHub-globe-style field of orbiting nodes & data-beam arcs.
 *
 *   <AuthEye/>       the brand eye (almond outline + counter-rotating iris rings
 *                    + scanning pupil). Rendered by the page as an absolute
 *                    element sitting DIRECTLY ABOVE the card (`bottom-full`), so
 *                    it always clears the card top whatever the card's height.
 *
 * Both honor prefers-reduced-motion (one static frame, no RAF loop) and read
 * colors from --brutalist-*.
 */

export function AuthBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const accent =
      getComputedStyle(document.documentElement)
        .getPropertyValue('--brutalist-accent')
        .trim() || '#9b7fc9';

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;

    function resize() {
      if (!canvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    type Node = { lat: number; lon: number };
    const NODE_COUNT = 120;
    const nodes: Node[] = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const y = 1 - (i / (NODE_COUNT - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = i * 2.39996;
      nodes.push({ lat: Math.asin(y), lon: theta + Math.atan2(r * Math.sin(theta), r * Math.cos(theta)) });
    }

    function project(lat: number, lon: number, rot: number, R: number, cx: number, cy: number) {
      const x = Math.cos(lat) * Math.cos(lon + rot);
      const y = Math.sin(lat);
      const z = Math.cos(lat) * Math.sin(lon + rot);
      return { sx: cx + x * R, sy: cy + y * R, z };
    }

    let raf = 0;
    let t = 0;

    function frame() {
      t += 0.0035;
      ctx!.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.42;
      const rot = t;

      ctx!.lineWidth = 1;
      for (let ring = -2; ring <= 2; ring++) {
        const lat = (ring / 3) * (Math.PI / 2) * 0.9;
        ctx!.beginPath();
        let started = false;
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.12) {
          const p = project(lat, a, rot, R, cx, cy);
          const alpha = (p.z + 1) / 2;
          if (p.z < -0.05) {
            started = false;
            continue;
          }
          if (!started) {
            ctx!.moveTo(p.sx, p.sy);
            started = true;
          } else {
            ctx!.lineTo(p.sx, p.sy);
          }
          ctx!.globalAlpha = 0.05 + alpha * 0.12;
        }
        ctx!.strokeStyle = accent;
        ctx!.stroke();
      }
      ctx!.globalAlpha = 1;

      const projected = nodes.map((n) => project(n.lat, n.lon, rot, R, cx, cy));
      for (const p of projected) {
        const alpha = (p.z + 1) / 2;
        if (p.z < -0.1) continue;
        ctx!.beginPath();
        ctx!.arc(p.sx, p.sy, 0.6 + alpha * 1.6, 0, Math.PI * 2);
        ctx!.fillStyle = accent;
        ctx!.globalAlpha = 0.1 + alpha * 0.5;
        ctx!.fill();
      }

      ctx!.lineWidth = 1;
      for (let i = 0; i < projected.length; i += 7) {
        const a = projected[i];
        if (a.z < 0.1) continue;
        const j = (i + 1 + Math.floor((Math.sin(t * 2 + i) + 1) * 6)) % projected.length;
        const b = projected[j];
        if (b.z < 0.1) continue;
        const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
        if (dist > R * 0.9) continue;
        const pulse = (Math.sin(t * 3 + i) + 1) / 2;
        ctx!.beginPath();
        ctx!.moveTo(a.sx, a.sy);
        ctx!.lineTo(b.sx, b.sy);
        ctx!.strokeStyle = accent;
        ctx!.globalAlpha = 0.04 + pulse * 0.14;
        ctx!.stroke();
      }
      ctx!.globalAlpha = 1;

      if (!reduce) raf = requestAnimationFrame(frame);
    }

    frame();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* grid wash */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(var(--brutalist-border) 1px, transparent 1px), linear-gradient(90deg, var(--brutalist-border) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          opacity: 0.25,
          maskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 80%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 80%)',
        }}
      />

      {/* globe particle field */}
      <canvas
        ref={canvasRef}
        className="absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  );
}

/**
 * The animated Aery eye. Place it as an absolute element relative to the auth
 * card so it sits just above the card top:
 *
 *   <div className="relative ..."> // card
 *     <AuthEye />                   // renders absolute bottom-full, centered
 *     ...card content
 *   </div>
 */
export function AuthEye() {
  const pupilRef = useRef<SVGCircleElement>(null);
  const iris1Ref = useRef<SVGGElement>(null);
  const iris2Ref = useRef<SVGGElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let et = 0;
    function eyeFrame() {
      et += 0.016;
      const px = 100 + Math.sin(et * 0.7) * 14;
      const py = 60 + Math.sin(et * 0.45 + 1.2) * 8;
      pupilRef.current?.setAttribute('cx', String(px));
      pupilRef.current?.setAttribute('cy', String(py));
      iris1Ref.current?.setAttribute('transform', `rotate(${(et * 18) % 360} 100 60)`);
      iris2Ref.current?.setAttribute('transform', `rotate(${(-et * 11) % 360} 100 60)`);
      if (!reduce) raf = requestAnimationFrame(eyeFrame);
    }
    eyeFrame();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-3 flex w-[44vmin] max-w-[420px] -translate-x-1/2 justify-center">
      {/* glow */}
      <div
        className="absolute left-1/2 top-1/2 h-[36vmin] max-h-[340px] w-[36vmin] max-w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background: 'radial-gradient(circle, var(--brutalist-accent) 0%, transparent 65%)',
          opacity: 0.16,
          filter: 'blur(24px)',
        }}
      />
      <svg viewBox="0 0 200 120" className="relative w-full" aria-hidden="true">
        <g fill="none" strokeLinecap="round">
          {/* almond outline */}
          <path
            d="M 30 60 Q 100 12 170 60 Q 100 108 30 60 Z"
            stroke="var(--brutalist-fg)"
            strokeWidth={3}
            opacity={0.35}
          />
          {/* rotating iris ring A */}
          <g ref={iris1Ref}>
            <circle cx={100} cy={60} r={30} stroke="var(--brutalist-accent)" strokeWidth={2} strokeDasharray="4 7" opacity={0.7} />
          </g>
          {/* rotating iris ring B (counter) */}
          <g ref={iris2Ref}>
            <circle cx={100} cy={60} r={22} stroke="var(--brutalist-accent)" strokeWidth={1.5} strokeDasharray="2 5" opacity={0.5} />
          </g>
          {/* inner iris */}
          <circle cx={100} cy={60} r={14} stroke="var(--brutalist-accent)" strokeWidth={1.5} opacity={0.6} />
          {/* aperture ticks */}
          <line x1={30} y1={60} x2={12} y2={60} stroke="var(--brutalist-accent)" strokeWidth={2} opacity={0.5} />
          <line x1={170} y1={60} x2={188} y2={60} stroke="var(--brutalist-accent)" strokeWidth={2} opacity={0.5} />
          {/* scanning pupil */}
          <circle ref={pupilRef} cx={100} cy={60} r={6} fill="var(--brutalist-accent)">
            <animate attributeName="r" values="5;7;5" dur="3s" repeatCount="indefinite" />
          </circle>
        </g>
      </svg>
    </div>
  );
}

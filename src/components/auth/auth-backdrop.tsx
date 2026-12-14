import { useEffect, useRef } from 'react';

/** Theme-aware grid and globe behind the auth card. Respects reduced motion. */
export function AuthBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const accent =
      getComputedStyle(document.documentElement).getPropertyValue('--brutalist-accent').trim() || '#9b7fc9';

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
          WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 80%)',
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

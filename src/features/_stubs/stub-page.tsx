import { Construction } from 'lucide-react';
import { colors } from '@/design-system';

/**
 * Placeholder for routes not yet ported from the old Next.js app. Each will be
 * replaced by a real feature module in the page-porting pass.
 */
export function StubPage({ title }: { title: string }) {
  return (
    <div className="grid place-items-center" style={{ minHeight: '60vh' }}>
      <div className="text-center space-y-4">
        <Construction className="mx-auto h-10 w-10" style={{ color: colors.accent }} />
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: colors.fg }}>
          {title}
        </h1>
        <p className="text-xs tracking-widest" style={{ color: colors.muted }}>
          NOT YET PORTED — COMING IN A LATER PASS
        </p>
      </div>
    </div>
  );
}

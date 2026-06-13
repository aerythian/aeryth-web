'use client';

import { type PropsWithChildren, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { authService } from '@/lib/services/auth.service';

export function AuthGuard({ children }: PropsWithChildren) {
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const isAuthenticated = authService.isAuthenticated();

      if (!isAuthenticated) {
        // Encode the current path to use as redirect parameter
        const redirectUrl = encodeURIComponent(pathname);
        router.push(`/login?redirect=${redirectUrl}`);
      } else {
        setIsChecking(false);
      }
    };

    checkAuth();
  }, [pathname, router]);

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--brutalist-bg)' }}>
        <div className="text-center">
          <div className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
            LOADING...
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

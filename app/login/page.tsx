'use client';

import { useState, FormEvent, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authService } from '@/lib/services/auth.service';
import { AeryLogo } from '@/components/common/aery-logo';
import { AuthBackdrop, AuthEye } from '@/components/common/auth-backdrop';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Already authenticated -> bounce to target / home.
  useEffect(() => {
    if (authService.isAuthenticated()) {
      const redirect = searchParams.get('redirect');
      router.push(redirect ? decodeURIComponent(redirect) : '/');
    }
  }, [router, searchParams]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await authService.login({ email, password });
      const redirect = searchParams.get('redirect');
      router.push(redirect ? decodeURIComponent(redirect) : '/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden"
      style={{ backgroundColor: 'var(--brutalist-grid)' }}
    >
      <AuthBackdrop />
      <div
        className="relative z-10 w-full max-w-md border-2"
        style={{ backgroundColor: 'var(--brutalist-bg)', borderColor: 'var(--brutalist-border)' }}
      >
        <AuthEye />
        {/* HEADER BAR */}
        <div
          className="flex items-center justify-between px-6 h-16 border-b-2"
          style={{ backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' }}
        >
          <div className="flex items-center gap-2">
            <AeryLogo size={26} />
            <span className="text-lg font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
              AERY
            </span>
          </div>
          <span className="text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
            [ SIGN IN ]
          </span>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--brutalist-fg)' }}>
              Access Terminal
            </h1>
            <p className="text-xs tracking-widest mt-2" style={{ color: 'var(--brutalist-muted)' }}>
              Authenticate to monitor AI usage
            </p>
          </div>

          {error && (
            <div
              className="px-4 py-3 text-xs font-bold tracking-widest border-2"
              style={{ backgroundColor: 'rgba(139,91,91,0.1)', borderColor: '#8b5b5b', color: '#8b5b5b' }}
            >
              ▸ {error.toUpperCase()}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full px-3 py-2 border-2 focus:outline-none"
                style={{ backgroundColor: 'var(--brutalist-bg)', color: 'var(--brutalist-fg)', borderColor: 'var(--brutalist-border)' }}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full px-3 py-2 border-2 focus:outline-none"
                style={{ backgroundColor: 'var(--brutalist-bg)', color: 'var(--brutalist-fg)', borderColor: 'var(--brutalist-border)' }}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 text-xs font-bold tracking-widest border-2 transition-all duration-100 disabled:opacity-50"
              style={{ backgroundColor: 'var(--brutalist-accent)', borderColor: 'var(--brutalist-accent)', color: 'var(--brutalist-bg)' }}
            >
              {isLoading ? 'AUTHENTICATING...' : 'SIGN IN ▸'}
            </button>
          </form>

          <div className="pt-4 border-t" style={{ borderColor: 'var(--brutalist-border)' }}>
            <p className="text-center text-xs tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
              No account?{' '}
              <a href="/register" style={{ color: 'var(--brutalist-accent)' }}>
                Register
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// useSearchParams() needs a Suspense boundary or static prerender of /login bails out.
export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

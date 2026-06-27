import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Button, Input, Logo, colors, status } from '@/design-system';
import { authStore } from '@/shared/auth/auth-store';
import { ApiError } from '@/shared/api/client';
import { useLogin } from '../hooks/use-auth';
import { AuthBackdrop, AuthEye } from '../components/auth-backdrop';

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Surface mutation errors as a friendly message.
  useEffect(() => {
    if (login.error) {
      setError(login.error instanceof ApiError ? login.error.message : 'An error occurred during login');
    }
  }, [login.error]);

  // Already signed in → skip the form.
  if (authStore.isAuthenticated()) {
    const redirect = searchParams.get('redirect');
    return <Navigate to={redirect ? decodeURIComponent(redirect) : '/'} replace />;
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    login.mutate({ email, password });
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden" style={{ backgroundColor: colors.grid }}>
      <AuthBackdrop />
      <div className="relative z-10 w-full max-w-md border-2" style={{ backgroundColor: colors.bg, borderColor: colors.border }}>
        <AuthEye />
        {/* HEADER BAR */}
        <div className="flex items-center justify-between px-6 h-16 border-b-2" style={{ backgroundColor: colors.grid, borderColor: colors.border }}>
          <div className="flex items-center gap-2">
            <Logo size={26} />
            <span className="text-lg font-bold tracking-widest" style={{ color: colors.fg }}>
              AERYTH
            </span>
          </div>
          <span className="text-xs font-bold tracking-widest" style={{ color: colors.muted }}>
            [ SIGN IN ]
          </span>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: colors.fg }}>
              Access Terminal
            </h1>
            <p className="text-xs tracking-widest mt-2" style={{ color: colors.muted }}>
              Authenticate to monitor AI usage
            </p>
          </div>

          {error && (
            <div
              className="px-4 py-3 text-xs font-bold tracking-widest border-2"
              style={{ backgroundColor: 'rgba(139,91,91,0.1)', borderColor: status.danger, color: status.danger }}
            >
              ▸ {error.toUpperCase()}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="you@example.com"
            />
            <Input
              id="password"
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="••••••••"
            />
            <Button type="submit" size="lg" disabled={login.isPending}>
              {login.isPending ? 'AUTHENTICATING...' : 'SIGN IN ▸'}
            </Button>
          </form>

          <div className="pt-4 border-t" style={{ borderColor: colors.border }}>
            <p className="text-center text-xs tracking-widest" style={{ color: colors.muted }}>
              No account?{' '}
              <Link to="/register" style={{ color: colors.accent }}>
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

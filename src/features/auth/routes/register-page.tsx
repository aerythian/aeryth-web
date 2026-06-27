import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Button, Input, Logo, colors, status } from '@/design-system';
import { authStore } from '@/shared/auth/auth-store';
import { ApiError } from '@/shared/api/client';
import { useRegister } from '../hooks/use-auth';
import { AuthBackdrop, AuthEye } from '../components/auth-backdrop';

export function RegisterPage() {
  const register = useRegister();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (register.error) {
      setError(register.error instanceof ApiError ? register.error.message : 'An error occurred during registration');
    }
  }, [register.error]);

  if (authStore.isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    register.mutate(form);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-10 overflow-hidden" style={{ backgroundColor: colors.grid }}>
      <AuthBackdrop />
      <div className="relative z-10 w-full max-w-md border-2" style={{ backgroundColor: colors.bg, borderColor: colors.border }}>
        <AuthEye />
        <div className="flex items-center justify-between px-6 h-16 border-b-2" style={{ backgroundColor: colors.grid, borderColor: colors.border }}>
          <div className="flex items-center gap-2">
            <Logo size={26} />
            <span className="text-lg font-bold tracking-widest" style={{ color: colors.fg }}>
              AERYTH
            </span>
          </div>
          <span className="text-xs font-bold tracking-widest" style={{ color: colors.muted }}>
            [ REGISTER ]
          </span>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: colors.fg }}>
              New Operator
            </h1>
            <p className="text-xs tracking-widest mt-2" style={{ color: colors.muted }}>
              Create your account to get started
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
            <div className="grid grid-cols-2 gap-4">
              <Input id="firstName" label="First name" value={form.firstName} onChange={set('firstName')} required autoComplete="given-name" />
              <Input id="lastName" label="Last name" value={form.lastName} onChange={set('lastName')} required autoComplete="family-name" />
            </div>
            <Input id="email" label="Email" type="email" value={form.email} onChange={set('email')} required autoComplete="email" placeholder="you@example.com" />
            <Input id="password" label="Password" type="password" value={form.password} onChange={set('password')} required minLength={8} autoComplete="new-password" placeholder="••••••••" />
            <Button type="submit" size="lg" disabled={register.isPending}>
              {register.isPending ? 'CREATING...' : 'CREATE ACCOUNT ▸'}
            </Button>
          </form>

          <div className="pt-4 border-t" style={{ borderColor: colors.border }}>
            <p className="text-center text-xs tracking-widest" style={{ color: colors.muted }}>
              Have an account?{' '}
              <Link to="/login" style={{ color: colors.accent }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

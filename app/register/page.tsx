'use client';

import { useState, FormEvent, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authService } from '@/lib/services/auth.service';
import { AeryLogo } from '@/components/common/aery-logo';
import { AuthBackdrop, AuthEye } from '@/components/common/auth-backdrop';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
  });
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
      await authService.register(formData);
      // New user → guided onboarding (workspace + device + connect). Honors an
      // explicit redirect target if one was passed.
      const redirect = searchParams.get('redirect');
      router.push(redirect ? decodeURIComponent(redirect) : '/onboarding');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during registration');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const inputStyle = {
    backgroundColor: 'var(--brutalist-bg)',
    color: 'var(--brutalist-fg)',
    borderColor: 'var(--brutalist-border)',
  };
  const labelStyle = { color: 'var(--brutalist-muted)' };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden"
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
            [ REGISTER ]
          </span>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--brutalist-fg)' }}>
              New Operator
            </h1>
            <p className="text-xs tracking-widest mt-2" style={{ color: 'var(--brutalist-muted)' }}>
              Provision a dashboard account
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
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="firstName" className="block text-xs font-bold tracking-widest" style={labelStyle}>
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                  required
                  autoComplete="given-name"
                  placeholder="John"
                  className="w-full px-3 py-2 border-2 focus:outline-none"
                  style={inputStyle}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="lastName" className="block text-xs font-bold tracking-widest" style={labelStyle}>
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                  required
                  autoComplete="family-name"
                  placeholder="Doe"
                  className="w-full px-3 py-2 border-2 focus:outline-none"
                  style={inputStyle}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="block text-xs font-bold tracking-widest" style={labelStyle}>
                Email
              </label>
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full px-3 py-2 border-2 focus:outline-none"
                style={inputStyle}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-xs font-bold tracking-widest" style={labelStyle}>
                Password
              </label>
              <input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="••••••••"
                className="w-full px-3 py-2 border-2 focus:outline-none"
                style={inputStyle}
              />
              <p className="text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
                Minimum 8 characters
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 text-xs font-bold tracking-widest border-2 transition-all duration-100 disabled:opacity-50"
              style={{ backgroundColor: 'var(--brutalist-accent)', borderColor: 'var(--brutalist-accent)', color: 'var(--brutalist-bg)' }}
            >
              {isLoading ? 'PROVISIONING...' : 'CREATE ACCOUNT ▸'}
            </button>
          </form>

          <div className="pt-4 border-t" style={{ borderColor: 'var(--brutalist-border)' }}>
            <p className="text-center text-xs tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
              Already registered?{' '}
              <a href="/login" style={{ color: 'var(--brutalist-accent)' }}>
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// useSearchParams() needs a Suspense boundary or static prerender of /register bails out.
export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}

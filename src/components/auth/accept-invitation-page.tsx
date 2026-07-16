import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { ApiError } from "@/app/api/client";
import { authStore } from "@/app/auth/auth-store";
import { useAcceptInvitation } from "@/app/hooks/use-auth";
import { Button, Card, Input, Logo, colors, status } from "@/ui-elements";
import { AuthBackdrop, AuthEye } from "./auth-backdrop";

export function AcceptInvitationPage() {
  const [searchParams] = useSearchParams();
  const acceptInvitation = useAcceptInvitation();
  const token = searchParams.get("token") ?? "";
  const [form, setForm] = useState({ email: "", firstName: "", lastName: "", password: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    if (acceptInvitation.error) {
      setError(
        acceptInvitation.error instanceof ApiError ? acceptInvitation.error.message : "Unable to accept invitation",
      );
    }
  }, [acceptInvitation.error]);

  if (authStore.isAuthenticated()) return <Navigate to="/" replace />;

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!token) {
      setError("This invitation link is incomplete");
      return;
    }
    acceptInvitation.mutate({ ...form, token });
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center px-4 py-10 overflow-hidden"
      style={{ backgroundColor: colors.grid }}
    >
      <AuthBackdrop />
      <Card className="relative z-10 w-full max-w-md">
        <AuthEye />
        <div
          className="flex items-center justify-between px-6 h-16 border-b-2"
          style={{ backgroundColor: colors.grid, borderColor: colors.border }}
        >
          <div className="flex items-center gap-2">
            <Logo size={26} />
            <span className="text-lg font-bold tracking-widest" style={{ color: colors.fg }}>
              AERYTH
            </span>
          </div>
          <span className="text-xs font-bold tracking-widest" style={{ color: colors.muted }}>
            [ INVITATION ]
          </span>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: colors.fg }}>
              Join Organization
            </h1>
            <p className="text-xs tracking-widest mt-2" style={{ color: colors.muted }}>
              Set up your member account
            </p>
          </div>
          {error && (
            <div
              className="px-4 py-3 text-xs font-bold tracking-widest border-2"
              style={{ backgroundColor: "rgba(139,91,91,0.1)", borderColor: status.danger, color: status.danger }}
            >
              ▸ {error.toUpperCase()}
            </div>
          )}
          <form onSubmit={submit} className="space-y-4">
            <Input
              id="email"
              label="Email"
              type="email"
              value={form.email}
              onChange={set("email")}
              required
              autoComplete="email"
              placeholder="you@example.com"
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                id="firstName"
                label="First name"
                value={form.firstName}
                onChange={set("firstName")}
                required
                autoComplete="given-name"
              />
              <Input
                id="lastName"
                label="Last name"
                value={form.lastName}
                onChange={set("lastName")}
                required
                autoComplete="family-name"
              />
            </div>
            <Input
              id="password"
              label="Password"
              type="password"
              value={form.password}
              onChange={set("password")}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="••••••••"
            />
            <Button type="submit" size="lg" disabled={acceptInvitation.isPending || !token}>
              {acceptInvitation.isPending ? "CREATING..." : "ACCEPT INVITATION ▸"}
            </Button>
          </form>
          <div className="pt-4 border-t" style={{ borderColor: colors.border }}>
            <p className="text-center text-xs tracking-widest" style={{ color: colors.muted }}>
              Already have an account?{" "}
              <Link to="/login" style={{ color: colors.accent }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

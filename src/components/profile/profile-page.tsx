import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  User,
  Mail,
  Building2,
  IdCard,
  Briefcase,
  ShieldCheck,
  Calendar,
  Save,
  RotateCcw,
  Pencil,
  X,
  Loader2,
  Check,
} from 'lucide-react';
import { useProfile, useUpdateProfile } from '@/app/hooks/use-profile';
import type { Profile, UpdateProfileInput } from '@/app/api/profile';
import { grid, field, accentBtn, ghostBtn, DANGER, OK } from '@/ui-elements/brutalist';
import { Card } from '@/ui-elements';
import { useIntl } from 'react-intl';

const FG = 'var(--brutalist-fg)';
const MUTED = 'var(--brutalist-muted)';
const ACCENT = 'var(--brutalist-accent)';

type FormState = {
  firstName: string;
  lastName: string;
  employeeId: string;
  department: string;
  position: string;
};

const toForm = (p: Profile): FormState => ({
  firstName: p.firstName ?? '',
  lastName: p.lastName ?? '',
  employeeId: p.employeeId ?? '',
  department: p.department ?? '',
  position: p.position ?? '',
});

export function ProfilePage() {
  const intl = useIntl();
  const { data: profile, isLoading, isError, error } = useProfile();
  const update = useUpdateProfile();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<FormState>({
    firstName: '',
    lastName: '',
    employeeId: '',
    department: '',
    position: '',
  });

  // Seed the form whenever fresh profile data arrives (and we're not mid-edit).
  useEffect(() => {
    if (profile && !editing) setForm(toForm(profile));
  }, [profile, editing]);

  const initials = useMemo(() => {
    const f = (profile?.firstName ?? '').trim();
    const l = (profile?.lastName ?? '').trim();
    const ini = `${f[0] ?? ''}${l[0] ?? ''}`.toUpperCase();
    return ini || (profile?.email?.[0]?.toUpperCase() ?? '?');
  }, [profile]);

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((s) => ({ ...s, [k]: e.target.value }));

  const startEdit = () => {
    if (profile) setForm(toForm(profile));
    update.reset();
    setEditing(true);
  };

  const cancelEdit = () => {
    if (profile) setForm(toForm(profile));
    update.reset();
    setEditing(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    // Send only changed fields (PATCH semantics); trim, treat blanks as cleared.
    const original = toForm(profile);
    const patch: UpdateProfileInput = {};
    (Object.keys(form) as (keyof FormState)[]).forEach((k) => {
      const v = form[k].trim();
      if (v !== original[k]) patch[k] = v;
    });
    if (Object.keys(patch).length === 0) {
      setEditing(false);
      return;
    }
    await update.mutateAsync(patch);
    setEditing(false);
  };

  const fullName =
    profile && (profile.firstName || profile.lastName)
      ? `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim()
      : intl.formatMessage({ defaultMessage: 'Unnamed user' });
  const roleLabel =
    profile?.role === 'user'
      ? intl.formatMessage({ defaultMessage: 'USER' })
      : profile?.role === 'admin'
        ? intl.formatMessage({ defaultMessage: 'ADMIN' })
        : 'DPO';

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* HEADER */}
      <div className="flex items-center gap-3">
        <User className="h-7 w-7" style={{ color: ACCENT }} />
        <div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: FG }}>
            {intl.formatMessage({ defaultMessage: 'Profile' })}
          </h1>
          <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
            {intl.formatMessage({ defaultMessage: 'Your account details & identity used to attribute AI usage' })}
          </p>
        </div>
      </div>

      {isLoading ? (
        <Card className="p-10 space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
          ))}
        </Card>
      ) : isError || !profile ? (
        <Card className="p-10 text-center text-xs font-bold tracking-widest" style={{ color: DANGER }}>
          {intl.formatMessage(
            { defaultMessage: 'COULD NOT LOAD PROFILE — {error}' },
            {
              error:
                (error as Error)?.message?.toUpperCase() ?? intl.formatMessage({ defaultMessage: 'UNKNOWN ERROR' }),
            },
          )}
        </Card>
      ) : (
        <>
          {/* IDENTITY CARD */}
          <Card>
            <div className="p-5 border-b-2 flex items-center justify-between gap-4" style={grid}>
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className="h-14 w-14 border-2 flex items-center justify-center text-lg font-bold shrink-0"
                  style={{ borderColor: ACCENT, color: ACCENT, backgroundColor: 'var(--brutalist-bg)' }}
                >
                  {initials}
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold tracking-tight truncate" style={{ color: FG }}>
                    {fullName}
                  </h2>
                  <p className="text-xs tracking-widest truncate" style={{ color: MUTED }}>
                    {profile.email}
                  </p>
                </div>
              </div>
              <span
                className="text-9px font-bold tracking-widest px-2 py-1 border shrink-0 flex items-center gap-1"
                style={{ color: ACCENT, borderColor: ACCENT }}
              >
                <ShieldCheck className="h-3 w-3" /> {roleLabel}
              </span>
            </div>

            {/* READ-ONLY META */}
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <ReadField icon={Mail} label={intl.formatMessage({ defaultMessage: 'EMAIL' })} value={profile.email} />
              <ReadField
                icon={IdCard}
                label={intl.formatMessage({ defaultMessage: 'USER ID' })}
                value={profile.id}
                mono
              />
              <ReadField
                icon={Building2}
                label={intl.formatMessage({ defaultMessage: 'ORGANIZATION' })}
                value={profile.orgId ?? '—'}
                mono
              />
              <ReadField
                icon={Calendar}
                label={intl.formatMessage({ defaultMessage: 'MEMBER SINCE' })}
                value={intl.formatDate(profile.createdAt, { year: 'numeric', month: 'short', day: 'numeric' })}
              />
            </div>
          </Card>

          {/* EDITABLE DETAILS */}
          <Card>
            <div className="p-5 border-b-2 flex items-center justify-between" style={grid}>
              <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
                {intl.formatMessage({ defaultMessage: 'DETAILS' })}
              </h2>
              {!editing ? (
                <button
                  onClick={startEdit}
                  className="flex items-center gap-2 px-3 py-2 text-9px font-bold tracking-widest border-2"
                  style={ghostBtn}
                >
                  <Pencil className="h-3.5 w-3.5" /> {intl.formatMessage({ defaultMessage: 'EDIT' })}
                </button>
              ) : (
                <button
                  onClick={cancelEdit}
                  className="flex items-center gap-2 px-3 py-2 text-9px font-bold tracking-widest border-2"
                  style={ghostBtn}
                >
                  <X className="h-3.5 w-3.5" /> {intl.formatMessage({ defaultMessage: 'CANCEL' })}
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <EditField
                  label={intl.formatMessage({ defaultMessage: 'First name' })}
                  icon={User}
                  value={form.firstName}
                  onChange={set('firstName')}
                  editing={editing}
                  placeholder="—"
                  maxLength={50}
                />
                <EditField
                  label={intl.formatMessage({ defaultMessage: 'Last name' })}
                  icon={User}
                  value={form.lastName}
                  onChange={set('lastName')}
                  editing={editing}
                  placeholder="—"
                  maxLength={50}
                />
                <EditField
                  label={intl.formatMessage({ defaultMessage: 'Employee ID' })}
                  icon={IdCard}
                  value={form.employeeId}
                  onChange={set('employeeId')}
                  editing={editing}
                  placeholder="EMP-00000"
                  maxLength={100}
                />
                <EditField
                  label={intl.formatMessage({ defaultMessage: 'Department' })}
                  icon={Building2}
                  value={form.department}
                  onChange={set('department')}
                  editing={editing}
                  placeholder={intl.formatMessage({ defaultMessage: 'Engineering' })}
                  maxLength={100}
                />
                <EditField
                  label={intl.formatMessage({ defaultMessage: 'Position' })}
                  icon={Briefcase}
                  value={form.position}
                  onChange={set('position')}
                  editing={editing}
                  placeholder={intl.formatMessage({ defaultMessage: 'Senior Engineer' })}
                  maxLength={100}
                />
              </div>

              {update.isError && (
                <div
                  className="px-4 py-3 text-9px font-bold tracking-widest border-2"
                  style={{ borderColor: DANGER, color: DANGER, backgroundColor: 'var(--brutalist-grid)' }}
                >
                  ▸ {(update.error as Error).message.toUpperCase()}
                </div>
              )}
              {update.isSuccess && !editing && (
                <div
                  className="px-4 py-3 text-9px font-bold tracking-widest border-2 flex items-center gap-2"
                  style={{ borderColor: OK, color: OK, backgroundColor: 'var(--brutalist-grid)' }}
                >
                  <Check className="h-3.5 w-3.5" /> {intl.formatMessage({ defaultMessage: 'PROFILE UPDATED' })}
                </div>
              )}

              {editing && (
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={update.isPending}
                    className="flex items-center gap-2 px-6 py-3 text-xs font-bold tracking-widest border-2 disabled:opacity-50"
                    style={accentBtn}
                  >
                    {update.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {update.isPending
                      ? intl.formatMessage({ defaultMessage: 'SAVING…' })
                      : intl.formatMessage({ defaultMessage: 'SAVE CHANGES' })}
                  </button>
                  <button
                    type="button"
                    onClick={() => profile && setForm(toForm(profile))}
                    className="flex items-center gap-2 px-4 py-3 text-9px font-bold tracking-widest border-2"
                    style={ghostBtn}
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> {intl.formatMessage({ defaultMessage: 'RESET' })}
                  </button>
                </div>
              )}
            </form>
          </Card>
        </>
      )}
    </div>
  );
}

function ReadField({
  icon: Icon,
  label,
  value,
  mono,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="p-5 border-b sm:[&:nth-child(odd)]:border-r" style={{ borderColor: 'var(--brutalist-border)' }}>
      <div className="flex items-center gap-2 text-9px font-bold tracking-widest mb-1.5" style={{ color: MUTED }}>
        <Icon className="h-3 w-3" /> {label}
      </div>
      <div className={`text-sm break-all ${mono ? 'font-mono' : ''}`} style={{ color: FG }}>
        {value}
      </div>
    </div>
  );
}

function EditField({
  label,
  icon: Icon,
  value,
  onChange,
  editing,
  placeholder,
  maxLength,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  editing: boolean;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-9px font-bold tracking-widest" style={{ color: MUTED }}>
        <Icon className="h-3 w-3" /> {label}
      </label>
      {editing ? (
        <input
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          maxLength={maxLength}
          className="w-full px-3 py-2 border-2 focus:outline-none text-sm"
          style={field}
        />
      ) : (
        <div
          className="px-3 py-2 border-2 text-sm"
          style={{
            ...field,
            borderColor: 'transparent',
            backgroundColor: 'var(--brutalist-grid)',
            color: value ? FG : MUTED,
          }}
        >
          {value || placeholder || '—'}
        </div>
      )}
    </div>
  );
}

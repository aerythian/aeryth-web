import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Copy,
  Key,
  Loader2,
  Terminal,
  ShieldCheck,
  CircleDot,
  CheckCircle2,
  FolderKanban,
} from 'lucide-react';
import { authStore } from '@/app/auth/auth-store';
import { analyticsService } from '@/app/api/analytics';
import { workspaceService, type MintedIngestKey, type Workspace } from '@/app/api/workspace';
import { AerythLogo } from '@/ui-elements/common/aeryth-logo';
import { Badge, Button, Card, Input } from '@/ui-elements';
import { grid, field, accentBtn, DANGER, OK } from '@/ui-elements/brutalist';
import { useIntl } from 'react-intl';
import { LocaleToggle } from '@/app/i18n/locale-toggle';

type Step = 0 | 1 | 2 | 3;
const sampleSetupCommand = 'echo "aeryth_demo-preview" | aeryth setup';

export function OnboardingPage() {
  const intl = useIntl();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const replay = params.get('replay') === '1';
  const [step, setStep] = useState<Step>(0);

  // Auth gate — onboarding is for a logged-in user.
  useEffect(() => {
    if (!authStore.isAuthenticated()) navigate('/login?redirect=%2Fonboarding', { replace: true });
  }, [navigate]);

  // Step 1 — workspace
  const [wsName, setWsName] = useState('');
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Prefill a sensible default workspace name from the user, and skip step 1 if
  // a workspace already exists (returning user landing here by accident).
  useEffect(() => {
    const u = authStore.getUser();
    if (u?.email) setWsName(`${u.email.split('@')[0]}-workspace`);
    if (replay) return;
    void workspaceService
      .listWorkspaces()
      .then((ws) => {
        if (ws.length > 0) {
          setWorkspace(ws[0]);
          setStep(1);
        }
      })
      .catch(() => {});
  }, [replay]);

  const createWorkspace = async (e: FormEvent) => {
    e.preventDefault();
    const name = wsName.trim();
    if (!name) return;
    if (replay) {
      setStep(1);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const ws = await workspaceService.createWorkspace(name);
      workspaceService.setCurrentWorkspaceId(ws.id);
      setWorkspace(ws);
      setStep(1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : intl.formatMessage({ defaultMessage: 'Could not create workspace' }),
      );
    } finally {
      setBusy(false);
    }
  };

  // Step 2 — register device (generate ingestion key)
  const [minted, setMinted] = useState<MintedIngestKey | null>(null);
  const demoKey = minted?.demo === true;
  const previewConnection = replay || demoKey;

  const registerDevice = async (e: FormEvent) => {
    e.preventDefault();
    if (replay) {
      setStep(2);
      return;
    }
    if (!workspace) return;
    setBusy(true);
    setError('');
    try {
      // Attribute the key to the current user if they exist as a member, else machine key.
      const me = authStore.getUser();
      let memberId: string | null = null;
      try {
        const members = await workspaceService.listMembers();
        memberId = members.find((m) => m.email === me?.email)?.id ?? null;
      } catch {
        /* members optional — fall back to machine key */
      }
      const k = await workspaceService.createKey(
        workspace.id,
        intl.formatMessage({ defaultMessage: 'This machine' }),
        memberId,
      );
      setMinted(k);
      setStep(2);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : intl.formatMessage({ defaultMessage: 'Could not register this device' }),
      );
    } finally {
      setBusy(false);
    }
  };

  // Step 3 — poll for the first event → "connected".
  // Account-scoped signal (analytics summary), NOT workspace status: onboarding
  // events attribute via the bound key/IP to the org, and the owner member is not
  // assigned to a workspace (member.workspaceId IS NULL), so the per-workspace
  // eventCount stays 0. The account-level eventCount is the right "first call landed"
  // signal. Preview connections skip polling so seeded traffic cannot advance the wizard.
  useEffect(() => {
    if (step !== 2 || previewConnection) return;
    let alive = true;
    const tick = async () => {
      try {
        const s = await analyticsService.getSummary();
        // Fresh onboarding org starts at 0 events → the first captured call (any
        // event attributed to this account) flips us to "connected". We intentionally
        // do NOT baseline-then-wait-for-increment: events can land between key
        // generation and the first poll, which would leave the screen stuck forever.
        if (alive && s.eventCount > 0) setStep(3);
      } catch {
        /* keep polling */
      }
    };
    const id = setInterval(tick, 3000);
    void tick();
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [step, previewConnection]);

  return (
    <div
      className="relative min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden"
      style={{ backgroundColor: 'var(--brutalist-grid)' }}
    >
      <div className="relative z-10 w-full max-w-2xl space-y-6">
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AerythLogo size={26} />
            <span className="text-lg font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
              AERYTH
            </span>
          </div>
          <div className="flex items-center gap-3">
            <LocaleToggle />
            {replay && <Badge>{intl.formatMessage({ defaultMessage: 'Demo replay' })}</Badge>}
            {demoKey && <Badge>{intl.formatMessage({ defaultMessage: 'Simulation' })}</Badge>}
            <span className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
              {intl.formatMessage({ defaultMessage: '[ ONBOARDING ]' })}
            </span>
          </div>
        </div>

        {/* STEP RAIL */}
        <Stepper current={step} />

        {/* PANEL */}
        <Card>
          {step === 0 && (
            <StepShell
              icon={<FolderKanban className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />}
              title={intl.formatMessage({ defaultMessage: 'CREATE YOUR FIRST WORKSPACE' })}
              subtitle={intl.formatMessage({
                defaultMessage: 'A workspace isolates one project / team. You can add more later.',
              })}
            >
              <form onSubmit={createWorkspace} className="space-y-4">
                <Input
                  id="onboarding-workspace"
                  label={intl.formatMessage({ defaultMessage: 'Workspace name' })}
                  value={wsName}
                  onChange={(e) => setWsName(e.target.value)}
                  required
                  placeholder="acme-prod"
                />
                {error && <ErrorBox msg={error} />}
                <Button type="submit" size="lg" disabled={busy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                  {busy
                    ? intl.formatMessage({ defaultMessage: 'CREATING...' })
                    : intl.formatMessage({ defaultMessage: 'CREATE & CONTINUE ▸' })}
                </Button>
              </form>
            </StepShell>
          )}

          {step === 1 && (
            <StepShell
              icon={<Key className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />}
              title={intl.formatMessage({ defaultMessage: 'REGISTER THIS DEVICE' })}
              subtitle={intl.formatMessage({
                defaultMessage:
                  'Generate a key for this machine. It identifies whose usage the relay reports, and nothing else.',
              })}
            >
              <form onSubmit={registerDevice} className="space-y-4">
                <p className="text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
                  {intl.formatMessage({
                    defaultMessage:
                      'Nothing to paste. Your provider API keys stay on your machine — the relay forwards them untouched and never sees this key alongside them.',
                  })}
                </p>
                {error && <ErrorBox msg={error} />}
                <Button type="submit" size="lg" disabled={busy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Key className="h-4 w-4" />}
                  {busy
                    ? intl.formatMessage({ defaultMessage: 'REGISTERING...' })
                    : intl.formatMessage({ defaultMessage: 'REGISTER DEVICE ▸' })}
                </Button>
              </form>
            </StepShell>
          )}

          {step === 2 && (replay || minted) && (
            <StepShell
              icon={<ShieldCheck className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />}
              title={intl.formatMessage({ defaultMessage: 'CONNECT THIS MACHINE' })}
              subtitle={demoKey
                ? intl.formatMessage({ defaultMessage: 'Run the command through the local demo proxy or simulate a request below.' })
                : intl.formatMessage({
                    defaultMessage: 'Two commands in a terminal on that machine. The second one does the rest by itself.',
                  })}
            >
              {demoKey ? (
                <CommandBlock
                  label={intl.formatMessage({ defaultMessage: 'Send a sample request' })}
                  command={minted.setupCommand}
                  accent
                />
              ) : (
                <ConnectBlock command={replay ? sampleSetupCommand : (minted?.setupCommand ?? '')} replay={replay} />
              )}
              {previewConnection ? (
                <Button type="button" className="mt-5" onClick={() => setStep(3)}>
                  {intl.formatMessage({ defaultMessage: 'Simulate first LLM call' })}
                </Button>
              ) : (
                <div
                  className="mt-5 flex items-center gap-2 text-9px font-bold tracking-widest"
                  style={{ color: 'var(--brutalist-muted)' }}
                >
                  <Loader2 className="h-3.5 w-3.5 animate-spin" style={{ color: 'var(--brutalist-accent)' }} />
                  {intl.formatMessage({ defaultMessage: 'WAITING FOR YOUR FIRST LLM CALL…' })}
                </div>
              )}
              <button
                onClick={() => navigate('/')}
                className="mt-4 text-9px font-bold tracking-widest"
                style={{ color: 'var(--brutalist-muted)' }}
              >
                {intl.formatMessage({ defaultMessage: '▸ SKIP — GO TO DASHBOARD' })}
              </button>
            </StepShell>
          )}

          {step === 3 && (
            <StepShell
              icon={<CheckCircle2 className="h-5 w-5" style={{ color: OK }} />}
              title={
                previewConnection
                  ? intl.formatMessage({ defaultMessage: 'Connection preview complete' })
                  : intl.formatMessage({ defaultMessage: "YOU'RE CONNECTED" })
              }
              subtitle={
                previewConnection
                  ? intl.formatMessage({ defaultMessage: 'The sample CLI request reached the end of onboarding.' })
                  : intl.formatMessage({
                      defaultMessage: 'Your first LLM call landed. Aeryth is now tracking your usage.',
                    })
              }
            >
              <div
                className="flex items-center gap-2 px-3 py-3 border-2 text-xs font-bold tracking-widest mb-4"
                style={{ borderColor: OK, color: OK, backgroundColor: 'var(--brutalist-bg)' }}
              >
                <CheckCircle2 className="h-4 w-4" />
                {previewConnection
                  ? intl.formatMessage({ defaultMessage: 'Sample request received' })
                  : intl.formatMessage({ defaultMessage: 'DEVICE CONNECTED — EVENTS FLOWING' })}
              </div>
              <Button size="lg" onClick={() => navigate('/')}>
                <ArrowRight className="h-4 w-4" />
                {intl.formatMessage({ defaultMessage: 'GO TO DASHBOARD ▸' })}
              </Button>
            </StepShell>
          )}
        </Card>
      </div>
    </div>
  );
}

function Stepper({ current }: { current: Step }) {
  const intl = useIntl();
  const steps = [
    intl.formatMessage({ defaultMessage: 'WORKSPACE' }),
    intl.formatMessage({ defaultMessage: 'REGISTER DEVICE' }),
    intl.formatMessage({ defaultMessage: 'CONNECT' }),
    intl.formatMessage({ defaultMessage: 'DONE' }),
  ];
  return (
    <div className="flex items-center gap-2">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={label} className="flex items-center gap-2 flex-1">
            <div
              className="flex items-center gap-2 px-3 py-2 border-2 flex-1"
              style={{
                borderColor: active || done ? 'var(--brutalist-accent)' : 'var(--brutalist-border)',
                backgroundColor: active ? 'var(--brutalist-bg)' : 'var(--brutalist-grid)',
              }}
            >
              {done ? (
                <Check className="h-3.5 w-3.5" style={{ color: OK }} />
              ) : (
                <CircleDot
                  className="h-3.5 w-3.5"
                  style={{ color: active ? 'var(--brutalist-accent)' : 'var(--brutalist-muted)' }}
                />
              )}
              <span
                className="text-9px font-bold tracking-widest"
                style={{ color: active ? 'var(--brutalist-fg)' : 'var(--brutalist-muted)' }}
              >
                {label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StepShell({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
        {icon}
        <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
          {title}
        </h2>
      </div>
      <div className="p-5">
        <p className="text-9px tracking-widest mb-5" style={{ color: 'var(--brutalist-muted)' }}>
          {subtitle}
        </p>
        {children}
      </div>
    </>
  );
}

function ErrorBox({ msg }: { msg: string }) {
  return (
    <div
      className="px-3 py-2 text-xs font-bold tracking-widest border-2"
      style={{ backgroundColor: 'rgba(139,91,91,0.1)', borderColor: DANGER, color: DANGER }}
    >
      ▸ {msg.toUpperCase()}
    </div>
  );
}

/** One labelled, copyable command line. */
function CommandBlock({ label, command, accent }: { label: string; command: string; accent?: boolean }) {
  const intl = useIntl();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <Terminal className="h-4 w-4" style={{ color: 'var(--brutalist-muted)' }} />
        <span className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          {label}
        </span>
      </div>
      <div className="flex items-stretch gap-2">
        <code
          className="flex-1 px-3 py-3 border-2 text-xs font-mono break-all"
          style={{ ...field, color: 'var(--brutalist-fg)', whiteSpace: 'pre-wrap' }}
        >
          {command}
        </code>
        <button
          type="button"
          onClick={copy}
          className="px-4 border-2 text-xs font-bold tracking-widest flex items-center gap-2"
          style={accent ? accentBtn : field}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? intl.formatMessage({ defaultMessage: 'COPIED' }) : intl.formatMessage({ defaultMessage: 'COPY' })}
        </button>
      </div>
    </div>
  );
}

/**
 * The two commands that connect a machine. Installing the relay comes first and is the same
 * everywhere; the second line carries the token, which is what actually ties this machine to
 * the workspace — hence the accent and the warning under it.
 */
function ConnectBlock({ command, replay }: { command: string; replay: boolean }) {
  const intl = useIntl();
  return (
    <div className="space-y-5">
      <CommandBlock
        label={intl.formatMessage({ defaultMessage: '1 — INSTALL THE RELAY (SKIP IF ALREADY DONE)' })}
        command="cargo install aeryth-proxy"
      />
      <div>
        <CommandBlock
          label={intl.formatMessage({
            defaultMessage: '2 — CONNECT THIS MACHINE (CONFIGURES YOUR AI TOOLS AND STARTS THE RELAY)',
          })}
          command={command}
          accent
        />
        <p className="text-9px tracking-widest mt-2" style={{ color: DANGER }}>
          {replay
            ? intl.formatMessage({ defaultMessage: 'Sample token for this replay.' })
            : intl.formatMessage({ defaultMessage: '⚠ THE SECRET IS SHOWN ONCE — COPY IT NOW.' })}
        </p>
      </div>
    </div>
  );
}

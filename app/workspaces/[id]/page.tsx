"use client";

import { FormEvent, use, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Key,
  Plus,
  Copy,
  Check,
  Trash2,
  ShieldCheck,
  Terminal,
  CircleDot,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertTriangle,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import {
  useWorkspace,
  useIngestKeys,
  useCreateIngestKey,
  useRevokeIngestKey,
  useMembers,
} from "@/lib/hooks/use-workspace";
import type { IngestKeyView, MintedIngestKey } from "@/lib/services/workspace.service";
import { HierarchyBanner } from "@/components/org/hierarchy-banner";
import { card, grid, field, accentBtn, DANGER, OK } from "@/lib/brutalist";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function WorkspaceDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const { data: ws, isLoading: wsLoading } = useWorkspace(id);
  const { data: keys, isLoading: keysLoading } = useIngestKeys(id);
  const { data: members } = useMembers();
  const createKey = useCreateIngestKey(id);
  const revokeKey = useRevokeIngestKey(id);

  const [label, setLabel] = useState("");
  const [memberId, setMemberId] = useState("");
  const [openRouterKey, setOpenRouterKey] = useState("");
  const [minted, setMinted] = useState<MintedIngestKey | null>(null);
  const [showSecret, setShowSecret] = useState(false);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    const k = await createKey.mutateAsync({
      label: label.trim(),
      memberId: memberId || null,
      openRouterKey: openRouterKey.trim() || null,
    });
    setMinted(k);
    setShowSecret(false);
    setLabel("");
    setMemberId("");
    setOpenRouterKey("");
  };

  if (!wsLoading && !ws) {
    return (
      <AppLayout>
        <div className="max-w-3xl mx-auto text-center py-16">
          <h1 className="text-2xl font-bold" style={{ color: "var(--brutalist-fg)" }}>
            WORKSPACE NOT FOUND
          </h1>
          <Link href="/workspaces" className="inline-block mt-4 text-xs font-bold tracking-widest" style={{ color: "var(--brutalist-accent)" }}>
            ▸ BACK TO WORKSPACES
          </Link>
        </div>
      </AppLayout>
    );
  }

  const connected = ws?.status === "connected";
  const activeKeys = (keys ?? []).filter((k) => !k.revokedAt);

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* BREADCRUMB + HEADER */}
        <div>
          <Link
            href="/workspaces"
            className="inline-flex items-center gap-1 text-9px font-bold tracking-widest mb-3"
            style={{ color: "var(--brutalist-muted)" }}
          >
            <ArrowLeft className="h-3 w-3" />
            WORKSPACES
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="h-10 w-10 border-2 flex items-center justify-center font-bold"
                style={{ borderColor: "var(--brutalist-accent)", color: "var(--brutalist-accent)" }}
              >
                ◆
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--brutalist-fg)" }}>
                  {ws?.name ?? "…"}
                </h1>
                <p className="text-9px tracking-widest mt-1 font-mono" style={{ color: "var(--brutalist-muted)" }}>
                  {id}
                </p>
              </div>
            </div>
            <div
              className="flex items-center gap-2 px-3 py-2 border-2 text-9px font-bold tracking-widest"
              style={{
                borderColor: connected ? OK : "var(--brutalist-border)",
                color: connected ? OK : "var(--brutalist-muted)",
                backgroundColor: "var(--brutalist-bg)",
              }}
            >
              {connected ? <CheckCircle2 className="h-3.5 w-3.5" /> : <CircleDot className="h-3.5 w-3.5" />}
              {connected ? "CONNECTED" : "WAITING FOR FIRST EVENT"}
            </div>
          </div>
        </div>

        {/* HIERARCHY */}
        <HierarchyBanner highlight="key" />

        {/* ONE-TIME SECRET + INSTALL COMMAND (storyline step 3) */}
        {minted && (
          <MintedKeyPanel
            minted={minted}
            showSecret={showSecret}
            onToggle={() => setShowSecret((v) => !v)}
            onDismiss={() => setMinted(null)}
          />
        )}

        {/* GENERATE KEY */}
        <div className="border-2" style={card}>
          <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
            <Plus className="h-5 w-5" style={{ color: "var(--brutalist-accent)" }} />
            <h2 className="text-sm font-bold tracking-widest" style={{ color: "var(--brutalist-fg)" }}>
              CONNECT A MACHINE — GENERATE INGESTION KEY
            </h2>
          </div>
          <form onSubmit={handleGenerate} className="p-5 space-y-4">
            <p className="text-9px tracking-widest" style={{ color: "var(--brutalist-muted)" }}>
              The local proxy forwards real LLM traffic. Paste your OpenRouter key (sk-or-…) so calls reach OpenRouter and usage gets attributed. Leave blank to auto-provision one (needs OPENROUTER_PROVISIONING_KEY).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold tracking-widest" style={{ color: "var(--brutalist-muted)" }}>
                  Label
                </label>
                <input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Laptop — Alice"
                  className="w-full px-3 py-2 border-2 focus:outline-none"
                  style={field}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold tracking-widest" style={{ color: "var(--brutalist-muted)" }}>
                  Attribute to member (optional)
                </label>
                <select
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  className="w-full px-3 py-2 border-2 focus:outline-none"
                  style={field}
                >
                  <option value="">— Unattributed (machine) —</option>
                  {(members ?? []).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.email}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold tracking-widest" style={{ color: "var(--brutalist-muted)" }}>
                OpenRouter key (optional)
              </label>
              <input
                value={openRouterKey}
                onChange={(e) => setOpenRouterKey(e.target.value)}
                placeholder="sk-or-v1-…"
                type="password"
                className="w-full px-3 py-2 border-2 focus:outline-none font-mono"
                style={field}
              />
            </div>
            {createKey.isError && (
              <div
                className="px-3 py-2 text-xs font-bold tracking-widest border-2 flex items-start gap-2"
                style={{ backgroundColor: "rgba(139,91,91,0.1)", borderColor: DANGER, color: DANGER }}
              >
                <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>{(createKey.error as Error).message.toUpperCase()}</span>
              </div>
            )}
            <button
              type="submit"
              disabled={createKey.isPending}
              className="w-full py-3 text-xs font-bold tracking-widest border-2 flex items-center justify-center gap-2 disabled:opacity-50"
              style={accentBtn}
            >
              <Key className="h-4 w-4" />
              {createKey.isPending ? "GENERATING..." : "GENERATE KEY ▸"}
            </button>
          </form>
        </div>

        {/* KEY LIST */}
        <div className="border-2" style={card}>
          <div className="p-5 border-b-2" style={grid}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: "var(--brutalist-fg)" }}>
              INGESTION KEYS {keys ? `[ ${activeKeys.length} ACTIVE / ${keys.length} TOTAL ]` : ""}
            </h2>
          </div>
          {keysLoading ? (
            <div className="p-5 space-y-3">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="h-12 animate-pulse" style={{ backgroundColor: "var(--brutalist-grid)" }} />
              ))}
            </div>
          ) : !keys || keys.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-xs font-bold tracking-widest" style={{ color: "var(--brutalist-muted)" }}>
                NO KEYS YET — GENERATE ONE TO CONNECT A MACHINE
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ backgroundColor: "var(--brutalist-grid)" }}>
                    {["Label", "Key ID", "Member", "Status", "Created", ""].map((h) => (
                      <th
                        key={h}
                        style={{
                          padding: "0.75rem 1rem",
                          textAlign: h === "" ? "right" : "left",
                          fontSize: "11px",
                          fontWeight: 700,
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          color: "var(--brutalist-fg)",
                          borderBottom: "2px solid var(--brutalist-accent)",
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {keys.map((k, idx) => (
                    <KeyRow
                      key={k.id}
                      k={k}
                      members={members ?? []}
                      striped={idx % 2 === 0}
                      onRevoke={() => revokeKey.mutate(k.id)}
                      revoking={revokeKey.isPending}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

function MintedKeyPanel({
  minted,
  showSecret,
  onToggle,
  onDismiss,
}: {
  minted: MintedIngestKey;
  showSecret: boolean;
  onToggle: () => void;
  onDismiss: () => void;
}) {
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);

  const envCommand = `source scripts/proxy-env.sh ${minted.secret}`;

  const copy = async (text: string, which: "cmd" | "secret" | "env") => {
    await navigator.clipboard.writeText(text);
    if (which === "cmd") {
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 2000);
    } else if (which === "env") {
      setCopiedEnv(true);
      setTimeout(() => setCopiedEnv(false), 2000);
    } else {
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    }
  };

  return (
    <div className="border-2 p-6 space-y-5" style={{ ...card, borderColor: "var(--brutalist-accent)" }}>
      <div>
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="h-5 w-5" style={{ color: "var(--brutalist-accent)" }} />
          <h2 className="text-sm font-bold tracking-widest" style={{ color: "var(--brutalist-fg)" }}>
            KEY CREATED — COPY IT NOW
          </h2>
        </div>
        <p className="text-9px tracking-widest" style={{ color: DANGER }}>
          ⚠ THE SECRET IS SHOWN ONCE AND CANNOT BE RETRIEVED AGAIN.
        </p>
      </div>

      {/* CONNECT ALL TRAFFIC — proxy-env.sh (Claude desktop, CLI, SDK…) */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Terminal className="h-4 w-4" style={{ color: "var(--brutalist-muted)" }} />
          <span className="text-9px font-bold tracking-widest" style={{ color: "var(--brutalist-muted)" }}>
            CONNECT THIS MACHINE — ROUTES &amp; IDENTIFIES ALL YOUR LLM TRAFFIC (CLAUDE DESKTOP, CLI…)
          </span>
        </div>
        <div className="flex items-stretch gap-2">
          <code
            className="flex-1 px-3 py-3 border-2 text-xs font-mono break-all"
            style={{ ...field, color: "var(--brutalist-fg)", whiteSpace: "pre-wrap" }}
          >
            {envCommand}
          </code>
          <button
            type="button"
            onClick={() => copy(envCommand, "env")}
            className="px-4 border-2 text-xs font-bold tracking-widest flex items-center gap-2"
            style={accentBtn}
          >
            {copiedEnv ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copiedEnv ? "COPIED" : "COPY"}
          </button>
        </div>
      </div>

      {/* INSTALL COMMAND — one-off test call through the proxy */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Terminal className="h-4 w-4" style={{ color: "var(--brutalist-muted)" }} />
          <span className="text-9px font-bold tracking-widest" style={{ color: "var(--brutalist-muted)" }}>
            OR — ONE-OFF TEST CALL THROUGH THE PROXY
          </span>
        </div>
        <div className="flex items-stretch gap-2">
          <code
            className="flex-1 px-3 py-3 border-2 text-xs font-mono break-all"
            style={{ ...field, color: "var(--brutalist-fg)", whiteSpace: "pre-wrap" }}
          >
            {minted.installCommand}
          </code>
          <button
            type="button"
            onClick={() => copy(minted.installCommand, "cmd")}
            className="px-4 border-2 text-xs font-bold tracking-widest flex items-center gap-2"
            style={field}
          >
            {copiedCmd ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copiedCmd ? "COPIED" : "COPY"}
          </button>
        </div>
      </div>

      {/* RAW SECRET (fallback) */}
      <div>
        <span className="text-9px font-bold tracking-widest block mb-2" style={{ color: "var(--brutalist-muted)" }}>
          OPENROUTER KEY (USED IN THE CALL ABOVE)
        </span>
        <div className="flex items-stretch gap-2">
          <code className="flex-1 px-3 py-2 border-2 text-xs font-mono break-all" style={{ ...field, color: "var(--brutalist-fg)" }}>
            {showSecret ? minted.secret : "•".repeat(40)}
          </code>
          <button
            type="button"
            onClick={onToggle}
            className="px-4 border-2 text-xs font-bold tracking-widest flex items-center gap-2"
            style={field}
          >
            {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showSecret ? "HIDE" : "SHOW"}
          </button>
          <button
            type="button"
            onClick={() => copy(minted.secret, "secret")}
            className="px-4 border-2 text-xs font-bold tracking-widest flex items-center gap-2"
            style={field}
          >
            {copiedSecret ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copiedSecret ? "COPIED" : "COPY"}
          </button>
        </div>
        <p className="text-9px tracking-widest mt-2 font-mono" style={{ color: "var(--brutalist-muted)" }}>
          URL: {minted.ingestUrl}
        </p>
      </div>

      <button onClick={onDismiss} className="text-9px font-bold tracking-widest" style={{ color: "var(--brutalist-muted)" }}>
        ▸ DISMISS (I&apos;VE SAVED IT)
      </button>
    </div>
  );
}

function KeyRow({
  k,
  members,
  striped,
  onRevoke,
  revoking,
}: {
  k: IngestKeyView;
  members: { id: string; email: string }[];
  striped: boolean;
  onRevoke: () => void;
  revoking: boolean;
}) {
  const revoked = !!k.revokedAt;
  const member = members.find((m) => m.id === k.memberId);
  const cell: React.CSSProperties = {
    padding: "0.75rem 1rem",
    fontSize: "13px",
    color: "var(--brutalist-fg)",
    borderBottom: "1px solid var(--brutalist-border)",
  };
  return (
    <tr style={{ backgroundColor: striped ? "var(--brutalist-grid)" : "var(--brutalist-bg)" }}>
      <td style={{ ...cell, fontWeight: 600 }}>{k.label}</td>
      <td style={{ ...cell, fontFamily: "monospace", fontSize: "11px", color: "var(--brutalist-muted)" }}>{k.id}</td>
      <td style={{ ...cell, fontSize: "12px" }}>{member ? member.email : "—"}</td>
      <td style={cell}>
        <span className="text-9px font-bold tracking-widest" style={{ color: revoked ? DANGER : OK }}>
          ■ {revoked ? "REVOKED" : "ACTIVE"}
        </span>
      </td>
      <td style={{ ...cell, color: "var(--brutalist-muted)", fontSize: "11px" }}>
        {new Date(k.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
      </td>
      <td style={{ ...cell, textAlign: "right" }}>
        {!revoked && (
          <button
            onClick={onRevoke}
            disabled={revoking}
            className="inline-flex items-center gap-1 px-2 py-1 border text-9px font-bold tracking-widest disabled:opacity-50"
            style={{ borderColor: DANGER, color: DANGER, backgroundColor: "transparent" }}
          >
            <Trash2 className="h-3 w-3" />
            REVOKE
          </button>
        )}
      </td>
    </tr>
  );
}

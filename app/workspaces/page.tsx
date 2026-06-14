"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FolderKanban, Plus, ChevronRight, CircleDot, CheckCircle2, AlertTriangle } from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { useWorkspaces, useCreateWorkspace } from "@/lib/hooks/use-workspace";
import { workspaceService, type Workspace } from "@/lib/services/workspace.service";
import { HierarchyBanner } from "@/components/org/hierarchy-banner";
import { card, grid, field, accentBtn, OK } from "@/lib/brutalist";

export default function WorkspacesPage() {
  const router = useRouter();
  const { data: workspaces, isLoading } = useWorkspaces();
  const create = useCreateWorkspace();
  const [name, setName] = useState("");

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const ws = await create.mutateAsync(trimmed);
    setName("");
    workspaceService.setCurrentWorkspaceId(ws.id);
    router.push(`/workspaces/${ws.id}`);
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* HEADER */}
        <div>
          <div className="flex items-center gap-3">
            <FolderKanban className="h-7 w-7" style={{ color: "var(--brutalist-accent)" }} />
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: "var(--brutalist-fg)" }}>
              Workspaces
            </h1>
          </div>
          <p className="text-xs tracking-widest mt-2" style={{ color: "var(--brutalist-muted)" }}>
            A workspace is an isolated team inside your organization
          </p>
        </div>

        {/* HIERARCHY */}
        <HierarchyBanner highlight="workspace" />

        {/* CREATE */}
        <div className="border-2" style={card}>
          <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
            <Plus className="h-5 w-5" style={{ color: "var(--brutalist-accent)" }} />
            <h2 className="text-sm font-bold tracking-widest" style={{ color: "var(--brutalist-fg)" }}>
              NEW WORKSPACE
            </h2>
          </div>
          <form onSubmit={handleCreate} className="p-5 flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="flex-1 space-y-2">
              <label className="block text-xs font-bold tracking-widest" style={{ color: "var(--brutalist-muted)" }}>
                Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="acme-prod"
                className="w-full px-3 py-2 border-2 focus:outline-none"
                style={field}
              />
            </div>
            <button
              type="submit"
              disabled={create.isPending}
              className="px-6 py-2 text-xs font-bold tracking-widest border-2 flex items-center justify-center gap-2 disabled:opacity-50"
              style={accentBtn}
            >
              <Plus className="h-4 w-4" />
              {create.isPending ? "CREATING..." : "CREATE WORKSPACE ▸"}
            </button>
          </form>
          {create.isError && (
            <div className="px-5 pb-5">
              <div
                className="px-3 py-2 text-xs font-bold tracking-widest border-2 flex items-start gap-2"
                style={{ backgroundColor: "rgba(139,91,91,0.1)", borderColor: "#8b5b5b", color: "#8b5b5b" }}
              >
                <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>{(create.error as Error).message.toUpperCase()}</span>
              </div>
            </div>
          )}
        </div>

        {/* LIST */}
        <div className="border-2" style={card}>
          <div className="p-5 border-b-2" style={grid}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: "var(--brutalist-fg)" }}>
              YOUR WORKSPACES {workspaces ? `[ ${workspaces.length} ]` : ""}
            </h2>
          </div>

          {isLoading ? (
            <div className="p-5 space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 animate-pulse" style={{ backgroundColor: "var(--brutalist-grid)" }} />
              ))}
            </div>
          ) : !workspaces || workspaces.length === 0 ? (
            <div className="p-12 text-center">
              <FolderKanban className="h-10 w-10 mx-auto mb-4" style={{ color: "var(--brutalist-border)" }} />
              <p className="text-xs font-bold tracking-widest" style={{ color: "var(--brutalist-muted)" }}>
                NO PROJECTS YET — CREATE ONE ABOVE TO START MONITORING
              </p>
            </div>
          ) : (
            <div>
              {workspaces.map((ws, idx) => (
                <WorkspaceRow key={ws.id} ws={ws} striped={idx % 2 === 0} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

function WorkspaceRow({ ws, striped }: { ws: Workspace; striped: boolean }) {
  const connected = ws.status === "connected";
  return (
    <Link
      href={`/workspaces/${ws.id}`}
      onClick={() => workspaceService.setCurrentWorkspaceId(ws.id)}
      className="flex items-center gap-4 px-5 py-4 border-b group transition-all hover:bg-[var(--brutalist-grid)]"
      style={{
        backgroundColor: striped ? "var(--brutalist-grid)" : "var(--brutalist-bg)",
        borderColor: "var(--brutalist-border)",
      }}
    >
      <div
        className="h-10 w-10 border-2 flex items-center justify-center font-bold"
        style={{ borderColor: "var(--brutalist-accent)", color: "var(--brutalist-accent)" }}
      >
        ◆
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-sm truncate" style={{ color: "var(--brutalist-fg)" }}>
          {ws.name}
        </div>
        <div className="text-9px tracking-widest mt-1 font-mono" style={{ color: "var(--brutalist-muted)" }}>
          {ws.id} · {ws.keyCount} KEY{ws.keyCount === 1 ? "" : "S"} · {ws.eventCount.toLocaleString()} EVENTS
        </div>
      </div>
      <div
        className="flex items-center gap-2 text-9px font-bold tracking-widest"
        style={{ color: connected ? OK : "var(--brutalist-muted)" }}
      >
        {connected ? <CheckCircle2 className="h-3.5 w-3.5" /> : <CircleDot className="h-3.5 w-3.5" />}
        {connected ? "CONNECTED" : "WAITING FOR FIRST EVENT"}
      </div>
      <ChevronRight
        className="h-5 w-5 transition-transform group-hover:translate-x-1"
        style={{ color: "var(--brutalist-muted)" }}
      />
    </Link>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDown, FolderKanban, Plus, Check } from "lucide-react";
import { useWorkspaces } from "@/lib/hooks/use-workspace";
import { workspaceService } from "@/lib/services/workspace.service";

export function WorkspaceSwitcher() {
  const { data: workspaces } = useWorkspaces();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentId(workspaceService.getCurrentWorkspaceId());
  }, [workspaces]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const current = workspaces?.find((w) => w.id === currentId) ?? workspaces?.[0];

  const select = (id: string) => {
    workspaceService.setCurrentWorkspaceId(id);
    setCurrentId(id);
    setOpen(false);
    router.push(`/workspaces/${id}`);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-2 border-2 transition-all duration-100 max-w-[200px]"
        style={{ backgroundColor: "var(--brutalist-bg)", borderColor: "var(--brutalist-border)", color: "var(--brutalist-fg)" }}
      >
        <FolderKanban className="h-4 w-4 shrink-0" style={{ color: "var(--brutalist-accent)" }} />
        <span className="text-xs font-bold tracking-widest truncate">
          {current ? current.name.toUpperCase() : "NO WORKSPACE"}
        </span>
        <ChevronDown className="h-3 w-3 shrink-0" style={{ color: "var(--brutalist-muted)" }} />
      </button>

      {open && (
        <div
          className="absolute left-0 mt-1 w-60 border-2 z-50"
          style={{ backgroundColor: "var(--brutalist-grid)", borderColor: "var(--brutalist-border)" }}
        >
          <div
            className="px-3 py-2 border-b text-9px font-bold tracking-widest"
            style={{ borderColor: "var(--brutalist-border)", color: "var(--brutalist-muted)" }}
          >
            WORKSPACES
          </div>
          {(workspaces ?? []).length === 0 && (
            <div className="px-3 py-3 text-9px tracking-widest" style={{ color: "var(--brutalist-muted)" }}>
              NONE YET
            </div>
          )}
          {(workspaces ?? []).map((w) => (
            <button
              key={w.id}
              onClick={() => select(w.id)}
              className="w-full text-left px-3 py-2 border-b text-xs font-bold tracking-widest flex items-center justify-between hover:bg-[var(--brutalist-accent)] hover:text-[var(--brutalist-bg)] transition-all"
              style={{ borderColor: "var(--brutalist-border)", color: "var(--brutalist-fg)" }}
            >
              <span className="truncate">{w.name}</span>
              {w.id === current?.id && <Check className="h-3.5 w-3.5 shrink-0" />}
            </button>
          ))}
          <Link
            href="/workspaces"
            onClick={() => setOpen(false)}
            className="w-full text-left px-3 py-2 text-xs font-bold tracking-widest flex items-center gap-2 hover:bg-[var(--brutalist-accent)] hover:text-[var(--brutalist-bg)] transition-all"
            style={{ color: "var(--brutalist-accent)" }}
          >
            <Plus className="h-3.5 w-3.5" />
            NEW WORKSPACE
          </Link>
        </div>
      )}
    </div>
  );
}

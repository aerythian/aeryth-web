"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Database,
  MessageSquare,
  ShieldAlert,
  Key,
  Settings,
  Sparkles,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Users", href: "/users", icon: Users },
  { name: "Models", href: "/models", icon: Database },
  { name: "Prompts", href: "/prompts", icon: MessageSquare },
  { name: "Risk", href: "/risk", icon: ShieldAlert },
  { name: "Insights", href: "/insights", icon: Sparkles },
  { name: "API Keys", href: "/keys", icon: Key },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div
      className="flex flex-col border-r"
      style={{
        width: "240px",
        backgroundColor: "var(--brutalist-grid)",
        borderColor: "var(--brutalist-border)",
      }}
    >
      {/* HEADER */}
      <div
        className="h-16 flex items-center px-4 border-b"
        style={{
          backgroundColor: "var(--brutalist-bg)",
          borderColor: "var(--brutalist-border)",
        }}
      >
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <div style={{ color: "var(--brutalist-accent)" }}>◆</div>
          <span style={{ color: "var(--brutalist-fg)" }}>Aery</span>
        </Link>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1" style={{ backgroundColor: "var(--brutalist-bg)" }}>
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              style={{
                backgroundColor: isActive ? "var(--brutalist-accent)" : "var(--brutalist-bg)",
                color: isActive ? "var(--brutalist-bg)" : "var(--brutalist-muted)",
                borderColor: "var(--brutalist-border)",
              }}
              className="flex items-center gap-3 px-4 py-3 border-b text-sm font-medium transition-all duration-100 hover:text-[var(--brutalist-fg)] hover:bg-[var(--brutalist-grid)]"
            >
              <Icon className="h-4 w-4" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* FOOTER */}
      <div
        className="p-4 text-center border-t text-xs tracking-widest"
        style={{
          backgroundColor: "var(--brutalist-grid)",
          borderColor: "var(--brutalist-border)",
          color: "var(--brutalist-muted)",
        }}
      >
        Ready
      </div>
    </div>
  );
}

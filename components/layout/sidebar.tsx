"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AeryLogo } from "@/components/common/aery-logo";
import {
  LayoutDashboard,
  Users,
  Database,
  MessageSquare,
  ShieldAlert,
  Key,
  Settings,
  Sparkles,
  FolderKanban,
  Building2,
  Zap,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Workspaces", href: "/workspaces", icon: FolderKanban },
  { name: "Users", href: "/users", icon: Users },
  { name: "Models", href: "/models", icon: Database },
  { name: "Prompts", href: "/prompts", icon: MessageSquare },
  { name: "Risk", href: "/risk", icon: ShieldAlert },
  { name: "Insights", href: "/insights", icon: Sparkles },
  { name: "API Keys", href: "/keys", icon: Key },
];

const orgNavigation = [
  { name: "Organization", href: "/organization", icon: Building2 },
  { name: "Pricing", href: "/pricing", icon: Zap },
  { name: "Settings", href: "/settings", icon: Settings },
];

type NavItem = { name: string; href: string; icon: React.ComponentType<{ className?: string }> };

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const isActive = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
  const Icon = item.icon;
  return (
    <Link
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
}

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
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-lg"
          style={{
            borderBottom: "none",
            backgroundColor: "transparent",
            color: "var(--brutalist-fg)",
          }}
        >
          <AeryLogo size={44} />
          <span style={{ color: "var(--brutalist-fg)" }}>Aery</span>
        </Link>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 overflow-y-auto" style={{ backgroundColor: "var(--brutalist-bg)" }}>
        {navigation.map((item) => (
          <NavLink key={item.name} item={item} pathname={pathname} />
        ))}

        {/* ORG SECTION */}
        <div
          className="px-4 py-2 border-y text-9px font-bold tracking-widest"
          style={{
            backgroundColor: "var(--brutalist-grid)",
            borderColor: "var(--brutalist-border)",
            color: "var(--brutalist-muted)",
          }}
        >
          ACCOUNT
        </div>
        {orgNavigation.map((item) => (
          <NavLink key={item.name} item={item} pathname={pathname} />
        ))}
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

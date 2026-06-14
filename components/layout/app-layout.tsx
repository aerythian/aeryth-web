"use client";
import { type PropsWithChildren, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { AuthGuard } from "@/components/auth/auth-guard";
import { FloatingChat } from "@/components/insights/floating-chat";
import { useCurrentUser } from "@/lib/hooks/use-current-user";

/** Regular users may only reach the dashboard, their API keys and their profile. */
function allowedForUser(pathname: string): boolean {
  return pathname === "/" || pathname.startsWith("/keys") || pathname.startsWith("/profile");
}

export function AppLayout({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const router = useRouter();
  const { isUser, isPrivileged, ready } = useCurrentUser();
  const blocked = ready && isUser && !allowedForUser(pathname);

  useEffect(() => {
    if (blocked) router.replace("/");
  }, [blocked, router]);

  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden" style={{ backgroundColor: "var(--brutalist-bg)" }}>
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header />
          <main
            className="flex-1 overflow-y-auto p-6 border-t-2"
            style={{
              backgroundColor: "var(--brutalist-bg)",
              borderColor: "var(--brutalist-border)",
            }}
          >
            {blocked ? null : children}
          </main>
        </div>
        {/* AI data agent is a privileged analytics feature. */}
        {isPrivileged && <FloatingChat />}
      </div>
    </AuthGuard>
  );
}

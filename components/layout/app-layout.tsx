"use client";
import { type PropsWithChildren } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { AuthGuard } from "@/components/auth/auth-guard";
import { FloatingChat } from "@/components/insights/floating-chat";

export function AppLayout({ children }: PropsWithChildren) {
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
            {children}
          </main>
        </div>
        <FloatingChat />
      </div>
    </AuthGuard>
  );
}

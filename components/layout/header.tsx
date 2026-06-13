"use client";

import { SearchInput } from "@/components/search-input";
import { ThemeToggleBrutalist } from "@/components/theme-toggle-brutalist";
import { UserAvatar } from "@/components/user-avatar";
import { LogOut, User, Settings } from "lucide-react";
import { useState } from "react";

export function Header() {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header
      className="flex h-16 items-center justify-between border-b px-6 gap-4"
      style={{
        backgroundColor: "var(--brutalist-grid)",
        borderColor: "var(--brutalist-border)",
      }}
    >
      <SearchInput
        placeholder="SEARCH USERS / PROMPTS / MODELS..."
        className="flex-1 max-w-md"
      />

      <div className="flex items-center gap-3">
        <ThemeToggleBrutalist />

        <div className="text-right hidden md:block text-xs" style={{ color: "var(--brutalist-muted)" }}>
          <div className="font-bold tracking-widest">ADMIN USER</div>
          <div className="tracking-widest">ADMIN@COMPANY.COM</div>
        </div>

        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-3 py-2 border-2 transition-all duration-100"
            style={{
              backgroundColor: "var(--brutalist-bg)",
              borderColor: "var(--brutalist-border)",
              color: "var(--brutalist-fg)",
            }}
          >
            <UserAvatar name="Admin User" className="h-5 w-5" />
            <span className="text-xs font-bold tracking-widest">MENU</span>
          </button>

          {dropdownOpen && (
            <div
              className="absolute right-0 mt-1 w-48 border-2 z-50"
              style={{
                backgroundColor: "var(--brutalist-grid)",
                borderColor: "var(--brutalist-border)",
              }}
            >
              <button
                className="w-full text-left px-4 py-2 border-b text-xs font-bold tracking-widest hover:bg-[var(--brutalist-accent)] hover:text-[var(--brutalist-bg)] transition-all"
                style={{
                  borderColor: "var(--brutalist-border)",
                  color: "var(--brutalist-fg)",
                }}
              >
                <User className="inline mr-2 h-3 w-3" />
                PROFILE
              </button>
              <button
                className="w-full text-left px-4 py-2 border-b text-xs font-bold tracking-widest hover:bg-[var(--brutalist-accent)] hover:text-[var(--brutalist-bg)] transition-all"
                style={{
                  borderColor: "var(--brutalist-border)",
                  color: "var(--brutalist-fg)",
                }}
              >
                <Settings className="inline mr-2 h-3 w-3" />
                SETTINGS
              </button>
              <button
                className="w-full text-left px-4 py-2 text-xs font-bold tracking-widest hover:bg-[var(--brutalist-accent)] hover:text-[var(--brutalist-bg)] transition-all"
                style={{
                  color: "var(--brutalist-accent)",
                }}
              >
                <LogOut className="inline mr-2 h-3 w-3" />
                LOGOUT
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

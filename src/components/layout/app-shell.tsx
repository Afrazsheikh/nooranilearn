"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Bot,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  Palette,
  Settings,
  Shield,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/types";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/course", label: "Noorani Course", icon: GraduationCap },
  { href: "/chapters", label: "Chapters", icon: BookOpen },
  { href: "/assess", label: "Voice Assessment", icon: Mic },
  { href: "/tajweed", label: "Tajweed Guide", icon: Palette },
  { href: "/progress", label: "Progress & Reports", icon: TrendingUp },
  { href: "/assistant", label: "AI Assistant", icon: Bot },
  { href: "/teacher", label: "Teacher Portal", icon: Users, roles: ["teacher", "admin"] },
  { href: "/admin", label: "Admin Console", icon: Shield, roles: ["admin"] },
  { href: "/profile", label: "Profile & Settings", icon: Settings },
];

export function AppShell({
  children,
  userName = "Learner",
  userRole = "student",
  isAuthenticated = false,
}: {
  children: React.ReactNode;
  userName?: string;
  userRole?: UserRole;
  isAuthenticated?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(userRole)
  );

  const handleSignOut = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#fbf9f2]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#e2dac4] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-xl p-2 text-[#14261c] hover:bg-[#f4efe2] lg:hidden cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f5132] text-[#e6c86e] shadow-xs">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-sm font-extrabold tracking-tight text-[#0f5132]">
                  Noorani Qaida Academy
                </span>
                <span
                  dir="rtl"
                  lang="ar"
                  className="font-arabic block text-xs leading-none text-[#c59b27]"
                >
                  الْقَاعِدَةُ النُّورَانِيَّةُ
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-[#14261c]">{userName}</p>
              <p className="text-[11px] capitalize text-[#526358]">{userRole}</p>
            </div>
            {isAuthenticated ? (
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            ) : (
              <Button size="sm" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <nav className="sticky top-22 space-y-1 rounded-2xl border border-[#e2dac4] bg-white p-3 shadow-xs">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#0f5132] text-white"
                      : "text-[#14261c] hover:bg-[#f4efe2]"
                  )}
                >
                  <Icon className={cn("h-4 w-4", active ? "text-[#e6c86e]" : "text-[#0f5132]")} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)}>
            <nav
              className="h-full w-72 space-y-1 bg-white p-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between border-b border-[#e2dac4] pb-3">
                <span className="font-bold text-[#0f5132]">Navigation</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1 hover:bg-[#f4efe2]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium",
                      active ? "bg-[#0f5132] text-white" : "text-[#14261c] hover:bg-[#f4efe2]"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Award,
  Bell,
  Briefcase,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  X,
  Megaphone,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { AdminProfile, AdminRoleName } from "@/types/cms";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: readonly AdminRoleName[];
}

const ADMIN_NAV_ITEMS: readonly NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["super_admin", "content_manager", "lead_manager"],
  },
  {
    label: "Hero Management",
    href: "/admin/hero",
    icon: Sparkles,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "Services",
    href: "/admin/services",
    icon: Briefcase,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "Academic Activities",
    href: "/admin/activities",
    icon: CalendarDays,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "Mentors & Team",
    href: "/admin/team",
    icon: Users,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "LinkedIn Posts",
    href: "/admin/linkedin",
    icon: Link2,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "Impact Statistics",
    href: "/admin/impact",
    icon: TrendingUp,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "Announcements",
    href: "/admin/announcements",
    icon: Megaphone,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "Certificates",
    href: "/admin/certificates",
    icon: Award,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "Scholar Reviews",
    href: "/admin/reviews",
    icon: MessageSquareQuote,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "Applications",
    href: "/admin/applications",
    icon: UserCheck,
    roles: ["super_admin", "lead_manager"],
  },
  {
    label: "Contact Enquiries",
    href: "/admin/enquiries",
    icon: Mail,
    roles: ["super_admin", "lead_manager"],
  },
  {
    label: "Media Library",
    href: "/admin/media",
    icon: ImageIcon,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "Website Settings",
    href: "/admin/settings",
    icon: Settings,
    roles: ["super_admin"],
  },
  {
    label: "Admin Users & Roles",
    href: "/admin/users",
    icon: ShieldCheck,
    roles: ["super_admin"],
  },
  {
    label: "Activity Logs",
    href: "/admin/logs",
    icon: Activity,
    roles: ["super_admin", "content_manager", "lead_manager"],
  },
];

const ROLE_LABELS: Record<AdminRoleName, string> = {
  super_admin: "Super Admin",
  content_manager: "Content Manager",
  lead_manager: "Lead Manager",
};

export function AdminShell({
  admin,
  newLeadsCount = 0,
  children,
}: {
  admin: AdminProfile;
  newLeadsCount?: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const visibleNavItems = ADMIN_NAV_ITEMS.filter((item) =>
    item.roles.includes(admin.role_name)
  );

  const currentNav =
    visibleNavItems.find((item) =>
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.href)
    ) ?? visibleNavItems[0];

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-navy-dark/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-navy text-ivory transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link
            href="/admin"
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-white p-1">
              <Image
                src="/images/logo/sarif_logo.png"
                alt="SARIF Logo"
                width={36}
                height={36}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <span className="block font-heading text-lg font-bold tracking-tight text-white">
                {siteConfig.shortName} CMS
              </span>
              <span className="block font-body text-[11px] uppercase tracking-[0.16em] text-gold-light">
                Admin Portal
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
            className="rounded-button p-1.5 text-ivory/75 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`group flex items-center justify-between rounded-lg px-3.5 py-2.5 font-body text-sm font-medium transition-colors ${
                  active
                    ? "bg-gold text-navy-dark shadow-gold"
                    : "text-ivory/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-navy-dark" : "text-gold-light"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {active && <ChevronRight className="h-4 w-4 opacity-70" />}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center justify-between gap-2 rounded-lg bg-navy-dark/70 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate font-body text-xs font-semibold text-white">
                {admin.full_name}
              </p>
              <p className="truncate font-body text-[11px] text-gold-light">
                {ROLE_LABELS[admin.role_name]}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-button p-2 text-ivory/75 transition-colors hover:bg-white/10 hover:text-gold-light"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area (offset for fixed sidebar on desktop) */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-72">
        {/* Fixed / Sticky Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-soft-grey bg-white/95 px-3 py-3 shadow-sm backdrop-blur-md sm:px-6 lg:py-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="shrink-0 rounded-button border border-soft-grey p-2 text-navy hover:bg-ivory lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="flex items-center gap-1.5 truncate font-heading text-base font-semibold text-navy sm:text-xl">
                <FolderKanban className="hidden h-5 w-5 shrink-0 text-gold lg:inline-block" />
                <span className="hidden lg:inline">SARIF Admin</span>
                <span className="hidden lg:inline">/</span>
                <span className="truncate font-semibold text-navy lg:font-medium">
                  {currentNav?.label ?? "Dashboard"}
                </span>
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title="View Public Website"
              className="group inline-flex items-center gap-1.5 rounded-button border border-gold/40 bg-ivory px-2.5 py-1.5 font-body text-xs font-semibold text-navy transition-colors hover:border-gold hover:bg-gold hover:text-navy-dark sm:px-3"
            >
              <ExternalLink className="h-3.5 w-3.5 text-gold transition-colors group-hover:text-navy-dark" />
              <span className="hidden md:inline">View Public Website</span>
              <span className="hidden sm:inline md:hidden">View Site</span>
            </Link>

            {(admin.role_name === "super_admin" ||
              admin.role_name === "lead_manager") && (
              <Link
                href="/admin/applications?status=new"
                className="relative inline-flex items-center gap-1.5 rounded-button border border-soft-grey bg-ivory px-2.5 py-1.5 font-body text-xs font-semibold text-navy transition-colors hover:border-gold sm:px-3"
              >
                <Bell className="h-4 w-4 text-gold" />
                <span className="hidden sm:inline">New Leads</span>
                {newLeadsCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-bold text-navy-dark">
                    {newLeadsCount}
                  </span>
                )}
              </Link>
            )}

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 rounded-button border border-navy/20 bg-white px-3 py-1.5 font-body text-xs font-semibold text-navy transition-colors hover:bg-navy hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {loggingOut ? "Signing out..." : "Logout"}
              </span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

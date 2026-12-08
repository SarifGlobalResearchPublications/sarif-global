"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Clock,
  Mail,
  RefreshCw,
  Sparkles,
  UserCheck,
} from "lucide-react";
import type { AdminRoleName } from "@/types/cms";

interface DashboardPayload {
  stats: {
    totalEnquiries: number;
    totalApplications: number;
    newLeads: number;
    pendingLeads: number;
    contactedLeads: number;
    convertedLeads: number;
    totalServices: number;
    totalTeamMembers: number;
    totalActivities: number;
  };
  monthlyStats: Array<{
    month: string;
    enquiries: number;
    applications: number;
  }>;
  recentEnquiries: Array<{
    id: string;
    name: string;
    email: string;
    subject: string;
    status: string;
    created_at: string;
  }>;
  recentApplications: Array<{
    id: string;
    full_name: string;
    email: string;
    membership_category: string;
    status: string;
    created_at: string;
  }>;
  recentLogs: Array<{
    id: string;
    admin_email: string | null;
    action_type: string;
    entity_type: string;
    summary: string;
    created_at: string;
  }>;
}

const DATE_RANGES = [
  { label: "Last 7 Days", days: 7 },
  { label: "Last 30 Days", days: 30 },
  { label: "Last 90 Days", days: 90 },
  { label: "All Time", days: 0 },
] as const;

export function DashboardClient({ roleName }: { roleName: AdminRoleName }) {
  const [days, setDays] = useState<number>(90);
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const loadDashboard = useCallback(async (selectedDays: number) => {
    try {
      const res = await fetch(`/api/admin/dashboard?days=${selectedDays}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load dashboard.");
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/dashboard?days=${days}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json.error) setError(json.error);
        else setData(json);
      })
      .catch(() => {
        if (active) setError("Failed to load data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [days]);

  const maxMonthlyValue = Math.max(
    1,
    ...(data?.monthlyStats.flatMap((m) => [m.enquiries, m.applications]) ?? [1])
  );

  const statCards = data
    ? [
        {
          label: "Enquiries",
          value: data.stats.totalEnquiries,
          icon: Mail,
          accent: "text-navy bg-navy/10",
        },
        {
          label: "Applications",
          value: data.stats.totalApplications,
          icon: UserCheck,
          accent: "text-gold bg-gold/15",
        },
        {
          label: "New Leads",
          value: data.stats.newLeads,
          icon: Sparkles,
          accent: "text-emerald-700 bg-emerald-100",
        },
        {
          label: "In Review",
          value: data.stats.pendingLeads,
          icon: Clock,
          accent: "text-amber-700 bg-amber-100",
        },
        {
          label: "Contacted",
          value: data.stats.contactedLeads,
          icon: Activity,
          accent: "text-sky-700 bg-sky-100",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-navy">
            Institutional Overview
          </h2>
          <p className="font-body text-sm text-charcoal/70">
            Live metrics directly from SARIF Supabase DATA.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="grid grid-cols-4 rounded-lg border border-soft-grey bg-white p-1 sm:inline-flex">
            {DATE_RANGES.map((range) => (
              <button
                key={range.days}
                type="button"
                onClick={() => setDays(range.days)}
                className={`rounded-button px-2 py-1.5 font-body text-[11px] font-medium transition-colors sm:px-3 sm:text-xs ${
                  days === range.days
                    ? "bg-navy text-white"
                    : "text-charcoal/75 hover:text-navy"
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => loadDashboard(days)}
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-button border border-soft-grey bg-white px-3 py-2 font-body text-xs font-semibold text-navy hover:border-gold sm:w-auto"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
        {(roleName === "super_admin" || roleName === "content_manager") && (
          <>
            <Link
              href="/admin/hero"
              className="inline-flex items-center justify-center gap-1.5 rounded-button bg-navy px-3 py-2.5 text-center font-body text-xs font-semibold text-white hover:bg-navy-dark sm:px-4 sm:py-2"
            >
              <span>Edit Hero Section</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
            <Link
              href="/admin/services"
              className="inline-flex items-center justify-center rounded-button border border-navy/20 bg-white px-3 py-2.5 text-center font-body text-xs font-semibold text-navy hover:border-gold sm:px-4 sm:py-2"
            >
              Manage Services
            </Link>
            <Link
              href="/admin/team"
              className="inline-flex items-center justify-center rounded-button border border-navy/20 bg-white px-3 py-2.5 text-center font-body text-xs font-semibold text-navy hover:border-gold sm:px-4 sm:py-2"
            >
              Manage Team
            </Link>
          </>
        )}
        {(roleName === "super_admin" || roleName === "lead_manager") && (
          <>
            <Link
              href="/admin/applications"
              className="inline-flex items-center justify-center gap-1.5 rounded-button bg-gold px-3 py-2.5 text-center font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light sm:px-4 sm:py-2"
            >
              <span>Review Applications</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
            <Link
              href="/admin/enquiries"
              className="col-span-2 inline-flex items-center justify-center rounded-button border border-navy/20 bg-white px-3 py-2.5 text-center font-body text-xs font-semibold text-navy hover:border-gold sm:col-span-1 sm:px-4 sm:py-2"
            >
              View Enquiries
            </Link>
          </>
        )}
      </div>

      {/* Compact Modern KPI Grid */}
      {loading && !data ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-16 animate-pulse rounded-xl border border-soft-grey bg-white p-3"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex items-center gap-3 rounded-xl border border-soft-grey bg-white px-3.5 py-3 shadow-card transition-all hover:border-gold/60 hover:shadow-card-hover"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-body text-[11px] font-medium uppercase tracking-wider text-charcoal/65">
                    {card.label}
                  </p>
                  <p className="font-heading text-xl font-bold leading-tight text-navy">
                    {card.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modern Compact Monthly Enquiries & Applications Chart + Activity */}
      {data && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-soft-grey bg-white p-4 shadow-card sm:p-5 lg:col-span-7">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-heading text-base font-semibold text-navy">
                  Monthly Enquiries &amp; Applications
                </h3>
                <p className="font-body text-xs text-charcoal/65">
                  6-month live Supabase trend
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 font-body text-[11px]">
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-navy/5 px-2.5 py-0.5 font-medium text-navy">
                  <span className="h-2 w-2 rounded-full bg-navy" />
                  Enq ({data.stats.totalEnquiries})
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-gold/15 px-2.5 py-0.5 font-medium text-navy-dark">
                  <span className="h-2 w-2 rounded-full bg-gold" />
                  App ({data.stats.totalApplications})
                </span>
              </div>
            </div>

            <div className="relative mt-4">
              {/* Subtle Y-axis gridlines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-7 top-2 flex flex-col justify-between"
              >
                {[1, 2, 3, 4].map((line) => (
                  <div
                    key={line}
                    className="w-full border-b border-dashed border-soft-grey/80"
                  />
                ))}
              </div>

              <div className="relative z-10 grid grid-cols-6 items-end gap-1.5 pt-4 sm:gap-2.5">
                {data.monthlyStats.map((m, idx) => {
                  const isHovered = hoveredMonth === m.month;
                  const enqPct = Math.round(
                    (m.enquiries / maxMonthlyValue) * 100
                  );
                  const appPct = Math.round(
                    (m.applications / maxMonthlyValue) * 100
                  );
                  const tooltipAlign =
                    idx === 0
                      ? "left-0"
                      : idx === data.monthlyStats.length - 1
                        ? "right-0"
                        : "left-1/2 -translate-x-1/2";

                  return (
                    <div
                      key={m.month}
                      onMouseEnter={() => setHoveredMonth(m.month)}
                      onMouseLeave={() => setHoveredMonth(null)}
                      onClick={() =>
                        setHoveredMonth((prev) =>
                          prev === m.month ? null : m.month
                        )
                      }
                      className="group relative flex cursor-pointer flex-col items-center gap-1.5 rounded-lg px-0.5 py-1 transition-colors hover:bg-ivory/70"
                    >
                      {isHovered && (
                        <div
                          className={`pointer-events-none absolute -top-10 z-20 whitespace-nowrap rounded-lg border border-gold/40 bg-navy px-2.5 py-1 text-[11px] text-white shadow-elevated ${tooltipAlign}`}
                        >
                          <span className="font-semibold text-gold-light">
                            {m.month}:
                          </span>{" "}
                          {m.enquiries} Enq • {m.applications} App
                        </div>
                      )}

                      <div className="flex h-32 w-full items-end justify-center gap-1">
                        <div
                          style={{
                            height: `${m.enquiries > 0 ? Math.max(10, enqPct) : 5}%`,
                          }}
                          className="w-2.5 rounded-t bg-navy transition-all duration-200 group-hover:scale-y-105 group-hover:bg-navy-dark sm:w-3.5"
                        />
                        <div
                          style={{
                            height: `${m.applications > 0 ? Math.max(10, appPct) : 5}%`,
                          }}
                          className="w-2.5 rounded-t bg-gold transition-all duration-200 group-hover:scale-y-105 group-hover:bg-gold-light sm:w-3.5"
                        />
                      </div>
                      <span className="font-body text-[10px] font-medium text-charcoal/75 sm:text-[11px]">
                        {m.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Latest Admin Activities beside chart */}
          <div className="rounded-xl border border-soft-grey bg-white p-4 shadow-card sm:p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-semibold text-navy">
                Latest Admin Activity
              </h3>
              <Link
                href="/admin/logs"
                className="font-body text-xs font-semibold text-gold hover:text-navy"
              >
                Audit Logs
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {data.recentLogs.length === 0 ? (
                <p className="font-body text-xs text-charcoal/60">
                  No activity logs yet.
                </p>
              ) : (
                data.recentLogs.slice(0, 5).map((log) => (
                  <div
                    key={log.id}
                    className="border-b border-soft-grey pb-2 last:border-none last:pb-0"
                  >
                    <p className="line-clamp-1 font-body text-xs font-medium text-navy">
                      {log.summary}
                    </p>
                    <p className="mt-0.5 font-body text-[11px] text-charcoal/60">
                      {log.admin_email || "System"} •{" "}
                      {new Date(log.created_at).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Recent Submissions */}
      {data && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Recent Contact Enquiries */}
          <div className="rounded-card border border-soft-grey bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-semibold text-navy">
                Recent Enquiries
              </h3>
              <Link
                href="/admin/enquiries"
                className="font-body text-xs font-semibold text-gold hover:text-navy"
              >
                View All
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {data.recentEnquiries.length === 0 ? (
                <p className="font-body text-xs text-charcoal/60">
                  No enquiries recorded in this range.
                </p>
              ) : (
                data.recentEnquiries.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-soft-grey bg-ivory/40 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-body text-sm font-semibold text-navy">
                        {item.name}
                      </p>
                      <span className="rounded-pill bg-navy/10 px-2 py-0.5 font-body text-[10px] font-semibold uppercase text-navy">
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-body text-xs text-charcoal/75">
                      {item.subject}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Community Applications */}
          <div className="rounded-card border border-soft-grey bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-semibold text-navy">
                Recent Applications
              </h3>
              <Link
                href="/admin/applications"
                className="font-body text-xs font-semibold text-gold hover:text-navy"
              >
                View All
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {data.recentApplications.length === 0 ? (
                <p className="font-body text-xs text-charcoal/60">
                  No applications recorded in this range.
                </p>
              ) : (
                data.recentApplications.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-soft-grey bg-ivory/40 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-body text-sm font-semibold text-navy">
                        {item.full_name}
                      </p>
                      <span className="rounded-pill bg-gold/20 px-2 py-0.5 font-body text-[10px] font-semibold uppercase text-navy-dark">
                        {item.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-body text-xs text-charcoal/75">
                      {item.membership_category}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

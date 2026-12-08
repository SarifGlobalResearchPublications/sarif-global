"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, ShieldCheck, X } from "lucide-react";
import { useToast } from "@/components/admin/ToastProvider";
import type { AdminProfile, AdminRoleName } from "@/types/cms";

export function UsersManagerClient({ currentAdminId }: { currentAdminId: string }) {
  const { showToast } = useToast();
  const [users, setUsers] = useState<AdminProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<AdminRoleName>("content_manager");

  const loadUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users");
      const json = await res.json();
      setUsers(json.items ?? []);
    } catch {
      showToast("Failed to load administrators.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users")
      .then((res) => res.json())
      .then((json) => {
        if (active) setUsers(json.items ?? []);
      })
      .catch(() => {
        if (active) showToast("Failed to load administrators.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleCreate = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newEmail,
          full_name: newName,
          password: newPassword,
          role_name: newRole,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to create admin.");
      showToast(`Created admin account for ${newEmail}.`);
      setModalOpen(false);
      setNewEmail("");
      setNewName("");
      setNewPassword("");
      await loadUsers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Create failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (
    id: string,
    updates: { role_name?: AdminRoleName; is_active?: boolean }
  ) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed.");
      showToast("Administrator updated.");
      await loadUsers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed.", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-navy">
            Admin Users &amp; Roles
          </h2>
          <p className="font-body text-sm text-charcoal/70">
            Provision administrator accounts and assign least-privilege roles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-button bg-gold px-4 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light sm:w-auto"
        >
          <Plus className="h-4 w-4" /> Create Admin User
        </button>
      </div>

      <div className="overflow-hidden rounded-card border border-soft-grey bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead className="border-b border-soft-grey bg-ivory/70 font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
              <tr>
                <th className="px-4 py-3">Administrator</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Login</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soft-grey font-body text-sm">
              {users.map((u) => {
                const isSelf = u.id === currentAdminId;
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy">
                        {u.full_name}{" "}
                        {isSelf && (
                          <span className="ml-1 rounded-pill bg-gold/20 px-2 py-0.5 text-[10px] font-semibold text-navy-dark">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-charcoal/70">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        disabled={isSelf}
                        value={u.role_name}
                        onChange={(e) =>
                          handleUpdate(u.id, {
                            role_name: e.target.value as AdminRoleName,
                          })
                        }
                        className="rounded-button border border-soft-grey bg-ivory/40 px-2.5 py-1.5 text-xs font-semibold text-navy disabled:opacity-60"
                      >
                        <option value="super_admin">Super Admin</option>
                        <option value="content_manager">Content Manager</option>
                        <option value="lead_manager">Lead Manager</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() =>
                          handleUpdate(u.id, { is_active: !u.is_active })
                        }
                        className={`rounded-pill px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
                          u.is_active
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {u.is_active ? "Active" : "Disabled"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs text-charcoal/70">
                      {u.last_login_at
                        ? new Date(u.last_login_at).toLocaleString()
                        : "Never"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[80] !mt-0 flex h-screen w-screen items-center justify-center p-4"
        >
          <div
            onClick={() => setModalOpen(false)}
            className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-soft-grey bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-soft-grey pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-gold" />
                <h3 className="font-heading text-lg font-semibold text-navy">
                  New Administrator
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-charcoal/60 hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Full Name *"
                className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
              />
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Email Address *"
                className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Temporary Password (min 8 chars) *"
                className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as AdminRoleName)}
                className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
              >
                <option value="content_manager">Content Manager</option>
                <option value="lead_manager">Lead Manager</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-button border border-soft-grey px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreate}
                disabled={saving}
                className="rounded-button bg-gold px-4 py-2 text-xs font-semibold text-navy-dark shadow-gold"
              >
                {saving ? "Creating..." : "Create Admin"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

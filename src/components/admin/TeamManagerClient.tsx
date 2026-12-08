"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Edit3, Loader2, Plus, Search, Star, Trash2, X } from "lucide-react";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { ImageKitUploader } from "@/components/admin/ImageKitUploader";
import { useToast } from "@/components/admin/ToastProvider";
import type { TeamMemberRecord, TeamMemberType } from "@/types/cms";

const EMPTY_MEMBER: Partial<TeamMemberRecord> = {
  name: "",
  designation: "",
  member_type: "executive",
  biography: "",
  initials: "",
  photo_url: null,
  photo_alt: "",
  imagekit_file_id: null,
  email: "",
  linkedin_url: "",
  orcid_url: "",
  google_scholar_url: "",
  is_featured: false,
  is_active: true,
  display_order: 1,
};

export function TeamManagerClient() {
  const { showToast } = useToast();
  const [members, setMembers] = useState<TeamMemberRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [editing, setEditing] = useState<Partial<TeamMemberRecord> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TeamMemberRecord | null>(null);

  const loadMembers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/team");
      const json = await res.json();
      setMembers(json.items ?? []);
    } catch {
      showToast("Failed to load team members.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/team")
      .then((res) => res.json())
      .then((json) => {
        if (active) setMembers(json.items ?? []);
      })
      .catch(() => {
        if (active) showToast("Failed to load team members.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const filtered = members.filter((m) => {
    const matchesType = typeFilter === "all" || m.member_type === typeFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.designation.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const isNew = !editing.id;
      const res = await fetch("/api/admin/team", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save member.");
      showToast(isNew ? "Team member added." : "Team member updated.");
      setEditing(null);
      await loadMembers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/team?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove member.");
      showToast(`Removed "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadMembers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.", "error");
    } finally {
      setSaving(false);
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
            Mentors &amp; Executive Team
          </h2>
          <p className="font-body text-sm text-charcoal/70">
            Manage founding leadership, executive team, and scientific mentors.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({ ...EMPTY_MEMBER, display_order: members.length + 1 })
          }
          className="inline-flex w-full items-center justify-center gap-2 rounded-button bg-gold px-4 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light sm:w-auto"
        >
          <Plus className="h-4 w-4" /> Add Team Member
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or designation..."
            className="w-full rounded-button border border-soft-grey bg-white py-2 pl-9 pr-4 font-body text-sm text-navy"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-button border border-soft-grey bg-white px-3.5 py-2 font-body text-sm text-navy"
        >
          <option value="all">All Roles</option>
          <option value="founding">Founding Team</option>
          <option value="executive">Executive Team</option>
          <option value="mentor">Mentor / Advisor</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((member) => (
          <div
            key={member.id}
            className="flex flex-col justify-between rounded-card border border-soft-grey bg-white p-5 shadow-card"
          >
            <div className="flex items-start gap-4">
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[5px] border border-gold/40 bg-navy font-heading text-lg font-semibold text-gold-light">
                {member.photo_url ? (
                  <Image
                    src={member.photo_url}
                    alt={member.photo_alt || member.name}
                    fill
                    className="object-cover object-top"
                    unoptimized={member.photo_url.startsWith("http")}
                  />
                ) : (
                  member.initials || "SR"
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="rounded-pill bg-ivory px-2 py-0.5 font-body text-[10px] font-semibold uppercase text-navy">
                    {member.member_type}
                  </span>
                  {member.is_featured && (
                    <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                  )}
                  {!member.is_active && (
                    <span className="rounded-pill bg-red-100 px-2 py-0.5 font-body text-[10px] font-semibold text-red-700">
                      Inactive
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 truncate font-heading text-base font-semibold text-navy">
                  {member.name}
                </h3>
                <p className="truncate font-body text-xs font-medium text-gold">
                  {member.designation}
                </p>
              </div>
            </div>

            <p className="mt-3 line-clamp-2 font-body text-xs leading-relaxed text-charcoal/75">
              {member.biography}
            </p>

            <div className="mt-4 flex items-center justify-between border-t border-soft-grey pt-3">
              <span className="font-body text-[11px] text-charcoal/55">
                Order #{member.display_order}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(member)}
                  className="inline-flex items-center gap-1 rounded-button border border-navy/20 px-3 py-1.5 font-body text-xs font-semibold text-navy hover:bg-navy hover:text-white"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(member)}
                  className="rounded-button border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[80] !mt-0 flex h-screen w-screen items-center justify-center p-4"
        >
          <div
            onClick={() => setEditing(null)}
            className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-soft-grey bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-soft-grey pb-3">
              <h3 className="font-heading text-xl font-semibold text-navy">
                {editing.id ? "Edit Team Member" : "Add Team Member"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-charcoal/60 hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={editing.name ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, name: e.target.value })
                    }
                    className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                    Designation / Role *
                  </label>
                  <input
                    type="text"
                    value={editing.designation ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, designation: e.target.value })
                    }
                    className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                    Member Group
                  </label>
                  <select
                    value={editing.member_type ?? "executive"}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        member_type: e.target.value as TeamMemberType,
                      })
                    }
                    className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                  >
                    <option value="founding">Founding Team</option>
                    <option value="executive">Executive Team</option>
                    <option value="mentor">Mentor / Advisor</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                    Initials
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={editing.initials ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, initials: e.target.value })
                    }
                    placeholder="e.g. AZ"
                    className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editing.display_order ?? 1}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        display_order: Number(e.target.value) || 1,
                      })
                    }
                    className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                  Biography *
                </label>
                <textarea
                  rows={3}
                  value={editing.biography ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, biography: e.target.value })
                  }
                  className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                />
              </div>

              <ImageKitUploader
                folder="team"
                label="Profile Photo"
                variant="avatar"
                value={editing.photo_url}
                altText={editing.photo_alt ?? ""}
                onUploaded={(res) =>
                  setEditing({
                    ...editing,
                    photo_url: res.url,
                    imagekit_file_id: res.fileId,
                  })
                }
                onRemove={() =>
                  setEditing({
                    ...editing,
                    photo_url: null,
                    imagekit_file_id: null,
                  })
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="email"
                  value={editing.email ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, email: e.target.value })
                  }
                  placeholder="Email address (optional)"
                  className="rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  value={editing.linkedin_url ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, linkedin_url: e.target.value })
                  }
                  placeholder="LinkedIn URL (optional)"
                  className="rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  value={editing.orcid_url ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, orcid_url: e.target.value })
                  }
                  placeholder="ORCID URL (optional)"
                  className="rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  value={editing.google_scholar_url ?? ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      google_scholar_url: e.target.value,
                    })
                  }
                  placeholder="Google Scholar URL (optional)"
                  className="rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex gap-6 pt-1">
                <label className="inline-flex items-center gap-2 font-body text-xs font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.is_featured)}
                    onChange={(e) =>
                      setEditing({ ...editing, is_featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-gold"
                  />
                  Featured Member
                </label>
                <label className="inline-flex items-center gap-2 font-body text-xs font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={editing.is_active !== false}
                    onChange={(e) =>
                      setEditing({ ...editing, is_active: e.target.checked })
                    }
                    className="h-4 w-4 accent-gold"
                  />
                  Active Profile
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-soft-grey pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-button border border-soft-grey px-4 py-2 font-body text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="rounded-button bg-gold px-5 py-2 font-body text-xs font-semibold text-navy-dark shadow-gold"
              >
                {saving ? "Saving..." : "Save Member"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Remove Team Member"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

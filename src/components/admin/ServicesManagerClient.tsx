"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  GripVertical,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { ImageKitUploader } from "@/components/admin/ImageKitUploader";
import { useToast } from "@/components/admin/ToastProvider";
import type { ServiceRecord } from "@/types/cms";

const EMPTY_SERVICE: Partial<ServiceRecord> = {
  service_number: "06",
  slug: "",
  title: "",
  title_line_1: "",
  title_line_2: "",
  short_description: "",
  full_description: "",
  points: [],
  note: "",
  image_url: "/images/about/research_support.png",
  image_alt: "",
  imagekit_file_id: null,
  cta_text: "Explore Service",
  cta_url: "/services",
  is_featured: false,
  is_active: true,
  status: "published",
  display_order: 1,
};

export function ServicesManagerClient() {
  const { showToast } = useToast();
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Partial<ServiceRecord> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceRecord | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const loadServices = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/services");
      const json = await res.json();
      setServices(json.items ?? []);
    } catch {
      showToast("Failed to load services.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/services")
      .then((res) => res.json())
      .then((json) => {
        if (active) setServices(json.items ?? []);
      })
      .catch(() => {
        if (active) showToast("Failed to load services.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const isNew = !editing.id;
      const res = await fetch("/api/admin/services", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save service.");
      showToast(isNew ? "Service created." : "Service updated.");
      setEditing(null);
      await loadServices();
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
      const res = await fetch(`/api/admin/services?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete service.");
      showToast(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadServices();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const persistOrder = async (nextList: ServiceRecord[]) => {
    const updated = nextList.map((s, idx) => ({ ...s, display_order: idx + 1 }));
    setServices(updated);
    await fetch("/api/admin/services", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reorder: updated.map((s) => ({
          id: s.id,
          display_order: s.display_order,
        })),
      }),
    });
    showToast("Service order updated.");
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= services.length) return;
    const copy = [...services];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    persistOrder(copy);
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
            Our Services &mdash; Comprehensive Academic Support
          </h2>
          <p className="font-body text-sm text-charcoal/70">
            Manage the service cards displayed in the Our Services showcase.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              ...EMPTY_SERVICE,
              service_number: String(services.length + 1).padStart(2, "0"),
              display_order: services.length + 1,
            })
          }
          className="inline-flex w-full items-center justify-center gap-2 rounded-button bg-gold px-4 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light sm:w-auto"
        >
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>

      {/* Services List */}
      <div className="space-y-3">
        {services.map((service, index) => (
          <div
            key={service.id}
            draggable
            onDragStart={() => setDragIndex(index)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIndex === null || dragIndex === index) return;
              const copy = [...services];
              const [moved] = copy.splice(dragIndex, 1);
              copy.splice(index, 0, moved);
              setDragIndex(null);
              persistOrder(copy);
            }}
            className="flex flex-col gap-4 rounded-card border border-soft-grey bg-white p-4 shadow-card transition-shadow hover:shadow-card-hover sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3.5">
              <GripVertical className="hidden h-5 w-5 cursor-grab text-charcoal/40 sm:block" />
              <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-soft-grey bg-ivory">
                <Image
                  src={service.image_url}
                  alt={service.image_alt || service.title}
                  fill
                  className="object-cover"
                  unoptimized={service.image_url.startsWith("http")}
                />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-body text-xs font-bold text-gold">
                    {service.service_number}
                  </span>
                  <h3 className="font-heading text-base font-semibold text-navy">
                    {service.title_line_1} {service.title_line_2}
                  </h3>
                  <span
                    className={`rounded-pill px-2 py-0.5 font-body text-[10px] font-semibold uppercase ${
                      service.status === "published" && service.is_active
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {service.status}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 font-body text-xs text-charcoal/65">
                  {service.cta_url}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => moveItem(index, -1)}
                disabled={index === 0}
                aria-label="Move up"
                className="rounded-button border border-soft-grey p-2 text-navy hover:bg-ivory disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveItem(index, 1)}
                disabled={index === services.length - 1}
                aria-label="Move down"
                className="rounded-button border border-soft-grey p-2 text-navy hover:bg-ivory disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setEditing(service)}
                className="inline-flex items-center gap-1 rounded-button border border-navy/20 px-3 py-1.5 font-body text-xs font-semibold text-navy hover:bg-navy hover:text-white"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(service)}
                aria-label={`Delete ${service.title}`}
                className="rounded-button border border-red-200 p-2 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Service Modal */}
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
                {editing.id ? "Edit Service" : "Add New Service"}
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                    Number *
                  </label>
                  <input
                    type="text"
                    value={editing.service_number ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, service_number: e.target.value })
                    }
                    className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                    Service Title *
                  </label>
                  <input
                    type="text"
                    value={editing.title ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                    placeholder="e.g. Research Support"
                    className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                  Link URL *
                </label>
                <input
                  type="text"
                  value={editing.cta_url ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, cta_url: e.target.value })
                  }
                  placeholder="/services#research-support"
                  className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                />
              </div>

              <ImageKitUploader
                folder="services"
                label="Service Card Image"
                value={editing.image_url}
                altText={editing.image_alt ?? ""}
                onUploaded={(res) =>
                  setEditing({
                    ...editing,
                    image_url: res.url,
                    imagekit_file_id: res.fileId,
                  })
                }
              />

              <div>
                <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                  Image Alt Text
                </label>
                <input
                  type="text"
                  value={editing.image_alt ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, image_alt: e.target.value })
                  }
                  className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <label className="inline-flex items-center gap-2 font-body text-xs font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={editing.is_active !== false}
                    onChange={(e) =>
                      setEditing({ ...editing, is_active: e.target.checked })
                    }
                    className="h-4 w-4 accent-gold"
                  />
                  Active on Website
                </label>
                <select
                  value={editing.status ?? "published"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as "draft" | "published",
                    })
                  }
                  className="rounded-button border border-soft-grey bg-ivory/40 px-3 py-1.5 font-body text-xs font-semibold text-navy"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-soft-grey pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-button border border-soft-grey px-4 py-2 font-body text-xs font-semibold text-charcoal"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="rounded-button bg-gold px-5 py-2 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Service"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Service"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Service"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

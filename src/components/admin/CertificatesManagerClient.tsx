"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Award, Edit3, Loader2, Plus, Trash2, X } from "lucide-react";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { ImageKitUploader } from "@/components/admin/ImageKitUploader";
import { useToast } from "@/components/admin/ToastProvider";
import type { CertificateRecord } from "@/types/cms";

const EMPTY_CERTIFICATE: Partial<CertificateRecord> = {
  title: "",
  description: "",
  issued_label: "",
  image_url: null as unknown as string,
  image_alt: "",
  imagekit_file_id: null,
  is_active: true,
  display_order: 1,
};

const INPUT_CLASS =
  "w-full rounded-button border border-soft-grey bg-white px-3 py-2.5 font-body text-sm text-navy focus:border-gold focus:outline-none";
const LABEL_CLASS =
  "mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80";

export function CertificatesManagerClient() {
  const { showToast } = useToast();
  const [items, setItems] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Partial<CertificateRecord> | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<CertificateRecord | null>(
    null
  );

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/certificates");
      const json = await res.json();
      setItems(json.items ?? []);
    } catch {
      showToast("Failed to load certificates.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/certificates")
      .then((res) => res.json())
      .then((json) => {
        if (active) setItems(json.items ?? []);
      })
      .catch(() => {
        if (active) showToast("Failed to load certificates.", "error");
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
    if (!editing.image_url) {
      showToast("Please upload the certificate image first.", "error");
      return;
    }
    if (!editing.title || editing.title.trim().length < 2) {
      showToast("Please enter a certificate title.", "error");
      return;
    }

    setSaving(true);
    try {
      const isNew = !editing.id;
      const res = await fetch("/api/admin/certificates", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to save certificate.");
      showToast(isNew ? "Certificate added." : "Certificate updated.");
      setEditing(null);
      await load();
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
      const res = await fetch(`/api/admin/certificates?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete certificate.");
      showToast(`Removed "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await load();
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
            Certificates
          </h2>
          <p className="font-body text-sm text-charcoal/70">
            Upload certificates shown in the homepage carousel. If none are
            active, the section is hidden from the website.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({ ...EMPTY_CERTIFICATE, display_order: items.length + 1 })
          }
          className="inline-flex w-full items-center justify-center gap-2 rounded-button bg-gold px-4 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light sm:w-auto"
        >
          <Plus className="h-4 w-4" /> Add Certificate
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-card border border-dashed border-gold/50 bg-white px-6 py-14 text-center shadow-card">
          <Award className="mx-auto h-9 w-9 text-gold/60" />
          <p className="mt-3 font-heading text-lg font-semibold text-navy">
            No certificates yet
          </p>
          <p className="mt-1 font-body text-sm text-charcoal/70">
            Click &ldquo;Add Certificate&rdquo; to upload the first one.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-card border border-soft-grey bg-white shadow-card"
            >
              <div className="relative h-44 w-full bg-ivory/60">
                <Image
                  src={item.image_url}
                  alt={item.image_alt || item.title}
                  fill
                  sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"
                  className="object-contain p-2"
                  unoptimized={item.image_url.startsWith("http")}
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 font-body text-[10px] font-semibold uppercase ${
                      item.is_active
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-charcoal/10 text-charcoal/70"
                    }`}
                  >
                    {item.is_active ? "Visible" : "Hidden"}
                  </span>
                  <span className="font-body text-[11px] text-charcoal/60">
                    Order {item.display_order}
                  </span>
                </div>
                <h3 className="mt-2 font-heading text-base font-bold leading-snug text-navy">
                  {item.title}
                </h3>
                {item.issued_label && (
                  <p className="mt-0.5 font-body text-xs text-gold">
                    {item.issued_label}
                  </p>
                )}
                <div className="mt-auto flex gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-button border border-navy/20 px-3 py-1.5 font-body text-xs font-semibold text-navy hover:bg-navy hover:text-white"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.title}`}
                    className="rounded-button border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-form-title"
          className="fixed inset-0 z-[80] !mt-0 flex h-screen w-screen items-center justify-center p-4"
        >
          <div
            onClick={() => !saving && setEditing(null)}
            className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
          />
          <div className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border border-soft-grey bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-soft-grey pb-3">
              <h3
                id="certificate-form-title"
                className="font-heading text-xl font-semibold text-navy"
              >
                {editing.id ? "Edit Certificate" : "Add Certificate"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close"
                className="text-charcoal/60 hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <ImageKitUploader
                folder="general"
                fit="contain"
                label="Certificate Image"
                altText={editing.title || "Certificate"}
                value={editing.image_url || null}
                onUploaded={(r) =>
                  setEditing((cur) =>
                    cur
                      ? { ...cur, image_url: r.url, imagekit_file_id: r.fileId }
                      : cur
                  )
                }
                onRemove={() =>
                  setEditing((cur) =>
                    cur
                      ? {
                          ...cur,
                          image_url: null as unknown as string,
                          imagekit_file_id: null,
                        }
                      : cur
                  )
                }
              />

              <div>
                <label htmlFor="cert-title" className={LABEL_CLASS}>
                  Title
                </label>
                <input
                  id="cert-title"
                  type="text"
                  maxLength={160}
                  value={editing.title ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  placeholder="e.g. ISO 9001:2015 Certification"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cert-issued" className={LABEL_CLASS}>
                    Date / Year (optional)
                  </label>
                  <input
                    id="cert-issued"
                    type="text"
                    maxLength={60}
                    value={editing.issued_label ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, issued_label: e.target.value })
                    }
                    placeholder="e.g. March 2026"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="cert-order" className={LABEL_CLASS}>
                    Display Order
                  </label>
                  <input
                    id="cert-order"
                    type="number"
                    min={1}
                    max={9999}
                    value={editing.display_order ?? 1}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        display_order: Number(e.target.value) || 1,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cert-desc" className={LABEL_CLASS}>
                  Description (optional)
                </label>
                <textarea
                  id="cert-desc"
                  rows={3}
                  maxLength={600}
                  value={editing.description ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <label className="flex items-center gap-2.5 font-body text-sm text-navy">
                <input
                  type="checkbox"
                  checked={editing.is_active !== false}
                  onChange={(e) =>
                    setEditing({ ...editing, is_active: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#c6a052]"
                />
                Show on website
              </label>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditing(null)}
                disabled={saving}
                className="rounded-button border border-soft-grey px-5 py-2.5 font-body text-xs font-semibold text-navy hover:border-gold disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-button bg-gold px-6 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {saving ? "Saving..." : "Save Certificate"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Certificate"
        message={`Permanently delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

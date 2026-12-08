"use client";

import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { ImageKitUploader } from "@/components/admin/ImageKitUploader";
import { useToast } from "@/components/admin/ToastProvider";
import type { WebsiteSettingsRecord } from "@/types/cms";

export function SettingsManagerClient() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<WebsiteSettingsRecord>>({});

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((json) => {
        if (json.item) setForm(json.item);
      })
      .catch(() => showToast("Failed to load website settings.", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed.");
      setForm(json.item);
      showToast("Website settings saved and applied.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed.", "error");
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
            Website Settings
          </h2>
          <p className="font-body text-sm text-charcoal/70">
            Configure global branding, contact details, social URLs, footer, and
            SEO metadata.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-button bg-gold px-5 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light sm:w-auto"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-card border border-soft-grey bg-white p-6 shadow-card">
          <h3 className="font-heading text-lg font-semibold text-navy">
            Contact &amp; Institutional Info
          </h3>
          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
              Contact Email
            </label>
            <input
              type="email"
              value={form.contact_email ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, contact_email: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
              Contact Phone
            </label>
            <input
              type="text"
              value={form.contact_phone ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, contact_phone: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
              Office Address
            </label>
            <input
              type="text"
              value={form.office_address ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, office_address: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
              Google Maps URL
            </label>
            <input
              type="url"
              value={form.google_maps_url ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, google_maps_url: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={form.linkedin_url ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, linkedin_url: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
              WhatsApp URL
            </label>
            <input
              type="url"
              value={form.whatsapp_url ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, whatsapp_url: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-4 rounded-card border border-soft-grey bg-white p-6 shadow-card">
          <h3 className="font-heading text-lg font-semibold text-navy">
            Branding, Footer &amp; SEO
          </h3>
          <ImageKitUploader
            folder="general"
            label="Website Logo"
            value={form.logo_url}
            onUploaded={(res) =>
              setForm((p) => ({
                ...p,
                logo_url: res.url,
                logo_imagekit_file_id: res.fileId,
              }))
            }
          />
          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
              SEO Title
            </label>
            <input
              type="text"
              value={form.seo_title ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, seo_title: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
              SEO Description
            </label>
            <textarea
              rows={3}
              value={form.seo_description ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, seo_description: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
              Footer Description
            </label>
            <textarea
              rows={2}
              value={form.footer_description ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, footer_description: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
              Footer Copyright Text
            </label>
            <input
              type="text"
              value={form.footer_copyright ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, footer_copyright: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

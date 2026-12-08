"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Eye, Loader2, Save, Send } from "lucide-react";
import { ImageKitUploader } from "@/components/admin/ImageKitUploader";
import { useToast } from "@/components/admin/ToastProvider";
import { buildHeroHeadingLines } from "@/lib/hero";
import type { HeroSectionData } from "@/types/cms";

export function HeroManagerClient() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [form, setForm] = useState<Partial<HeroSectionData>>({
    eyebrow: "",
    heading: "",
    description: "",
    image_url: "/images/hero/Sunny Campus Clock Tower Building.png",
    image_alt: "",
    imagekit_file_id: null,
    primary_cta_text: "Explore Our Services",
    primary_cta_url: "/services",
    secondary_cta_text: "About SARIF",
    secondary_cta_url: "/about",
    overlay_opacity: 0.85,
    is_visible: true,
    display_order: 1,
    status: "published",
  });

  useEffect(() => {
    fetch("/api/admin/hero")
      .then((res) => res.json())
      .then((json) => {
        if (json.items && json.items.length > 0) {
          setForm(json.items[0]);
        }
      })
      .catch(() => showToast("Failed to load hero configuration.", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSave = async (targetStatus: "draft" | "published") => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          status: targetStatus,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save hero.");
      setForm(json.item);
      showToast(
        targetStatus === "published"
          ? "Hero section published to live website."
          : "Hero section saved as draft."
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save hero.",
        "error"
      );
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
            Homepage Hero Section
          </h2>
          <p className="font-body text-sm text-charcoal/70">
            Manage headline, description, campus hero imagery, CTAs, and
            visibility.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
          <button
            type="button"
            onClick={() => setPreviewOpen((p) => !p)}
            className="inline-flex items-center justify-center gap-1.5 rounded-button border border-navy/25 bg-white px-2.5 py-2 font-body text-xs font-semibold text-navy hover:border-gold sm:px-4"
          >
            <Eye className="h-4 w-4 shrink-0" />
            <span>{previewOpen ? "Hide" : "Preview"}</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave("draft")}
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 rounded-button border border-navy bg-white px-2.5 py-2 font-body text-xs font-semibold text-navy hover:bg-ivory disabled:opacity-60 sm:px-4"
          >
            <Save className="h-4 w-4 shrink-0" />
            <span>Draft</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave("published")}
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 rounded-button bg-gold px-2.5 py-2 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light disabled:opacity-60 sm:px-4"
          >
            <Send className="h-4 w-4 shrink-0" />
            <span>{saving ? "Saving..." : "Publish"}</span>
          </button>
        </div>
      </div>

      {/* Live Preview */}
      {previewOpen && (
        <div className="relative overflow-hidden rounded-xl border border-gold/40 bg-navy p-8 text-ivory shadow-elevated">
          {form.image_url && (
            <Image
              src={form.image_url}
              alt={form.image_alt || "Hero preview"}
              fill
              className="object-cover opacity-35"
              unoptimized={form.image_url.startsWith("http")}
            />
          )}
          <div className="relative z-10 max-w-xl">
            <h3 className="mt-2 font-heading text-3xl font-semibold leading-tight text-white">
              {buildHeroHeadingLines(form.heading ?? "").map((line, idx) => (
                <span key={`${line.text}-${idx}`} className="block">
                  {line.text}
                  {line.highlight && (
                    <>
                      {" "}
                      <span className="text-gold">{line.highlight}</span>
                    </>
                  )}
                </span>
              ))}
            </h3>
            <div className="my-4 h-[2px] w-14 bg-gold" />
            <p className="font-body text-sm text-ivory/90">{form.description}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-button bg-gold-light px-5 py-2.5 font-body text-xs font-semibold text-navy-dark">
                {form.primary_cta_text}
              </span>
              <span className="rounded-button border border-ivory/40 px-5 py-2.5 font-body text-xs font-semibold text-white">
                {form.secondary_cta_text}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Editor Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-card border border-soft-grey bg-white p-6 shadow-card lg:col-span-7">
          <div className="flex items-center justify-between border-b border-soft-grey pb-3">
            <span className="font-heading text-base font-semibold text-navy">
              Hero Content
            </span>
            <span
              className={`rounded-pill px-2.5 py-0.5 font-body text-[11px] font-semibold uppercase ${
                form.status === "published"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {form.status || "published"}
            </span>
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
              Main Heading *
            </label>
            <input
              type="text"
              required
              value={form.heading ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, heading: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 font-body text-sm text-navy focus:border-gold focus:bg-white focus:outline-none"
            />
            <p className="mt-1 font-body text-[11px] text-charcoal/60">
              The last word of the heading is automatically highlighted in
              champagne gold.
            </p>
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
              Description *
            </label>
            <textarea
              rows={4}
              required
              value={form.description ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 font-body text-sm text-navy focus:border-gold focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
                Primary CTA Text
              </label>
              <input
                type="text"
                value={form.primary_cta_text ?? ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, primary_cta_text: e.target.value }))
                }
                className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 font-body text-sm text-navy focus:border-gold focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
                Primary CTA URL
              </label>
              <input
                type="text"
                value={form.primary_cta_url ?? ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, primary_cta_url: e.target.value }))
                }
                className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 font-body text-sm text-navy focus:border-gold focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
                Secondary CTA Text
              </label>
              <input
                type="text"
                value={form.secondary_cta_text ?? ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, secondary_cta_text: e.target.value }))
                }
                className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 font-body text-sm text-navy focus:border-gold focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
                Secondary CTA URL
              </label>
              <input
                type="text"
                value={form.secondary_cta_url ?? ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, secondary_cta_url: e.target.value }))
                }
                className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 font-body text-sm text-navy focus:border-gold focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-5 rounded-card border border-soft-grey bg-white p-6 shadow-card lg:col-span-5">
          <ImageKitUploader
            folder="hero"
            label="Hero Background Image"
            value={form.image_url}
            altText={form.image_alt ?? ""}
            onUploaded={(res) =>
              setForm((p) => ({
                ...p,
                image_url: res.url,
                imagekit_file_id: res.fileId,
              }))
            }
            onRemove={() =>
              setForm((p) => ({
                ...p,
                image_url: "",
                imagekit_file_id: null,
              }))
            }
          />

          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
              Image Alt Text
            </label>
            <input
              type="text"
              value={form.image_alt ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, image_alt: e.target.value }))
              }
              className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 font-body text-sm text-navy focus:border-gold focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
              Overlay Opacity ({Number(form.overlay_opacity ?? 0.85).toFixed(2)})
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={form.overlay_opacity ?? 0.85}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  overlay_opacity: Number(e.target.value),
                }))
              }
              className="w-full accent-gold"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
                Display Order
              </label>
              <input
                type="number"
                min={1}
                value={form.display_order ?? 1}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    display_order: Number(e.target.value) || 1,
                  }))
                }
                className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2 font-body text-sm text-navy"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 font-body text-sm font-medium text-navy">
                <input
                  type="checkbox"
                  checked={form.is_visible !== false}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, is_visible: e.target.checked }))
                  }
                  className="h-4 w-4 accent-gold"
                />
                Section Visible
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

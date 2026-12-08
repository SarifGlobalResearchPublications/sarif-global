"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  Copy,
  Edit3,
  FolderPlus,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { ImageKitUploader } from "@/components/admin/ImageKitUploader";
import { useToast } from "@/components/admin/ToastProvider";
import type { GalleryCategoryRecord, GalleryImageRecord } from "@/types/cms";

export function MediaManagerClient() {
  const { showToast } = useToast();

  const [categories, setCategories] = useState<GalleryCategoryRecord[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImageRecord[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [gallerySearch, setGallerySearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [editingCat, setEditingCat] =
    useState<Partial<GalleryCategoryRecord> | null>(null);
  const [editingImg, setEditingImg] =
    useState<Partial<GalleryImageRecord> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "category" | "image";
    id: string;
    label: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const loadGallery = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/gallery");
      const json = await res.json();
      setCategories(json.categories ?? []);
      setGalleryImages(json.images ?? []);
    } catch {
      showToast("Failed to load media library.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/gallery")
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        setCategories(json.categories ?? []);
        setGalleryImages(json.images ?? []);
      })
      .catch(() => {
        if (active) showToast("Failed to load media library.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSaveCategory = async () => {
    if (!editingCat) return;
    setSaving(true);
    try {
      const isNew = !editingCat.id;
      const res = await fetch("/api/admin/gallery", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editingCat, kind: "category" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save category.");
      showToast(isNew ? "Category created." : "Category updated.");
      setEditingCat(null);
      await loadGallery();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveGalleryImage = async () => {
    if (!editingImg) return;
    setSaving(true);
    try {
      const isNew = !editingImg.id;
      const res = await fetch("/api/admin/gallery", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editingImg, kind: "image" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save image.");
      showToast(
        isNew
          ? "Image uploaded to ImageKit & saved to Gallery."
          : "Gallery image updated."
      );
      setEditingImg(null);
      await loadGallery();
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
      const res = await fetch(
        `/api/admin/gallery?id=${deleteTarget.id}&kind=${deleteTarget.kind}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Delete failed.");
      showToast(`Deleted "${deleteTarget.label}".`);
      setDeleteTarget(null);
      await loadGallery();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    showToast("Image URL copied to clipboard.");
  };

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const filteredGallery = galleryImages.filter((img) => {
    const matchesCat =
      selectedCat === "all" || img.category_id === selectedCat;
    const q = gallerySearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      img.title.toLowerCase().includes(q) ||
      (img.caption ?? "").toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-navy">
            Media Library &amp; Gallery
          </h2>
          <p className="font-body text-sm text-charcoal/70">
            Upload images to ImageKit, organize categories, and manage your
            public SARIF Gallery in one place.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <button
            type="button"
            onClick={() =>
              setEditingCat({
                name: "",
                description: "",
                display_order: categories.length + 1,
                is_active: true,
              })
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-button border border-navy bg-white px-3.5 py-2 font-body text-xs font-semibold text-navy hover:bg-navy hover:text-white"
          >
            <FolderPlus className="h-3.5 w-3.5" /> New Category
          </button>
          <button
            type="button"
            onClick={() =>
              setEditingImg({
                category_id: categories[0]?.id ?? null,
                title: "",
                caption: "",
                image_url: "",
                image_alt: "",
                is_active: true,
                display_order: galleryImages.length + 1,
              })
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-button bg-gold px-4 py-2 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light"
          >
            <Plus className="h-4 w-4" /> Upload Image
          </button>
        </div>
      </div>

      {/* Categories Strip */}
      <div className="rounded-card border border-soft-grey bg-white p-4 shadow-card sm:p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-navy/80">
            Categories ({categories.length})
          </h3>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="inline-flex items-center gap-2 rounded-lg border border-soft-grey bg-ivory/60 px-3 py-1.5 font-body text-xs"
            >
              <span className="font-semibold text-navy">{cat.name}</span>
              {!cat.is_active && (
                <span className="rounded-pill bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                  Hidden
                </span>
              )}
              <button
                type="button"
                onClick={() => setEditingCat(cat)}
                aria-label={`Edit ${cat.name}`}
                className="text-navy/60 hover:text-navy"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setDeleteTarget({
                    kind: "category",
                    id: cat.id,
                    label: cat.name,
                  })
                }
                aria-label={`Delete ${cat.name}`}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45" />
          <input
            type="text"
            value={gallerySearch}
            onChange={(e) => setGallerySearch(e.target.value)}
            placeholder="Search images by title or caption..."
            className="w-full rounded-button border border-soft-grey bg-white py-2 pl-9 pr-4 font-body text-sm text-navy"
          />
        </div>
        <select
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
          className="rounded-button border border-soft-grey bg-white px-3.5 py-2 font-body text-sm text-navy"
        >
          <option value="all">All Categories ({galleryImages.length})</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Unified Gallery Grid */}
      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gold" />
        </div>
      ) : filteredGallery.length === 0 ? (
        <div className="rounded-card border border-soft-grey bg-white p-10 text-center font-body text-sm text-charcoal/65">
          No images found. Click &ldquo;Upload Image&rdquo; to upload an image
          to ImageKit and add it to the gallery.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {filteredGallery.map((img) => (
            <div
              key={img.id}
              className="overflow-hidden rounded-card border border-soft-grey bg-white shadow-card"
            >
              <div className="relative h-44 w-full bg-ivory">
                <Image
                  src={img.image_url}
                  alt={img.image_alt || img.title}
                  fill
                  className="object-cover"
                  unoptimized={img.image_url.startsWith("http")}
                />
                <span className="absolute left-2 top-2 rounded-pill bg-navy/85 px-2.5 py-0.5 font-body text-[10px] font-semibold text-white">
                  {(img.category_id && categoryMap.get(img.category_id)) ||
                    "Uncategorized"}
                </span>
                {!img.is_active && (
                  <span className="absolute right-2 top-2 rounded-pill bg-amber-100 px-2 py-0.5 font-body text-[10px] font-semibold text-amber-800">
                    Hidden
                  </span>
                )}
              </div>
              <div className="p-3.5">
                <p className="truncate font-heading text-sm font-semibold text-navy">
                  {img.title}
                </p>
                <p className="mt-0.5 line-clamp-1 font-body text-xs text-charcoal/65">
                  {img.caption || "No caption"}
                </p>
                <div className="mt-3 flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyUrl(img.image_url)}
                    title="Copy URL"
                    aria-label="Copy URL"
                    className="rounded-button border border-soft-grey p-1.5 text-navy hover:border-gold"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingImg(img)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-button border border-navy/20 py-1.5 font-body text-xs font-semibold text-navy hover:bg-navy hover:text-white"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        kind: "image",
                        id: img.id,
                        label: img.title,
                      })
                    }
                    aria-label={`Delete ${img.title}`}
                    className="rounded-button border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Category Modal */}
      {editingCat && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[80] !mt-0 flex h-screen w-screen items-center justify-center p-4"
        >
          <div
            onClick={() => setEditingCat(null)}
            className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-soft-grey bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-soft-grey pb-3">
              <h3 className="font-heading text-lg font-semibold text-navy">
                {editingCat.id ? "Edit Category" : "New Gallery Category"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="text-charcoal/60 hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={editingCat.name ?? ""}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, name: e.target.value })
                  }
                  placeholder="e.g. Academic Seminars"
                  className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingCat.description ?? ""}
                  onChange={(e) =>
                    setEditingCat({
                      ...editingCat,
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center justify-between gap-4 pt-1">
                <input
                  type="number"
                  min={1}
                  value={editingCat.display_order ?? 1}
                  onChange={(e) =>
                    setEditingCat({
                      ...editingCat,
                      display_order: Number(e.target.value) || 1,
                    })
                  }
                  className="w-24 rounded-button border border-soft-grey bg-ivory/40 px-3 py-1.5 text-xs"
                />
                <label className="inline-flex items-center gap-2 font-body text-xs font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={editingCat.is_active !== false}
                    onChange={(e) =>
                      setEditingCat({
                        ...editingCat,
                        is_active: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-gold"
                  />
                  Active
                </label>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="rounded-button border border-soft-grey px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCategory}
                disabled={saving}
                className="rounded-button bg-gold px-4 py-2 text-xs font-semibold text-navy-dark shadow-gold"
              >
                {saving ? "Saving..." : "Save Category"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload / Edit Gallery Image Modal */}
      {editingImg && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[80] !mt-0 flex h-screen w-screen items-center justify-center p-4"
        >
          <div
            onClick={() => setEditingImg(null)}
            className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-soft-grey bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-soft-grey pb-3">
              <h3 className="font-heading text-lg font-semibold text-navy">
                {editingImg.id ? "Edit Gallery Image" : "Upload Gallery Image"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingImg(null)}
                className="text-charcoal/60 hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                    Image Title *
                  </label>
                  <input
                    type="text"
                    value={editingImg.title ?? ""}
                    onChange={(e) =>
                      setEditingImg({ ...editingImg, title: e.target.value })
                    }
                    className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                    Category
                  </label>
                  <select
                    value={editingImg.category_id ?? ""}
                    onChange={(e) =>
                      setEditingImg({
                        ...editingImg,
                        category_id: e.target.value || null,
                      })
                    }
                    className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                  Caption
                </label>
                <input
                  type="text"
                  value={editingImg.caption ?? ""}
                  onChange={(e) =>
                    setEditingImg({ ...editingImg, caption: e.target.value })
                  }
                  className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                />
              </div>

              <ImageKitUploader
                folder="general"
                label="Upload / Replace Image (ImageKit)"
                value={editingImg.image_url}
                altText={editingImg.image_alt ?? ""}
                onUploaded={(res) =>
                  setEditingImg({
                    ...editingImg,
                    image_url: res.url,
                    imagekit_file_id: res.fileId,
                    title: editingImg.title || res.name.replace(/\.[^.]+$/, ""),
                  })
                }
              />

              <div className="flex items-center justify-between gap-4">
                <input
                  type="number"
                  min={1}
                  value={editingImg.display_order ?? 1}
                  onChange={(e) =>
                    setEditingImg({
                      ...editingImg,
                      display_order: Number(e.target.value) || 1,
                    })
                  }
                  className="w-24 rounded-button border border-soft-grey bg-ivory/40 px-3 py-1.5 text-xs"
                />
                <label className="inline-flex items-center gap-2 font-body text-xs font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={editingImg.is_active !== false}
                    onChange={(e) =>
                      setEditingImg({
                        ...editingImg,
                        is_active: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-gold"
                  />
                  Visible on Public Gallery
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-soft-grey pt-4">
              <button
                type="button"
                onClick={() => setEditingImg(null)}
                className="rounded-button border border-soft-grey px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveGalleryImage}
                disabled={saving}
                className="rounded-button bg-gold px-5 py-2 text-xs font-semibold text-navy-dark shadow-gold"
              >
                {saving ? "Saving..." : "Save Image"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.kind === "category" ? "Category" : "Gallery Image"}`}
        message={`Are you sure you want to delete "${deleteTarget?.label}"?`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

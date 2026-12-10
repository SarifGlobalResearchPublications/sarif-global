"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { Loader2, Trash2, Upload } from "lucide-react";
import type { MediaFolder } from "@/types/cms";

interface UploadedImageResult {
  url: string;
  fileId: string;
  name: string;
  width?: number;
  height?: number;
  size?: number;
}

interface ImageKitUploaderProps {
  folder: MediaFolder;
  value?: string | null;
  altText?: string;
  label?: string;
  variant?: "banner" | "avatar";
  /** "contain" shows the whole image (e.g. certificates); "cover" crops to fill. */
  fit?: "cover" | "contain";
  /**
   * Show the preview in the same ratio the website uses (e.g. "16:9"), so the
   * admin sees exactly what will be shown. Overrides the fixed preview height.
   */
  aspect?: "16:9";
  onUploaded: (result: UploadedImageResult) => void;
  onRemove?: () => void;
}

export function ImageKitUploader({
  folder,
  value,
  altText = "",
  label = "Image",
  variant = "banner",
  fit = "cover",
  aspect,
  onUploaded,
  onRemove,
}: ImageKitUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must be 10 MB or less.");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const authRes = await fetch("/api/admin/imagekit-auth");
      const authJson = await authRes.json();
      if (!authRes.ok) {
        throw new Error(authJson.error || "Failed to authenticate upload.");
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileName", file.name);
      formData.append("folder", `/sarif/${folder}`);
      formData.append("publicKey", authJson.publicKey);
      formData.append("signature", authJson.signature);
      formData.append("expire", String(authJson.expire));
      formData.append("token", authJson.token);
      formData.append("useUniqueFileName", "true");

      const ikRes = await fetch(
        "https://upload.imagekit.io/api/v1/files/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const ikData = await ikRes.json();
      if (!ikRes.ok) {
        throw new Error(ikData.message || "ImageKit upload failed.");
      }

      // Register metadata in Supabase media_assets
      await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file_name: ikData.name || file.name,
          url: ikData.url,
          imagekit_file_id: ikData.fileId,
          folder,
          alt_text: altText || file.name.replace(/\.[^.]+$/, ""),
          width: ikData.width ?? null,
          height: ikData.height ?? null,
          file_size: ikData.size ?? file.size,
          mime_type: file.type,
        }),
      });

      onUploaded({
        url: ikData.url,
        fileId: ikData.fileId,
        name: ikData.name || file.name,
        width: ikData.width,
        height: ikData.height,
        size: ikData.size ?? file.size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
          {label}
        </span>
        {value && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1 font-body text-xs font-medium text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        )}
      </div>

      {value ? (
        variant === "avatar" ? (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-soft-grey bg-ivory/40 p-3 sm:flex-row sm:items-center">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-soft-grey bg-white sm:h-28 sm:w-28">
              <Image
                src={value}
                alt={altText || label}
                fill
                className="object-contain p-1"
                unoptimized={value.startsWith("http")}
              />
            </div>
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <p className="truncate font-body text-xs text-charcoal/75">
                {value}
              </p>
              <div className="mt-2.5 flex flex-wrap justify-center gap-2 sm:justify-start">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-1.5 rounded-button border border-navy bg-white px-3 py-1.5 font-body text-xs font-semibold text-navy hover:bg-navy hover:text-white"
                >
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Replace Photo
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-lg border border-soft-grey bg-ivory/50">
            <div
              className={`relative w-full ${
                aspect === "16:9"
                  ? "aspect-[16/9] bg-ivory"
                  : fit === "contain"
                  ? "h-64 bg-white"
                  : "h-44"
              }`}
            >
              <Image
                src={value}
                alt={altText || label}
                fill
                className={fit === "contain" ? "object-contain p-2" : "object-cover"}
                unoptimized={value.startsWith("http")}
              />
            </div>
            <div className="flex items-center justify-between border-t border-soft-grey bg-white px-3 py-2">
              <span className="truncate font-body text-xs text-charcoal/75">
                {value}
              </span>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="ml-3 inline-flex shrink-0 items-center gap-1.5 rounded-button border border-navy px-2.5 py-1 font-body text-xs font-semibold text-navy hover:bg-navy hover:text-white"
              >
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                Replace
              </button>
            </div>
          </div>
        )
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-soft-grey bg-ivory/40 px-4 text-center transition-colors hover:border-gold hover:bg-ivory ${
            variant === "avatar" ? "py-4" : "py-7"
          }`}
        >
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-gold" />
          ) : (
            <Upload className="h-6 w-6 text-gold" />
          )}
          <span className="font-body text-sm font-medium text-navy">
            {uploading ? "Uploading to ImageKit..." : "Click to upload image"}
          </span>
          <span className="font-body text-xs text-charcoal/60">
            PNG, JPG, WebP up to 10 MB
            {aspect === "16:9" && " · Best size 1600 × 900 (16:9)"}
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {error && (
        <p className="font-body text-xs font-medium text-red-600">{error}</p>
      )}
    </div>
  );
}

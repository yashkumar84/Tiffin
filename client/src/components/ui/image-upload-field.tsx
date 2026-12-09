"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { type ChangeEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { clientEnv } from "@/config/env";
import { getBrowserTenantSlug } from "@/lib/tenant";
import { useAuthStore } from "@/stores/auth-store";

interface ImageUploadFieldProps {
  label: string;
  folder: "menus" | "logos";
  value: string | null | undefined;
  onChange: (url: string | null) => void;
}

export function ImageUploadField({
  label,
  folder,
  value,
  onChange,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);

      const { accessToken } = useAuthStore.getState();
      const subdomainSlug = getBrowserTenantSlug();
      const res = await fetch(`${clientEnv.NEXT_PUBLIC_API_URL}/uploads/image`, {
        method: "POST",
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          ...(subdomainSlug ? { "X-Tenant-Slug": subdomainSlug } : {}),
        },
        credentials: "include",
        body: form,
      });
      const json = (await res.json()) as {
        data?: { url: string };
        message?: string;
      };
      if (!res.ok || !json.data?.url) {
        throw new Error(json.message ?? "Upload failed");
      }
      onChange(json.data.url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <span className="block text-sm font-medium text-[#1C1917]">{label}</span>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFile}
        className="hidden"
      />
      {value ? (
        <div className="flex items-center gap-3 rounded-md border border-[#E7E5E4] bg-[#FAF7F2] p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label}
            className="h-14 w-14 rounded-md object-cover border border-[#E7E5E4]"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-[#1C1917] truncate">Uploaded image</p>
            <div className="mt-1 flex gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => onChange(null)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full flex items-center justify-center gap-2 rounded-md border border-dashed border-[#D6D3D1] bg-[#FAF7F2] px-3 py-3 text-xs font-medium text-[#57534E] hover:border-[#EA580C] hover:text-[#EA580C] transition-colors cursor-pointer"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {uploading ? "Uploading to Cloudinary..." : "Upload JPG / PNG / WebP (max 5 MB)"}
        </button>
      )}
    </div>
  );
}


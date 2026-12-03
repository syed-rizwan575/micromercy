"use client";

import * as React from "react";
import { ImagePlus, X } from "lucide-react";
import { compressImage, dataUrlBytes } from "@/lib/client/compress";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Receipt/screenshot upload with client-side HTML5 Canvas compression:
 * max width 1000px, WebP, quality 0.7 (under 150 KB) — before any upload.
 */
export function ReceiptUpload({
  value,
  onChange,
  label,
  helper,
  required = false,
}: {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  label: string;
  helper?: string;
  required?: boolean;
}) {
  const { t } = useLang();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [dragOver, setDragOver] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError(t("donate.error"));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const compressed = await compressImage(file);
      onChange(compressed);
    } catch {
      setError(t("donate.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-slate-800">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>

      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={() => !busy && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-5 text-center transition-colors",
          dragOver
            ? "border-emerald-500 bg-emerald-50"
            : "border-slate-300 bg-slate-50 hover:border-emerald-400 hover:bg-emerald-50/50"
        )}
      >
        {busy ? (
          <p className="text-sm font-medium text-emerald-700">{t("donate.compressing")}</p>
        ) : value ? (
          <div className="relative w-full">
            <img
              src={value}
              alt={label}
              className="mx-auto max-h-52 rounded-lg border border-slate-200 object-contain shadow-sm"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange(null);
              }}
              aria-label={t("nav.close")}
              className="absolute end-0 top-0 rounded-full bg-slate-900/80 p-1.5 text-white transition hover:bg-red-600"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="mt-2 text-xs font-medium text-emerald-700">
              {t("donate.compressed")} · {Math.round(dataUrlBytes(value) / 1024)} KB
            </p>
          </div>
        ) : (
          <>
            <ImagePlus className="h-8 w-8 text-emerald-700" aria-hidden />
            <p className="text-sm font-semibold text-emerald-800">{t("donate.chooseImage")}</p>
            <p className="text-xs text-slate-500">{t("donate.orDrop")}</p>
          </>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {helper && <p className="text-xs leading-relaxed text-slate-500">{helper}</p>}
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

"use client";

import { Languages } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Prominent EN / اردو pill toggle used in the navbar and the sidebar. */
export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang, t } = useLang();

  return (
    <div
      role="group"
      aria-label={t("common.language")}
      className={cn(
        "relative flex items-center rounded-full border border-emerald-200 bg-emerald-50 p-1 shadow-sm",
        className
      )}
    >
      <Languages className="mx-1.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden />
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={cn(
          "rounded-full px-3 py-1 text-sm font-semibold transition-colors",
          lang === "en"
            ? "bg-emerald-800 text-white shadow"
            : "text-emerald-800 hover:bg-emerald-100"
        )}
      >
        {t("common.englishShort")}
      </button>
      <button
        type="button"
        onClick={() => setLang("ur")}
        aria-pressed={lang === "ur"}
        className={cn(
          "rounded-full px-3 py-1 text-sm font-semibold transition-colors",
          lang === "ur"
            ? "bg-emerald-800 text-white shadow"
            : "text-emerald-800 hover:bg-emerald-100"
        )}
        style={{ fontFamily: '"Noto Nastaliq Urdu", serif' }}
      >
        {t("common.urduShort")}
      </button>
    </div>
  );
}

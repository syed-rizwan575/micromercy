"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function CopyButton({
  value,
  className,
  size = "icon",
}: {
  value: string;
  className?: string;
  size?: "icon" | "sm";
}) {
  const { t } = useLang();
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <Button
      type="button"
      variant={copied ? "secondary" : "outline"}
      size={size}
      onClick={copy}
      className={cn("gap-1 border-emerald-200 text-emerald-800 hover:bg-emerald-50", className)}
      aria-label={t("donate.copy")}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {size === "sm" && (
        <span className="text-xs">{copied ? t("donate.copied") : t("donate.copy")}</span>
      )}
    </Button>
  );
}

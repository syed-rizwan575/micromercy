"use client";

import * as React from "react";
import Link from "next/link";
import { HeartHandshake, Mail, MessageCircle, Phone } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { apiFetch } from "@/lib/client/api";
import type { SiteSettingsInfo } from "@/lib/types";

export function Footer() {
  const { t } = useLang();
  const [settings, setSettings] = React.useState<SiteSettingsInfo | null>(null);

  React.useEffect(() => {
    apiFetch<{ settings: SiteSettingsInfo }>("/api/settings")
      .then((res) => setSettings(res.data?.settings ?? null))
      .catch(() => setSettings(null));
  }, []);

  return (
    <footer
      className="mt-auto bg-slate-900 text-slate-200"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 text-white">
            <HeartHandshake className="h-6 w-6 text-emerald-400" aria-hidden />
            <span className="text-lg font-extrabold">{t("brand.name")}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{t("footer.mission")}</p>
        </div>

        <nav aria-label={t("footer.quickLinks")} className="text-sm">
          <h3 className="mb-3 font-bold text-emerald-400">{t("footer.quickLinks")}</h3>
          <ul className="flex flex-col gap-2">
            <li><Link className="hover:text-emerald-400" href="#/">{t("nav.home")}</Link></li>
            <li><Link className="hover:text-emerald-400" href="#/track">{t("nav.track")}</Link></li>
            <li><Link className="hover:text-emerald-400" href="#/transparency">{t("nav.transparency")}</Link></li>
            <li><Link className="hover:text-emerald-400" href="#/complaints">{t("nav.complaints")}</Link></li>
          </ul>
        </nav>

        <div className="text-sm">
          <h3 className="mb-3 font-bold text-emerald-400">{t("footer.contact")}</h3>
          <ul className="flex flex-col gap-2.5 text-slate-300">
            {settings?.whatsappNumber && (
              <li className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                <span>{t("footer.whatsapp")}: {settings.whatsappNumber}</span>
              </li>
            )}
            {settings?.phoneNumber && (
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                <span>{t("footer.phone")}: {settings.phoneNumber}</span>
              </li>
            )}
            {settings?.supportEmail && (
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                <span>{t("footer.email")}: {settings.supportEmail}</span>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {t("brand.name")}. {t("footer.rights")}
          </p>
          <p>{t("footer.transparencyNote")}</p>
        </div>
      </div>
    </footer>
  );
}

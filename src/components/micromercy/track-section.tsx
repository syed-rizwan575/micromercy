"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { BadgeCheck, Clock, Heart, Search, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/client/api";
import { clearTrackingCodes, getSavedTrackingCodes } from "@/lib/client/storage";
import { formatPkr } from "@/lib/client/format";
import { useLang } from "@/lib/i18n";

interface TrackedDonation {
  trackingCode: string;
  donorName: string | null;
  isAnonymous: boolean;
  amountPkr: number;
  paymentMethod: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export function TrackSection() {
  const { t } = useLang();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<TrackedDonation[]>([]);
  const [notFound, setNotFound] = React.useState(false);
  const [saved, setSaved] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(false);

  async function fetchOne(code: string): Promise<TrackedDonation | null> {
    const res = await apiFetch<{ donation: TrackedDonation }>(
      `/api/donations/track?code=${encodeURIComponent(code)}`
    );
    return res.ok ? res.data?.donation ?? null : null;
  }

  const loadCodes = React.useCallback(async (codes: string[]) => {
    setLoading(true);
    setNotFound(false);
    const unique = Array.from(new Set(codes.map((c) => c.trim().toUpperCase()).filter(Boolean)));
    const found = await Promise.all(unique.map(fetchOne));
    setResults(found.filter((d): d is TrackedDonation => d !== null));
    setLoading(false);
  }, []);

  // Auto-load saved tracking codes on mount
  React.useEffect(() => {
    const codes = getSavedTrackingCodes();
    setSaved(codes);
    if (codes.length > 0) loadCodes(codes);
  }, [loadCodes]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const code = query.trim().toUpperCase();
    if (!code) return;
    setLoading(true);
    setNotFound(false);
    const donation = await fetchOne(code);
    if (donation) {
      setResults([donation]);
    } else {
      setResults([]);
      setNotFound(true);
    }
    setLoading(false);
  }

  function showSavedAgain() {
    setQuery("");
    setNotFound(false);
    loadCodes(saved);
  }

  function handleClearSaved() {
    clearTrackingCodes();
    setSaved([]);
    setResults([]);
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="urdu-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {t("track.title")}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
          {t("track.subtitle")}
        </p>
      </div>

      <form onSubmit={handleSearch} className="mb-3 flex gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("track.searchPh")}
          aria-label={t("track.searchPh")}
          className="h-12 text-base"
        />
        <Button type="submit" className="h-12 rounded-xl bg-emerald-700 px-5 hover:bg-emerald-600" disabled={loading}>
          <Search className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          <span className="hidden sm:inline">{t("track.searchBtn")}</span>
        </Button>
      </form>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          {saved.length > 0 ? `${t("track.saved")}: ${saved.length}` : t("track.noSaved")}
        </span>
        {saved.length > 0 && (
          <span className="flex gap-3">
            <button type="button" onClick={showSavedAgain} className="font-semibold text-blue-900 hover:underline">
              {t("track.saved")}
            </button>
            <button type="button" onClick={handleClearSaved} className="font-semibold text-red-600 hover:underline">
              {t("track.clear")}
            </button>
          </span>
        )}
      </div>

      {loading && <p className="py-10 text-center text-sm text-slate-500">{t("common.loading")}</p>}

      {notFound && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-6 text-center text-sm font-medium text-amber-900">
            {t("track.notFound")}
          </CardContent>
        </Card>
      )}

      <div className="space-y-5">
        {results.map((d) => (
          <motion.div
            key={d.trackingCode}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {d.status === "PENDING" && (
              <Card className="border-amber-200 shadow-md shadow-amber-100">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                      <Clock className="h-6 w-6" aria-hidden />
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">{t("track.pendingTitle")}</h2>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">{t("track.pendingBody")}</p>
                    </div>
                  </div>
                  <DonationMeta d={d} />
                </CardContent>
              </Card>
            )}

            {d.status === "APPROVED" && (
              <Card className="border-emerald-300 bg-gradient-to-br from-emerald-50 to-white shadow-lg shadow-emerald-100">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 animate-pulse items-center justify-center rounded-full bg-emerald-600 text-white">
                      <BadgeCheck className="h-6 w-6" aria-hidden />
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-emerald-800">
                        {t("track.approvedTitle")}
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">
                        {t("track.approvedBody", {
                          name: d.isAnonymous
                            ? t("track.kindDonor")
                            : d.donorName || t("track.kindDonor"),
                          amount: formatPkr(d.amountPkr),
                        })}
                      </p>
                      <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-rose-600">
                        <Heart className="h-4 w-4 fill-rose-600 text-rose-600" aria-hidden />
                        {t("track.approvedTitle")}
                      </p>
                    </div>
                  </div>
                  <DonationMeta d={d} />
                </CardContent>
              </Card>
            )}

            {d.status === "REJECTED" && (
              <Card className="border-red-200 bg-red-50/60 shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                      <XCircle className="h-6 w-6" aria-hidden />
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-red-800">{t("track.rejectedTitle")}</h2>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">{t("track.rejectedBody")}</p>
                      <Button asChild className="mt-4 rounded-full bg-red-700 hover:bg-red-600">
                        <a href="#/">{t("track.resubmit")}</a>
                      </Button>
                    </div>
                  </div>
                  <DonationMeta d={d} />
                </CardContent>
              </Card>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function DonationMeta({ d }: { d: TrackedDonation }) {
  const { t } = useLang();
  return (
    <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-white/80 p-4 text-sm ring-1 ring-slate-100 sm:grid-cols-4">
      <div>
        <dt className="text-xs text-slate-500">{t("track.codeLabel")}</dt>
        <dd className="font-mono font-bold text-slate-900">{d.trackingCode}</dd>
      </div>
      <div>
        <dt className="text-xs text-slate-500">{t("track.amountLabel")}</dt>
        <dd className="font-bold text-emerald-800">{formatPkr(d.amountPkr)}</dd>
      </div>
      <div>
        <dt className="text-xs text-slate-500">{t("track.methodLabel")}</dt>
        <dd className="font-semibold text-slate-800">{d.paymentMethod}</dd>
      </div>
      <div>
        <dt className="text-xs text-slate-500">{t("track.dateLabel")}</dt>
        <dd className="font-semibold text-slate-800">
          {new Date(d.createdAt).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi" })}
        </dd>
      </div>
    </dl>
  );
}

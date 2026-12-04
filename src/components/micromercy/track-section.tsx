"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  BadgeCheck,
  Clock,
  EyeOff,
  Heart,
  Search,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/client/api";
import { clearTrackingCodes, getSavedTrackingCodes } from "@/lib/client/storage";
import { formatPkr } from "@/lib/client/format";
import { useLang } from "@/lib/i18n";
import { ReceiptUpload } from "./receipt-upload";

interface TrackedDonation {
  trackingCode: string;
  donorName: string | null;
  isAnonymous: boolean;
  amountPkr: number;
  paymentMethod: string;
  transactionId: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "IGNORED" | "NEEDS_REVISION";
  adminNote: string | null;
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

  function handleUpdated(updated: TrackedDonation) {
    setResults((prev) =>
      prev.map((item) => (item.trackingCode === updated.trackingCode ? updated : item))
    );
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

            {d.status === "NEEDS_REVISION" && (
              <RevisionCard d={d} onUpdated={handleUpdated} />
            )}

            {d.status === "IGNORED" && (
              <Card className="border-slate-300 bg-slate-50 shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                      <EyeOff className="h-6 w-6" aria-hidden />
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">{t("track.ignoredTitle")}</h2>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">{t("track.ignoredBody")}</p>
                      <Button asChild className="mt-4 rounded-full bg-emerald-700 hover:bg-emerald-600">
                        <a href="#/">{t("track.resubmit")}</a>
                      </Button>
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

function RevisionCard({
  d,
  onUpdated,
}: {
  d: TrackedDonation;
  onUpdated: (updated: TrackedDonation) => void;
}) {
  const { t } = useLang();
  const [amount, setAmount] = React.useState(String(d.amountPkr));
  const [tid, setTid] = React.useState(d.transactionId);
  const [newReceipt, setNewReceipt] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleResubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const amountNum = Math.floor(Number(amount));
    if (!Number.isFinite(amountNum) || amountNum < 1) {
      setError(t("donate.invalidAmount"));
      return;
    }
    if (tid.trim().length < 4) {
      setError(t("donate.tidHelp"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ ok?: boolean; donation?: TrackedDonation; error?: string }>(
        "/api/donations/track",
        {
          method: "PATCH",
          body: JSON.stringify({
            trackingCode: d.trackingCode,
            amountPkr: amountNum,
            transactionId: tid.trim(),
            receiptData: newReceipt,
          }),
        }
      );

      if (res.ok && res.data?.donation) {
        onUpdated(res.data.donation);
        return;
      }

      if (res.data?.error === "DUPLICATE_TID") setError(t("donate.dupTid"));
      else setError(t("donate.error"));
    } catch {
      setError(t("donate.error"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="border-blue-300 bg-blue-50/50 shadow-md">
      <CardContent className="space-y-4 p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-800">
            <AlertCircle className="h-6 w-6" aria-hidden />
          </span>
          <div className="flex-1">
            <h2 className="text-lg font-extrabold text-blue-950">{t("track.revisionTitle")}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">{t("track.revisionBody")}</p>
            {d.adminNote && (
              <div className="mt-3 rounded-xl border border-blue-200 bg-white p-3 text-sm">
                <p className="text-xs font-bold uppercase tracking-wide text-blue-900">
                  {t("track.adminComment")}
                </p>
                <p className="mt-1 font-medium text-slate-800">{d.adminNote}</p>
              </div>
            )}
          </div>
        </div>

        <DonationMeta d={d} />

        <form onSubmit={handleResubmit} className="space-y-4 rounded-2xl border border-blue-200 bg-white p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`rev-amount-${d.trackingCode}`}>{t("track.updateAmount")}</Label>
              <Input
                id={`rev-amount-${d.trackingCode}`}
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`rev-tid-${d.trackingCode}`}>{t("track.updateTid")}</Label>
              <Input
                id={`rev-tid-${d.trackingCode}`}
                value={tid}
                onChange={(e) => setTid(e.target.value)}
                maxLength={80}
                required
              />
            </div>
          </div>

          <ReceiptUpload
            value={newReceipt}
            onChange={setNewReceipt}
            label={t("track.updateReceiptOptional")}
          />

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-blue-900 font-bold hover:bg-blue-800"
          >
            {submitting ? t("donate.submitting") : t("track.submitRevision")}
          </Button>
        </form>
      </CardContent>
    </Card>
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
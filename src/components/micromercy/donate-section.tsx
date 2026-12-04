"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  Clock,
  HeartHandshake,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { apiFetch } from "@/lib/client/api";
import { saveTrackingCode } from "@/lib/client/storage";
import { useLang } from "@/lib/i18n";
import { CopyButton } from "./copy-button";
import { ReceiptUpload } from "./receipt-upload";
import type { PaymentAccountInfo, SiteSettingsInfo } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SubmitResponse {
  ok?: boolean;
  trackingCode?: string;
  error?: string;
  isPermanent?: boolean;
  secondsRemaining?: number | null;
}

export function DonateSection() {
  const { t } = useLang();
  const [accounts, setAccounts] = React.useState<PaymentAccountInfo[] | null>(null);
  const [donationsEnabled, setDonationsEnabled] = React.useState<boolean>(true);
  const [selected, setSelected] = React.useState<PaymentAccountInfo | null>(null);
  const [receipt, setReceipt] = React.useState<string | null>(null);
  const [name, setName] = React.useState("");
  const [anonymous, setAnonymous] = React.useState(false);
  const [amount, setAmount] = React.useState("");
  const [tid, setTid] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [trackingCode, setTrackingCode] = React.useState<string | null>(null);
  const [blockedSeconds, setBlockedSeconds] = React.useState<number | null>(null);
  const [permanentBlock, setPermanentBlock] = React.useState(false);

  React.useEffect(() => {
    apiFetch<{ accounts: PaymentAccountInfo[] }>("/api/payment-accounts")
      .then((res) => setAccounts(res.data?.accounts ?? []))
      .catch(() => setAccounts([]));

    apiFetch<{ settings: SiteSettingsInfo }>("/api/settings")
      .then((res) => {
        if (res.ok && res.data?.settings) {
          setDonationsEnabled(res.data.settings.donationsEnabled !== false);
        }
      })
      .catch(() => {});
  }, []);

  // Live countdown while blocked
  React.useEffect(() => {
    if (blockedSeconds === null) return;
    if (blockedSeconds <= 0) {
      setBlockedSeconds(null);
      return;
    }
    const id = setTimeout(() => setBlockedSeconds((s) => (s === null ? null : s - 1)), 1000);
    return () => clearTimeout(id);
  }, [blockedSeconds]);

  function formatCountdown(totalSeconds: number): string {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return h > 0 ? `${h}h ${m}m ${s}s` : `${m}m ${s}s`;
  }

  async function handleSelectAccount(account: PaymentAccountInfo) {
    // Re-check latest toggle status when user clicks a payment method
    try {
      const res = await apiFetch<{ settings: SiteSettingsInfo }>("/api/settings");
      if (res.ok && res.data?.settings && res.data.settings.donationsEnabled === false) {
        setDonationsEnabled(false);
        setSelected(account);
        return;
      }
      setDonationsEnabled(true);
    } catch {
      /* proceed with cached state */
    }
    setSelected(account);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!selected) return;
    if (!receipt) {
      setError(t("donate.receiptRequired"));
      return;
    }
    const amountNum = Math.floor(Number(amount));
    if (!Number.isFinite(amountNum) || amountNum < 1) {
      setError(t("donate.invalidAmount"));
      return;
    }
    if (!anonymous && name.trim().length < 2) {
      setError(t("donate.invalidName"));
      return;
    }
    if (tid.trim().length < 4) {
      setError(t("donate.tidHelp"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<SubmitResponse>("/api/donations/submit", {
        method: "POST",
        body: JSON.stringify({
          donorName: name.trim(),
          isAnonymous: anonymous,
          amountPkr: amountNum,
          paymentMethod: selected.method,
          transactionId: tid.trim(),
          receiptData: receipt,
        }),
      });

      if (res.ok && res.data?.trackingCode) {
        saveTrackingCode(res.data.trackingCode);
        setTrackingCode(res.data.trackingCode);
        return;
      }

      const err = res.data?.error;
      if (err === "DONATIONS_PAUSED") {
        setDonationsEnabled(false);
      } else if (err === "DUPLICATE_TID") setError(t("donate.dupTid"));
      else if (err === "PERMANENT_BLOCK") setPermanentBlock(true);
      else if (err === "ACTOR_BLOCKED") {
        setBlockedSeconds(res.data?.secondsRemaining ?? 600);
      } else setError(t("donate.error"));
    } catch {
      setError(t("donate.error"));
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setSelected(null);
    setReceipt(null);
    setName("");
    setAnonymous(false);
    setAmount("");
    setTid("");
    setError(null);
    setTrackingCode(null);
  }

  // ---------- Success screen ----------
  if (trackingCode) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-12" aria-live="polite">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="overflow-hidden border-emerald-200 shadow-xl shadow-emerald-100">
            <div className="bg-emerald-700 px-6 py-8 text-center text-white">
              <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-200" aria-hidden />
              <h2 className="mt-3 text-2xl font-extrabold">{t("donate.successTitle")}</h2>
            </div>
            <CardContent className="space-y-5 p-6 text-center">
              <p className="text-sm leading-relaxed text-slate-600">{t("donate.successBody")}</p>
              <div className="rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50 px-4 py-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  {t("donate.yourCode")}
                </p>
                <div className="mt-1 flex items-center justify-center gap-3">
                  <p className="text-4xl font-black tracking-widest text-emerald-900">
                    {trackingCode}
                  </p>
                  <CopyButton value={trackingCode} size="sm" />
                </div>
              </div>
              <p className="flex items-center justify-center gap-2 text-xs text-slate-500">
                <Clock className="h-4 w-4 text-amber-500" aria-hidden />
                {t("donate.successNote")}
              </p>
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <Button asChild className="rounded-full bg-emerald-700 hover:bg-emerald-600">
                  <a href="#/track">{t("donate.trackIt")}</a>
                </Button>
                <Button variant="outline" className="rounded-full" onClick={reset}>
                  {t("donate.donateAgain")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </section>
    );
  }

  return (
    <section id="donate" className="scroll-mt-20 bg-gradient-to-b from-white to-emerald-50/60 py-14">
      <div className="mx-auto max-w-5xl px-4">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="urdu-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {t("donate.title")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            {t("donate.subtitle")}
          </p>
        </div>

        {/* Permanent block notice */}
        {permanentBlock && (
          <div className="mx-auto mb-8 max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
            <ShieldCheck className="mx-auto h-8 w-8 text-red-600" aria-hidden />
            <p className="mt-2 text-sm font-medium text-red-800">{t("donate.blockedPerm")}</p>
          </div>
        )}

        {/* Temporary block countdown */}
        {blockedSeconds !== null && (
          <div className="mx-auto mb-8 max-w-2xl rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">
            <Clock className="mx-auto h-8 w-8 text-amber-600" aria-hidden />
            <p className="mt-2 text-sm font-medium text-amber-900">
              {t("donate.blocked")}{" "}
              <span className="rounded bg-amber-100 px-2 py-0.5 font-mono font-bold">
                {formatCountdown(blockedSeconds)}
              </span>
            </p>
          </div>
        )}

        {!selected ? (
          <>
            <h3 className="mb-4 text-lg font-bold text-slate-800">{t("donate.step1")}</h3>
            {accounts === null ? (
              <p className="py-10 text-center text-sm text-slate-500">{t("donate.loadingMethods")}</p>
            ) : accounts.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">{t("donate.noMethods")}</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {accounts.map((account) => (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => handleSelectAccount(account)}
                    className="group rounded-2xl border-2 border-slate-200 bg-white p-5 text-start shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-500 hover:shadow-lg hover:shadow-emerald-100"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-900 transition-colors group-hover:bg-emerald-700 group-hover:text-white">
                      <Banknote className="h-5 w-5" aria-hidden />
                    </span>
                    <p className="mt-3 text-base font-bold text-slate-900">{account.method}</p>
                    <p className="mt-1 text-xs text-slate-500">{account.accountTitle}</p>
                    {account.iban && <p className="mt-1 font-mono text-[11px] text-slate-400">{account.iban}</p>}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : !donationsEnabled ? (
          <Card className="mx-auto max-w-2xl border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-amber-50/40 shadow-lg">
            <CardContent className="space-y-4 p-8 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <HeartHandshake className="h-7 w-7" aria-hidden />
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900">{t("donate.pausedTitle")}</h3>
              <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
                {t("donate.pausedBody")}
              </p>
              <div className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelected(null)}
                  className="gap-1.5 rounded-full border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                >
                  <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
                  {t("donate.pausedBack")}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Left: payment account details */}
            <div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-900 hover:underline"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
                {t("donate.back")}
              </button>
              <Card className="border-emerald-200 shadow-md shadow-emerald-100/60">
                <CardContent className="space-y-4 p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-xl font-extrabold text-slate-900">{selected.method}</h3>
                    <BadgeCheck className="h-6 w-6 text-emerald-600" aria-hidden />
                  </div>
                  <Separator />
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {t("donate.accountTitle")}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="font-bold text-slate-900">{selected.accountTitle}</p>
                        <CopyButton value={selected.accountTitle} />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {t("donate.accountNumber")}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="font-mono text-lg font-bold text-emerald-800">
                          {selected.accountNumber}
                        </p>
                        <CopyButton value={selected.accountNumber} />
                      </div>
                    </div>
                    {selected.iban && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          {t("donate.iban")}
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <p className="break-all font-mono text-sm font-bold text-slate-800">
                            {selected.iban}
                          </p>
                          <CopyButton value={selected.iban} />
                        </div>
                      </div>
                    )}
                    {selected.instructions && (
                      <div className="rounded-xl bg-blue-50 p-3">
                        <p className="text-xs font-bold text-blue-900">{t("donate.instructions")}</p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-700">
                          {selected.instructions}
                        </p>
                      </div>
                    )}
                    {selected.qrCodeData && (
                      <div className="rounded-xl border border-slate-200 p-4 text-center">
                        <p className="mb-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500">
                          <QrCode className="h-4 w-4" aria-hidden /> QR
                        </p>
                        <img
                          src={selected.qrCodeData}
                          alt={`${selected.method} QR code`}
                          className="mx-auto h-40 w-40 rounded-lg bg-white object-contain p-1 shadow-sm ring-1 ring-slate-200"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right: receipt + donor form */}
            <div>
              <h3 className="mb-4 text-lg font-bold text-slate-800">{t("donate.step2")}</h3>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
                  <ReceiptUpload
                    value={receipt}
                    onChange={setReceipt}
                    label={t("donate.receiptTitle")}
                    helper={t("donate.receiptExplain")}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="donor-name">{t("donate.name")}</Label>
                  <Input
                    id="donor-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("donate.namePh")}
                    disabled={anonymous}
                    maxLength={80}
                  />
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <Checkbox
                      checked={anonymous}
                      onCheckedChange={(checked) => setAnonymous(checked === true)}
                      aria-label={t("donate.anonymous")}
                    />
                    {t("donate.anonymous")}
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="amount">{t("donate.amount")}</Label>
                    <Input
                      id="amount"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder={t("donate.amountPh")}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tid">{t("donate.tid")}</Label>
                    <Input
                      id="tid"
                      value={tid}
                      onChange={(e) => setTid(e.target.value)}
                      placeholder={t("donate.tidPh")}
                      maxLength={80}
                      required
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-500">{t("donate.tidHelp")}</p>

                {error && (
                  <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={submitting || permanentBlock || blockedSeconds !== null}
                  className={cn(
                    "h-12 w-full rounded-full text-base font-bold",
                    "bg-emerald-700 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-600"
                  )}
                >
                  {submitting ? t("donate.submitting") : t("donate.submit")}
                </Button>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
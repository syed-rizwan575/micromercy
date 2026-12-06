"use client";

import * as React from "react";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CornerUpLeft,
  Delete,
  Eraser,
  EyeOff,
  ImageOff,
  Loader2,
  Lock,
  LogOut,
  MessageSquareReply,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/client/api";
import { formatPkr } from "@/lib/client/format";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ReceiptUpload } from "./receipt-upload";
import type { ComplaintInfo, PaymentAccountInfo, SiteSettingsInfo } from "@/lib/types";

interface AdminDonation {
  id: string;
  trackingCode: string;
  donorName: string | null;
  isAnonymous: boolean;
  amountPkr: number;
  paymentMethod: string;
  transactionId: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "IGNORED" | "NEEDS_REVISION";
  adminNote: string | null;
  hasReceipt: boolean;
  createdAt: string;
  reviewedAt: string | null;
}

interface StatusCounts {
  PENDING: number;
  APPROVED: number;
  REJECTED: number;
  IGNORED: number;
  NEEDS_REVISION: number;
}

type SortKey = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

export function AdminSection() {
  const { t } = useLang();
  const [authenticated, setAuthenticated] = React.useState<boolean | null>(null);
  const [password, setPassword] = React.useState("");
  const [loginError, setLoginError] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    apiFetch<{ authenticated: boolean }>("/api/admin/session")
      .then((res) => setAuthenticated(Boolean(res.data?.authenticated)))
      .catch(() => setAuthenticated(false));
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setLoginError(false);
    const res = await apiFetch<{ ok?: boolean }>("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (res.ok) {
      setAuthenticated(true);
      setPassword("");
    } else {
      setLoginError(true);
    }
  }

  async function handleLogout() {
    await apiFetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
  }

  if (authenticated === null) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-700" aria-hidden />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <section className="mx-auto max-w-md px-4 py-16">
        <Card className="border-emerald-200 shadow-lg">
          <CardContent className="p-8">
            <div className="mb-6 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-800 text-white">
                <Lock className="h-6 w-6" aria-hidden />
              </span>
              <h1 className="mt-4 text-2xl font-extrabold text-slate-900">{t("admin.loginTitle")}</h1>
              <p className="mt-1 text-sm text-slate-500">{t("admin.loginSubtitle")}</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-password">{t("admin.password")}</Label>
                <Input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("admin.passwordPh")}
                  autoComplete="current-password"
                  required
                />
              </div>
              {loginError && (
                <p role="alert" className="text-sm font-medium text-red-600">
                  {t("admin.loginError")}
                </p>
              )}
              <Button
                type="submit"
                disabled={busy}
                className="h-11 w-full rounded-xl bg-emerald-800 font-bold hover:bg-emerald-700"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {t("admin.loginBtn")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t("nav.admin")}</h1>
          <p className="text-sm text-slate-500">{t("admin.loginSubtitle")}</p>
        </div>
        <Button variant="outline" onClick={handleLogout} className="gap-1.5 rounded-full">
          <LogOut className="h-4 w-4" aria-hidden />
          {t("admin.logout")}
        </Button>
      </div>

      <Tabs defaultValue="verify">
        <TabsList className="mm-scroll flex h-auto w-full flex-wrap justify-start gap-1 rounded-2xl bg-slate-100 p-1.5">
          <TabsTrigger value="verify" className="gap-1.5 rounded-xl">
            <ShieldCheck className="h-4 w-4" aria-hidden />
            {t("admin.tabVerify")}
          </TabsTrigger>
          <TabsTrigger value="accounts" className="gap-1.5 rounded-xl">
            <Banknote className="h-4 w-4" aria-hidden />
            {t("admin.tabAccounts")}
          </TabsTrigger>
          <TabsTrigger value="complaints" className="gap-1.5 rounded-xl">
            <Users className="h-4 w-4" aria-hidden />
            {t("admin.tabComplaints")}
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-1.5 rounded-xl">
            <Settings className="h-4 w-4" aria-hidden />
            {t("admin.tabSettings")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="verify">
          <DonationsTab />
        </TabsContent>
        <TabsContent value="accounts">
          <AccountsTab />
        </TabsContent>
        <TabsContent value="complaints">
          <ComplaintsTab />
        </TabsContent>
        <TabsContent value="settings">
          <SettingsTab />
        </TabsContent>
      </Tabs>
    </section>
  );
}

/* ------------------------------ Tab 1: Donations ------------------------------ */

function DonationsTab() {
  const { t } = useLang();
  const [donations, setDonations] = React.useState<AdminDonation[] | null>(null);
  const [counts, setCounts] = React.useState<StatusCounts>({
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
    IGNORED: 0,
    NEEDS_REVISION: 0,
  });
  const [status, setStatus] = React.useState("ALL");
  const [sort, setSort] = React.useState<SortKey>("date_desc");
  const [receipt, setReceipt] = React.useState<{ id: string; data: string } | null>(null);
  const [zoom, setZoom] = React.useState(1);

  const [returnTarget, setReturnTarget] = React.useState<AdminDonation | null>(null);
  const [returnNote, setReturnNote] = React.useState("");
  const [returning, setReturning] = React.useState(false);

  const load = React.useCallback(async () => {
    const res = await apiFetch<{
      donations: AdminDonation[];
      counts: StatusCounts;
    }>(`/api/admin/donations?status=${status}&sort=${sort}`);
    if (res.ok) {
      setDonations(res.data?.donations ?? []);
      setCounts(
        res.data?.counts ?? {
          PENDING: 0,
          APPROVED: 0,
          REJECTED: 0,
          IGNORED: 0,
          NEEDS_REVISION: 0,
        }
      );
    } else {
      setDonations([]);
    }
  }, [status, sort]);

  React.useEffect(() => {
    setDonations(null);
    load();
  }, [load]);

  async function verify(id: string, action: "APPROVE" | "REJECT" | "IGNORE") {
    if (action === "REJECT" && !window.confirm(t("admin.confirmReject"))) return;
    if (action === "IGNORE" && !window.confirm(t("admin.confirmIgnore"))) return;
    await apiFetch("/api/admin/verify", {
      method: "POST",
      body: JSON.stringify({ id, action }),
    });
    load();
  }

  async function submitReturn(e: React.FormEvent) {
    e.preventDefault();
    if (!returnTarget) return;
    const note = returnNote.trim();
    if (note.length < 3) return;
    setReturning(true);
    const res = await apiFetch("/api/admin/verify", {
      method: "POST",
      body: JSON.stringify({ id: returnTarget.id, action: "RETURN", note }),
    });
    setReturning(false);
    if (res.ok) {
      setReturnTarget(null);
      setReturnNote("");
      load();
    }
  }

  async function purgeReceipt(id: string) {
    if (!window.confirm(t("admin.confirmPurgeReceipt"))) return;
    await apiFetch(`/api/admin/donations/${id}`, { method: "PATCH" });
    load();
  }

  async function removeRecord(id: string) {
    if (!window.confirm(t("admin.confirmDelete"))) return;
    await apiFetch(`/api/admin/donations/${id}`, { method: "DELETE" });
    load();
  }

  async function openReceipt(d: AdminDonation) {
    const res = await apiFetch<{ donation: { receiptData: string | null } }>(
      `/api/admin/donations/${d.id}`
    );
    setReceipt(
      res.ok && res.data?.donation?.receiptData
        ? { id: d.id, data: res.data.donation.receiptData }
        : { id: d.id, data: "" }
    );
    setZoom(1);
  }

  function canPurgeScreenshot(d: AdminDonation): boolean {
    if (d.status !== "APPROVED" || !d.hasReceipt) return false;
    const approvedTime = d.reviewedAt ? new Date(d.reviewedAt).getTime() : new Date(d.createdAt).getTime();
    return Date.now() - approvedTime >= THREE_DAYS_MS;
  }

  const statusBadge = (s: AdminDonation["status"]) => {
    if (s === "PENDING")
      return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">{t("admin.pending")}</Badge>;
    if (s === "APPROVED")
      return <Badge className="bg-emerald-700 text-white hover:bg-emerald-700">{t("admin.approved")}</Badge>;
    if (s === "NEEDS_REVISION")
      return <Badge className="bg-blue-100 text-blue-900 hover:bg-blue-100">{t("admin.needsRevision")}</Badge>;
    if (s === "IGNORED")
      return <Badge className="bg-slate-200 text-slate-700 hover:bg-slate-200">{t("admin.ignored")}</Badge>;
    return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">{t("admin.rejected")}</Badge>;
  };

  const summaryChips: { key: keyof StatusCounts; label: string }[] = [
    { key: "PENDING", label: t("admin.pending") },
    { key: "APPROVED", label: t("admin.approved") },
    { key: "NEEDS_REVISION", label: t("admin.needsRevision") },
    { key: "IGNORED", label: t("admin.ignored") },
    { key: "REJECTED", label: t("admin.rejected") },
  ];

  return (
    <div className="mt-5 space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {summaryChips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={() => setStatus(status === chip.key ? "ALL" : chip.key)}
            className={cn(
              "rounded-2xl border-2 p-3.5 text-center transition",
              status === chip.key ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white"
            )}
          >
            <p className="text-2xl font-black text-slate-900">{counts[chip.key]}</p>
            <p className="text-xs font-semibold text-slate-500">{chip.label}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label className="text-xs text-slate-500">{t("track.statusLabel")}</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t("admin.all")}</SelectItem>
              <SelectItem value="PENDING">{t("admin.pending")}</SelectItem>
              <SelectItem value="APPROVED">{t("admin.approved")}</SelectItem>
              <SelectItem value="NEEDS_REVISION">{t("admin.needsRevision")}</SelectItem>
              <SelectItem value="IGNORED">{t("admin.ignored")}</SelectItem>
              <SelectItem value="REJECTED">{t("admin.rejected")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-slate-500">Sort</Label>
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date_desc">{t("admin.sortDateNew")}</SelectItem>
              <SelectItem value="date_asc">{t("admin.sortDateOld")}</SelectItem>
              <SelectItem value="amount_desc">{t("admin.sortAmountHigh")}</SelectItem>
              <SelectItem value="amount_asc">{t("admin.sortAmountLow")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={load} className="gap-1.5 rounded-lg">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden />
          {t("common.retry")}
        </Button>
      </div>

      <div className="mm-scroll max-h-[580px] space-y-3 overflow-y-auto pe-1">
        {donations === null && (
          <>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </>
        )}
        {donations !== null && donations.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">{t("admin.noDonations")}</p>
        )}
        {donations?.map((d) => (
          <Card
            key={d.id}
            className={cn(
              "border-slate-200",
              d.status === "PENDING" && "border-l-4 border-l-amber-400",
              d.status === "APPROVED" && "border-l-4 border-l-emerald-600",
              d.status === "NEEDS_REVISION" && "border-l-4 border-l-blue-600",
              d.status === "IGNORED" && "border-l-4 border-l-slate-400",
              d.status === "REJECTED" && "border-l-4 border-l-red-400"
            )}
          >
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-slate-900">
                      {d.isAnonymous ? t("transparency.anonymous") : d.donorName}
                    </p>
                    {statusBadge(d.status)}
                    {d.status === "APPROVED" && !d.hasReceipt && (
                      <Badge variant="outline" className="text-[11px] text-slate-500">
                        {t("admin.receiptPurgedBadge")}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    <span className="font-bold text-emerald-800">{formatPkr(d.amountPkr)}</span>
                    {" · "}
                    {d.paymentMethod}
                    {" · "}
                    <span className="font-mono text-xs">{d.transactionId}</span>
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-400">
                    {d.trackingCode} ·{" "}
                    {new Date(d.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Karachi" })}
                  </p>
                  {d.adminNote && (
                    <p className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-900">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      {d.adminNote}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {d.hasReceipt && (
                    <Button variant="outline" size="sm" onClick={() => openReceipt(d)} className="rounded-lg">
                      {t("admin.viewReceipt")}
                    </Button>
                  )}

                  {d.status === "PENDING" && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => verify(d.id, "APPROVE")}
                        className="gap-1 rounded-lg bg-emerald-700 hover:bg-emerald-600"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden />
                        {t("admin.approve")}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setReturnTarget(d);
                          setReturnNote("");
                        }}
                        className="gap-1 rounded-lg border-blue-300 text-blue-900 hover:bg-blue-50"
                      >
                        <CornerUpLeft className="h-4 w-4" aria-hidden />
                        {t("admin.returnRevision")}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => verify(d.id, "IGNORE")}
                        className="gap-1 rounded-lg border-slate-300 text-slate-700 hover:bg-slate-100"
                      >
                        <EyeOff className="h-4 w-4" aria-hidden />
                        {t("admin.ignore")}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => verify(d.id, "REJECT")}
                        className="gap-1 rounded-lg"
                      >
                        <XCircle className="h-4 w-4" aria-hidden />
                        {t("admin.reject")}
                      </Button>
                    </>
                  )}

                  {canPurgeScreenshot(d) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => purgeReceipt(d.id)}
                      className="gap-1 rounded-lg border-amber-300 text-amber-800 hover:bg-amber-50"
                    >
                      <ImageOff className="h-4 w-4" aria-hidden />
                      {t("admin.purgeReceipt")}
                    </Button>
                  )}

                  {(d.status === "REJECTED" || d.status === "IGNORED") && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeRecord(d.id)}
                      className="gap-1 rounded-lg border-red-300 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                      {t("admin.delete")}
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="text-xs text-slate-500">{t("admin.approvedProtected")}</p>

      <Dialog open={returnTarget !== null} onOpenChange={(open) => !open && setReturnTarget(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("admin.returnTitle")}</DialogTitle>
            <DialogDescription>{t("admin.returnDesc")}</DialogDescription>
          </DialogHeader>
          {returnTarget && (
            <form onSubmit={submitReturn} className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                <span className="font-mono font-bold">{returnTarget.trackingCode}</span> ·{" "}
                <span className="font-bold text-emerald-800">{formatPkr(returnTarget.amountPkr)}</span> ·{" "}
                {returnTarget.paymentMethod} ({returnTarget.transactionId})
              </div>
              <div className="space-y-2">
                <Label htmlFor="return-note">{t("admin.returnNoteLabel")} *</Label>
                <Textarea
                  id="return-note"
                  value={returnNote}
                  onChange={(e) => setReturnNote(e.target.value)}
                  placeholder={t("admin.returnNotePh")}
                  rows={3}
                  maxLength={500}
                  required
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setReturnTarget(null)}>
                  {t("admin.cancel")}
                </Button>
                <Button
                  type="submit"
                  disabled={returning || returnNote.trim().length < 3}
                  className="bg-blue-900 hover:bg-blue-800"
                >
                  {returning ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {t("admin.returnSend")}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={receipt !== null} onOpenChange={(open) => !open && setReceipt(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{t("admin.viewReceipt")}</DialogTitle>
            <DialogDescription>{t("admin.zoomHint")}</DialogDescription>
          </DialogHeader>
          {receipt?.data ? (
            <div
              className="mm-scroll max-h-[60vh] overflow-auto rounded-xl bg-slate-100 p-4 text-center"
              onClick={() => setZoom((z) => (z >= 2.5 ? 1 : z + 0.5))}
              role="button"
              tabIndex={0}
              aria-label={t("admin.zoomHint")}
            >
              <img
                src={receipt.data}
                alt={t("admin.receiptAlt")}
                className="origin-center transition-transform duration-200"
                style={{ transform: `scale(${zoom})`, maxWidth: "100%" }}
              />
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">{t("admin.noReceipt")}</p>
          )}
          <DialogFooter>
            <p className="text-xs text-slate-400">Zoom: {zoom.toFixed(1)}x</p>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* --------------------------- Tab 2: Payment accounts --------------------------- */

interface AccountDraft {
  id: string | null;
  method: string;
  accountTitle: string;
  accountNumber: string;
  iban: string;
  instructions: string;
  qrCodeData: string | null;
  isActive: boolean;
}

const EMPTY_DRAFT: AccountDraft = {
  id: null,
  method: "",
  accountTitle: "",
  accountNumber: "",
  iban: "",
  instructions: "",
  qrCodeData: null,
  isActive: true,
};

function AccountsTab() {
  const { t } = useLang();
  const [accounts, setAccounts] = React.useState<PaymentAccountInfo[] | null>(null);
  const [draft, setDraft] = React.useState<AccountDraft | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    const res = await apiFetch<{ accounts: PaymentAccountInfo[] }>("/api/admin/payment-accounts");
    setAccounts(res.ok ? res.data?.accounts ?? [] : []);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    setError(null);
    const payload = {
      method: draft.method,
      accountTitle: draft.accountTitle,
      accountNumber: draft.accountNumber,
      iban: draft.iban || null,
      instructions: draft.instructions || null,
      qrCodeData: draft.qrCodeData,
      isActive: draft.isActive,
    };
    const res = draft.id
      ? await apiFetch(`/api/admin/payment-accounts/${draft.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
      : await apiFetch("/api/admin/payment-accounts", {
          method: "POST",
          body: JSON.stringify(payload),
        });
    setSaving(false);
    if (res.ok) {
      setDraft(null);
      load();
    } else {
      setError(t("common.error"));
    }
  }

  async function toggleActive(account: PaymentAccountInfo) {
    await apiFetch(`/api/admin/payment-accounts/${account.id}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !account.isActive }),
    });
    load();
  }

  async function remove(id: string) {
    if (!window.confirm(t("admin.deleteAccount"))) return;
    await apiFetch(`/api/admin/payment-accounts/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="mt-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">{t("admin.tabAccounts")}</h2>
        <Button onClick={() => setDraft({ ...EMPTY_DRAFT })} className="gap-1.5 rounded-xl bg-emerald-800">
          <Plus className="h-4 w-4" aria-hidden />
          {t("admin.addAccount")}
        </Button>
      </div>

      {accounts === null ? (
        <Skeleton className="h-24 w-full" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {accounts.map((a) => (
            <Card key={a.id} className={cn("border-slate-200", !a.isActive && "opacity-70")}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-lg font-extrabold text-slate-900">{a.method}</p>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                    <Switch checked={a.isActive} onCheckedChange={() => toggleActive(a)} aria-label={t("admin.active")} />
                    {a.isActive ? t("admin.active") : t("admin.inactive")}
                  </label>
                </div>
                <dl className="space-y-1 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">{t("donate.accountTitle")}</dt>
                    <dd className="font-semibold text-slate-800">{a.accountTitle}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">{t("donate.accountNumber")}</dt>
                    <dd className="font-mono font-semibold text-emerald-800">{a.accountNumber}</dd>
                  </div>
                  {a.iban && (
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">{t("donate.iban")}</dt>
                      <dd className="break-all font-mono text-xs text-slate-700">{a.iban}</dd>
                    </div>
                  )}
                </dl>
                {a.qrCodeData && (
                  <img src={a.qrCodeData} alt={`${a.method} QR`} className="h-20 w-20 rounded-lg ring-1 ring-slate-200" />
                )}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-lg"
                    onClick={() =>
                      setDraft({
                        id: a.id,
                        method: a.method,
                        accountTitle: a.accountTitle,
                        accountNumber: a.accountNumber,
                        iban: a.iban ?? "",
                        instructions: a.instructions ?? "",
                        qrCodeData: a.qrCodeData,
                        isActive: a.isActive,
                      })
                    }
                  >
                    {t("admin.editAccount")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1 rounded-lg border-red-300 text-red-700 hover:bg-red-50"
                    onClick={() => remove(a.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    {t("admin.delete")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={draft !== null} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {draft?.id ? t("admin.editAccount") : t("admin.addAccount")}
            </DialogTitle>
            <DialogDescription>{t("admin.tabAccounts")}</DialogDescription>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("admin.method")} *</Label>
              <Input
                value={draft?.method ?? ""}
                onChange={(e) => setDraft((d) => (d ? { ...d, method: e.target.value } : d))}
                placeholder={t("admin.methodPh")}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>{t("admin.accountTitleLabel")} *</Label>
              <Input
                value={draft?.accountTitle ?? ""}
                onChange={(e) => setDraft((d) => (d ? { ...d, accountTitle: e.target.value } : d))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>{t("admin.accountNumberLabel")} *</Label>
              <Input
                value={draft?.accountNumber ?? ""}
                onChange={(e) => setDraft((d) => (d ? { ...d, accountNumber: e.target.value } : d))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>{t("donate.iban")}</Label>
              <Input
                value={draft?.iban ?? ""}
                onChange={(e) => setDraft((d) => (d ? { ...d, iban: e.target.value } : d))}
              />
            </div>
            <div className="space-y-2">
              <Label>{t("admin.instructionsLabel")}</Label>
              <Textarea
                value={draft?.instructions ?? ""}
                onChange={(e) => setDraft((d) => (d ? { ...d, instructions: e.target.value } : d))}
                rows={3}
              />
            </div>
            <ReceiptUpload
              value={draft?.qrCodeData ?? null}
              onChange={(qr) => setDraft((d) => (d ? { ...d, qrCodeData: qr } : d))}
              label={t("admin.qrLabel")}
            />
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Switch
                checked={draft?.isActive ?? true}
                onCheckedChange={(v) => setDraft((d) => (d ? { ...d, isActive: v } : d))}
                aria-label={t("admin.active")}
              />
              {draft?.isActive ? t("admin.active") : t("admin.inactive")}
            </label>
            {error && <p className="text-sm font-medium text-red-600">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDraft(null)}>
                {t("admin.cancel")}
              </Button>
              <Button type="submit" disabled={saving} className="bg-emerald-800 hover:bg-emerald-700">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {t("admin.save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ----------------------------- Tab 3: Complaints ----------------------------- */

interface AdminComplaintItem extends ComplaintInfo {
  submitterName?: string;
  actorHash?: string;
  blockStatus?: {
    stage: number;
    isPermanent: boolean;
    blockedUntil: string | null;
    isBlockedNow: boolean;
  };
}

function ComplaintsTab() {
  const { t } = useLang();
  const [complaints, setComplaints] = React.useState<AdminComplaintItem[] | null>(null);
  const [replies, setReplies] = React.useState<Record<string, string>>({});

  const load = React.useCallback(async () => {
    const res = await apiFetch<{ complaints: AdminComplaintItem[] }>("/api/admin/complaints");
    setComplaints(res.ok ? res.data?.complaints ?? [] : []);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function postReply(id: string) {
    const reply = (replies[id] ?? "").trim();
    if (!reply) return;
    await apiFetch(`/api/admin/complaints/${id}`, {
      method: "POST",
      body: JSON.stringify({ reply }),
    });
    setReplies((r) => ({ ...r, [id]: "" }));
    load();
  }

  async function purgeExpiredNow() {
    const res = await apiFetch("/api/admin/complaints", { method: "POST" });
    if (res.ok) load();
  }

  async function purgeScreenshotOnly(id: string) {
    if (!window.confirm("Delete only the attached screenshot and keep the complaint text/reply?")) return;
    await apiFetch(`/api/admin/complaints/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "PURGE_SCREENSHOT" }),
    });
    load();
  }

  async function removeEntireComplaint(id: string) {
    if (!window.confirm("Delete this entire resolved complaint and its reply permanently?")) return;
    await apiFetch(`/api/admin/complaints/${id}`, { method: "DELETE" });
    load();
  }

  async function manageBlock(
    id: string,
    action: "BLOCK_ESCALATE" | "BLOCK_PERMANENT" | "UNBLOCK",
    confirmMsg: string
  ) {
    if (!window.confirm(confirmMsg)) return;
    await apiFetch(`/api/admin/complaints/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ action }),
    });
    load();
  }

  function renderBlockBadge(c: AdminComplaintItem) {
    const st = c.blockStatus;
    if (!st || st.stage === 0) return null;
    if (st.isPermanent) {
      return (
        <Badge className="bg-red-700 text-white hover:bg-red-700">
          Blocked Permanently
        </Badge>
      );
    }
    const label =
      st.stage === 1
        ? "Blocked 1st Time (24h)"
        : st.stage === 2
        ? "Blocked 2nd Time (72h)"
        : "Blocked 3rd Time (1 Month)";
    return (
      <Badge
        variant="outline"
        className={
          st.isBlockedNow
            ? "border-red-300 bg-red-50 text-red-800"
            : "border-slate-300 bg-slate-100 text-slate-600"
        }
      >
        {label} {st.isBlockedNow ? "(Active)" : "(Expired)"}
      </Badge>
    );
  }

  function nextBlockButtonLabel(c: AdminComplaintItem): string {
    const stage = c.blockStatus?.stage ?? 0;
    if (stage === 0) return "Block (24h)";
    if (stage === 1) return "Block 2nd (72h)";
    if (stage === 2) return "Block 3rd (1 Month)";
    return "Block Permanently";
  }

  return (
    <div className="mt-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{t("admin.tabComplaints")}</h2>
          <p className="text-xs text-slate-500">
            All complaints auto-delete after 48 hours. Reply/resolve a complaint to unlock manual screenshot or record deletion.
          </p>
        </div>
        <Button variant="outline" onClick={purgeExpiredNow} className="gap-1.5 rounded-xl">
          <Eraser className="h-4 w-4" aria-hidden />
          {t("admin.complaintsPurge")}
        </Button>
      </div>

      <div className="mm-scroll max-h-[640px] space-y-3 overflow-y-auto pe-1">
        {complaints === null && <Skeleton className="h-24 w-full" />}
        {complaints !== null && complaints.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">{t("admin.noComplaints")}</p>
        )}
        {complaints?.map((c) => {
          const isRepliedOrResolved = c.status === "RESOLVED" || Boolean(c.reply);
          const isPermanent = Boolean(c.blockStatus?.isPermanent);
          const hasBlockHistory = (c.blockStatus?.stage ?? 0) > 0;

          return (
            <Card key={c.id} className="border-slate-200">
              <CardContent className="space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">
                      {c.submitterName || "Anonymous"}
                    </span>
                    <Badge
                      className={
                        c.status === "RESOLVED"
                          ? "bg-emerald-700 text-white"
                          : "bg-amber-100 text-amber-800"
                      }
                    >
                      {c.status === "RESOLVED" ? t("complaints.resolved") : t("complaints.open")}
                    </Badge>
                    {renderBlockBadge(c)}
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(c.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Karachi" })}
                    {c.trackingCode ? ` · ${c.trackingCode}` : ""}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-slate-700">{c.message}</p>

                {c.screenshotData && (
                  <img
                    src={c.screenshotData}
                    alt="Complaint screenshot"
                    className="max-h-48 rounded-lg border border-slate-200 object-contain"
                  />
                )}

                {c.reply && (
                  <div className="rounded-xl bg-blue-50 p-3 text-sm">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                      <MessageSquareReply className="h-3.5 w-3.5" aria-hidden />
                      {t("complaints.reply")}
                    </p>
                    <p className="mt-1 text-slate-700">{c.reply}</p>
                  </div>
                )}

                {/* Reply box */}
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Textarea
                    value={replies[c.id] ?? ""}
                    onChange={(e) => setReplies((r) => ({ ...r, [c.id]: e.target.value }))}
                    placeholder={t("admin.replyPh")}
                    rows={2}
                    className="min-h-0 flex-1"
                  />
                  <Button
                    size="sm"
                    onClick={() => postReply(c.id)}
                    className="rounded-lg bg-blue-900 hover:bg-blue-800"
                  >
                    {t("admin.postReply")}
                  </Button>
                </div>

                {/* Admin moderation & post-reply deletion controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {c.actorHash && !isPermanent && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            manageBlock(
                              c.id,
                              "BLOCK_ESCALATE",
                              `Apply ${nextBlockButtonLabel(c)} to ${c.submitterName || "this device"}?`
                            )
                          }
                          className="rounded-lg border-amber-300 text-amber-900 hover:bg-amber-50"
                        >
                          {nextBlockButtonLabel(c)}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            manageBlock(
                              c.id,
                              "BLOCK_PERMANENT",
                              `Permanently block ${c.submitterName || "this device"} from submitting complaints?`
                            )
                          }
                          className="rounded-lg border-red-300 text-red-700 hover:bg-red-50"
                        >
                          Permanent Block
                        </Button>
                      </>
                    )}
                    {c.actorHash && hasBlockHistory && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          manageBlock(
                            c.id,
                            "UNBLOCK",
                            `Unblock ${c.submitterName || "this device"} immediately?`
                          )
                        }
                        className="rounded-lg border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                      >
                        Unblock Device
                      </Button>
                    )}
                  </div>

                  {isRepliedOrResolved && (
                    <div className="flex flex-wrap items-center gap-2">
                      {c.screenshotData && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => purgeScreenshotOnly(c.id)}
                          className="gap-1 rounded-lg border-amber-300 text-amber-800 hover:bg-amber-50"
                        >
                          <ImageOff className="h-3.5 w-3.5" aria-hidden />
                          Delete Screenshot Only
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => removeEntireComplaint(c.id)}
                        className="gap-1 rounded-lg border-red-300 text-red-700 hover:bg-red-50"
                      >
                        <Delete className="h-3.5 w-3.5" aria-hidden />
                        Delete Entire Complaint
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------ Tab 4: Settings ------------------------------ */

function SettingsTab() {
  const { t } = useLang();
  const [settings, setSettings] = React.useState<SiteSettingsInfo | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    apiFetch<{ settings: SiteSettingsInfo }>("/api/admin/settings").then((res) =>
      setSettings(res.data?.settings ?? null)
    );
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSaved(false);
    const res = await apiFetch("/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (res.ok) setSaved(true);
  }

  if (!settings) return <Skeleton className="mt-5 h-64 w-full" />;

  return (
    <form onSubmit={save} className="mt-5 max-w-xl space-y-5">
      <h2 className="text-lg font-bold text-slate-900">{t("admin.settingsTitle")}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="s-whatsapp">{t("admin.whatsapp")}</Label>
          <Input
            id="s-whatsapp"
            value={settings.whatsappNumber}
            onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="s-phone">{t("admin.phone")}</Label>
          <Input
            id="s-phone"
            value={settings.phoneNumber}
            onChange={(e) => setSettings({ ...settings, phoneNumber: e.target.value })}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="s-email">{t("admin.email")}</Label>
          <Input
            id="s-email"
            type="email"
            value={settings.supportEmail}
            onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
          />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
        <div className="pe-4">
          <p className="font-bold text-slate-900">{t("admin.donationsToggle")}</p>
          <p className="text-xs text-slate-600">{t("admin.donationsDesc")}</p>
        </div>
        <Switch
          checked={settings.donationsEnabled !== false}
          onCheckedChange={(v) => setSettings({ ...settings, donationsEnabled: v })}
          aria-label={t("admin.donationsToggle")}
        />
      </div>

      <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
        <div className="pe-4">
          <p className="font-bold text-slate-900">{t("admin.chatbotToggle")}</p>
          <p className="text-xs text-slate-500">{t("admin.chatbotDesc")}</p>
        </div>
        <Switch
          checked={settings.chatbotEnabled}
          onCheckedChange={(v) => setSettings({ ...settings, chatbotEnabled: v })}
          aria-label={t("admin.chatbotToggle")}
        />
      </div>

      {saved && <p className="text-sm font-semibold text-emerald-700">{t("admin.settingsSaved")}</p>}
      <Button type="submit" disabled={saving} className="rounded-xl bg-emerald-800 px-8 hover:bg-emerald-700">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {t("admin.save")}
      </Button>
    </form>
  );
}
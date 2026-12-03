"use client";

import * as React from "react";
import { MessageSquareReply, MessageSquareWarning, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/client/api";
import {
  getSavedComplaintIds,
  removeComplaintId,
  saveComplaintId,
} from "@/lib/client/storage";
import { useLang } from "@/lib/i18n";
import { ReceiptUpload } from "./receipt-upload";
import type { ComplaintInfo } from "@/lib/types";

export function ComplaintsSection() {
  const { t } = useLang();
  const [message, setMessage] = React.useState("");
  const [trackingCode, setTrackingCode] = React.useState("");
  const [screenshot, setScreenshot] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [mine, setMine] = React.useState<ComplaintInfo[] | null>(null);

  const loadMine = React.useCallback(async () => {
    const ids = getSavedComplaintIds();
    if (ids.length === 0) {
      setMine([]);
      return;
    }
    const res = await apiFetch<{ complaints: ComplaintInfo[] }>(
      `/api/complaints?mine=${ids.join(",")}`
    );
    setMine(res.ok ? res.data?.complaints ?? [] : []);
  }, []);

  React.useEffect(() => {
    loadMine();
  }, [loadMine]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (message.trim().length < 5) {
      setError(t("complaints.error"));
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ id?: string }>("/api/complaints", {
        method: "POST",
        body: JSON.stringify({
          message: message.trim(),
          trackingCode: trackingCode.trim() || undefined,
          screenshotData: screenshot || undefined,
        }),
      });
      if (res.ok && res.data?.id) {
        saveComplaintId(res.data.id);
        setSuccess(true);
        setMessage("");
        setTrackingCode("");
        setScreenshot(null);
        loadMine();
      } else {
        setError(t("complaints.error"));
      }
    } catch {
      setError(t("complaints.error"));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResolve(id: string) {
    await apiFetch("/api/complaints/resolve", {
      method: "POST",
      body: JSON.stringify({ id }),
    });
    removeComplaintId(id);
    loadMine();
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="urdu-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {t("complaints.title")}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
          {t("complaints.subtitle")}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Submit form */}
        <Card className="border-blue-100 shadow-md">
          <CardContent className="p-6">
            {success && (
              <p className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
                {t("complaints.success")}
              </p>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="complaint-message">{t("complaints.messageLabel")} *</Label>
                <Textarea
                  id="complaint-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t("complaints.messagePh")}
                  rows={4}
                  maxLength={2000}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="complaint-tid">{t("complaints.trackingOptional")}</Label>
                <Input
                  id="complaint-tid"
                  value={trackingCode}
                  onChange={(e) => setTrackingCode(e.target.value)}
                  placeholder="MM-4829"
                  maxLength={20}
                />
              </div>
              <ReceiptUpload
                value={screenshot}
                onChange={setScreenshot}
                label={t("complaints.screenshotOptional")}
                helper={t("complaints.explain")}
              />
              {error && (
                <p role="alert" className="text-sm font-medium text-red-600">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={submitting}
                className="h-11 w-full rounded-xl bg-blue-900 font-bold hover:bg-blue-800"
              >
                {submitting ? t("complaints.submitting") : t("complaints.submit")}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* My complaints */}
        <div>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <MessageSquareWarning className="h-5 w-5 text-blue-900" aria-hidden />
            {t("complaints.myTitle")}
          </h2>
          <div className="mm-scroll max-h-[540px] space-y-4 overflow-y-auto pe-1">
            {mine === null && <p className="text-sm text-slate-500">{t("common.loading")}</p>}
            {mine !== null && mine.length === 0 && (
              <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                {t("complaints.empty")}
              </p>
            )}
            {mine?.map((c) => (
              <Card key={c.id} className="border-slate-200">
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant={c.status === "RESOLVED" ? "default" : "secondary"}
                      className={
                        c.status === "RESOLVED"
                          ? "bg-emerald-700 text-white"
                          : "bg-amber-100 text-amber-800"
                      }
                    >
                      {c.status === "RESOLVED" ? t("complaints.resolved") : t("complaints.open")}
                    </Badge>
                    <span className="text-xs text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString("en-GB", {
                        timeZone: "Asia/Karachi",
                      })}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">{c.message}</p>
                  {c.trackingCode && (
                    <p className="font-mono text-xs text-slate-500">{c.trackingCode}</p>
                  )}
                  {c.screenshotData && (
                    <img
                      src={c.screenshotData}
                      alt="Complaint screenshot"
                      className="max-h-40 rounded-lg border border-slate-200 object-contain"
                    />
                  )}
                  {c.reply ? (
                    <div className="rounded-xl bg-blue-50 p-3">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                        <MessageSquareReply className="h-3.5 w-3.5" aria-hidden />
                        {t("complaints.reply")}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">{c.reply}</p>
                    </div>
                  ) : (
                    <p className="text-xs italic text-slate-400">{t("complaints.noReply")}</p>
                  )}
                  {c.status === "OPEN" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleResolve(c.id)}
                      className="rounded-full border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" aria-hidden />
                      {t("complaints.markResolved")}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import * as React from "react";
import { Calculator, CalendarDays, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/client/api";
import { formatPkr, todayPkt } from "@/lib/client/format";
import { useLang } from "@/lib/i18n";

interface LedgerRow {
  donorName: string | null;
  isAnonymous: boolean;
  amountPkr: number;
  paymentMethod: string;
  createdAt: string;
}

export function TransparencySection() {
  const { t } = useLang();
  const [date, setDate] = React.useState<string>("");
  const [rows, setRows] = React.useState<LedgerRow[] | null>(null);
  const [total, setTotal] = React.useState<number | null>(null);
  const [showTotal, setShowTotal] = React.useState(false);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    setDate(todayPkt());
  }, []);

  const load = React.useCallback(async (d: string) => {
    if (!d) return;
    setRows(null);
    setShowTotal(false);
    setError(false);
    const res = await apiFetch<{ donations: LedgerRow[]; totalPkr: number }>(
      `/api/transparency?date=${d}`
    );
    if (res.ok) {
      setRows(res.data?.donations ?? []);
      setTotal(res.data?.totalPkr ?? 0);
    } else {
      setError(true);
      setRows([]);
    }
  }, []);

  React.useEffect(() => {
    if (date) load(date);
  }, [date, load]);

  const timeFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="urdu-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {t("transparency.title")}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
          {t("transparency.subtitle")}
        </p>
      </div>

      <Card className="border-emerald-100 shadow-md">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <label
                htmlFor="ledger-date"
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"
              >
                <CalendarDays className="h-4 w-4 text-emerald-700" aria-hidden />
                {t("transparency.date")}
              </label>
              <Input
                id="ledger-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-56"
              />
            </div>
            <Button
              onClick={() => setShowTotal(true)}
              className="h-11 rounded-xl bg-blue-900 px-5 font-bold hover:bg-blue-800"
            >
              <Calculator className="h-4 w-4" aria-hidden />
              {t("transparency.totalBtn")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {showTotal && total !== null && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-5 py-4">
              <p className="text-sm font-semibold text-emerald-900">{t("transparency.totalLabel")}</p>
              <p className="text-3xl font-black tracking-tight text-emerald-800">
                {formatPkr(total)}
              </p>
            </div>
          )}

          {error ? (
            <p className="py-8 text-center text-sm text-red-600">{t("transparency.error")}</p>
          ) : rows === null ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : rows.length === 0 ? (
            <div className="py-10 text-center">
              <Table2 className="mx-auto h-10 w-10 text-slate-300" aria-hidden />
              <p className="mt-3 text-sm text-slate-500">{t("transparency.empty")}</p>
            </div>
          ) : (
            <>
              <p className="mb-2 text-xs font-semibold text-slate-500">
                {t("transparency.count", { count: rows.length })}
              </p>
              <div className="mm-scroll max-h-96 overflow-y-auto rounded-xl ring-1 ring-slate-200">
                <Table>
                  <TableHeader className="sticky top-0 bg-emerald-50">
                    <TableRow>
                      <TableHead>{t("transparency.donor")}</TableHead>
                      <TableHead>{t("transparency.amount")}</TableHead>
                      <TableHead className="hidden sm:table-cell">{t("transparency.method")}</TableHead>
                      <TableHead className="hidden md:table-cell">{t("transparency.time")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((row, i) => (
                      <TableRow key={`${row.createdAt}-${i}`}>
                        <TableCell className="font-semibold text-slate-800">
                          {row.isAnonymous ? t("transparency.anonymous") : row.donorName}
                        </TableCell>
                        <TableCell className="font-bold text-emerald-800">
                          {formatPkr(row.amountPkr)}
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">{row.paymentMethod}</TableCell>
                        <TableCell className="hidden text-slate-500 md:table-cell">
                          {timeFmt.format(new Date(row.createdAt))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

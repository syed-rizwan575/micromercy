"use client";

import * as React from "react";
import Link from "next/link";
import { HeartHandshake, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLang } from "@/lib/i18n";
import { LanguageToggle } from "./language-toggle";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "#/", key: "nav.home" },
  { href: "#/track", key: "nav.track" },
  { href: "#/transparency", key: "nav.transparency" },
  { href: "#/complaints", key: "nav.complaints" },
  { href: "#/admin", key: "nav.admin" },
];

export function Navbar({ activeView }: { activeView: string }) {
  const { t } = useLang();
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link
          href="#/"
          className="flex min-w-0 items-center gap-2 text-emerald-800"
          aria-label={t("brand.name")}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-white shadow-sm">
            <HeartHandshake className="h-5 w-5" aria-hidden />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-extrabold tracking-tight text-slate-900">
              {t("brand.name")}
            </span>
            <span className="hidden text-[11px] font-medium text-blue-900 sm:block">
              {t("brand.tagline")}
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
                activeView === item.href.slice(1)
                  ? "bg-emerald-800 text-white"
                  : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
              )}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle className="hidden sm:flex" />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="border-emerald-200 text-emerald-800"
                aria-label={t("nav.menu")}
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-80 border-emerald-100 bg-white p-0"
              aria-describedby={undefined}
            >
              <SheetHeader className="border-b border-slate-100 px-5 py-4 text-left">
                <SheetTitle className="flex items-center gap-2 text-emerald-800">
                  <HeartHandshake className="h-5 w-5" aria-hidden />
                  {t("brand.name")}
                </SheetTitle>
              </SheetHeader>
              <div className="flex h-full flex-col gap-4 overflow-y-auto px-5 py-5">
                <LanguageToggle className="w-fit" />
                <nav className="flex flex-col gap-1" aria-label="Sidebar navigation">
                  {NAV_ITEMS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                        activeView === item.href.slice(1)
                          ? "bg-emerald-800 text-white"
                          : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                      )}
                    >
                      {t(item.key)}
                    </Link>
                  ))}
                </nav>
                <p className="mt-auto rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-900">
                  {t("footer.transparencyNote")}
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

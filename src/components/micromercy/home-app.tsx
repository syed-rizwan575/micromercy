"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { HeroCarousel } from "./hero-carousel";
import { DonateSection } from "./donate-section";
import { TrackSection } from "./track-section";
import { TransparencySection } from "./transparency-section";
import { ComplaintsSection } from "./complaints-section";
import { AdminSection } from "./admin-section";
import { ChatbotWidget } from "./chatbot-widget";

type View = "home" | "track" | "transparency" | "complaints" | "admin";

const VALID_VIEWS: View[] = ["home", "track", "transparency", "complaints", "admin"];

function getViewFromHash(): View {
  if (typeof window === "undefined") return "home";
  const hash = window.location.hash.replace(/^#\/?/, "").split("?")[0];
  return (VALID_VIEWS as string[]).includes(hash) ? (hash as View) : "home";
}

/**
 * Single-page application shell. The sandbox exposes only the `/` route,
 * so navigation between Home / Track / Transparency / Complaints / Admin
 * is handled with hash-based client-side views.
 */
export function HomeApp() {
  const [view, setView] = React.useState<View>("home");
  const [ready, setReady] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => {
    const apply = () => {
      setView(getViewFromHash());
      setReady(true);
      window.scrollTo({ top: 0 });
    };

    apply();

    const origPushState = window.history.pushState;
    const origReplaceState = window.history.replaceState;

    window.history.pushState = function (...args) {
      origPushState.apply(this, args);
      apply();
    };

    window.history.replaceState = function (...args) {
      origReplaceState.apply(this, args);
      apply();
    };

    window.addEventListener("hashchange", apply);
    window.addEventListener("popstate", apply);

    return () => {
      window.history.pushState = origPushState;
      window.history.replaceState = origReplaceState;
      window.removeEventListener("hashchange", apply);
      window.removeEventListener("popstate", apply);
    };
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar activeView={view === "home" ? "" : view} />
      <main className="flex-1" id="main-content">
        {view === "home" && (
          <>
            <HeroCarousel />
            <DonateSection />
            <MissionStrip />
          </>
        )}
        {view === "track" && <TrackSection />}
        {view === "transparency" && <TransparencySection />}
        {view === "complaints" && <ComplaintsSection />}
        {view === "admin" && <AdminSection />}
      </main>
      <Footer />
      <ChatbotWidget />
      {/* ready flag avoids hydration mismatch on first paint */}
      <span className="sr-only">{ready ? "" : ""}</span>
    </div>
  );
}

function MissionStrip() {
  const { t } = useLangSafe();
  return (
    <section className="border-y border-emerald-100 bg-white py-12">
      <div className="mx-auto max-w-5xl px-4 text-center">
        <h2 className="urdu-heading text-2xl font-extrabold text-slate-900">
          {t("footer.transparencyNote")}
        </h2>
        <p className="mx-auto mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
          {t("footer.mission")}
        </p>
      </div>
    </section>
  );
}

// Small helper to keep MissionStrip self-contained
import { useLang } from "@/lib/i18n";
function useLangSafe() {
  return useLang();
}

"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SLIDES = [
  { src: "/images/cancer.jpeg", phraseKey: "hero.phrase1" },
  { src: "/images/slide2.jpg", phraseKey: "hero.phrase2" },
  { src: "/images/slide3.jpg", phraseKey: "hero.phrase3" },
  { src: "/images/slide4.jpg", phraseKey: "hero.phrase4" },
];

const INTERVAL_MS = 5000;

/**
 * Auto-playing hero carousel: 5s interval, pause-on-hover, manual dots/arrows,
 * dark gradient overlay and rotating motivational phrases (EN/UR).
 */
export function HeroCarousel() {
  const { t } = useLang();
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL_MS);
    return () => clearInterval(id);
  }, [paused]);

  const goTo = React.useCallback(
    (next: number) => setIndex(((next % SLIDES.length) + SLIDES.length) % SLIDES.length),
    []
  );

  return (
    <section
      className="relative h-[62vh] min-h-[420px] w-full overflow-hidden bg-slate-900 md:h-[70vh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="MicroMercy"
    >
      <AnimatePresence initial={false}>
        <motion.img
          key={index}
          src={SLIDES[index].src}
          alt={t("hero.slideAlt")}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>

      {/* Dark gradient overlay for readability */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/60 to-slate-950/25"
        aria-hidden
      />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/70 to-transparent" aria-hidden />

      <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-center px-4 py-10 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5 }}
            className="max-w-xl"
          >
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/30">
              <HeartHandshake className="h-3.5 w-3.5" aria-hidden />
              {t("brand.name")}
            </span>
            <h1 className="urdu-heading text-3xl font-extrabold leading-snug text-white drop-shadow-md sm:text-4xl md:text-5xl">
              {t(SLIDES[index].phraseKey)}
            </h1>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full bg-emerald-500 px-7 text-base font-bold text-white shadow-lg shadow-emerald-900/30 hover:bg-emerald-400"
              >
                <a href="#donate">{t("hero.cta")}</a>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 rounded-full border-white/40 bg-white/10 px-6 text-base font-semibold text-white backdrop-blur hover:bg-white/20"
              >
                <Link href="#/transparency">{t("hero.secondary")}</Link>
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Arrows */}
      <button
        type="button"
        onClick={() => goTo(index - 1)}
        aria-label="Previous slide"
        className="absolute start-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-white/10 p-2 text-white backdrop-blur transition hover:bg-white/25 md:block"
      >
        <ChevronLeft className="h-6 w-6 rtl:rotate-180" />
      </button>
      <button
        type="button"
        onClick={() => goTo(index + 1)}
        aria-label="Next slide"
        className="absolute end-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-white/10 p-2 text-white backdrop-blur transition hover:bg-white/25 md:block"
      >
        <ChevronRight className="h-6 w-6 rtl:rotate-180" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-5 z-20 flex w-full justify-center gap-2.5">
        {SLIDES.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Slide ${i + 1}`}
            aria-current={i === index}
            className={cn(
              "h-2.5 rounded-full transition-all duration-300",
              i === index ? "w-8 bg-emerald-400" : "w-2.5 bg-white/50 hover:bg-white/80"
            )}
          />
        ))}
      </div>
    </section>
  );
}

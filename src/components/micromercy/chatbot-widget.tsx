"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/client/api";
import { useLang } from "@/lib/i18n";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Floating, collapsible AI assistant (bottom corner).
 * Respects the admin chatbot_enabled toggle from /api/settings.
 */
export function ChatbotWidget() {
  const { t, lang } = useLang();
  const [enabled, setEnabled] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [thinking, setThinking] = React.useState(false);
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    apiFetch<{ settings: { chatbotEnabled: boolean } }>("/api/settings")
      .then((res) => setEnabled(Boolean(res.data?.settings?.chatbotEnabled)))
      .catch(() => setEnabled(false));
  }, []);

  React.useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: "assistant", content: t("chat.hello") }]);
    }
  }, [open, messages.length, t]);

  React.useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, thinking]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || thinking) return;
    setInput("");
    const next: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(next);
    setThinking(true);
    try {
      const res = await apiFetch<{ reply?: string }>("/api/chat", {
        method: "POST",
        body: JSON.stringify({ messages: next, language: lang }),
      });
      setMessages([
        ...next,
        { role: "assistant", content: res.ok ? res.data?.reply || t("chat.error") : t("chat.error") },
      ]);
    } catch {
      setMessages([...next, { role: "assistant", content: t("chat.error") }]);
    } finally {
      setThinking(false);
    }
  }

  if (!enabled) return null;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 end-4 z-50 flex w-[min(92vw,380px)] flex-col overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-2xl"
            role="dialog"
            aria-label={t("chat.title")}
          >
            <div className="flex items-center justify-between bg-emerald-800 px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5" aria-hidden />
                <div>
                  <p className="text-sm font-bold leading-tight">{t("chat.title")}</p>
                  <p className="text-[11px] text-emerald-200">{t("chat.subtitle")}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("chat.close")}
                className="rounded-full p-1.5 transition hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div ref={listRef} className="mm-scroll max-h-80 space-y-3 overflow-y-auto bg-slate-50 p-4">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={
                    m.role === "user"
                      ? "ms-auto w-fit max-w-[85%] rounded-2xl rounded-ee-sm bg-emerald-700 px-3.5 py-2 text-sm text-white"
                      : "me-auto w-fit max-w-[90%] rounded-2xl rounded-es-sm border border-slate-200 bg-white px-3.5 py-2 text-sm leading-relaxed text-slate-800 shadow-sm"
                  }
                >
                  {m.content}
                </div>
              ))}
              {thinking && (
                <p className="me-auto flex w-fit items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-500">
                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
                  {t("chat.thinking")}
                </p>
              )}
              {messages.length <= 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[t("chat.s1"), t("chat.s2"), t("chat.s3")].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("chat.ph")}
                aria-label={t("chat.ph")}
                className="h-11 min-w-0 flex-1 rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              />
              <Button
                type="submit"
                size="icon"
                disabled={thinking || !input.trim()}
                className="h-11 w-11 shrink-0 rounded-xl bg-emerald-700 hover:bg-emerald-600"
                aria-label={t("chat.send")}
              >
                <Send className="h-4 w-4 rtl:-scale-x-100" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? t("chat.close") : t("chat.open")}
        className="fixed bottom-5 end-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-700 text-white shadow-xl shadow-emerald-900/30 transition hover:scale-105 hover:bg-emerald-600"
        style={{ bottom: "calc(1.25rem + env(safe-area-inset-bottom, 0px))" }}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </>
  );
}

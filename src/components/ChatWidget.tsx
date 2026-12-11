"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import { CategoryIcon } from "./Icons";

interface ChatArticleCard {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime?: string;
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  articles?: ChatArticleCard[];
  options?: string[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asistente de BabyCoche. Te ayudo a elegir coche de bebé, silla de paseo o gemelar, comparar medidas de maletero o consultar nuestras guías de viaje. ¿Qué necesitas?";

const INITIAL_SUGGESTIONS = [
  "¿Qué coche me conviene?",
  "Viajar en avión con bebé",
  "Coches para gemelos",
];

const K_VISITOR = "bc_chat_visitor_v1";
const K_SESSION = "bc_chat_session_v1";
const K_MESSAGES = "bc_chat_messages_v1";

function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(K_VISITOR);
    if (existing) return existing;
    const next = `bc_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
    localStorage.setItem(K_VISITOR, next);
    return next;
  } catch {
    return `bc_anon_${Date.now()}`;
  }
}

export default function ChatWidget({
  defaultOpen = false,
  initialPrompt = "",
}: {
  defaultOpen?: boolean;
  initialPrompt?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [enabled, setEnabled] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", content: DEFAULT_WELCOME, options: INITIAL_SUGGESTIONS },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const configLoadedRef = useRef(false);
  const sentInitialPromptRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConfig = useCallback(() => {
    if (configLoadedRef.current) return;
    configLoadedRef.current = true;

    try {
      const savedSess = localStorage.getItem(K_SESSION);
      if (savedSess) setSessionId(savedSess);
      const savedMsgs = localStorage.getItem(K_MESSAGES);
      if (savedMsgs) {
        const parsed = JSON.parse(savedMsgs) as ChatMsg[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch {
      /* ignore storage errors */
    }

    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "config" }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (!cfg) return;
        if (cfg.is_enabled === false) setEnabled(false);
        if (cfg.welcome_message) {
          setMessages((prev) =>
            prev.length === 1 && prev[0].role === "assistant"
              ? [{ ...prev[0], content: cfg.welcome_message }]
              : prev
          );
        }
      })
      .catch(() => {
        /* fail silently if offline */
      });
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;
      loadConfig();

      const nextMessages: ChatMsg[] = [...messages, { role: "user", content: trimmed }];
      setMessages(nextMessages);
      setInput("");
      setLoading(true);

      try {
        const visitorId = getOrCreateVisitorId();
        const res = await fetch(CHAT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            session_id: sessionId,
            visitor_id: visitorId,
            page_url:
              typeof window !== "undefined"
                ? window.location.href
                : "https://babycoche.com/",
          }),
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        if (data.session_id) {
          setSessionId(data.session_id);
          try {
            localStorage.setItem(K_SESSION, data.session_id);
          } catch {
            /* ignore */
          }
        }
        const assistantMsg: ChatMsg = {
          role: "assistant",
          content:
            data.reply ||
            "En este momento no pude procesar tu consulta. Puedes explorar nuestras guías y herramientas desde el menú superior.",
          articles: Array.isArray(data.recommended_articles)
            ? data.recommended_articles
            : [],
          options: Array.isArray(data.suggested_options)
            ? data.suggested_options
            : [],
        };
        const updated = [...nextMessages, assistantMsg];
        setMessages(updated);
        try {
          localStorage.setItem(K_MESSAGES, JSON.stringify(updated.slice(-24)));
        } catch {
          /* ignore */
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "El asistente no está disponible en este momento o hubo un corte de conexión. Mientras tanto, puedes usar el selector de cochecito o explorar nuestras guías por tema.",
            options: INITIAL_SUGGESTIONS,
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loading, loadConfig, messages, sessionId]
  );

  useEffect(() => {
    if (defaultOpen) {
      loadConfig();
    }
  }, [defaultOpen, loadConfig]);

  useEffect(() => {
    if (initialPrompt && !sentInitialPromptRef.current) {
      sentInitialPromptRef.current = true;
      setOpen(true);
      const t = setTimeout(() => {
        sendMessage(initialPrompt);
      }, 120);
      return () => clearTimeout(t);
    }
  }, [initialPrompt, sendMessage]);

  useEffect(() => {
    const onOpenEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ prompt?: string }>).detail;
      loadConfig();
      setOpen(true);
      if (detail?.prompt) {
        setTimeout(() => {
          sendMessage(detail.prompt || "");
        }, 120);
      }
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
  }, [loadConfig, sendMessage]);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, loading]);

  const trackArticleClick = (art: ChatArticleCard) => {
    try {
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "track_click",
          session_id: sessionId,
          visitor_id: getOrCreateVisitorId(),
          article_slug: art.slug,
          article_title: art.title,
          category: art.category,
          target_url: art.url,
          page_url: window.location.href,
        }),
      }).catch(() => {});
    } catch {
      /* ignore */
    }
  };

  if (!enabled) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <div
          role="dialog"
          aria-label="Asistente BabyCoche"
          className="mb-3 flex max-h-[75vh] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-2xl sm:w-[390px]"
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-bc-ink-2 to-bc-sky-deep px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-bc-mint">
                <CategoryIcon name="stroller" className="h-5 w-5" />
              </span>
              <div>
                <p className="m-0 font-display text-sm font-extrabold">
                  Asistente BabyCoche
                </p>
                <p className="m-0 text-[11px] text-white/75">
                  Guías de paseo y viaje · En español
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar asistente"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-bc-sky-soft/45 p-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "rounded-br-sm bg-bc-sky-deep text-white"
                      : "rounded-bl-sm border border-[var(--line)] bg-white text-bc-ink"
                  }`}
                >
                  {m.content}
                </div>

                {m.articles && m.articles.length > 0 && (
                  <div className="mt-2 w-full max-w-[92%] space-y-1.5">
                    {m.articles.map((art) => {
                      const localHref =
                        art.url.replace("https://babycoche.com", "") || "/";
                      return (
                        <Link
                          key={art.url}
                          href={localHref}
                          onClick={() => {
                            trackArticleClick(art);
                            setOpen(false);
                          }}
                          className="block rounded-xl border border-[var(--line)] bg-white px-3 py-2 no-underline transition hover:border-bc-sky"
                        >
                          <span className="block text-xs font-bold leading-snug text-bc-ink">
                            {art.title}
                          </span>
                          <span className="text-[11px] font-semibold text-bc-sky-deep">
                            Leer guía →
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}

                {m.role === "assistant" &&
                  idx === messages.length - 1 &&
                  m.options &&
                  m.options.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.options.slice(0, 3).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => sendMessage(opt)}
                          className="cursor-pointer rounded-full border border-[#bed9ee] bg-white px-3 py-1.5 text-left text-xs font-semibold text-bc-sky-deep transition hover:bg-bc-sky hover:text-white"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="px-2 text-xs text-[var(--muted)]">
                Escribiendo respuesta…
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[var(--line)] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu duda sobre coches o viajes..."
              aria-label="Escribe tu consulta"
              className="flex-1 rounded-full border border-[var(--line)] bg-bc-sky-soft/50 px-3.5 py-2 text-sm text-bc-ink focus:border-bc-sky focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-bc-sky-deep text-white disabled:opacity-50"
              aria-label="Enviar mensaje"
            >
              →
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          loadConfig();
          setOpen((v) => !v);
        }}
        aria-label={open ? "Minimizar asistente" : "Abrir Asistente BabyCoche"}
        className="flex h-12 cursor-pointer items-center gap-2 rounded-full bg-bc-ink-2 px-4 text-sm font-bold text-white shadow-xl transition hover:bg-bc-sky-deep"
      >
        <CategoryIcon name="chat" className="h-5 w-5 text-bc-mint" />
        <span className="hidden sm:inline">
          {open ? "Cerrar" : "Asistente BabyCoche"}
        </span>
      </button>
    </div>
  );
}

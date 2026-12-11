"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import { CategoryIcon } from "./Icons";

const LazyChatWidget = dynamic(() => import("./ChatWidget"), {
  ssr: false,
});

export default function ChatWidgetLoader() {
  const [loaded, setLoaded] = useState(false);
  const [openOnMount, setOpenOnMount] = useState(false);
  const [initialPrompt, setInitialPrompt] = useState("");

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ prompt?: string }>).detail;
      setOpenOnMount(true);
      if (detail?.prompt) setInitialPrompt(detail.prompt);
      setLoaded(true);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);

    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    if (typeof window !== "undefined") {
      const ric = (window as unknown as {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      }).requestIdleCallback;

      if (typeof ric === "function") {
        idleId = ric(() => setLoaded(true), { timeout: 4500 });
      } else {
        timerId = setTimeout(() => setLoaded(true), 3500);
      }
    }

    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
      const cic = (window as unknown as {
        cancelIdleCallback?: (id: number) => void;
      }).cancelIdleCallback;
      if (idleId !== undefined && typeof cic === "function") {
        cic(idleId);
      }
      if (timerId !== undefined) clearTimeout(timerId);
    };
  }, []);

  if (loaded) {
    return (
      <LazyChatWidget
        defaultOpen={openOnMount}
        initialPrompt={initialPrompt}
      />
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <button
        type="button"
        onClick={() => {
          setOpenOnMount(true);
          setLoaded(true);
        }}
        aria-label="Abrir Asistente BabyCoche"
        className="flex h-12 cursor-pointer items-center gap-2 rounded-full bg-bc-ink-2 px-4 text-sm font-bold text-white shadow-xl transition hover:bg-bc-sky-deep"
      >
        <CategoryIcon name="chat" className="h-5 w-5 text-bc-mint" />
        <span className="hidden sm:inline">Asistente BabyCoche</span>
      </button>
    </div>
  );
}

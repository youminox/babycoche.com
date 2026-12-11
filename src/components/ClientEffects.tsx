"use client";

import { useEffect } from "react";

export default function ClientEffects() {
  useEffect(() => {
    document.documentElement.classList.add("js");

    const revealInView = (el: Element) => {
      el.classList.add("is-in");
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            revealInView(e.target);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px" }
    );

    const scan = () => {
      const vh = window.innerHeight || 900;
      document
        .querySelectorAll("[data-reveal]:not(.is-in), .split:not(.is-in)")
        .forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < vh * 0.98) {
            revealInView(el);
          } else {
            io.observe(el);
          }
        });
    };

    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    const fine =
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onMove = (e: PointerEvent) => {
      if (!fine) return;
      const target = e.target as HTMLElement | null;
      const card = target?.closest?.(".spot") as HTMLElement | null;
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return null;
}

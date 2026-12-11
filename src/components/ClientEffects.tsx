"use client";

import { useEffect } from "react";

export default function ClientEffects() {
  useEffect(() => {
    document.documentElement.classList.add("js");

    const revealEl = (el: Element) => {
      el.classList.add("is-in");
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            revealEl(e.target);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px 15% 0px", threshold: 0 }
    );

    const scanReveals = () => {
      const vh = window.innerHeight || 900;
      document
        .querySelectorAll("[data-reveal]:not(.is-in), .split:not(.is-in)")
        .forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < vh * 1.15) {
            revealEl(el);
          } else {
            io.observe(el);
          }
        });
    };

    const updateTables = () => {
      document.querySelectorAll<HTMLElement>(".bc-table-outer").forEach((outer) => {
        const scroller = outer.querySelector<HTMLElement>(".bc-table-wrap");
        if (!scroller) return;
        const canScroll = scroller.scrollWidth > scroller.clientWidth + 2;
        outer.classList.toggle("is-scrollable", canScroll);
        const atEnd =
          !canScroll ||
          scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 4;
        outer.classList.toggle("is-scrolled-end", atEnd);

        if (!scroller.dataset.bcBound) {
          scroller.dataset.bcBound = "1";
          scroller.addEventListener(
            "scroll",
            () => {
              const end =
                scroller.scrollLeft + scroller.clientWidth >=
                scroller.scrollWidth - 4;
              outer.classList.toggle("is-scrolled-end", end);
            },
            { passive: true }
          );
        }
      });
    };

    scanReveals();
    updateTables();

    const safetyTimer = setTimeout(() => {
      document
        .querySelectorAll("[data-reveal]:not(.is-in), .split:not(.is-in)")
        .forEach(revealEl);
    }, 2500);

    const mo = new MutationObserver(() => {
      scanReveals();
      updateTables();
    });
    mo.observe(document.body, { childList: true, subtree: true });

    const onScrollOrResize = () => {
      scanReveals();
      updateTables();
    };
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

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
      clearTimeout(safetyTimer);
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return null;
}

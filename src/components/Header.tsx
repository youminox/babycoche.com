"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ALL_SILOS, HEADER_MAIN_LINKS } from "@/lib/site";
import Logo from "./Logo";
import { CategoryIcon } from "./Icons";

export default function Header({ variant = "light" }: { variant?: "light" | "dark" }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [guidesOpen, setGuidesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setGuidesOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setGuidesOpen(false);
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  const dark = variant === "dark" && !scrolled && !open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        dark
          ? "bg-transparent text-white"
          : "border-b border-[var(--line)]/70 bg-white/95 text-bc-ink shadow-[0_8px_28px_-22px_rgba(13,24,40,0.45)] backdrop-blur-xl"
      }`}
    >
      <div className="wrap flex h-[68px] items-center justify-between gap-3">
        <Link href="/" aria-label="BabyCoche — inicio" className="shrink-0 whitespace-nowrap">
          <Logo dark={dark} />
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Principal">
          {HEADER_MAIN_LINKS.map((item) => {
            const collapseAtMid =
              item.href === "/category/resenas/"
                ? "hidden min-[1440px]:inline-flex"
                : item.href === "/category/viajar/"
                  ? "hidden xl:inline-flex"
                  : "inline-flex";

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${collapseAtMid} shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-[0.84rem] font-semibold transition xl:px-3 xl:text-[0.88rem] ${
                  dark
                    ? "text-white/90 hover:bg-white/10 hover:text-white"
                    : "text-bc-ink hover:bg-bc-sky-soft hover:text-bc-sky-deep"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div ref={dropdownRef} className="relative ml-1 shrink-0">
            <button
              type="button"
              onClick={() => setGuidesOpen((v) => !v)}
              aria-expanded={guidesOpen}
              aria-haspopup="true"
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-[0.84rem] font-semibold transition xl:text-[0.88rem] ${
                dark
                  ? "border-white/25 text-white hover:bg-white/10"
                  : "border-[var(--line)] text-bc-ink hover:border-bc-sky hover:text-bc-sky-deep"
              }`}
            >
              <span>Todas las guías</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className={`h-4 w-4 shrink-0 transition-transform ${guidesOpen ? "rotate-180" : ""}`}
                aria-hidden
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {guidesOpen && (
              <div
                className="absolute right-0 mt-2.5 w-[540px] rounded-2xl border border-[var(--line)] bg-white p-4 text-bc-ink shadow-2xl"
                role="menu"
              >
                <p className="mb-2.5 px-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  Explora los 11 silos temáticos
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {ALL_SILOS.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/category/${s.slug}/`}
                      onClick={() => setGuidesOpen(false)}
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-bc-ink transition hover:bg-bc-sky-soft hover:text-bc-sky-deep"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-bc-sky-soft text-bc-sky-deep">
                        <CategoryIcon name={s.icon} className="h-4 w-4" />
                      </span>
                      <span>{s.name}</span>
                    </Link>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[var(--line)] px-2 pt-3 text-xs">
                  <Link
                    href="/herramientas/"
                    onClick={() => setGuidesOpen(false)}
                    className="font-bold text-bc-sky-deep hover:underline"
                  >
                    Ver las 4 herramientas interactivas →
                  </Link>
                  <Link
                    href="/metodologia-editorial/"
                    onClick={() => setGuidesOpen(false)}
                    className="font-semibold text-[var(--muted)] hover:text-bc-ink"
                  >
                    Metodología editorial
                  </Link>
                </div>
              </div>
            )}
          </div>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/herramientas/selector-de-cochecito/"
            className="btn btn-sky shrink-0 whitespace-nowrap !px-3.5 !py-2 text-xs xl:!px-4 xl:text-sm"
          >
            <span className="lg:inline xl:hidden">Selector</span>
            <span className="hidden xl:inline">Selector de cochecito</span>
          </Link>

          <button
            type="button"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full lg:hidden"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="wrap max-h-[82vh] overflow-y-auto border-t border-[var(--line)] bg-white pb-6 pt-3 text-bc-ink lg:hidden"
          aria-label="Móvil"
        >
          <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
            Secciones principales
          </p>
          <div className="grid gap-1">
            {HEADER_MAIN_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 font-semibold hover:bg-bc-sky-soft hover:text-bc-sky-deep"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <p className="mt-4 px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
            Todas las guías por tema
          </p>
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {ALL_SILOS.map((s) => (
              <Link
                key={s.slug}
                href={`/category/${s.slug}/`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-bc-sky-soft"
              >
                <span className="text-bc-sky-deep">
                  <CategoryIcon name={s.icon} className="h-4 w-4" />
                </span>
                <span>{s.name}</span>
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

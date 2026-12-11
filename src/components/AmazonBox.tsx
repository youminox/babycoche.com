"use client";

import { useEffect, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  AmazonProductRecommendation,
  AmazonStoreRegion,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";
import { AMAZON_DISCLOSURE } from "@/lib/site";
import { ArrowRightIcon, CategoryIcon, CheckIcon, ExternalIcon } from "./Icons";

export default function AmazonBox({
  variant = "showcase",
  sectionTitle,
  sectionSubtitle,
  products,
}: {
  variant?: "inline" | "sidebar" | "showcase";
  sectionTitle?: string;
  sectionSubtitle?: string;
  products: [
    AmazonProductRecommendation,
    AmazonProductRecommendation,
    AmazonProductRecommendation,
  ];
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;

  if (variant === "inline") {
    const primary = products[0];
    const url = buildAmazonUrl(primary, region);
    return (
      <aside
        aria-label="Recomendación práctica en Amazon"
        className="my-8 rounded-2xl border border-[#bed9ee] bg-gradient-to-br from-bc-sky-soft via-white to-bc-cream/75 p-5 sm:p-6 shadow-xs"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-bc-sky/15 px-3 py-1 text-xs font-bold text-bc-sky-deep">
            {primary.badge}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[var(--muted)]">
            <span>Tienda:</span>
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`rounded-full px-2 py-0.5 transition cursor-pointer ${
                region === "ES" ? "bg-bc-sky text-white" : "hover:text-bc-ink"
              }`}
            >
              Amazon.es
            </button>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`rounded-full px-2 py-0.5 transition cursor-pointer ${
                region === "US" ? "bg-bc-sky text-white" : "hover:text-bc-ink"
              }`}
            >
              Amazon.com
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-bc-sky text-white">
              <CategoryIcon name={primary.categoryType} className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-base font-extrabold text-bc-ink sm:text-lg">
                {primary.title}
              </h3>
              <p className="mt-1 text-sm text-[var(--muted)]">{primary.subtitle}</p>
            </div>
          </div>

          <a
            href={url}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="btn btn-sky shrink-0 text-sm"
          >
            <span>{primary.ctaLabel}</span>
            <ExternalIcon className="h-4 w-4" />
          </a>
        </div>
        <p className="mt-3 text-[11px] text-[var(--muted)]">{AMAZON_DISCLOSURE}</p>
      </aside>
    );
  }

  if (variant === "sidebar") {
    return (
      <div className="rounded-2xl border border-[var(--line)] bg-gradient-to-b from-bc-sky-soft/75 to-white p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-bc-sky-deep">
            Opciones en {storeName}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-white px-2 py-0.5 text-[10px] font-bold text-[var(--muted)]">
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`cursor-pointer ${
                region === "ES" ? "font-extrabold text-bc-sky-deep underline" : ""
              }`}
            >
              Amazon.es
            </button>
            <span aria-hidden>·</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer ${
                region === "US" ? "font-extrabold text-bc-sky-deep underline" : ""
              }`}
            >
              Amazon.com
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {products.slice(0, 2).map((prod) => {
            const url = buildAmazonUrl(prod, region);
            return (
              <div
                key={prod.id}
                className="rounded-xl border border-[var(--line)] bg-white p-3.5"
              >
                <span className="inline-block rounded-full bg-bc-sky-soft px-2.5 py-0.5 text-[10px] font-bold text-bc-sky-deep">
                  {prod.badge}
                </span>
                <p className="mt-1.5 font-display text-sm font-bold leading-snug text-bc-ink">
                  {prod.title}
                </p>
                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-bc-sky px-3 py-2 text-xs font-bold text-white transition hover:bg-bc-sky-deep"
                >
                  <span>Ver en {storeName}</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </a>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-[11px] leading-snug text-[var(--muted)]">
          Enlaces de afiliado ({activeTag}). {AMAZON_DISCLOSURE}
        </p>
      </div>
    );
  }

  return (
    <section
      aria-label="Equipamiento recomendado relacionado con esta guía"
      className="my-10 rounded-3xl border border-[var(--line)] bg-gradient-to-br from-bc-ink-2 via-[#132944] to-[#17364f] p-6 text-white sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-bc-mint/20 px-3 py-1 text-xs font-bold text-bc-mint">
            Selección práctica · Disponible en {storeName}
          </span>
          <h2 className="mt-2.5 font-display text-xl font-extrabold text-white sm:text-2xl">
            {sectionTitle || "Equipamiento relacionado para tu paseo"}
          </h2>
          <p className="mt-1 text-sm text-white/75">
            {sectionSubtitle ||
              "Comparativa orientativa de opciones habituales según el tema de esta guía."}
          </p>
        </div>

        <div className="shrink-0 self-start rounded-xl border border-white/15 bg-white/10 p-1 text-xs sm:self-center">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`rounded-lg px-3 py-1.5 font-bold transition cursor-pointer ${
                region === "ES"
                  ? "bg-bc-mint text-bc-ink-2"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Amazon.es
            </button>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`rounded-lg px-3 py-1.5 font-bold transition cursor-pointer ${
                region === "US"
                  ? "bg-bc-mint text-bc-ink-2"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Amazon.com
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {products.map((product, index) => {
          const url = buildAmazonUrl(product, region);
          const featured = index === 0;

          return (
            <div
              key={product.id}
              className={`flex flex-col justify-between rounded-2xl p-5 text-bc-ink ${
                featured
                  ? "border-2 border-bc-mint bg-bc-cream"
                  : "border border-white/15 bg-white"
              }`}
            >
              <div>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    featured
                      ? "bg-bc-mint/30 text-[#0d4232]"
                      : "bg-bc-sky-soft text-bc-sky-deep"
                  }`}
                >
                  {product.badge}
                </span>

                <div className="mt-3 flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-bc-sky-soft text-bc-sky-deep">
                    <CategoryIcon name={product.categoryType} className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-base font-extrabold leading-snug text-bc-ink">
                    {product.title}
                  </h3>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[var(--muted)]">
                  {product.subtitle}
                </p>

                <ul className="mt-3.5 space-y-1.5 border-t border-[var(--line)] pt-3 text-xs text-bc-ink">
                  {product.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-1.5">
                      <span className="mt-0.5 shrink-0 text-bc-sky-deep">
                        <CheckIcon className="h-3.5 w-3.5" />
                      </span>
                      <span className="leading-snug">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-[var(--line)] pt-3.5">
                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className={`btn w-full !px-4 !py-2.5 text-xs sm:text-sm ${
                    featured ? "btn-sky" : "btn-ghost"
                  }`}
                >
                  <span>{product.ctaLabel}</span>
                  <ExternalIcon className="h-4 w-4" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-5 text-center text-[11px] text-white/70">
        {AMAZON_DISCLOSURE} Tienda seleccionada: {storeName} ({activeTag}).
      </p>
    </section>
  );
}

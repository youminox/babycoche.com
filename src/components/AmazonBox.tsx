"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  AmazonProductRecommendation,
  AmazonStoreRegion,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";
import {
  AmazonBundleResponse,
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  LiveAmazonItem,
  LiveAmazonVariation,
} from "@/lib/amazon-creators-client";
import { AMAZON_DISCLOSURE } from "@/lib/site";
import { ArrowRightIcon, CategoryIcon, CheckIcon, ExternalIcon } from "./Icons";

interface ResolvedProductState {
  liveItem: LiveAmazonItem | null;
  alternatives: LiveAmazonItem[];
  imageUrl: string | null;
  priceDisplay: string | null;
  listPriceDisplay: string | null;
  savingsPercentage: number | null;
  inStock: boolean;
  isOutOfStock: boolean;
  url: string;
  fetchedAt: string | null;
  hasLivePrice: boolean;
}

function AmazonThumb({
  src,
  alt,
  categoryType,
  sizeClass = "h-36 w-full",
  iconBoxClass = "h-12 w-12",
}: {
  src: string | null;
  alt: string;
  categoryType: AmazonProductRecommendation["categoryType"];
  sizeClass?: string;
  iconBoxClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-[var(--line)] bg-white p-2.5 ${sizeClass}`}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl bg-bc-sky-soft text-bc-sky-deep ${iconBoxClass}`}
    >
      <CategoryIcon name={categoryType} className="h-5 w-5" />
    </span>
  );
}

function resolveProductData(
  product: AmazonProductRecommendation,
  region: AmazonStoreRegion,
  bundle: AmazonBundleResponse | null,
  selectedVariation?: LiveAmazonVariation | null
): ResolvedProductState {
  const fallbackUrl = buildAmazonUrl(product, region);

  if (region !== "ES" || !bundle || !bundle.live) {
    return {
      liveItem: null,
      alternatives: [],
      imageUrl: null,
      priceDisplay: null,
      listPriceDisplay: null,
      savingsPercentage: null,
      inStock: false,
      isOutOfStock: false,
      url: fallbackUrl,
      fetchedAt: null,
      hasLivePrice: false,
    };
  }

  const byAsin = product.asinES
    ? bundle.items[product.asinES.toUpperCase()] || null
    : null;
  const searchResults = bundle.searches[product.queryES] || [];
  const liveItem = byAsin || searchResults[0] || null;

  if (!liveItem) {
    return {
      liveItem: null,
      alternatives: [],
      imageUrl: null,
      priceDisplay: null,
      listPriceDisplay: null,
      savingsPercentage: null,
      inStock: false,
      isOutOfStock: false,
      url: fallbackUrl,
      fetchedAt: null,
      hasLivePrice: false,
    };
  }

  const alternatives = searchResults
    .filter(
      (cand) =>
        cand.asin !== liveItem.asin && cand.in_stock && !cand.is_out_of_stock
    )
    .slice(0, 2);

  const imageUrl =
    selectedVariation?.image_url ||
    liveItem.image_large_url ||
    liveItem.image_medium_url ||
    null;

  const priceDisplay = selectedVariation
    ? selectedVariation.price_display
    : liveItem.price_display;
  const rawListPrice = selectedVariation
    ? selectedVariation.list_price_display
    : liveItem.list_price_display;
  const listPriceDisplay =
    rawListPrice && rawListPrice !== priceDisplay ? rawListPrice : null;
  const rawSavings = selectedVariation
    ? selectedVariation.savings_percentage
    : liveItem.savings_percentage;
  const savingsPercentage =
    typeof rawSavings === "number" && rawSavings > 0 ? rawSavings : null;
  const isOutOfStock = selectedVariation
    ? selectedVariation.is_out_of_stock
    : liveItem.is_out_of_stock;
  const inStock = selectedVariation
    ? selectedVariation.in_stock
    : liveItem.in_stock;

  const url =
    selectedVariation?.detail_page_url ||
    liveItem.detail_page_url ||
    fallbackUrl;

  return {
    liveItem,
    alternatives,
    imageUrl,
    priceDisplay,
    listPriceDisplay,
    savingsPercentage,
    inStock,
    isOutOfStock,
    url,
    fetchedAt: liveItem.fetched_at || null,
    hasLivePrice: Boolean(priceDisplay),
  };
}

export default function AmazonBox({
  variant = "showcase",
  sectionTitle,
  sectionSubtitle,
  products,
}: {
  variant?: "inline" | "sidebar" | "showcase" | "verdict";
  sectionTitle?: string;
  sectionSubtitle?: string;
  products: [
    AmazonProductRecommendation,
    AmazonProductRecommendation,
    AmazonProductRecommendation,
  ];
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [variations, setVariations] = useState<LiveAmazonVariation[]>([]);
  const [variationOwnerId, setVariationOwnerId] = useState<string | null>(null);
  const [selectedVarAsin, setSelectedVarAsin] = useState<string | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const requestKey = useMemo(
    () =>
      products
        .map((p) => `${p.id}|${p.asinES || ""}|${p.queryES}`)
        .join("::"),
    [products]
  );

  useEffect(() => {
    let active = true;
    if (region !== "ES") {
      setBundle(null);
      setVariations([]);
      setVariationOwnerId(null);
      setSelectedVarAsin(null);
      return;
    }

    const asins = products
      .map((p) => p.asinES)
      .filter((a): a is string => Boolean(a));
    const searchQueries = products
      .map((p) => p.queryES)
      .filter(Boolean)
      .slice(0, 6);
    const initialVarProduct = products.find((p) => Boolean(p.asinES));
    const initialVarAsin = initialVarProduct?.asinES || undefined;

    fetchAmazonBundle({
      country: "ES",
      partner_tag: AMAZON_TAG_ES,
      asins,
      search_queries: searchQueries,
      variation_asin: initialVarAsin,
    }).then((res) => {
      if (!active) return;
      setBundle(res);

      if (res.live && res.variations.length > 1 && initialVarProduct) {
        setVariations(res.variations);
        setVariationOwnerId(initialVarProduct.id);
        setSelectedVarAsin(null);
        return;
      }

      // Si los productos del catálogo vienen por queryES y SearchItems devolvió un ASIN en vivo,
      // consultamos GetVariations para ofrecer selector interactivo de colores/ediciones.
      if (res.live && !initialVarAsin) {
        const primaryProduct = products[0];
        const firstHit = (res.searches[primaryProduct.queryES] || [])[0];
        if (firstHit?.asin) {
          fetchAmazonBundle({
            country: "ES",
            partner_tag: AMAZON_TAG_ES,
            variation_asin: firstHit.asin,
          }).then((vRes) => {
            if (!active) return;
            if (vRes.live && vRes.variations.length > 1) {
              setVariations(vRes.variations);
              setVariationOwnerId(primaryProduct.id);
              setSelectedVarAsin(null);
            }
          });
        }
      }
    });

    return () => {
      active = false;
    };
  }, [region, requestKey, products]);

  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;

  const selectedVariation = useMemo(() => {
    if (!selectedVarAsin) return null;
    return variations.find((v) => v.asin === selectedVarAsin) || null;
  }, [selectedVarAsin, variations]);

  const resolvedList = useMemo(
    () =>
      products.map((p) =>
        resolveProductData(
          p,
          region,
          bundle,
          variationOwnerId === p.id ? selectedVariation : null
        )
      ),
    [products, region, bundle, variationOwnerId, selectedVariation]
  );

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES" || !bundle?.live) return null;
    for (const r of resolvedList) {
      if (r.hasLivePrice && r.fetchedAt) {
        return formatAmazonFetchedAt(r.fetchedAt);
      }
    }
    return null;
  }, [region, bundle, resolvedList]);

  if (variant === "inline") {
    const primary = products[0];
    const resolved = resolvedList[0];
    const showVariations =
      region === "ES" &&
      variationOwnerId === primary.id &&
      variations.length > 1;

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
            <AmazonThumb
              src={resolved.imageUrl}
              alt={primary.title}
              categoryType={primary.categoryType}
              sizeClass="h-20 w-20 shrink-0"
              iconBoxClass="h-11 w-11"
            />
            <div>
              <h3 className="font-display text-base font-extrabold text-bc-ink sm:text-lg">
                {primary.title}
              </h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {primary.subtitle}
              </p>

              {region === "ES" && resolved.hasLivePrice && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg font-extrabold text-bc-ink">
                    {resolved.priceDisplay}
                  </span>
                  {resolved.listPriceDisplay && (
                    <span className="text-xs text-[var(--muted)] line-through">
                      {resolved.listPriceDisplay}
                    </span>
                  )}
                  {resolved.savingsPercentage && (
                    <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                      -{resolved.savingsPercentage}%
                    </span>
                  )}
                  {resolved.inStock && !resolved.isOutOfStock && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                      ✓ En stock
                    </span>
                  )}
                </div>
              )}

              {region === "ES" && resolved.isOutOfStock && (
                <div className="mt-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  <p className="font-bold">Temporalmente sin stock</p>
                  {resolved.alternatives.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {resolved.alternatives.map((alt) => (
                        <a
                          key={alt.asin}
                          href={
                            alt.detail_page_url ||
                            buildAmazonUrl(
                              { queryES: primary.queryES, asinES: alt.asin },
                              "ES"
                            )
                          }
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                        >
                          <span className="max-w-[160px] truncate">
                            {alt.title || "Alternativa en stock"}
                          </span>
                          {alt.price_display && <span>· {alt.price_display}</span>}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {showVariations && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[var(--muted)]">
                    Color / edición:
                  </span>
                  {variations.slice(0, 6).map((v) => {
                    const active = selectedVarAsin === v.asin;
                    return (
                      <button
                        key={v.asin}
                        type="button"
                        onClick={() =>
                          setSelectedVarAsin(active ? null : v.asin)
                        }
                        className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${
                          active
                            ? "border-bc-sky-deep bg-bc-sky-deep text-white"
                            : "border-[var(--line)] bg-white text-bc-ink hover:border-bc-sky"
                        }`}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <a
            href={resolved.url}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="btn btn-sky shrink-0 text-sm"
          >
            <span>{primary.ctaLabel}</span>
            <ExternalIcon className="h-4 w-4" />
          </a>
        </div>

        <p className="mt-3 text-[11px] text-[var(--muted)]">
          {latestFetchedAt
            ? `Precio y disponibilidad de Amazon.es consultados el ${latestFetchedAt} (sujetos a cambios). `
            : ""}
          {AMAZON_DISCLOSURE}
        </p>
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
                region === "ES"
                  ? "font-extrabold text-bc-sky-deep underline"
                  : ""
              }`}
            >
              Amazon.es
            </button>
            <span aria-hidden>·</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer ${
                region === "US"
                  ? "font-extrabold text-bc-sky-deep underline"
                  : ""
              }`}
            >
              Amazon.com
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {products.slice(0, 2).map((prod, idx) => {
            const resolved = resolvedList[idx];
            return (
              <div
                key={prod.id}
                className="rounded-xl border border-[var(--line)] bg-white p-3.5"
              >
                {resolved.imageUrl && (
                  <div className="mb-2.5">
                    <AmazonThumb
                      src={resolved.imageUrl}
                      alt={prod.title}
                      categoryType={prod.categoryType}
                      sizeClass="h-24 w-full"
                    />
                  </div>
                )}

                <span className="inline-block rounded-full bg-bc-sky-soft px-2.5 py-0.5 text-[10px] font-bold text-bc-sky-deep">
                  {prod.badge}
                </span>
                <p className="mt-1.5 font-display text-sm font-bold leading-snug text-bc-ink">
                  {prod.title}
                </p>

                {region === "ES" && resolved.hasLivePrice && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="font-display text-sm font-extrabold text-bc-ink">
                      {resolved.priceDisplay}
                    </span>
                    {resolved.listPriceDisplay && (
                      <span className="text-[11px] text-[var(--muted)] line-through">
                        {resolved.listPriceDisplay}
                      </span>
                    )}
                    {resolved.savingsPercentage && (
                      <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                        -{resolved.savingsPercentage}%
                      </span>
                    )}
                    {resolved.inStock && !resolved.isOutOfStock && (
                      <span className="text-[10px] font-bold text-emerald-700">
                        ✓ En stock
                      </span>
                    )}
                  </div>
                )}

                {region === "ES" && resolved.isOutOfStock && (
                  <p className="mt-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-900">
                    Temporalmente sin stock
                  </p>
                )}

                <a
                  href={resolved.url}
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
          {latestFetchedAt
            ? `Datos de Amazon.es del ${latestFetchedAt}. `
            : ""}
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

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
          <div
            role="group"
            aria-label="Modo de visualización"
            className="rounded-xl border border-white/15 bg-white/10 p-1 text-xs"
          >
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-white text-bc-ink-2"
                    : "text-white/80 hover:text-white"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                  viewMode === "table"
                    ? "bg-white text-bc-ink-2"
                    : "text-white/80 hover:text-white"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-white/15 bg-white/10 p-1 text-xs">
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
      </div>

      {viewMode === "table" ? (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-white/15 bg-white text-bc-ink">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--line)] bg-bc-sky-soft/70 text-[11px] font-extrabold uppercase tracking-wider text-bc-sky-deep">
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">Puntos clave</th>
                <th className="px-4 py-3">Estado en {storeName}</th>
                <th className="px-4 py-3 text-right">Enlace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {products.map((product, index) => {
                const resolved = resolvedList[index];
                return (
                  <tr
                    key={product.id}
                    className={index === 0 ? "bg-bc-cream/45" : "bg-white"}
                  >
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex items-start gap-3">
                        <AmazonThumb
                          src={resolved.imageUrl}
                          alt={product.title}
                          categoryType={product.categoryType}
                          sizeClass="h-16 w-16 shrink-0"
                          iconBoxClass="h-10 w-10"
                        />
                        <div>
                          <span className="inline-block rounded-full bg-bc-sky-soft px-2 py-0.5 text-[10px] font-bold text-bc-sky-deep">
                            {product.badge}
                          </span>
                          <p className="mt-1 font-display text-sm font-extrabold leading-snug text-bc-ink">
                            {product.title}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <ul className="space-y-1 text-xs text-[var(--muted)]">
                        {product.features.slice(0, 2).map((feat) => (
                          <li key={feat} className="flex items-start gap-1.5">
                            <span className="mt-0.5 shrink-0 text-bc-sky-deep">
                              <CheckIcon className="h-3.5 w-3.5" />
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      {region === "ES" && resolved.hasLivePrice ? (
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-display text-base font-extrabold text-bc-ink">
                              {resolved.priceDisplay}
                            </span>
                            {resolved.listPriceDisplay && (
                              <span className="text-[11px] text-[var(--muted)] line-through">
                                {resolved.listPriceDisplay}
                              </span>
                            )}
                            {resolved.savingsPercentage && (
                              <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                -{resolved.savingsPercentage}%
                              </span>
                            )}
                          </div>
                          {resolved.isOutOfStock ? (
                            <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                              Temporalmente sin stock
                            </span>
                          ) : (
                            resolved.inStock && (
                              <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                                ✓ En stock
                              </span>
                            )
                          )}
                        </div>
                      ) : region === "ES" && resolved.isOutOfStock ? (
                        <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                          Temporalmente sin stock
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-[var(--muted)]">
                          Consultar en {storeName}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right align-top">
                      <a
                        href={resolved.url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="btn btn-sky !px-3.5 !py-2 text-xs whitespace-nowrap"
                      >
                        <span>{product.ctaLabel}</span>
                        <ExternalIcon className="h-3.5 w-3.5" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {products.map((product, index) => {
            const resolved = resolvedList[index];
            const featured = index === 0;
            const showVariations =
              region === "ES" &&
              variationOwnerId === product.id &&
              variations.length > 1;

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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        featured
                          ? "bg-bc-mint/30 text-[#0d4232]"
                          : "bg-bc-sky-soft text-bc-sky-deep"
                      }`}
                    >
                      {product.badge}
                    </span>

                    {region === "ES" &&
                      resolved.hasLivePrice &&
                      resolved.savingsPercentage && (
                        <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                          -{resolved.savingsPercentage}%
                        </span>
                      )}
                  </div>

                  {resolved.imageUrl ? (
                    <div className="mt-3">
                      <AmazonThumb
                        src={resolved.imageUrl}
                        alt={product.title}
                        categoryType={product.categoryType}
                        sizeClass="h-40 w-full"
                      />
                      <h3 className="mt-3 font-display text-base font-extrabold leading-snug text-bc-ink">
                        {product.title}
                      </h3>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-bc-sky-soft text-bc-sky-deep">
                        <CategoryIcon
                          name={product.categoryType}
                          className="h-5 w-5"
                        />
                      </span>
                      <h3 className="font-display text-base font-extrabold leading-snug text-bc-ink">
                        {product.title}
                      </h3>
                    </div>
                  )}

                  {region === "ES" && resolved.hasLivePrice && (
                    <div className="mt-3 flex flex-wrap items-baseline gap-2 rounded-xl border border-[var(--line)] bg-white/90 px-3 py-2">
                      <span className="font-display text-xl font-extrabold text-bc-ink">
                        {resolved.priceDisplay}
                      </span>
                      {resolved.listPriceDisplay && (
                        <span className="text-xs text-[var(--muted)] line-through">
                          {resolved.listPriceDisplay}
                        </span>
                      )}
                      {resolved.inStock && !resolved.isOutOfStock && (
                        <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                          ✓ En stock
                        </span>
                      )}
                    </div>
                  )}

                  {region === "ES" && resolved.isOutOfStock && (
                    <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                      <p className="font-bold">Temporalmente sin stock</p>
                      {resolved.alternatives.length > 0 && (
                        <div className="mt-2 space-y-1.5">
                          <p className="text-[11px] font-semibold text-amber-800">
                            Alternativas en stock en Amazon.es:
                          </p>
                          {resolved.alternatives.map((alt) => (
                            <a
                              key={alt.asin}
                              href={
                                alt.detail_page_url ||
                                buildAmazonUrl(
                                  {
                                    queryES: product.queryES,
                                    asinES: alt.asin,
                                  },
                                  "ES"
                                )
                              }
                              target="_blank"
                              rel="nofollow sponsored noopener noreferrer"
                              className="flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-bc-ink hover:border-bc-sky"
                            >
                              <span className="truncate">
                                {alt.title || "Ver alternativa disponible"}
                              </span>
                              {alt.price_display && (
                                <span className="shrink-0 text-emerald-700">
                                  {alt.price_display}
                                </span>
                              )}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {showVariations && (
                    <div className="mt-3 rounded-xl border border-[var(--line)] bg-white/80 p-2.5">
                      <p className="text-[11px] font-bold text-[var(--muted)]">
                        Colores / ediciones disponibles:
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {variations.slice(0, 6).map((v) => {
                          const isSelected = selectedVarAsin === v.asin;
                          return (
                            <button
                              key={v.asin}
                              type="button"
                              onClick={() =>
                                setSelectedVarAsin(isSelected ? null : v.asin)
                              }
                              className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                                isSelected
                                  ? "border-bc-sky-deep bg-bc-sky-deep text-white"
                                  : "border-[var(--line)] bg-white text-bc-ink hover:border-bc-sky"
                              }`}
                            >
                              {v.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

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
                    href={resolved.url}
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
      )}

      <p className="mt-5 text-center text-[11px] text-white/70">
        {latestFetchedAt
          ? `Precios y disponibilidad de Amazon.es consultados el ${latestFetchedAt} (sujetos a cambios). `
          : ""}
        {AMAZON_DISCLOSURE} Tienda seleccionada: {storeName} ({activeTag}).
      </p>
    </section>
  );
}

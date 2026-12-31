import { AMAZON_TAG_ES } from "./site";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const CACHE_TTL_MS = 10 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 6500;

export interface LiveAmazonItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string | null;
  expires_at?: string | null;
}

export interface LiveAmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  search_queries?: string[];
  variation_asin?: string;
  country?: "ES" | "US";
  partner_tag?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  live: boolean;
  country: "ES" | "US";
  partner_tag: string;
  reason?: string;
  items: Record<string, LiveAmazonItem>;
  searches: Record<string, LiveAmazonItem[]>;
  dimensions: string[];
  variations: LiveAmazonVariation[];
}

const EMPTY_RESPONSE: AmazonBundleResponse = {
  ok: true,
  live: false,
  country: "ES",
  partner_tag: AMAZON_TAG_ES,
  items: {},
  searches: {},
  dimensions: [],
  variations: [],
};

interface CacheEntry {
  at: number;
  data: AmazonBundleResponse;
}

const bundleCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<AmazonBundleResponse>>();

function sanitizeRequest(req: AmazonBundleRequest) {
  const country: "ES" | "US" = req.country === "US" ? "US" : "ES";
  const partnerTag = req.partner_tag || AMAZON_TAG_ES;

  const asins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  )
    .sort()
    .slice(0, 10);

  const searchQueries = Array.from(
    new Set(
      (req.search_queries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  ).slice(0, 6);

  const rawVar = String(req.variation_asin || "").trim().toUpperCase();
  const variationAsin = ASIN_RE.test(rawVar) ? rawVar : "";

  return {
    country,
    partnerTag,
    asins,
    searchQueries,
    variationAsin,
  };
}

function buildCacheKey(clean: ReturnType<typeof sanitizeRequest>): string {
  return JSON.stringify({
    c: clean.country,
    t: clean.partnerTag,
    a: clean.asins,
    q: [...clean.searchQueries].sort(),
    v: clean.variationAsin,
  });
}

export async function fetchAmazonBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const clean = sanitizeRequest(req);

  // Solo consultamos Creators API en vivo para ES; en US mantenemos 0 precios inventados.
  if (clean.country !== "ES") {
    return {
      ...EMPTY_RESPONSE,
      country: clean.country,
      partner_tag: clean.partnerTag,
    };
  }

  if (
    clean.asins.length === 0 &&
    clean.searchQueries.length === 0 &&
    !clean.variationAsin
  ) {
    return { ...EMPTY_RESPONSE, partner_tag: clean.partnerTag };
  }

  const cacheKey = buildCacheKey(clean);
  const now = Date.now();
  const cached = bundleCache.get(cacheKey);
  if (cached && now - cached.at < CACHE_TTL_MS) {
    return cached.data;
  }

  const existing = inFlightRequests.get(cacheKey);
  if (existing) {
    return existing;
  }

  const promise = (async (): Promise<AmazonBundleResponse> => {
    const controller =
      typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller
      ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
      : null;

    try {
      const payload: Record<string, unknown> = {
        action: "bundle",
        country: "ES",
        partner_tag: clean.partnerTag,
      };
      if (clean.asins.length > 0) payload.asins = clean.asins;
      if (clean.searchQueries.length > 0) {
        payload.search_queries = clean.searchQueries;
      }
      if (clean.variationAsin) payload.variation_asin = clean.variationAsin;

      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller?.signal,
      });

      if (!res.ok) {
        return {
          ...EMPTY_RESPONSE,
          ok: false,
          partner_tag: clean.partnerTag,
          reason: `http_${res.status}`,
        };
      }

      const data = (await res.json().catch(() => null)) as Partial<AmazonBundleResponse> | null;
      if (!data || typeof data !== "object") {
        return { ...EMPTY_RESPONSE, ok: false, partner_tag: clean.partnerTag };
      }

      const normalized: AmazonBundleResponse = {
        ok: Boolean(data.ok),
        live: Boolean(data.live),
        country: "ES",
        partner_tag: data.partner_tag || clean.partnerTag,
        reason: data.reason,
        items:
          data.items && typeof data.items === "object" ? data.items : {},
        searches:
          data.searches && typeof data.searches === "object"
            ? data.searches
            : {},
        dimensions: Array.isArray(data.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data.variations) ? data.variations : [],
      };

      bundleCache.set(cacheKey, { at: Date.now(), data: normalized });
      return normalized;
    } catch {
      return {
        ...EMPTY_RESPONSE,
        ok: false,
        partner_tag: clean.partnerTag,
        reason: "network_error",
      };
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, promise);
  return promise;
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(d);
  } catch {
    return null;
  }
}

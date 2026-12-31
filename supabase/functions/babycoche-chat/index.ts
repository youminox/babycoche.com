import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// BabyCoche.com · Chat IA (gpt-4o-mini por defecto) + Súper-Poder Amazon Creators API (ES)
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://babycoche.com";
const SOURCE_DOMAIN = "babycoche.com";
const AMAZON_TAG_ES = "charlielingan-21";
const AMAZON_TAG_US = "charlielingan-20";
const AMAZON_PRODUCTS_TIMEOUT_MS = 2200;
const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];
const WELCOME =
  "¡Hola! Soy el asistente de BabyCoche. Te ayudo a elegir coche de bebé, silla de paseo o gemelar, a viajar con tu bebé y a encontrar la guía exacta del sitio. ¿Qué necesitas?";

interface ArticleRow {
  slug: string;
  title: string;
  category: string;
  category_name: string;
  excerpt: string | null;
  featured_image: string | null;
  read_time: string | null;
  search_text: string | null;
}

interface ArticleCard {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime: string;
  excerpt: string;
}

interface CuratedProduct {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  queryES: string;
  queryUS: string;
  asinES?: string;
  asinUS?: string;
  ctaLabel: string;
  keywords: string[];
}

interface ChatProductCard {
  id: string;
  asin: string | null;
  badge: string;
  title: string;
  subtitle?: string;
  url: string;
  image_url: string | null;
  price_display: string | null;
  list_price_display: string | null;
  savings_percentage: number | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  live: boolean;
  region: "ES" | "US";
  cta_label: string;
  fetched_at: string | null;
}

interface LiveAmazonRow {
  asin: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_display: string | null;
  list_price_display: string | null;
  savings_percentage: number | null;
  availability_type?: string | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
}

const CURATED_PRODUCTS: CuratedProduct[] = [
  {
    id: "silla-paseo-cabina-avion",
    badge: "Apta para equipaje de mano",
    title: "Silla de Paseo Ultraligera Plegable de Cabina",
    subtitle: "Plegado compacto para viajar en avión, subir escaleras o maleteros pequeños.",
    queryES: "silla de paseo ligera plegado compacto cabina avion",
    queryUS: "ultra compact travel stroller airplane overhead cabin",
    ctaLabel: "Ver sillas de viaje",
    keywords: ["viajar", "viaje", "avion", "vuelo", "cabina", "plegable", "ligera", "ligero", "compacta", "compacto", "maletero", "iberia", "ryanair", "vueling"],
  },
  {
    id: "coche-bebe-3-en-1",
    badge: "Desde el nacimiento",
    title: "Cochecito 3 en 1 con Capazo, Silla y Portabebés",
    subtitle: "Sistema modular completo con capazo homologado, silla reversible y grupo 0+.",
    queryES: "cochecito bebe 3 en 1 capazo silla portabebes EN 1888",
    queryUS: "3 in 1 modular baby stroller bassinet travel system",
    ctaLabel: "Ver en Amazon",
    keywords: ["3 en 1", "capazo", "recien nacido", "nacimiento", "moises", "modular", "trio", "cochecito", "coche"],
  },
  {
    id: "coche-bebe-2-en-1-urbano",
    badge: "Uso diario en ciudad",
    title: "Cochecito 2 en 1 Urbano Compacto (Capazo + Silla)",
    subtitle: "Chasis estrecho para ascensores pequeños, aceras y transporte público.",
    queryES: "cochecito bebe 2 en 1 compacto urbano capazo silla",
    queryUS: "compact urban 2 in 1 stroller bassinet reversible seat",
    ctaLabel: "Ver opciones en Amazon",
    keywords: ["2 en 1", "urbano", "ciudad", "ascensor", "estrecho", "capazo", "cochecito", "coche"],
  },
  {
    id: "silla-paseo-reclinable-22kg",
    badge: "Homologada hasta 22 kg",
    title: "Silla de Paseo Ligera con Reclinado Total (EN 1888-2)",
    subtitle: "Segunda silla robusta para siestas largas desde 6 meses hasta 4 años.",
    queryES: "silla de paseo ligera reclinable 22 kg capota XXL",
    queryUS: "lightweight reclining stroller 50 lbs UPF canopy",
    ctaLabel: "Ver en Amazon",
    keywords: ["silla", "paseo", "reclinable", "siesta", "22 kg", "segunda silla", "capota", "ligera"],
  },
  {
    id: "silla-paseo-todoterreno",
    badge: "Ruedas grandes antipinchazos",
    title: "Cochecito Todoterreno de Ruedas Grandes y Suspensión",
    subtitle: "Estabilidad en adoquines, parques de tierra y caminos rurales.",
    queryES: "cochecito silla paseo ruedas grandes todoterreno suspension",
    queryUS: "all terrain baby stroller large wheels suspension",
    ctaLabel: "Ver modelos en Amazon",
    keywords: ["todoterreno", "campo", "tierra", "adoquines", "ruedas", "suspension", "correr", "montana"],
  },
  {
    id: "cochecito-gemelar-paralelo",
    badge: "Dos asientos independientes",
    title: "Cochecito Gemelar en Paralelo Compacto",
    subtitle: "Ambos bebés a la misma altura con respaldos y capotas independientes.",
    queryES: "silla de paseo gemelar paralelo compacto ligero",
    queryUS: "side by side double stroller compact lightweight",
    ctaLabel: "Ver gemelares en Amazon",
    keywords: ["gemelo", "gemelos", "gemelar", "mellizo", "mellizos", "doble", "paralelo"],
  },
  {
    id: "coche-gemelar-tandem-linea",
    badge: "Ideal para aceras estrechas",
    title: "Cochecito Doble en Línea / Tándem (Gemelos o Hermanos)",
    subtitle: "Mismo ancho que un coche individual para entrar en tiendas y ascensores.",
    queryES: "cochecito gemelar en linea tandem hermanos seguidos",
    queryUS: "tandem double stroller convertible infant toddler",
    ctaLabel: "Ver tándem en Amazon",
    keywords: ["tandem", "linea", "hermanos", "seguidos", "gemelo", "gemelos", "gemelar", "doble"],
  },
  {
    id: "patinete-cochecito-hermano",
    badge: "Para hermano mayor",
    title: "Patinete Universal para Cochecito con Asiento Desmontable",
    subtitle: "Se acopla al eje trasero para llevar de pie o sentado al hermano mayor.",
    queryES: "patinete carro bebe universal con asiento",
    queryUS: "universal stroller board with detachable seat",
    ctaLabel: "Ver patinetes en Amazon",
    keywords: ["patinete", "hermano mayor", "plataforma", "segundo hijo"],
  },
  {
    id: "silla-coche-isize-360",
    badge: "Normativa ECE R129",
    title: "Silla de Coche i-Size (R129) Giratoria 360° con ISOFIX",
    subtitle: "Contramarcha prolongada con giro hacia la puerta e instalación ISOFIX.",
    queryES: "silla coche bebe i-Size R129 isofix giratoria 360 contramarcha",
    queryUS: "convertible car seat rotating 360 rear facing LATCH",
    ctaLabel: "Ver sillas i-Size",
    keywords: ["isize", "i-size", "r129", "isofix", "contramarcha", "auto", "automovil", "silla de coche", "retencion"],
  },
  {
    id: "bolsa-transporte-cochecito",
    badge: "Protección en bodega",
    title: "Bolsa Protectora para Transporte de Cochecito en Avión",
    subtitle: "Protege chasis y ruedas de golpes y lluvia al facturar o entregar en puerta.",
    queryES: "bolsa transporte silla paseo cochecito avion protector",
    queryUS: "stroller travel bag airplane gate check padded",
    ctaLabel: "Ver bolsas en Amazon",
    keywords: ["bolsa", "funda", "facturar", "avion", "vuelo", "viaje", "viajar", "bodega"],
  },
  {
    id: "saco-abrigo-silla-paseo",
    badge: "Paseos en invierno",
    title: "Saco de Abrigo Universal para Silla de Paseo Impermeable",
    subtitle: "Interior polar transpirable con exterior cortavientos y ojales universales.",
    queryES: "saco silla paseo universal invierno impermeable polar",
    queryUS: "universal stroller footmuff winter waterproof bunting bag",
    ctaLabel: "Ver sacos en Amazon",
    keywords: ["saco", "invierno", "frio", "abrigo", "polar", "cortavientos"],
  },
  {
    id: "burbuja-lluvia-universal",
    badge: "Lluvia y viento",
    title: "Burbuja y Plástico de Lluvia Universal para Cochecito",
    subtitle: "Protección transparente frente a lluvia y viento con ventilación lateral.",
    queryES: "burbuja plastico lluvia universal silla paseo capazo",
    queryUS: "universal stroller rain cover breathable window",
    ctaLabel: "Ver protectores",
    keywords: ["lluvia", "burbuja", "plastico", "impermeable", "viento", "clima"],
  },
  {
    id: "sombrilla-proteccion-uv",
    badge: "Protección UPF 50+",
    title: "Sombrilla Universal con Protección Solar UPF 50+ y Pinza",
    subtitle: "Brazo orientable 360° para proteger del sol en capazo o silla.",
    queryES: "sombrilla carrito bebe universal proteccion UV UPF 50",
    queryUS: "universal baby stroller sun umbrella UPF 50 clamp",
    ctaLabel: "Ver sombrillas",
    keywords: ["sombrilla", "sol", "verano", "calor", "uv", "upf", "parasol"],
  },
  {
    id: "mochila-portabebe-ergonomica",
    badge: "Porteo ergonómico en M",
    title: "Mochila Portabebés Ergonómica Evolutiva Transpirable",
    subtitle: "Alternativa manos libres al cochecito en escaleras y aeropuertos.",
    queryES: "mochila portabebe ergonomica recien nacido transpirable",
    queryUS: "ergonomic baby carrier newborn lumbar support breathable",
    ctaLabel: "Ver portabebés",
    keywords: ["portabebe", "porteo", "mochila", "fular", "brazos", "aeropuerto"],
  },
  {
    id: "cuna-viaje-plegable",
    badge: "Descanso en destino",
    title: "Cuna de Viaje Plegable Ligera con Laterales de Malla",
    subtitle: "Espacio seguro para dormir en hoteles con plegado rápido.",
    queryES: "cuna de viaje plegable ligera bebe bolsa transporte",
    queryUS: "portable travel crib pack and play lightweight breathable mesh",
    ctaLabel: "Ver cunas de viaje",
    keywords: ["cuna", "hotel", "dormir", "viaje", "viajar", "vacaciones"],
  },
  {
    id: "bolso-cambiador-mochila",
    badge: "Organización diaria",
    title: "Mochila Bolso Cambiador con Ganchos para Carro y Térmicos",
    subtitle: "Bolsillos isotérmicos, cambiador portátil y correas para el manillar.",
    queryES: "mochila bolso carro bebe cambiador ganchos termicos",
    queryUS: "diaper bag backpack stroller straps changing pad",
    ctaLabel: "Ver bolsos en Amazon",
    keywords: ["bolso", "panalera", "cambiador", "organizador", "accesorio", "accesorios", "manillar"],
  },
];

function calculateCostUsd(model: string, promptTokens: number, completionTokens: number): number {
  if (model.includes("mini")) {
    return Number((promptTokens * 0.00000015 + completionTokens * 0.0000006).toFixed(6));
  }
  return Number((promptTokens * 0.0000025 + completionTokens * 0.00001).toFixed(6));
}

const norm = (s: string) =>
  (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const STOPWORDS = new Set([
  "como", "cual", "cuales", "que", "quien", "donde", "cuando", "por", "para", "con", "sin",
  "una", "uno", "unos", "unas", "los", "las", "del", "al", "hola", "buenas", "quiero",
  "puedo", "saber", "dime", "favor", "recomienda", "mejor", "mejores", "sobre", "este",
  "esta", "mas", "muy", "hay", "tiene", "son", "todo", "toda", "guia", "pagina", "bebe", "bebes",
]);

const extractTokens = (text: string) =>
  Array.from(new Set(norm(text).split(" ").filter((w) => w.length >= 3 && !STOPWORDS.has(w))));

function buildCuratedAmazonUrl(item: CuratedProduct, region: "ES" | "US"): string {
  if (region === "ES") {
    if (item.asinES) {
      return `https://www.amazon.es/dp/${encodeURIComponent(item.asinES)}?tag=${AMAZON_TAG_ES}`;
    }
    return `https://www.amazon.es/s?k=${encodeURIComponent(item.queryES)}&tag=${AMAZON_TAG_ES}`;
  }
  if (item.asinUS) {
    return `https://www.amazon.com/dp/${encodeURIComponent(item.asinUS)}?tag=${AMAZON_TAG_US}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(item.queryUS || item.queryES)}&tag=${AMAZON_TAG_US}`;
}

function selectCuratedProducts(query: string, matchedArticles: ArticleCard[], limit = 3): CuratedProduct[] {
  const hay = norm(
    `${query} ${matchedArticles.map((a) => `${a.category} ${a.title}`).join(" ")}`
  );
  const scored: { prod: CuratedProduct; score: number }[] = [];

  for (const prod of CURATED_PRODUCTS) {
    let score = 0;
    for (const kw of prod.keywords) {
      const nkw = norm(kw);
      if (nkw && hay.includes(nkw)) {
        score += nkw.includes(" ") ? 4 : 2;
      }
    }
    if (score > 0) scored.push({ prod, score });
  }

  scored.sort((a, b) => b.score - a.score);
  const picked = scored.slice(0, limit).map((s) => s.prod);

  if (picked.length > 0) {
    return picked;
  }

  // Si la consulta menciona compra/recomendación/carrito aunque no coincida un keyword específico
  if (
    /\b(comprar|amazon|precio|oferta|recomiend|coche|cochecito|carrito|silla|paseo|carro|bebe|viaj)\b/.test(
      hay
    )
  ) {
    return [
      CURATED_PRODUCTS[0], // Silla cabina
      CURATED_PRODUCTS[1], // Cochecito 3 en 1
      CURATED_PRODUCTS[2], // Cochecito 2 en 1 urbano
    ].slice(0, limit);
  }

  return [];
}

function toCuratedCard(item: CuratedProduct, region: "ES" | "US"): ChatProductCard {
  return {
    id: item.id,
    asin: (region === "ES" ? item.asinES : item.asinUS) || null,
    badge: item.badge,
    title: item.title,
    subtitle: item.subtitle,
    url: buildCuratedAmazonUrl(item, region),
    image_url: null,
    price_display: null,
    list_price_display: null,
    savings_percentage: null,
    in_stock: false,
    is_out_of_stock: false,
    live: false,
    region,
    cta_label: region === "ES" ? `${item.ctaLabel.replace(/\s+en\s+Amazon$/i, "")} en Amazon.es` : "Ver en Amazon.com",
    fetched_at: null,
  };
}

function toLiveEsCard(row: LiveAmazonRow, badge: string): ChatProductCard {
  const avail = String(row.availability_type || "").toUpperCase();
  const isOut =
    typeof row.is_out_of_stock === "boolean"
      ? row.is_out_of_stock
      : avail === "OUT_OF_STOCK" || avail === "UNAVAILABLE";
  const inStock =
    typeof row.in_stock === "boolean"
      ? row.in_stock
      : !isOut && (avail === "IN_STOCK" || avail === "IN_STOCK_SCARCE" || Boolean(row.price_display));

  const safeUrl =
    row.detail_page_url ||
    `https://www.amazon.es/dp/${encodeURIComponent(row.asin)}?tag=${AMAZON_TAG_ES}`;

  return {
    id: `amz-${row.asin}`,
    asin: row.asin,
    badge,
    title: row.title || "Producto en Amazon.es",
    url: safeUrl,
    image_url: row.image_large_url || row.image_medium_url || null,
    price_display: row.price_display || null,
    list_price_display:
      row.list_price_display && row.list_price_display !== row.price_display
        ? row.list_price_display
        : null,
    savings_percentage:
      typeof row.savings_percentage === "number" && row.savings_percentage > 0
        ? row.savings_percentage
        : null,
    in_stock: inStock,
    is_out_of_stock: isOut,
    live: true,
    region: "ES",
    cta_label: "Ver en Amazon.es",
    fetched_at: row.fetched_at || null,
  };
}

async function resolveRecommendedProducts(
  userMessage: string,
  matchedArticles: ArticleCard[],
  region: "ES" | "US"
): Promise<ChatProductCard[]> {
  const curated = selectCuratedProducts(userMessage, matchedArticles, 3);
  if (curated.length === 0) return [];

  // En US no llamamos a ES ni inventamos precios: devolvemos catálogo curado con AMAZON_TAG_US
  if (region !== "ES") {
    return curated.map((c) => toCuratedCard(c, "US"));
  }

  const nowIso = new Date().toISOString();
  const liveCards: ChatProductCard[] = [];
  const seenAsins = new Set<string>();

  try {
    // 1) Revisar amazon_products_cache por ASINs si los hubiera
    const asins = curated
      .map((c) => c.asinES)
      .filter((a): a is string => Boolean(a));
    if (asins.length > 0) {
      const { data: cachedProducts } = await supabase
        .from("amazon_products_cache")
        .select(
          "asin,title,detail_page_url,image_large_url,image_medium_url,price_display,list_price_display,savings_percentage,availability_type,fetched_at"
        )
        .eq("country", "ES")
        .eq("partner_tag", AMAZON_TAG_ES)
        .in("asin", asins)
        .gt("expires_at", nowIso);

      for (const row of (cachedProducts || []) as LiveAmazonRow[]) {
        if (!row.asin || seenAsins.has(row.asin)) continue;
        seenAsins.add(row.asin);
        const matchCur = curated.find((c) => c.asinES === row.asin);
        liveCards.push(toLiveEsCard(row, matchCur?.badge || "Amazon.es"));
      }
    }

    // 2) Revisar amazon_search_cache para las queries curadas
    const primaryQuery = curated[0].queryES;
    const queryKey = `all:${primaryQuery.trim().toLowerCase()}`;
    if (liveCards.length < 2) {
      const { data: searchCacheRow } = await supabase
        .from("amazon_search_cache")
        .select("items")
        .eq("country", "ES")
        .eq("partner_tag", AMAZON_TAG_ES)
        .eq("query_key", queryKey)
        .gt("expires_at", nowIso)
        .maybeSingle();

      if (searchCacheRow && Array.isArray(searchCacheRow.items)) {
        for (const item of searchCacheRow.items as LiveAmazonRow[]) {
          if (!item?.asin || seenAsins.has(item.asin)) continue;
          seenAsins.add(item.asin);
          liveCards.push(toLiveEsCard(item, curated[0].badge));
          if (liveCards.length >= 3) break;
        }
      }
    }

    // 3) Llamada en vivo a amazon-products (action: "search", ES, timeout 2200ms)
    if (liveCards.length === 0 && SUPABASE_URL) {
      const controller = new AbortController();
      const timeoutId = setTimeout(
        () => controller.abort(),
        AMAZON_PRODUCTS_TIMEOUT_MS
      );
      try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/amazon-products`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "search",
            country: "ES",
            partner_tag: AMAZON_TAG_ES,
            keywords: primaryQuery,
            limit: 3,
          }),
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data?.live && Array.isArray(data.results)) {
            for (const item of data.results as LiveAmazonRow[]) {
              if (!item?.asin || seenAsins.has(item.asin)) continue;
              seenAsins.add(item.asin);
              liveCards.push(toLiveEsCard(item, curated[0].badge));
              if (liveCards.length >= 3) break;
            }
          }
        }
      } catch {
        // Fallback silencioso al catálogo curado
      } finally {
        clearTimeout(timeoutId);
      }
    }
  } catch {
    // Fallback silencioso al catálogo curado
  }

  if (liveCards.length > 0) {
    return liveCards.slice(0, 3);
  }

  // Fallback silencioso al catálogo curado de src/lib/amazon.ts (sin inventar precios)
  return curated.map((c) => toCuratedCard(c, "ES"));
}

let catalogCache: { at: number; rows: ArticleRow[] } | null = null;
async function loadCatalog(): Promise<ArticleRow[]> {
  if (
    catalogCache &&
    Date.now() - catalogCache.at < 10 * 60 * 1000 &&
    catalogCache.rows.length > 0
  ) {
    return catalogCache.rows;
  }
  const { data } = await supabase
    .from("babycoche_articles")
    .select(
      "slug, title, category, category_name, excerpt, featured_image, read_time, search_text"
    )
    .eq("active", true)
    .limit(2000);
  const rows = (data || []) as ArticleRow[];
  catalogCache = { at: Date.now(), rows };
  return rows;
}

function findMatchingArticles(
  rows: ArticleRow[],
  query: string,
  limit = 3
): ArticleCard[] {
  const tokens = extractTokens(query);
  if (tokens.length === 0 || rows.length === 0) return [];
  const scored: { row: ArticleRow; score: number }[] = [];
  for (const r of rows) {
    const hay = norm(`${r.title} ${r.category_name} ${r.search_text || ""}`);
    const titleNorm = norm(r.title);
    let score = 0;
    for (const tk of tokens) {
      if (titleNorm.includes(tk)) score += 3;
      else if (hay.includes(tk)) score += 1;
    }
    if (score > 0) scored.push({ row: r, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ row }) => ({
    slug: row.slug,
    title: row.title,
    category: row.category,
    categoryName: row.category_name,
    url: `${SITE}/${row.category}/${row.slug}/`,
    readTime: row.read_time || "6 min",
    excerpt: row.excerpt || "",
  }));
}

const jsonResp = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { data: cfgRow } = await supabase
      .from("babycoche_chat_config")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    const config = cfgRow || {
      is_enabled: true,
      ai_model: "gpt-4o-mini",
      temperature: 0.35,
      max_messages_per_session: 30,
      daily_budget_usd: 5.0,
      welcome_message: WELCOME,
      custom_instructions: "",
    };

    const publicConfig = {
      is_enabled: config.is_enabled,
      ai_model: ALLOWED_MODELS.includes(config.ai_model)
        ? config.ai_model
        : "gpt-4o-mini",
      welcome_message: config.welcome_message,
    };

    if (req.method === "GET") return jsonResp(publicConfig);
    const body = await req.json().catch(() => ({}));
    if (body.mode === "config") return jsonResp(publicConfig);

    if (body.mode === "sync_articles") {
      const authHeader = req.headers.get("authorization") || "";
      const syncToken = Deno.env.get("BC_SYNC_TOKEN") || "";
      const isAuthorized =
        (SUPABASE_SERVICE_ROLE_KEY &&
          authHeader === `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`) ||
        (syncToken && req.headers.get("x-bc-token") === syncToken);

      if (!isAuthorized) {
        return jsonResp({ ok: false, error: "Unauthorized" }, 401);
      }

      const rawRows = Array.isArray(body.articles)
        ? body.articles
        : Array.isArray(body.rows)
          ? body.rows
          : [];
      if (rawRows.length === 0) {
        return jsonResp({ ok: true, upserted: 0 });
      }
      const rowsToUpsert = rawRows
        .filter((r: Record<string, unknown>) => r?.slug && r?.title)
        .map((r: Record<string, unknown>) => ({
          slug: String(r.slug),
          title: String(r.title),
          category: String(r.category || "coches-de-bebe"),
          category_name: String(r.category_name || r.category || "Coches de bebé"),
          excerpt: r.excerpt ? String(r.excerpt) : null,
          featured_image: r.featured_image ? String(r.featured_image) : null,
          read_time: r.read_time ? String(r.read_time) : "6 min",
          search_text: r.search_text ? String(r.search_text) : String(r.title),
          active: r.active !== false,
        }));

      const { error: upsertErr } = await supabase
        .from("babycoche_articles")
        .upsert(rowsToUpsert, { onConflict: "slug" });
      if (upsertErr) {
        return jsonResp({ ok: false, error: upsertErr.message }, 500);
      }
      catalogCache = null;
      return jsonResp({ ok: true, upserted: rowsToUpsert.length });
    }

    if (body.mode === "track_click") {
      const targetUrl = String(body.target_url || "").slice(0, 500);
      if (targetUrl) {
        await supabase.from("babycoche_chat_clicks").insert({
          session_id: body.session_id || null,
          visitor_id: String(body.visitor_id || "").slice(0, 120) || null,
          article_slug: String(body.article_slug || "").slice(0, 200) || null,
          article_title: String(body.article_title || "").slice(0, 240) || null,
          category: String(body.category || "").slice(0, 100) || null,
          target_url: targetUrl,
          page_url: String(body.page_url || SITE).slice(0, 500),
        });
        if (body.session_id) {
          const { data: sRow } = await supabase
            .from("babycoche_chat_sessions")
            .select("clicks_count, clicked_urls")
            .eq("id", body.session_id)
            .maybeSingle();
          if (sRow) {
            const urls = Array.isArray(sRow.clicked_urls)
              ? [...sRow.clicked_urls, targetUrl]
              : [targetUrl];
            await supabase
              .from("babycoche_chat_sessions")
              .update({
                clicks_count: (sRow.clicks_count || 0) + 1,
                clicked_urls: urls.slice(-20),
              })
              .eq("id", body.session_id);
          }
        }
      }
      return jsonResp({ ok: true });
    }

    if (!config.is_enabled) {
      return jsonResp({
        reply:
          "El asistente está desactivado temporalmente. Puedes explorar nuestras guías desde el menú superior.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }

    const userMessage = String(body.message || "").trim().slice(0, 800);
    if (!userMessage) return jsonResp({ error: "Mensaje vacío" }, 400);

    const region: "ES" | "US" =
      String(body.region || "ES").trim().toUpperCase() === "US" ? "US" : "ES";
    const visitorId = String(body.visitor_id || "anon").slice(0, 120);
    const pageUrl = String(body.page_url || `${SITE}/`).slice(0, 500);
    const userAgent = (req.headers.get("user-agent") || "").slice(0, 300);

    // Presupuesto diario
    const utcMidnight = new Date();
    utcMidnight.setUTCHours(0, 0, 0, 0);
    const { data: todaySessions } = await supabase
      .from("babycoche_chat_sessions")
      .select("estimated_cost_usd")
      .gte("last_message_at", utcMidnight.toISOString());
    const spentToday = (todaySessions || []).reduce(
      (acc: number, row: { estimated_cost_usd: number }) =>
        acc + Number(row.estimated_cost_usd || 0),
      0
    );
    if (spentToday >= Number(config.daily_budget_usd || 5.0)) {
      return jsonResp({
        reply:
          "Hoy hemos alcanzado el límite diario de consultas del asistente. Mientras tanto, puedes usar el selector de cochecito y las guías del menú superior.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }
    const activeModel = ALLOWED_MODELS.includes(config.ai_model)
      ? config.ai_model
      : "gpt-4o-mini";

    // Sesión
    let sessionId: string | null = body.session_id || null;
    let sessionRow: Record<string, unknown> | null = null;
    if (sessionId) {
      const { data } = await supabase
        .from("babycoche_chat_sessions")
        .select("*")
        .eq("id", sessionId)
        .maybeSingle();
      if (data) sessionRow = data;
      else sessionId = null;
    }
    if (!sessionId) {
      const { data: created } = await supabase
        .from("babycoche_chat_sessions")
        .insert({
          visitor_id: visitorId,
          page_url: pageUrl,
          user_agent: userAgent,
          first_user_message: userMessage,
          last_user_message: userMessage,
          model_used: activeModel,
        })
        .select("*")
        .single();
      sessionRow = created;
      sessionId = created?.id || null;
    }
    const currentMsgCount = Number(sessionRow?.messages_count || 0);
    if (currentMsgCount >= Number(config.max_messages_per_session || 30) * 2) {
      return jsonResp({
        session_id: sessionId,
        reply:
          "Hemos llegado al máximo de mensajes de esta conversación. Puedes revisar nuestras guías o abrir una nueva consulta más tarde.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }
    if (sessionId) {
      await supabase
        .from("babycoche_chat_messages")
        .insert({ session_id: sessionId, role: "user", content: userMessage });
    }

    // Historial (últimos 8 mensajes)
    const history: { role: "user" | "assistant"; content: string }[] = [];
    if (sessionId) {
      const { data: prevMsgs } = await supabase
        .from("babycoche_chat_messages")
        .select("role, content")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: false })
        .limit(8);
      if (prevMsgs) {
        for (const m of [...prevMsgs].reverse()) {
          history.push({
            role: m.role as "user" | "assistant",
            content: m.content,
          });
        }
      }
    }
    if (history.length === 0) history.push({ role: "user", content: userMessage });

    const catalog = await loadCatalog();
    const matched = findMatchingArticles(catalog, userMessage, 3);
    const recommendedProducts = await resolveRecommendedProducts(
      userMessage,
      matched,
      region
    );

    const catalogContext =
      matched.length > 0
        ? matched.map((a) => `- ${a.title} (${a.url})`).join("\n")
        : "- Selector de cochecito ideal (https://babycoche.com/herramientas/selector-de-cochecito/)\n- Políticas de aerolíneas con bebé (https://babycoche.com/herramientas/politicas-aerolineas-bebe/)\n- Calculadora de etapas capazo-silla (https://babycoche.com/herramientas/calculadora-etapas-capazo-silla/)";

    const liveProductContext =
      recommendedProducts.some((p) => p.live && p.price_display)
        ? `\nOpciones verificadas en Amazon.es que se mostrarán como tarjetas visuales debajo de tu respuesta (NO inventes otros precios):\n${recommendedProducts
            .map(
              (p) =>
                `- ${p.title}${p.price_display ? ` (${p.price_display})` : ""}${p.in_stock ? " · En stock" : ""}`
            )
            .join("\n")}`
        : recommendedProducts.length > 0
          ? `\nSe mostrarán tarjetas prácticas de ${region === "ES" ? "Amazon.es" : "Amazon.com"} debajo de tu respuesta para comparar modelos. NO inventes precios ni disponibilidad.`
          : "";

    const systemPrompt = `Eres el Asistente Editorial IA de BabyCoche (${SITE}), una web en español especializada en coches de bebé, sillas de paseo, coches gemelares, accesorios de paseo y viajes con bebés.
Responde SIEMPRE en español natural, cálido y concreto (máximo 2-3 párrafos breves o una lista corta). Habla a madres y padres con respeto, sin tecnicismos innecesarios.
Reglas obligatorias:
1. Para elegir cochecito, pregunta o ten en cuenta: edad y peso del bebé, uso principal (ciudad, campo, viajes), tamaño del maletero, presupuesto y si son gemelos.
2. Seguridad infantil: menciona criterios verificables cuando aplique (norma EN 1888 para cochecitos, reclinado casi plano para recién nacidos, arnés de 5 puntos, frenos; para sillas de coche ECE R129 i-Size, ISOFIX y contramarcha hasta al menos 15 meses). Nunca afirmes que un producto concreto es "el más seguro".
3. NUNCA emitas diagnósticos médicos. Ante síntomas, fiebre, dificultad para respirar o dudas de salud del bebé, recomienda consultar con su pediatra o urgencias.
4. Sobre aerolíneas: indica que las políticas cambian y deben verificarse en la web oficial antes de volar.
5. No inventes precios, valoraciones ni stock. Si debajo se muestran tarjetas de Amazon, puedes invitar a revisar las opciones recomendadas sin inventar cifras.
6. Apóyate en estas guías del sitio cuando sean relevantes (menciónalas por su título):
${catalogContext}${liveProductContext}
${config.custom_instructions ? `\nInstrucciones adicionales:\n${config.custom_instructions}` : ""}

Devuelve EXCLUSIVAMENTE un objeto JSON válido con estas claves:
{
  "reply": "Tu respuesta en español clara y útil",
  "suggested_options": ["Hasta 3 preguntas breves de seguimiento en español"]
}`;

    let replyText =
      "Gracias por tu consulta. Te dejo abajo las guías de BabyCoche y las opciones que mejor encajan con tu pregunta; si tu duda es de salud, consúltala siempre con tu pediatra.";
    let suggestedOptions: string[] = [
      "¿Qué coche de bebé me conviene?",
      "Viajar en avión con bebé",
    ];
    let promptTokens = 0;
    let completionTokens = 0;

    if (OPENAI_API_KEY) {
      const oaRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: activeModel,
          temperature: Number(config.temperature || 0.35),
          max_tokens: 700,
          response_format: { type: "json_object" },
          messages: [{ role: "system", content: systemPrompt }, ...history],
        }),
      });
      const oaJson = await oaRes.json().catch(() => ({}));
      promptTokens = Number(oaJson?.usage?.prompt_tokens || 0);
      completionTokens = Number(oaJson?.usage?.completion_tokens || 0);
      const rawContent = oaJson?.choices?.[0]?.message?.content;
      if (rawContent) {
        try {
          const parsed = JSON.parse(rawContent);
          if (typeof parsed.reply === "string" && parsed.reply.trim()) {
            replyText = parsed.reply.trim();
          }
          if (Array.isArray(parsed.suggested_options)) {
            suggestedOptions = parsed.suggested_options
              .map((s: unknown) => String(s).trim())
              .filter(Boolean)
              .slice(0, 3);
          }
        } catch {
          replyText = rawContent;
        }
      }
    }

    const totalTokens = promptTokens + completionTokens;
    const costUsd = calculateCostUsd(activeModel, promptTokens, completionTokens);

    if (sessionId) {
      await supabase.from("babycoche_chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: replyText,
        recommended_articles: matched,
        recommended_products: recommendedProducts,
        suggested_options: suggestedOptions,
        model: activeModel,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        cost_usd: costUsd,
      });
      await supabase
        .from("babycoche_chat_sessions")
        .update({
          last_user_message: userMessage,
          messages_count: currentMsgCount + 2,
          recommended_articles: matched,
          prompt_tokens: Number(sessionRow?.prompt_tokens || 0) + promptTokens,
          completion_tokens:
            Number(sessionRow?.completion_tokens || 0) + completionTokens,
          total_tokens: Number(sessionRow?.total_tokens || 0) + totalTokens,
          estimated_cost_usd: Number(
            (Number(sessionRow?.estimated_cost_usd || 0) + costUsd).toFixed(6)
          ),
          model_used: activeModel,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }

    if (totalTokens > 0) {
      await supabase.from("token_usage").insert({
        source: SOURCE_DOMAIN,
        content_type: "ai_chat",
        model: activeModel,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        estimated_cost_usd: costUsd,
      });
    }

    return jsonResp({
      session_id: sessionId,
      reply: replyText,
      recommended_articles: matched,
      recommended_products: recommendedProducts,
      suggested_options: suggestedOptions,
      region,
      model: activeModel,
    });
  } catch (err) {
    return jsonResp(
      {
        reply:
          "Tuvimos un inconveniente momentáneo al procesar tu consulta. Inténtalo de nuevo o explora nuestras guías desde el menú principal.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
        error: String(err),
      },
      200
    );
  }
});

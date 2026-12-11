import fs from "node:fs";
import path from "node:path";

export interface Category {
  slug: string;
  name: string;
  short: string;
  intro?: string;
  isNew?: boolean;
  order: number;
  color: "sky" | "mint" | "coral";
  icon: string;
}

export interface ArticleImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ArticleIndexEntry {
  path: string;
  slug: string;
  category: string;
  source: "wp" | "new";
  type: "legacy" | "informational" | "transactional";
  title: string;
  seoTitle: string;
  excerpt: string;
  image: ArticleImage | null;
  datePublished: string;
  dateModified: string;
  words: number;
  readingMinutes: number;
  indexable: boolean;
  primaryKeyword: string | null;
  file: string;
}

export interface ComparisonData {
  columns: string[];
  rows: string[][];
}

export interface ArticleProduct {
  name: string;
  badge?: string;
  query: string;
  asinES?: string;
  asinUS?: string;
  specs?: Record<string, string>;
  idealFor?: string;
  summary?: string;
  pros?: string[];
  cons?: string[];
  image?: string;
}

export interface ArticleFaq {
  q: string;
  a: string;
}

export interface ArticleSource {
  label: string;
  url: string;
}

export interface ArticleDoc {
  source: "wp" | "new";
  type: "legacy" | "informational" | "transactional";
  status?: string;
  slug: string;
  category: string;
  path: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  primaryKeyword?: string | null;
  datePublished: string;
  dateModified: string;
  image: ArticleImage | null;
  quickAnswer?: string;
  keyPoints?: string[];
  comparison?: ComparisonData;
  products?: ArticleProduct[];
  html: string;
  toc?: { id: string; text: string }[];
  faqs?: ArticleFaq[];
  sources?: ArticleSource[];
  words?: number;
  readingMinutes?: number;
  indexable?: boolean;
}

export interface WpPageDoc {
  wpId: number;
  slug: string;
  path: string;
  title: string;
  html: string;
  datePublished: string;
  dateModified: string;
}

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const PUBLIC_DIR = path.join(ROOT, "public");

let categoriesCache: Category[] | null = null;
let indexCache: ArticleIndexEntry[] | null = null;
let relatedCache: Record<string, string[]> | null = null;
const docCache = new Map<string, ArticleDoc>();

function readJsonFile<T>(absPath: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(absPath, "utf8")) as T;
  } catch {
    return fallback;
  }
}

export function verifyImage(img: ArticleImage | null | undefined): ArticleImage | null {
  if (!img || !img.src) return null;
  const rel = img.src.startsWith("/") ? img.src.slice(1) : img.src;
  const abs = path.join(PUBLIC_DIR, rel);
  if (!fs.existsSync(abs)) return null;
  return {
    src: img.src.startsWith("/") ? img.src : `/${img.src}`,
    alt: img.alt || "",
    width: img.width || 1200,
    height: img.height || 675,
  };
}

export function getCategories(): Category[] {
  if (categoriesCache) return categoriesCache;
  const raw = readJsonFile<Category[]>(path.join(DATA_DIR, "categories.json"), []);
  categoriesCache = raw.slice().sort((a, b) => (a.order || 99) - (b.order || 99));
  return categoriesCache;
}

export function getCategory(slug: string): Category | undefined {
  return getCategories().find((c) => c.slug === slug);
}

export function getAllArticlesIndex(): ArticleIndexEntry[] {
  if (indexCache) return indexCache;
  const raw = readJsonFile<ArticleIndexEntry[]>(path.join(DATA_DIR, "articles-index.json"), []);
  indexCache = raw.map((item) => ({
    ...item,
    image: verifyImage(item.image),
  }));
  return indexCache;
}

export function getIndexableArticles(): ArticleIndexEntry[] {
  return getAllArticlesIndex().filter((a) => a.indexable !== false);
}

export function getArticlesByCategory(catSlug: string): ArticleIndexEntry[] {
  return getIndexableArticles().filter((a) => a.category === catSlug);
}

export function getArticlesWithImage(): ArticleIndexEntry[] {
  return getIndexableArticles().filter((a) => Boolean(a.image));
}

export function getRelatedMap(): Record<string, string[]> {
  if (relatedCache) return relatedCache;
  relatedCache = readJsonFile<Record<string, string[]>>(path.join(DATA_DIR, "related.json"), {});
  return relatedCache;
}

export function getRelatedArticles(
  articlePath: string,
  category: string,
  limit = 4
): ArticleIndexEntry[] {
  const relMap = getRelatedMap();
  const byPath = new Map(getIndexableArticles().map((a) => [a.path, a]));
  const targets = relMap[articlePath] || [];
  const results: ArticleIndexEntry[] = [];
  const seen = new Set<string>([articlePath]);

  for (const t of targets) {
    const entry = byPath.get(t);
    if (entry && !seen.has(entry.path)) {
      seen.add(entry.path);
      results.push(entry);
      if (results.length >= limit) return results;
    }
  }

  for (const entry of getArticlesByCategory(category)) {
    if (!seen.has(entry.path)) {
      seen.add(entry.path);
      results.push(entry);
      if (results.length >= limit) return results;
    }
  }

  return results;
}

const LEGACY_VIDEO_RE =
  /<div\s+id=["']video-container["'][\s\S]*?<\/noscript>\s*<\/div>|<div\s+id=["']video-container["'][^>]*>\s*<div[^>]*image-video-plugin[^>]*><\/div>\s*(?:<\/div>)?/gi;

export function sanitizeArticleHtml(rawHtml: string): string {
  let h = (rawHtml || "").replace(LEGACY_VIDEO_RE, "");
  h = h.replace(/<pre>\s*<\/pre>/gi, "");
  // Eliminar imágenes rotas o externas de WP si hubiera alguna residual
  h = h.replace(/<figure[^>]*>\s*<img\b[^>]*>\s*(?:<figcaption[\s\S]*?<\/figcaption>\s*)?<\/figure>/gi, (m) => {
    const srcMatch = m.match(/src=["']([^"']+)["']/i);
    const src = srcMatch?.[1] || "";
    if (!src || /^https?:\/\//i.test(src)) return "";
    const abs = path.join(PUBLIC_DIR, src.replace(/^\//, ""));
    return fs.existsSync(abs) ? m : "";
  });
  h = h.replace(/<img\b[^>]*>/gi, (m) => {
    const srcMatch = m.match(/src=["']([^"']+)["']/i);
    const src = srcMatch?.[1] || "";
    if (!src || /^https?:\/\//i.test(src)) return "";
    const abs = path.join(PUBLIC_DIR, src.replace(/^\//, ""));
    return fs.existsSync(abs) ? m : "";
  });
  // Envolver tablas sueltas en .bc-table-outer + .bc-table-wrap para scroll horizontal y aviso en móvil
  h = h.replace(/(<figure[^>]*>[\s\S]*?<\/figure>)|(<table\b[\s\S]*?<\/table>)/gi, (match, fig, tbl) => {
    if (fig) return fig;
    return `<div class="bc-table-outer"><p class="bc-table-hint" aria-hidden="true">Desliza para ver más →</p><figure class="bc-table-wrap">${tbl}</figure></div>`;
  });
  // Añadir clase related-inline a los <aside> sin clase para consistencia visual
  h = h.replace(/<aside(?![^>]*class=)([^>]*)>/gi, '<aside class="related-inline"$1>');
  // Normalizar enlaces absolutos al propio dominio
  h = h.replace(/href="https:\/\/babycoche\.com(\/[^"]*)"/gi, 'href="$1"');
  return h.trim();
}

export function getArticleDoc(categoria: string, slug: string): ArticleDoc | null {
  const key = `${categoria}/${slug}`;
  const cached = docCache.get(key);
  if (cached) return cached;

  const indexEntry = getAllArticlesIndex().find(
    (a) => a.category === categoria && a.slug === slug
  );
  if (!indexEntry) return null;

  const absFile = path.join(ROOT, indexEntry.file);
  if (!fs.existsSync(absFile)) return null;

  const doc = readJsonFile<ArticleDoc | null>(absFile, null);
  if (!doc) return null;

  const verifiedImage = verifyImage(doc.image);
  const readingMinutes =
    indexEntry.readingMinutes || Math.max(3, Math.round((doc.words || 900) / 220));

  const normalized: ArticleDoc = {
    ...doc,
    image: verifiedImage,
    readingMinutes,
    html: sanitizeArticleHtml(doc.html),
    products: Array.isArray(doc.products)
      ? doc.products.map((p) => {
          const validProductImg =
            p.image && !/^https?:\/\//i.test(p.image) && fs.existsSync(path.join(PUBLIC_DIR, p.image.replace(/^\//, "")))
              ? p.image
              : undefined;
          return { ...p, image: validProductImg };
        })
      : [],
  };

  docCache.set(key, normalized);
  return normalized;
}

export function getWpPageDoc(filename: string): WpPageDoc | null {
  const abs = path.join(ROOT, "content", "pages", filename);
  if (!fs.existsSync(abs)) return null;
  const doc = readJsonFile<WpPageDoc | null>(abs, null);
  if (!doc) return null;
  return {
    ...doc,
    html: sanitizeArticleHtml(doc.html),
  };
}

const normStr = (s: string) =>
  (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export function findArticlesByKeywords(
  keywords: string[],
  limit = 6,
  preferredCategories?: string[]
): ArticleIndexEntry[] {
  const normKeys = keywords.map(normStr).filter(Boolean);
  const indexable = getIndexableArticles();
  const scored: { entry: ArticleIndexEntry; score: number }[] = [];

  for (const a of indexable) {
    const hay = normStr(`${a.title} ${a.slug.replace(/-/g, " ")} ${a.primaryKeyword || ""}`);
    let score = 0;
    for (const k of normKeys) {
      if (hay.includes(k)) score += 2;
    }
    if (preferredCategories?.includes(a.category)) {
      score += score > 0 ? 2 : 0.5;
    }
    if (score > 0) scored.push({ entry: a, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.entry);
}

export function getHomePopularArticles(limit = 6): ArticleIndexEntry[] {
  const indexable = getIndexableArticles();
  const preferredSlugs = [
    "viajar-con-bebe-iberia",
    "viajar-con-bebe-ryanair",
    "viajar-con-bebe-aeromexico",
    "viajar-con-bebe-volaris",
    "viajar-con-bebe-vivaaerobus",
  ];
  const picks: ArticleIndexEntry[] = [];
  const seen = new Set<string>();

  for (const s of preferredSlugs) {
    const match = indexable.find(
      (a) => a.category === "viajar" && a.slug.includes(s)
    );
    if (match && !seen.has(match.path)) {
      seen.add(match.path);
      picks.push(match);
    }
  }

  // Añadir reseña reciente si hay hueco antes de completar con últimos artículos
  for (const a of indexable) {
    if (picks.length >= limit) break;
    if (!seen.has(a.path) && a.category === "resenas") {
      seen.add(a.path);
      picks.push(a);
    }
  }

  for (const a of indexable) {
    if (picks.length >= limit) break;
    if (!seen.has(a.path)) {
      seen.add(a.path);
      picks.push(a);
    }
  }

  return picks.slice(0, limit);
}

export function formatDateEs(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function toIsoDateOnly(iso?: string): string {
  if (!iso) return "2026-01-17";
  const m = iso.match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : "2026-01-17";
}

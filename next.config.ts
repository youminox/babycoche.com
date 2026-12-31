import type { NextConfig } from "next";
import fs from "node:fs";
import path from "node:path";

// Redirecciones 301 de higiene SEO generadas por scripts/parse-wp-xml.mjs (un solo salto, sin cadenas)
type R = { source: string; destination: string; reason?: string };
const root = process.cwd();
const readJson = <T,>(p: string, fallback: T): T => {
  try { return JSON.parse(fs.readFileSync(path.join(root, p), "utf8")) as T; } catch { return fallback; }
};
const wpRedirects = readJson<R[]>("data/redirects.json", []);
const index = readJson<{ category: string; indexable: boolean }[]>("data/articles-index.json", []);
const migrated = readJson<{ urls: { path: string; type: string; category?: string }[] }>("data/wp-migrated-urls.json", { urls: [] });
const PER_PAGE = 10;

// Paginación heredada que ya no existe tras la consolidación -> 301 a la página 1 del archivo
const countByCat: Record<string, number> = {};
for (const a of index) if (a.indexable) countByCat[a.category] = (countByCat[a.category] || 0) + 1;
const totalPages = (n: number) => Math.max(1, Math.ceil(n / PER_PAGE));
const paginationRedirects: R[] = [];
for (const u of migrated.urls) {
  const m = u.path.match(/^\/category\/([^/]+)\/page\/(\d+)\/$/);
  if (m && +m[2] > totalPages(countByCat[m[1]] || 0)) paginationRedirects.push({ source: u.path, destination: `/category/${m[1]}/` });
  const a = u.path.match(/^\/author\/babycoche-com\/page\/(\d+)\/$/);
  if (a && +a[1] > totalPages(index.filter((x) => x.indexable).length)) paginationRedirects.push({ source: u.path, destination: "/author/babycoche-com/" });
}

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [400, 640, 828, 1080, 1200],
    imageSizes: [96, 128, 256, 384],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      { protocol: "https", hostname: "m.media-amazon.com" },
      { protocol: "https", hostname: "images-na.ssl-images-amazon.com" },
    ],
  },
  async headers() {
    return [
      { source: "/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  async redirects() {
    // Escapar caracteres especiales de path-to-regexp en rutas literales heredadas
    const esc = (s: string) => s.replace(/[():*+?!{}]/g, (c) => "\\" + c);
    const toNext = (r: R) => ({ source: esc(r.source), destination: r.destination, statusCode: 301 });
    return [
      ...wpRedirects.map(toNext),
      ...paginationRedirects.map(toNext),
      // Rutas técnicas residuales de WordPress
      { source: "/wp-admin/:path*", destination: "/", statusCode: 301 },
      { source: "/wp-login.php", destination: "/", statusCode: 301 },
      { source: "/xmlrpc.php", destination: "/", statusCode: 301 },
      { source: "/wp-json/:path*", destination: "/", statusCode: 301 },
      { source: "/wp-sitemap.xml", destination: "/sitemap-index.xml", statusCode: 301 },
      { source: "/wp-sitemap-:rest.xml", destination: "/sitemap-index.xml", statusCode: 301 },
      { source: "/sitemap.xml", destination: "/sitemap-index.xml", statusCode: 301 },
      { source: "/sitemap_index.xml", destination: "/sitemap-index.xml", statusCode: 301 },
      { source: "/comments/feed/", destination: "/feed/", statusCode: 301 },
      { source: "/category/:cat/feed/", destination: "/category/:cat/", statusCode: 301 },
      { source: "/author/babycoche-com/feed/", destination: "/author/babycoche-com/", statusCode: 301 },
      { source: "/:cat/:slug/feed/", destination: "/:cat/:slug/", statusCode: 301 },
      { source: "/:cat/:slug/attachment/:name/", destination: "/:cat/:slug/", statusCode: 301 },
      { source: "/:cat/:slug/amp/", destination: "/:cat/:slug/", statusCode: 301 },
      // Cualquier otro archivo antiguo de WordPress (miniaturas, tamaños intermedios) -> portada
      { source: "/wp-content/:path*", destination: "/", statusCode: 301 },
      { source: "/wp-includes/:path*", destination: "/", statusCode: 301 },
    ];
  },
};

export default nextConfig;

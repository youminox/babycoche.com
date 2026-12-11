import { NextResponse } from "next/server";
import { getIndexableArticles, toIsoDateOnly } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const CHUNK_SIZE = 500;

export async function GET() {
  const articles = getIndexableArticles();
  const chunks = Math.max(1, Math.ceil(articles.length / CHUNK_SIZE));
  const latestArticleDate =
    articles
      .map((a) => toIsoDateOnly(a.dateModified || a.datePublished))
      .sort()
      .at(-1) || "2026-01-17";

  const maps: { loc: string; lastmod: string }[] = [
    { loc: `${SITE_URL}/sitemaps/paginas.xml`, lastmod: latestArticleDate },
    { loc: `${SITE_URL}/sitemaps/categorias.xml`, lastmod: latestArticleDate },
  ];

  for (let i = 1; i <= chunks; i++) {
    maps.push({
      loc: `${SITE_URL}/sitemaps/articulos-${i}.xml`,
      lastmod: latestArticleDate,
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${maps
  .map(
    (m) => `  <sitemap>
    <loc>${m.loc}</loc>
    <lastmod>${m.lastmod}</lastmod>
  </sitemap>`
  )
  .join("\n")}
</sitemapindex>
`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

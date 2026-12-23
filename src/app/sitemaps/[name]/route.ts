import { NextResponse } from "next/server";
import {
  getArticlesByCategory,
  getCategories,
  getIndexableArticles,
  toIsoDateOnly,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;

const CHUNK_SIZE = 500;

function escapeXml(s: string): string {
  return (s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function generateStaticParams() {
  const articles = getIndexableArticles();
  const chunks = Math.max(1, Math.ceil(articles.length / CHUNK_SIZE));
  const params = [{ name: "paginas.xml" }, { name: "categorias.xml" }];
  for (let i = 1; i <= chunks; i++) {
    params.push({ name: `articulos-${i}.xml` });
  }
  return params;
}

function urlsetXml(entries: { loc: string; lastmod?: string }[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${escapeXml(e.loc)}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod}</lastmod>` : ""}
  </url>`
  )
  .join("\n")}
</urlset>
`;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  const articles = getIndexableArticles();
  const latestDate =
    articles
      .map((a) => toIsoDateOnly(a.dateModified || a.datePublished))
      .sort()
      .at(-1) || "2026-01-17";

  let xml = "";

  if (name === "paginas.xml") {
    const pages = [
      "/",
      "/carlos-eden-lingan-borja/",
      "/author/babycoche-com/",
      "/herramientas/",
      "/herramientas/selector-de-cochecito/",
      "/herramientas/calculadora-etapas-capazo-silla/",
      "/herramientas/maletero-vs-plegado/",
      "/herramientas/politicas-aerolineas-bebe/",
      "/metodologia-editorial/",
      "/aviso-de-afiliados/",
      "/aviso-legal/",
      "/privacy-policy/",
      "/politica-de-cookies/",
      "/terminos-y-condiciones/",
      "/hola-hablamos/",
    ];
    xml = urlsetXml(
      pages.map((p) => ({ loc: `${SITE_URL}${p}`, lastmod: latestDate }))
    );
  } else if (name === "categorias.xml") {
    const cats = getCategories().filter(
      (c) => getArticlesByCategory(c.slug).length >= 1
    );
    xml = urlsetXml(
      cats.map((c) => {
        const catArticles = getArticlesByCategory(c.slug);
        const catLatest =
          catArticles
            .map((a) => toIsoDateOnly(a.dateModified || a.datePublished))
            .sort()
            .at(-1) || latestDate;
        return {
          loc: `${SITE_URL}/category/${c.slug}/`,
          lastmod: catLatest,
        };
      })
    );
  } else {
    const m = name.match(/^articulos-(\d+)\.xml$/);
    if (!m) {
      return new NextResponse("Not Found", { status: 404 });
    }
    const pageIdx = Number(m[1]) - 1;
    const slice = articles.slice(pageIdx * CHUNK_SIZE, (pageIdx + 1) * CHUNK_SIZE);
    if (slice.length === 0 && pageIdx > 0) {
      return new NextResponse("Not Found", { status: 404 });
    }
    xml = urlsetXml(
      slice.map((a) => ({
        loc: `${SITE_URL}${a.path}`,
        lastmod: toIsoDateOnly(a.dateModified || a.datePublished),
      }))
    );
  }

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

import Link from "next/link";
import Header from "./Header";
import Footer from "./Footer";
import Breadcrumbs, { JsonLd } from "./Breadcrumbs";
import ArticleCard from "./ArticleCard";
import Pagination from "./Pagination";
import { CategoryIcon } from "./Icons";
import type { ArticleIndexEntry, Category } from "@/lib/content";
import { findArticlesByKeywords } from "@/lib/content";
import { PER_PAGE, SITE_URL, TOOL_LINKS } from "@/lib/site";

const SILO_FALLBACK_KEYWORDS: Record<string, string[]> = {
  "coches-de-bebe": ["coche", "cochecito", "3-en-1", "moises", "recien-nacido"],
  "sillas-de-paseo": ["silla", "baston", "ligero", "sombrilla", "paseo"],
  comparativas: ["mejor", "tipo", "diferencia", "pivot", "3-en-1"],
  accesorios: ["espejo", "sombrilla", "coche", "bolso", "organizador"],
  "seguridad-y-normativa": ["seguridad", "asiento", "silla", "coche", "alerta"],
  "sillas-de-coche": ["asiento", "auto", "silla-de-coche", "sillitas"],
};

export default function CategoryArchiveView({
  category,
  allCategories,
  articles,
  page,
}: {
  category: Category;
  allCategories: Category[];
  articles: ArticleIndexEntry[];
  page: number;
}) {
  const categoryMap = Object.fromEntries(allCategories.map((c) => [c.slug, c]));
  const totalCount = articles.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PER_PAGE));
  const start = (page - 1) * PER_PAGE;
  const pageArticles = articles.slice(start, start + PER_PAGE);
  const basePath = `/category/${category.slug}/`;
  const selfUrl = page === 1 ? `${SITE_URL}${basePath}` : `${SITE_URL}${basePath}page/${page}/`;

  const crumbs =
    page === 1
      ? [{ name: category.name, href: basePath }]
      : [
          { name: category.name, href: basePath },
          { name: `Página ${page}`, href: `${basePath}page/${page}/` },
        ];

  const fallbackArticles =
    totalCount === 0
      ? findArticlesByKeywords(
          SILO_FALLBACK_KEYWORDS[category.slug] || ["coche", "bebe"],
          6
        )
      : [];

  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "@id": `${selfUrl}#collection`,
          url: selfUrl,
          name: page === 1 ? category.name : `${category.name} — Página ${page}`,
          description: category.short,
          inLanguage: "es",
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: pageArticles.length,
            itemListElement: pageArticles.map((a, idx) => ({
              "@type": "ListItem",
              position: start + idx + 1,
              url: `${SITE_URL}${a.path}`,
              name: a.title,
            })),
          },
        }}
      />

      <main className="pt-[68px]">
        <section className="relative overflow-hidden border-b border-[var(--line)] bg-gradient-to-br from-bc-sky-soft via-white to-bc-cream/65">
          <div className="wrap relative pb-10 pt-9 sm:pt-12">
            <Breadcrumbs items={crumbs} />

            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#bed9ee] bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-bc-sky-deep">
                  <CategoryIcon name={category.icon} className="h-4 w-4" />
                  <span>
                    {totalCount > 0
                      ? `${totalCount} ${totalCount === 1 ? "guía" : "guías"} · Página ${page} de ${totalPages}`
                      : "Sección en desarrollo"}
                  </span>
                </div>

                <h1 className="mt-4 text-3xl font-extrabold text-bc-ink sm:text-5xl">
                  {category.name}
                </h1>

                <p className="mt-3 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                  {category.short}
                </p>

                {category.intro && page === 1 && (
                  <div
                    className="prose-bc mt-4 text-sm sm:text-base"
                    dangerouslySetInnerHTML={{ __html: category.intro }}
                  />
                )}
              </div>

              <Link
                href="/herramientas/selector-de-cochecito/"
                className="btn btn-sky shrink-0 self-start text-sm"
              >
                Probar selector de cochecito
              </Link>
            </div>
          </div>
        </section>

        <section className="wrap py-12">
          {pageArticles.length > 0 ? (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {pageArticles.map((art, i) => (
                  <ArticleCard
                    key={art.path}
                    article={art}
                    category={category}
                    priority={i === 0 && page === 1}
                  />
                ))}
              </div>

              <Pagination
                currentPage={page}
                totalPages={totalPages}
                basePath={basePath}
              />
            </>
          ) : (
            <div className="space-y-12">
              <div className="rounded-3xl border border-[var(--line)] bg-bc-sky-soft/55 p-6 sm:p-8">
                <h2 className="font-display text-2xl font-extrabold text-bc-ink">
                  Nuevas comparativas en preparación
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  Estamos elaborando las nuevas fichas técnicas y comparativas específicas de{" "}
                  <strong className="text-bc-ink">{category.name.toLowerCase()}</strong> según
                  nuestro{" "}
                  <Link
                    href="/metodologia-editorial/"
                    className="font-semibold text-bc-sky-deep underline"
                  >
                    criterio editorial
                  </Link>
                  . Mientras tanto, puedes usar nuestras herramientas interactivas o consultar las
                  guías relacionadas que ya tenemos publicadas:
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  {TOOL_LINKS.slice(0, 3).map((t) => (
                    <Link key={t.href} href={t.href} className="btn btn-ghost text-xs sm:text-sm">
                      {t.name}
                    </Link>
                  ))}
                </div>
              </div>

              {fallbackArticles.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-bc-ink">
                    Guías publicadas relacionadas con {category.name.toLowerCase()}
                  </h2>
                  <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {fallbackArticles.map((art) => (
                      <ArticleCard
                        key={art.path}
                        article={art}
                        category={categoryMap[art.category]}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

import Link from "next/link";
import Header from "./Header";
import Footer from "./Footer";
import Breadcrumbs, { JsonLd } from "./Breadcrumbs";
import ArticleCard from "./ArticleCard";
import Pagination from "./Pagination";
import type { ArticleIndexEntry, Category } from "@/lib/content";
import { OWNER_LOCATION, OWNER_SHORT, PER_PAGE, SITE_URL } from "@/lib/site";

export default function AuthorArchiveView({
  articles,
  categories,
  page,
}: {
  articles: ArticleIndexEntry[];
  categories: Category[];
  page: number;
}) {
  const categoryMap = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const totalCount = articles.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PER_PAGE));
  const start = (page - 1) * PER_PAGE;
  const pageArticles = articles.slice(start, start + PER_PAGE);
  const basePath = "/author/babycoche-com/";
  const selfUrl = page === 1 ? `${SITE_URL}${basePath}` : `${SITE_URL}${basePath}page/${page}/`;

  const crumbs =
    page === 1
      ? [{ name: "Equipo editorial BabyCoche", href: basePath }]
      : [
          { name: "Equipo editorial BabyCoche", href: basePath },
          { name: `Página ${page}`, href: `${basePath}page/${page}/` },
        ];

  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ProfilePage",
              "@id": `${selfUrl}#profile`,
              url: selfUrl,
              name: "Equipo editorial BabyCoche",
              inLanguage: "es",
              mainEntity: {
                "@type": "Organization",
                name: "Equipo editorial BabyCoche",
                url: `${SITE_URL}/author/babycoche-com/`,
                founder: {
                  "@type": "Person",
                  name: OWNER_SHORT,
                },
              },
            },
            {
              "@type": "ItemList",
              numberOfItems: pageArticles.length,
              itemListElement: pageArticles.map((a, idx) => ({
                "@type": "ListItem",
                position: start + idx + 1,
                url: `${SITE_URL}${a.path}`,
                name: a.title,
              })),
            },
          ],
        }}
      />

      <main className="pt-[68px]">
        <section className="relative overflow-hidden border-b border-[var(--line)] bg-gradient-to-br from-bc-sky-soft via-white to-bc-cream/65">
          <div className="wrap relative pb-10 pt-9 sm:pt-12">
            <Breadcrumbs items={crumbs} />

            <div className="mt-6 flex flex-col gap-6 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
              <div className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-bc-sky to-bc-mint font-display text-2xl font-extrabold text-white">
                BC
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-bc-sky-deep">
                  Autoría editorial · E-E-A-T
                </p>
                <h1 className="mt-1 text-3xl font-extrabold text-bc-ink sm:text-4xl">
                  Equipo editorial BabyCoche
                </h1>
                <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  Publicamos guías técnicas de puericultura, movilidad infantil y viajes con bebé
                  contrastadas con normativas europeas e internacionales (EN 1888-1/2, ECE R129
                  i-Size, FMVSS 213). Proyecto editorial titularidad de{" "}
                  <strong className="text-bc-ink">{OWNER_SHORT}</strong> ({OWNER_LOCATION}).
                </p>
                <div className="mt-4 flex flex-wrap gap-4 text-xs font-bold">
                  <Link href="/metodologia-editorial/" className="text-bc-sky-deep hover:underline">
                    Metodología editorial →
                  </Link>
                  <Link href="/aviso-de-afiliados/" className="text-bc-sky-deep hover:underline">
                    Aviso de afiliados →
                  </Link>
                  <Link href="/hola-hablamos/" className="text-bc-sky-deep hover:underline">
                    Sobre el titular →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="wrap py-12">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-extrabold text-bc-ink">
              Todas las guías publicadas ({totalCount})
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Página {page} de {totalPages}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pageArticles.map((art, i) => (
              <ArticleCard
                key={art.path}
                article={art}
                category={categoryMap[art.category]}
                priority={i === 0 && page === 1}
              />
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            basePath={basePath}
          />
        </section>
      </main>
      <Footer />
    </>
  );
}

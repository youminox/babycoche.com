import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import ArticleCard from "@/components/ArticleCard";
import AmazonBox from "@/components/AmazonBox";
import { CategoryIcon } from "@/components/Icons";
import type { ArticleIndexEntry, Category } from "@/lib/content";
import type { AmazonProductRecommendation } from "@/lib/amazon";
import { SITE_URL } from "@/lib/site";

export default function ToolPageLayout({
  title,
  crumb,
  path,
  icon,
  badge,
  introParagraphs,
  faqs,
  relatedArticles,
  categoryMap,
  amazonProducts,
  children,
}: {
  title: string;
  crumb: string;
  path: string;
  icon: string;
  badge: string;
  introParagraphs: string[];
  faqs: { q: string; a: string }[];
  relatedArticles: ArticleIndexEntry[];
  categoryMap: Record<string, Category>;
  amazonProducts: [
    AmazonProductRecommendation,
    AmazonProductRecommendation,
    AmazonProductRecommendation,
  ];
  children: React.ReactNode;
}) {
  const url = `${SITE_URL}${path}`;

  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              "@id": `${url}#app`,
              name: title,
              url,
              applicationCategory: "UtilitiesApplication",
              operatingSystem: "All",
              inLanguage: "es",
              isAccessibleForFree: true,
              publisher: { "@id": `${SITE_URL}/#org` },
            },
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: f.a,
                },
              })),
            },
          ],
        }}
      />

      <main className="pt-[68px]">
        <section className="border-b border-[var(--line)] bg-gradient-to-br from-bc-sky-soft via-white to-bc-cream/65">
          <div className="wrap pb-10 pt-9 sm:pt-12">
            <Breadcrumbs
              items={[
                { name: "Herramientas", href: "/herramientas/" },
                { name: crumb, href: path },
              ]}
            />
            <div className="mt-6 max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#bed9ee] bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-bc-sky-deep">
                <CategoryIcon name={icon} className="h-4 w-4" />
                <span>{badge}</span>
              </span>
              <h1 className="mt-4 text-3xl font-extrabold text-bc-ink sm:text-5xl">
                {title}
              </h1>
              <div className="mt-4 space-y-3 text-base leading-relaxed text-[var(--muted)]">
                {introParagraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Widget interactivo */}
        <section className="wrap py-10">{children}</section>

        {/* Enlaces a guías relacionadas */}
        {relatedArticles.length > 0 && (
          <section className="border-t border-[var(--line)] bg-bc-sky-soft/45 py-14">
            <div className="wrap">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="eyebrow">Lecturas recomendadas</span>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-bc-ink sm:text-3xl">
                    Guías relacionadas con esta herramienta
                  </h2>
                </div>
                <Link
                  href="/herramientas/"
                  className="text-sm font-bold text-bc-sky-deep hover:underline"
                >
                  Ver todas las herramientas →
                </Link>
              </div>
              <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {relatedArticles.slice(0, 4).map((art) => (
                  <ArticleCard
                    key={art.path}
                    article={art}
                    category={categoryMap[art.category]}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Recomendaciones Amazon + FAQs */}
        <section className="wrap py-14">
          <AmazonBox
            variant="showcase"
            sectionTitle="Equipamiento relacionado en Amazon"
            sectionSubtitle="Opciones alineadas con esta herramienta (Amazon.es o Amazon.com según tu ubicación)."
            products={amazonProducts}
          />

          <div className="mt-14 max-w-3xl">
            <span className="eyebrow">Preguntas frecuentes</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-bc-ink sm:text-3xl">
              Dudas habituales sobre esta herramienta
            </h2>
            <div className="mt-5 space-y-3">
              {faqs.map((f) => (
                <details key={f.q} className="card card-static group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-bc-ink sm:text-lg">
                    <span>{f.q}</span>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-bc-sky-soft text-bc-sky-deep transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

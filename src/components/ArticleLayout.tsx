import Image from "next/image";
import Link from "next/link";
import type { ArticleDoc, ArticleIndexEntry, Category } from "@/lib/content";
import { formatDateEs } from "@/lib/content";
import { getContextualAmazonProducts } from "@/lib/amazon";
import { AMAZON_DISCLOSURE, SITE_URL } from "@/lib/site";
import Header from "./Header";
import Footer from "./Footer";
import Breadcrumbs, { JsonLd } from "./Breadcrumbs";
import ReadingProgress from "./ReadingProgress";
import ArticleCard from "./ArticleCard";
import AmazonBox from "./AmazonBox";
import ComparisonTable from "./ComparisonTable";
import ProductCard from "./ProductCard";
import { CategoryIcon, CheckIcon } from "./Icons";

export default function ArticleLayout({
  doc,
  category,
  categoryMap,
  related,
}: {
  doc: ArticleDoc;
  category?: Category;
  categoryMap: Record<string, Category>;
  related: ArticleIndexEntry[];
}) {
  const catName = category?.name || doc.category;
  const catHref = `/category/${doc.category}/`;
  const url = `${SITE_URL}${doc.path}`;
  const dateLabel = formatDateEs(doc.dateModified || doc.datePublished);

  // Extraer H2 para tabla de contenidos (prioriza toc del JSON y cae a regex en html si falta)
  const tocItems =
    doc.toc && doc.toc.length > 0
      ? doc.toc
      : [...doc.html.matchAll(/<h2[^>]*id=["']([^"']+)["'][^>]*>([\s\S]*?)<\/h2>/gi)].map(
          (m) => ({
            id: m[1],
            text: m[2].replace(/<[^>]+>/g, "").trim(),
          })
        );

  const keyPoints =
    doc.keyPoints && doc.keyPoints.length > 0
      ? doc.keyPoints
      : tocItems.slice(0, 4).map((t) => t.text);

  const quickSummary = doc.quickAnswer || doc.metaDescription;
  const isTransactional = doc.type === "transactional";
  const hasProducts = Boolean(doc.products && doc.products.length > 0);
  const contextualAmazon = getContextualAmazonProducts(
    doc.category,
    doc.slug,
    doc.title
  );

  // JSON-LD Schema Graph (sin AggregateRating ni Review stars)
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: doc.title,
      description: doc.metaDescription,
      datePublished: doc.datePublished,
      dateModified: doc.dateModified || doc.datePublished,
      author: {
        "@type": "Organization",
        name: "Equipo editorial BabyCoche",
        url: `${SITE_URL}/author/babycoche-com/`,
      },
      publisher: { "@id": `${SITE_URL}/#org` },
      inLanguage: "es",
      mainEntityOfPage: url,
      ...(doc.image
        ? {
            image: {
              "@type": "ImageObject",
              url: `${SITE_URL}${doc.image.src}`,
              width: doc.image.width,
              height: doc.image.height,
            },
          }
        : {}),
    },
  ];

  if (doc.faqs && doc.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: doc.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.a,
        },
      })),
    });
  }

  if (isTransactional && doc.products && doc.products.length > 0) {
    graph.push({
      "@type": "ItemList",
      "@id": `${url}#productos`,
      name: doc.title,
      numberOfItems: doc.products.length,
      itemListElement: doc.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <Header />
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />

      <main className="pt-[68px]">
        {/* Hero: variante con imagen vs variante tipográfica sin imagen */}
        {doc.image ? (
          <section className="relative overflow-hidden border-b border-[var(--line)] bg-gradient-to-b from-bc-sky-soft via-white to-white">
            <div className="wrap relative pb-10 pt-8 sm:pt-10">
              <Breadcrumbs
                items={[
                  { name: catName, href: catHref },
                  { name: doc.title, href: doc.path },
                ]}
              />

              <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
                <div>
                  <Link href={catHref} className="eyebrow hover:underline">
                    {catName}
                  </Link>
                  <h1 className="mt-3 text-3xl font-extrabold leading-[1.06] text-bc-ink sm:text-5xl">
                    {doc.title}
                  </h1>
                  <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[var(--muted)]">
                    <Link
                      href="/author/babycoche-com/"
                      className="font-semibold text-bc-ink hover:text-bc-sky-deep"
                    >
                      Equipo editorial BabyCoche
                    </Link>
                    {dateLabel && (
                      <>
                        <span aria-hidden>·</span>
                        <time dateTime={doc.dateModified || doc.datePublished}>
                          Actualizado {dateLabel}
                        </time>
                      </>
                    )}
                    <span aria-hidden>·</span>
                    <span>{doc.readingMinutes || 5} min de lectura</span>
                  </div>
                </div>

                <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-[var(--line)] bg-bc-sky-soft shadow-xl">
                  <Image
                    src={doc.image.src}
                    alt={doc.image.alt || doc.title}
                    width={doc.image.width}
                    height={doc.image.height}
                    priority
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="relative overflow-hidden border-b border-[var(--line)] bg-gradient-to-br from-bc-sky-soft via-white to-bc-cream/70">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-bc-mint/15 blur-3xl" />
            <div className="wrap relative pb-9 pt-8 sm:pt-10">
              <Breadcrumbs
                items={[
                  { name: catName, href: catHref },
                  { name: doc.title, href: doc.path },
                ]}
              />

              <div className="mt-6 max-w-4xl">
                <Link
                  href={catHref}
                  className="inline-flex items-center gap-2 rounded-full border border-[#bed9ee] bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-bc-sky-deep shadow-2xs hover:bg-bc-sky-soft"
                >
                  {category?.icon && (
                    <CategoryIcon name={category.icon} className="h-4 w-4" />
                  )}
                  <span>{catName}</span>
                </Link>

                <h1 className="mt-4 text-3xl font-extrabold leading-[1.07] text-bc-ink sm:text-[2.75rem]">
                  {doc.title}
                </h1>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
                  <Link
                    href="/author/babycoche-com/"
                    className="rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 font-semibold text-bc-ink hover:border-bc-sky hover:text-bc-sky-deep"
                  >
                    Equipo editorial BabyCoche
                  </Link>
                  {dateLabel && (
                    <time
                      dateTime={doc.dateModified || doc.datePublished}
                      className="rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-[var(--muted)]"
                    >
                      Actualizado {dateLabel}
                    </time>
                  )}
                  <span className="rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-[var(--muted)]">
                    {doc.readingMinutes || 5} min de lectura
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Bloque Veredicto rápido / Puntos clave */}
        <section className="wrap pt-8">
          <div className="rounded-3xl border border-[#bed9ee] border-l-4 border-l-bc-mint bg-white p-5 shadow-xs sm:p-7">
            <p className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-bc-sky-deep">
              {doc.quickAnswer ? "Veredicto rápido y puntos clave" : "Resumen y puntos clave"}
            </p>
            {quickSummary && (
              <p className="mt-2 text-base leading-relaxed text-bc-ink sm:text-[1.06rem]">
                {quickSummary}
              </p>
            )}
            {keyPoints.length > 0 && (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {keyPoints.map((kp) => (
                  <li
                    key={kp}
                    className="flex items-start gap-2.5 text-sm text-[var(--muted)]"
                  >
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-bc-mint/20 text-[#125a44]">
                      <CheckIcon className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-medium text-bc-ink">{kp}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Bloque transaccional (comparativa + fichas de producto) */}
        {isTransactional && (doc.comparison || hasProducts) && (
          <section className="wrap pt-4">
            {doc.comparison && <ComparisonTable comparison={doc.comparison} />}

            {hasProducts && (
              <div className="mt-8 space-y-5">
                <h2 className="font-display text-2xl font-extrabold text-bc-ink sm:text-3xl">
                  Análisis de los modelos comparados
                </h2>
                {doc.products!.map((prod, idx) => (
                  <ProductCard
                    key={`${prod.name}-${idx}`}
                    product={prod}
                    index={idx}
                    showDisclosure={idx === 0}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Cuerpo en dos columnas con sidebar TOC sticky */}
        <div className="wrap grid grid-cols-1 gap-10 pb-8 pt-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <article className="min-w-0">
            {tocItems.length > 2 && (
              <details className="toc mb-7 rounded-2xl border border-[var(--line)] bg-bc-sky-soft/45 p-4 text-sm lg:hidden">
                <summary className="cursor-pointer font-display font-bold text-bc-ink">
                  Índice de esta guía ({tocItems.length})
                </summary>
                <ol className="mt-3 space-y-2 pl-1">
                  {tocItems.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="hover:underline">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            )}

            <div
              className="prose-bc"
              dangerouslySetInnerHTML={{ __html: doc.html }}
            />

            {/* Caja contextual de Amazon presente en todos los artículos */}
            <AmazonBox
              variant="showcase"
              sectionTitle={
                isTransactional
                  ? "Accesorios compatibles recomendados"
                  : "Opciones destacadas en Amazon para esta guía"
              }
              sectionSubtitle="Búsquedas filtradas según tu país (Amazon.es o Amazon.com) para revisar modelos vigentes y especificaciones."
              products={contextualAmazon}
            />

            {/* Preguntas frecuentes */}
            {doc.faqs && doc.faqs.length > 0 && (
              <section className="mt-12" aria-labelledby="faq">
                <h2
                  id="faq"
                  className="font-display text-2xl font-extrabold text-bc-ink sm:text-3xl"
                >
                  Preguntas frecuentes
                </h2>
                <div className="mt-5 space-y-3">
                  {doc.faqs.map((f) => (
                    <details key={f.q} className="card card-static group p-5">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-bc-ink sm:text-lg">
                        <span>{f.q}</span>
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-bc-sky-soft text-bc-sky-deep transition group-open:rotate-45">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                        {f.a}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Fuentes y referencias */}
            {doc.sources && doc.sources.length > 0 && (
              <section className="mt-10 rounded-2xl border border-[var(--line)] bg-bc-sky-soft/55 p-6 text-sm">
                <h2 className="font-display text-lg font-bold text-bc-ink">
                  Fuentes y referencias técnicas
                </h2>
                <ul className="mt-3 space-y-1.5 text-[var(--muted)]">
                  {doc.sources.map((s) => (
                    <li key={s.url}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="font-semibold text-bc-sky-deep hover:underline"
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Caja de autor E-E-A-T */}
            <section className="mt-10 flex flex-col gap-5 rounded-3xl border border-[var(--line)] bg-white p-6 sm:flex-row">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-bc-sky to-bc-mint font-display text-lg font-extrabold text-white">
                BC
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-bc-sky-deep">
                  Autoría y criterio editorial
                </p>
                <p className="mt-0.5 font-display text-lg font-bold text-bc-ink">
                  <Link href="/author/babycoche-com/" className="hover:text-bc-sky-deep">
                    Equipo editorial BabyCoche
                  </Link>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                  Guía redactada y revisada bajo criterios de seguridad infantil (EN 1888, ECE R129
                  i-Size y ergonomía neonatal). Este contenido es informativo y no reemplaza la
                  orientación de un pediatra ni el manual del fabricante. {AMAZON_DISCLOSURE}
                </p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs font-bold">
                  <Link href="/metodologia-editorial/" className="text-bc-sky-deep hover:underline">
                    Metodología editorial →
                  </Link>
                  <Link href="/aviso-de-afiliados/" className="text-bc-sky-deep hover:underline">
                    Aviso de afiliados →
                  </Link>
                </div>
              </div>
            </section>
          </article>

          {/* Sidebar sticky desktop */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-5">
              {tocItems.length > 2 && (
                <nav
                  className="toc rounded-2xl border border-[var(--line)] bg-white p-5 text-sm"
                  aria-label="Tabla de contenidos"
                >
                  <p className="mb-3 font-display font-bold text-bc-ink">
                    En esta guía
                  </p>
                  <ol className="space-y-2">
                    {tocItems.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`} className="block leading-snug">
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              <AmazonBox variant="sidebar" products={contextualAmazon} />

              <div className="rounded-2xl border border-[var(--line)] bg-bc-ink-2 p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-wider text-bc-mint">
                  Herramienta gratuita
                </p>
                <p className="mt-1.5 font-display text-lg font-bold leading-snug">
                  {doc.category === "viajar"
                    ? "Consulta políticas de aerolíneas"
                    : "¿Dudas entre coche 2 en 1 o silla ligera?"}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                  {doc.category === "viajar"
                    ? "Compara en segundos equipaje de mano, cochecito gratis y cuna en 16 aerolíneas."
                    : "Responde 5 preguntas sobre tu bebé, tu maletero y tu terreno."}
                </p>
                <Link
                  href={
                    doc.category === "viajar"
                      ? "/herramientas/politicas-aerolineas-bebe/"
                      : "/herramientas/selector-de-cochecito/"
                  }
                  className="btn btn-mint mt-4 w-full !py-2.5 text-xs"
                >
                  {doc.category === "viajar"
                    ? "Ver tabla de aerolíneas"
                    : "Abrir selector de cochecito"}
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Sigue leyendo */}
        {related.length > 0 && (
          <section className="mt-8 border-t border-[var(--line)] bg-bc-sky-soft/65 py-16">
            <div className="wrap">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="eyebrow">Sigue leyendo</span>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-bc-ink sm:text-3xl">
                    Guías relacionadas
                  </h2>
                </div>
                <Link
                  href={catHref}
                  className="text-sm font-bold text-bc-sky-deep hover:underline"
                >
                  Ver todas en {catName} →
                </Link>
              </div>
              <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {related.slice(0, 4).map((rel) => (
                  <ArticleCard
                    key={rel.path}
                    article={rel}
                    category={categoryMap[rel.category]}
                  />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

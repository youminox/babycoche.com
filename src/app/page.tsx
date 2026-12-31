import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReadingProgress from "@/components/ReadingProgress";
import SplitHeading from "@/components/SplitHeading";
import ArticleCard from "@/components/ArticleCard";
import AmazonBox from "@/components/AmazonBox";
import OpenChatButton from "@/components/OpenChatButton";
import { JsonLd } from "@/components/Breadcrumbs";
import { ArrowRightIcon, CategoryIcon, CheckIcon } from "@/components/Icons";
import { BABYCOCHE_CATALOG } from "@/lib/amazon";
import {
  getArticlesByCategory,
  getArticlesWithImage,
  getCategories,
  getHomePopularArticles,
  getIndexableArticles,
} from "@/lib/content";
import { pluralize, SITE_URL, TOOL_LINKS } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: "BabyCoche: guías y comparativas de coches de bebé",
  },
  description:
    "Guías prácticas y comparativas de coches de bebé, sillas de paseo, gemelares, seguridad infantil y viajes con bebé. Criterios técnicos y herramientas.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/`,
    title: "BabyCoche: guías y comparativas de coches de bebé",
    description:
      "Guías prácticas, herramientas interactivas y comparativas técnicas sobre coches de bebé, sillas de paseo y viajes con bebé.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Qué cochecito conviene para un recién nacido?",
    a: "Durante los primeros 6 meses el bebé necesita ir completamente tumbado en horizontal (175° a 180°) para cuidar su columna y facilitar la respiración. Un capazo homologado o un sistema 2 en 1 o 3 en 1 con capazo plano es la opción recomendada antes de pasar a la silla de paseo.",
  },
  {
    q: "¿Hasta cuándo usar capazo y cuándo pasar a silla de paseo?",
    a: "Lo habitual es hacer el cambio alrededor de los 6 meses o cuando el bebé supera los 9 kg o empieza a incorporarse por sí solo. Para pasar a silla antes de que se siente sin apoyo, el respaldo debe reclinar casi por completo y contar con arnés de 5 puntos.",
  },
  {
    q: "¿Qué exige la normativa EN 1888 en cochecitos?",
    a: "La norma europea EN 1888 verifica estabilidad, resistencia del chasis, frenos, bloqueos de plegado y seguridad de arneses. EN 1888-1 cubre cochecitos hasta 15 kg por asiento y EN 1888-2 amplía los ensayos hasta 22 kg.",
  },
  {
    q: "¿Qué significa ECE R129 (i-Size) en sillas de coche?",
    a: "Es la normativa vigente de retención infantil en Europa. Clasifica las sillas por estatura en centímetros (en lugar de kilos), exige pruebas de impacto lateral y obliga a viajar a contramarcha al menos hasta los 15 meses cumplidos y más de 76 cm.",
  },
  {
    q: "¿Las aerolíneas cobran por llevar el cochecito de bebé?",
    a: "La gran mayoría de aerolíneas (Iberia, Vueling, Ryanair, Aeroméxico, Volaris, Viva Aerobus, LATAM o Avianca) transportan al menos un cochecito plegable sin coste adicional, normalmente entregándolo en la puerta de embarque. Conviene comprobar las medidas aceptadas en cabina antes de viajar.",
  },
  {
    q: "¿Cómo financia BabyCoche sus guías y herramientas?",
    a: "BabyCoche es un medio independiente propiedad de Carlos Eden Lingan Borja. Participamos en el programa de afiliados de Amazon (Amazon.es y Amazon.com) y mostramos anuncios automáticos de Google AdSense, sin cobrar a fabricantes por reseñas ni alterar criterios técnicos.",
  },
];

const TRUST_ITEMS = [
  { icon: "shield", label: "Normativa EN 1888-1 / EN 1888-2" },
  { icon: "carseat", label: "Retención ECE R129 (i-Size)" },
  { icon: "star", label: "Sin reseñas pagadas ni notas inventadas" },
  { icon: "wrench", label: "4 herramientas gratuitas en español" },
  { icon: "book", label: "Guías prácticas y políticas de vuelo" },
];

const FEATURED_AIRLINES = [
  {
    name: "Iberia",
    summary: "Cochecito gratis en puerta o bodega y bolso de bebé adicional en cabina.",
    href: "/viajar/viajar-con-bebe-iberia/",
  },
  {
    name: "Ryanair",
    summary: "Hasta 2 artículos infantiles gratis y bolsa de bebé de 5 kg sin cargo.",
    href: "/viajar/viajar-con-bebe-ryanair/",
  },
  {
    name: "Aeroméxico",
    summary: "Carreola sin costo adicional y opción de cuna en rutas Boeing 787.",
    href: "/viajar/viajar-con-bebe-aeromexico/",
  },
  {
    name: "Volaris",
    summary: "Una carreola o silla infantil gratis además de la pañalera de mano.",
    href: "/viajar/viajar-con-bebe-volaris/",
  },
  {
    name: "Viva Aerobus",
    summary: "Carreola plegable documentada o en puerta sin cargo adicional.",
    href: "/viajar/viajar-con-bebe-vivaaerobus/",
  },
];

export default function HomePage() {
  const categories = getCategories();
  const categoryMap = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const totalArticles = getIndexableArticles().length;
  const photoArticles = getArticlesWithImage();
  const popularArticles = getHomePopularArticles(6);

  return (
    <>
      <ReadingProgress />
      <Header variant="dark" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${SITE_URL}/#webpage`,
              url: `${SITE_URL}/`,
              name: "BabyCoche: guías y comparativas de coches de bebé",
              inLanguage: "es",
              isPartOf: { "@id": `${SITE_URL}/#website` },
            },
            {
              "@type": "FAQPage",
              "@id": `${SITE_URL}/#faq`,
              mainEntity: HOME_FAQS.map((f) => ({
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

      <main>
        {/* 1. Hero */}
        <section className="hero pb-16 pt-28 sm:pb-20 sm:pt-32">
          <div className="hero-grid" />
          <div className="wrap relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.95fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-bc-mint">
                <CategoryIcon name="stroller" className="h-4 w-4" />
                <span>Movilidad infantil y guías técnicas</span>
              </span>

              <h1 className="hero-title mt-4">
                El coche de bebé ideal,{" "}
                <span className="text-gradient">elegido con datos reales</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                Comparamos cochecitos 2 en 1 y 3 en 1, sillas ligeras de viaje, gemelares y
                normativas de seguridad infantil para que decidas según tu maletero, tu terreno y
                la etapa de tu bebé.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/herramientas/selector-de-cochecito/" className="btn btn-mint text-sm sm:text-base">
                  <span>Probar selector de cochecito</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link href="/category/coches-de-bebe/" className="btn btn-glass text-sm sm:text-base">
                  <span>Ver coches de bebé</span>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-2 text-xs text-white/80">
                <span className="chip">EN 1888-1 / EN 1888-2</span>
                <span className="chip">ECE R129 i-Size</span>
                <span className="chip">{pluralize(totalArticles, "guía publicada", "guías publicadas")}</span>
              </div>
            </div>

            {/* Tarjeta resumen de herramientas en el hero */}
            <div className="glass p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-4">
                <div>
                  <p className="font-display text-xs font-bold uppercase tracking-wider text-bc-mint">
                    Herramientas gratuitas
                  </p>
                  <p className="mt-0.5 font-display text-lg font-extrabold text-white">
                    Resuelve dudas en 1 minuto
                  </p>
                </div>
                <Link
                  href="/herramientas/"
                  className="text-xs font-bold text-white/80 underline hover:text-bc-mint"
                >
                  Ver todas
                </Link>
              </div>

              <div className="mt-4 grid gap-3">
                {TOOL_LINKS.map((tool) => (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className="group flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 transition hover:border-bc-mint/60 hover:bg-white/[0.12]"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-bc-sky/25 text-bc-mint">
                      <CategoryIcon name={tool.icon} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-bold text-white group-hover:text-bc-mint">
                        {tool.name}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-white/70">{tool.short}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Cinta de confianza */}
        <section
          aria-label="Estándares de BabyCoche"
          className="border-b border-[var(--line)] bg-white py-5"
        >
          <div className="wrap flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-bc-ink sm:text-sm">
            {TRUST_ITEMS.map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-bc-sky-soft text-bc-sky-deep">
                  <CategoryIcon name={item.icon} className="h-4 w-4" />
                </span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Guías con foto (solo se renderiza si existen artículos con imagen verificada) */}
        {photoArticles.length > 0 && (
          <section className="wrap py-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="eyebrow">Análisis visuales</span>
                <SplitHeading
                  text="Guías con foto"
                  accent={{ text: "y ficha técnica", className: "text-bc-sky-deep" }}
                  className="section-title mt-2"
                />
              </div>
              <Link
                href="/category/resenas/"
                className="text-sm font-bold text-bc-sky-deep hover:underline"
              >
                Ver reseñas →
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {photoArticles.slice(0, 6).map((article, i) => (
                <ArticleCard
                  key={article.path}
                  article={article}
                  category={categoryMap[article.category]}
                  priority={i === 0}
                />
              ))}
            </div>
          </section>
        )}

        {/* 4. Bento grid de los 11 silos */}
        <section className="bg-gradient-to-b from-bc-sky-soft/65 to-white py-20">
          <div className="wrap">
            <div className="mb-10 max-w-2xl">
              <span className="eyebrow" data-reveal>
                Explora por temática
              </span>
              <SplitHeading
                text="11 silos especializados"
                accent={{ text: "para cada etapa", className: "text-bc-sky-deep" }}
                className="section-title mt-2.5"
              />
              <p className="mt-3 text-base text-[var(--muted)]" data-reveal>
                Desde el primer capazo hasta la silla ligera de viaje, la seguridad en el coche y
                el día a día con recién nacidos o gemelos.
              </p>
            </div>

            <div className="grid auto-rows-[minmax(185px,auto)] gap-5 md:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat, idx) => {
                const articlesInCat = getArticlesByCategory(cat.slug);
                const count = articlesInCat.length;
                const big = idx === 0;
                const wide = idx === 1 || idx === 4 || idx === 8;

                return (
                  <Link
                    key={cat.slug}
                    href={`/category/${cat.slug}/`}
                    data-reveal
                    data-reveal-delay={String(idx % 4)}
                    className={`card spot group flex flex-col p-6 ${
                      big
                        ? "spot-dark border-transparent bg-gradient-to-br from-bc-ink-2 via-[#153456] to-bc-sky-deep text-white md:col-span-2 lg:row-span-2"
                        : ""
                    } ${wide ? "lg:col-span-2" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`grid h-12 w-12 place-items-center rounded-2xl ${
                          big
                            ? "bg-white/15 text-bc-mint"
                            : cat.color === "mint"
                              ? "bg-[#e7f8f2] text-[#17684f]"
                              : cat.color === "coral"
                                ? "bg-[#fff1ec] text-[#b44324]"
                                : "bg-bc-sky-soft text-bc-sky-deep"
                        }`}
                      >
                        <CategoryIcon name={cat.icon} className="h-6 w-6" />
                      </span>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${
                          big
                            ? "bg-white/15 text-bc-mint"
                            : count > 0
                              ? "bg-bc-sky-soft text-bc-sky-deep"
                              : "bg-bc-cream text-[#7c4d17]"
                        }`}
                      >
                        {count > 0 ? pluralize(count, "guía", "guías") : "En preparación"}
                      </span>
                    </div>

                    <h3
                      className={`mt-4 font-display font-extrabold ${
                        big ? "text-2xl sm:text-3xl text-white" : "text-xl text-bc-ink"
                      }`}
                    >
                      {cat.name}
                    </h3>

                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        big ? "text-white/80" : "text-[var(--muted)]"
                      }`}
                    >
                      {cat.short}
                    </p>

                    {big && (
                      <ul className="mt-5 space-y-2 border-t border-white/15 pt-4 text-sm text-white/85">
                        {count > 0 ? (
                          articlesInCat.slice(0, 4).map((a) => (
                            <li key={a.path} className="truncate">
                              → {a.title}
                            </li>
                          ))
                        ) : (
                          <>
                            <li>→ Criterios clave para elegir 2 en 1 o 3 en 1</li>
                            <li>→ Normativa EN 1888 y reclinado neonatal</li>
                            <li>→ Selector interactivo según tu maletero</li>
                          </>
                        )}
                      </ul>
                    )}

                    <span
                      className={`mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold ${
                        big ? "text-bc-mint" : "text-bc-sky-deep"
                      }`}
                    >
                      <span>Explorar {cat.name.toLowerCase()}</span>
                      <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4b. Vitrina Amazon de coches de bebé estrella */}
        <section className="wrap py-6">
          <AmazonBox
            variant="showcase"
            sectionTitle="Coches de bebé estrella en Amazon"
            sectionSubtitle="Selección práctica de sistemas 3 en 1, cochecitos urbanos 2 en 1 y sillas ultraligeras de cabina con enlaces actualizados según tu tienda."
            products={[
              BABYCOCHE_CATALOG.STROLLER_3IN1,
              BABYCOCHE_CATALOG.STROLLER_2IN1_URBAN,
              BABYCOCHE_CATALOG.BUGGY_CABIN,
            ]}
          />
        </section>

        {/* 5. Bloque de 4 herramientas interactivas */}
        <section className="wrap py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="eyebrow" data-reveal>
                Calculadoras y comparadores
              </span>
              <SplitHeading
                text="Herramientas interactivas"
                accent={{ text: "sin registro", className: "text-bc-sky-deep" }}
                className="section-title mt-2.5"
              />
            </div>
            <Link href="/herramientas/" className="btn btn-ghost text-sm">
              Abrir centro de herramientas
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TOOL_LINKS.map((tool, i) => (
              <Link
                key={tool.href}
                href={tool.href}
                data-reveal
                data-reveal-delay={String(i)}
                className="card spot group flex flex-col p-6"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-bc-sky-soft text-bc-sky-deep">
                  <CategoryIcon name={tool.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-lg font-extrabold text-bc-ink group-hover:text-bc-sky-deep">
                  {tool.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {tool.short}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-bc-sky-deep">
                  <span>Usar herramienta</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. Lo más consultado */}
        {popularArticles.length > 0 && (
          <section className="border-t border-[var(--line)] bg-bc-sky-soft/45 py-20">
            <div className="wrap">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="eyebrow" data-reveal>
                    Guías destacadas
                  </span>
                  <SplitHeading
                    text="Lo más consultado"
                    accent={{ text: "por las familias", className: "text-bc-sky-deep" }}
                    className="section-title mt-2.5"
                  />
                </div>
                <Link
                  href="/author/babycoche-com/"
                  className="text-sm font-bold text-bc-sky-deep hover:underline"
                >
                  Ver archivo completo →
                </Link>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {popularArticles.map((art, i) => (
                  <div key={art.path} data-reveal data-reveal-delay={String(i % 3)}>
                    <ArticleCard
                      article={art}
                      category={categoryMap[art.category]}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 7. Bloque de aerolíneas */}
        <section className="wrap py-20">
          <div className="rounded-3xl border border-[var(--line)] bg-white p-6 shadow-xs sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.35fr]">
              <div>
                <span className="eyebrow">Volar con carrito y bebé</span>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-bc-ink sm:text-3xl">
                  Políticas de aerolíneas al día
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  Consulta qué cubre cada compañía antes de facturar: cochecito gratis en puerta
                  de embarque, bolso de mano infantil y disponibilidad de cuna en largo radio.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/herramientas/politicas-aerolineas-bebe/"
                    className="btn btn-sky text-sm"
                  >
                    Comparar 16 aerolíneas
                  </Link>
                  <Link href="/category/viajar/" className="btn btn-ghost text-sm">
                    Guías de viaje
                  </Link>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {FEATURED_AIRLINES.map((air) => (
                  <Link
                    key={air.name}
                    href={air.href}
                    className="rounded-2xl border border-[var(--line)] bg-bc-sky-soft/45 p-4 transition hover:border-bc-sky hover:bg-white"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-extrabold text-bc-ink">
                        {air.name}
                      </span>
                      <ArrowRightIcon className="h-4 w-4 text-bc-sky-deep" />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                      {air.summary}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8. Metodología editorial / E-E-A-T */}
        <section className="border-y border-[var(--line)] bg-bc-cream/60 py-20">
          <div className="wrap grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <span className="eyebrow" data-reveal>
                Rigor y transparencia
              </span>
              <SplitHeading
                text="Cómo evaluamos"
                accent={{ text: "cada cochecito", className: "text-bc-sky-deep" }}
                className="section-title mt-2.5"
              />
              <p className="mt-4 text-base leading-relaxed text-[var(--muted)]" data-reveal>
                No publicamos puntuaciones con estrellas ficticias ni copiamos fichas comerciales
                sin contraste. Contrastamos medidas reales de plegado, carga máxima homologada y
                criterios de seguridad verificables.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/metodologia-editorial/" className="btn btn-sky text-sm">
                  Leer metodología editorial
                </Link>
                <Link href="/aviso-de-afiliados/" className="btn btn-ghost text-sm">
                  Cómo nos financiamos
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  title: "Normativa EN 1888-1 y -2",
                  desc: "Comprobamos límites reales de carga (15 kg frente a 22 kg), frenos y estabilidad del chasis.",
                },
                {
                  title: "Ergonomía neonatal",
                  desc: "Para recién nacidos priorizamos capazo plano o reclinado de 175° a 180° y arnés de 5 puntos.",
                },
                {
                  title: "Sillas ECE R129 i-Size",
                  desc: "Referencia por estatura, anclaje ISOFIX y contramarcha obligatoria hasta los 15 meses.",
                },
                {
                  title: "Criterio médico responsable",
                  desc: "Nuestras guías orientan sobre equipamiento, nunca sustituyen la consulta con tu pediatra.",
                },
              ].map((item, i) => (
                <div
                  key={item.title}
                  data-reveal
                  data-reveal-delay={String(i % 2)}
                  className="rounded-2xl border border-[var(--line)] bg-white p-5"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-bc-mint/25 text-[#145843]">
                    <CheckIcon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 font-display text-base font-extrabold text-bc-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 9. FAQ del inicio */}
        <section className="wrap py-20">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.3fr]">
            <div>
              <span className="eyebrow" data-reveal>
                Dudas habituales
              </span>
              <SplitHeading
                text="Preguntas frecuentes"
                className="section-title mt-2.5"
              />
              <p className="mt-4 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                Respuestas rápidas sobre normativas, etapas de uso, equipaje en vuelo y cómo
                trabaja el equipo de BabyCoche.
              </p>
            </div>

            <div className="space-y-3">
              {HOME_FAQS.map((faq) => (
                <details
                  key={faq.q}
                  className="card card-static group p-5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-bc-ink sm:text-lg">
                    <span>{faq.q}</span>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-bc-sky-soft text-bc-sky-deep transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 10. CTA Asistente Chat */}
        <section className="wrap pb-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-bc-ink-2 via-[#153456] to-bc-sky-deep px-6 py-12 text-white sm:px-12 sm:py-16">
            <div className="hero-grid opacity-55" />
            <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-bc-mint">
                  Asistente BabyCoche
                </span>
                <h2 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
                  ¿Necesitas ayuda para comparar opciones o encontrar una guía?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                  Pregunta al asistente virtual sobre cochecitos para maleteros pequeños, normas
                  i-Size, coches gemelares o requisitos de equipaje infantil en tu aerolínea.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <OpenChatButton
                  label="Abrir asistente virtual"
                  className="btn btn-mint text-sm sm:text-base"
                />
                <Link href="/herramientas/" className="btn btn-glass text-sm sm:text-base">
                  Ver herramientas
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

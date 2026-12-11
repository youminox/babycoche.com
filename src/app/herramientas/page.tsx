import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import { ArrowRightIcon, CategoryIcon } from "@/components/Icons";
import { SITE_URL, TOOL_LINKS } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: "Herramientas para elegir coche de bebé y viajar | BabyCoche",
  },
  description:
    "Calculadoras y comparadores gratuitos de BabyCoche: selector de cochecito, etapas capazo-silla e i-Size, medidas de maletero y políticas de aerolíneas.",
  alternates: { canonical: `${SITE_URL}/herramientas/` },
};

export default function HerramientasHubPage() {
  const url = `${SITE_URL}/herramientas/`;
  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "@id": `${url}#collection`,
          url,
          name: "Herramientas gratuitas para familias | BabyCoche",
          inLanguage: "es",
          mainEntity: {
            "@type": "ItemList",
            itemListElement: TOOL_LINKS.map((t, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: t.name,
              url: `${SITE_URL}${t.href}`,
            })),
          },
        }}
      />

      <main className="pt-[68px]">
        <section className="border-b border-[var(--line)] bg-gradient-to-br from-bc-sky-soft via-white to-bc-cream/70">
          <div className="wrap pb-10 pt-10 sm:pt-12">
            <Breadcrumbs items={[{ name: "Herramientas", href: "/herramientas/" }]} />
            <div className="mt-6 max-w-3xl">
              <span className="eyebrow">Utilidades gratuitas</span>
              <h1 className="mt-3 text-3xl font-extrabold text-bc-ink sm:text-5xl">
                Herramientas para elegir cochecito y preparar tus viajes
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                Cuatro calculadoras y comparadores prácticos basados en normativas reales (EN
                1888, ECE R129 i-Size), dimensiones de maletero y políticas verificables de
                aerolíneas. Úsalas gratis sin registros ni formularios.
              </p>
            </div>
          </div>
        </section>

        <section className="wrap py-12">
          <div className="grid gap-6 md:grid-cols-2">
            {TOOL_LINKS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="card spot group flex flex-col p-7"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-bc-sky-soft text-bc-sky-deep">
                  <CategoryIcon name={tool.icon} className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-display text-2xl font-extrabold text-bc-ink group-hover:text-bc-sky-deep">
                  {tool.name}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  {tool.short}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-bold text-bc-sky-deep">
                  <span>Abrir herramienta</span>
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import { OWNER_LOCATION, SITE_URL } from "@/lib/site";

const PAGE_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: {
    absolute:
      "Carlos Eden Lingan Borja (Charlie Lingan) – Propietario de BabyCoche",
  },
  description:
    "Página oficial del propietario y director editorial de babycoche.com: CARLOS EDEN LINGAN BORJA (Charlie Lingan), trayectoria empresarial, propósito editorial y contacto oficial.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: PAGE_URL,
    title:
      "Carlos Eden Lingan Borja (Charlie Lingan) – Propietario de BabyCoche",
    description:
      "Identidad oficial del propietario, responsabilidad editorial y contacto directo de babycoche.com.",
  },
};

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: PAGE_URL,
  name: "Carlos Eden Lingan Borja (Charlie Lingan) – Propietario de BabyCoche",
  inLanguage: "es",
  mainEntity: {
    "@type": "Person",
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    jobTitle: "Fundador, Propietario y Director Editorial de BabyCoche",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lima",
      addressCountry: "PE",
    },
  },
};

export default function CarlosEdenLinganBorjaPage() {
  return (
    <>
      <JsonLd data={profileSchema} />
      <Header />
      <main className="pt-[68px]">
        {/* Variante 1: Cabecera editorial cálida centrada con retrato del fundador */}
        <section className="relative overflow-hidden border-b border-[var(--line)] bg-gradient-to-b from-bc-sky-soft via-bc-cream/40 to-white">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-bc-mint/20 blur-3xl" />
          <div className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-bc-coral/15 blur-3xl" />
          <div className="wrap relative max-w-4xl py-12 sm:py-16">
            <Breadcrumbs
              items={[
                {
                  name: "Carlos Eden Lingan Borja",
                  href: "/carlos-eden-lingan-borja/",
                },
              ]}
            />
            <div className="mt-7 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/img/charlie-lingan.webp"
                alt="Carlos Eden Lingan Borja (Charlie Lingan), propietario de BabyCoche"
                width={104}
                height={104}
                className="h-24 w-24 shrink-0 rounded-full border-4 border-white object-cover shadow-md sm:h-28 sm:w-28"
              />
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-bc-sky/25 bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-bc-sky-deep">
                  Propietario Oficial · Dirección Editorial · E-E-A-T
                </span>
                <h1 className="mt-3 font-display text-3xl font-extrabold text-bc-ink sm:text-5xl">
                  CARLOS EDEN LINGAN BORJA
                </h1>
                <p className="mt-2.5 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                  Más conocido como{" "}
                  <strong className="text-bc-ink">Charlie Lingan</strong> —
                  fundador, propietario legal y responsable editorial de{" "}
                  <strong className="text-bc-ink">babycoche.com</strong>.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Flujo editorial centrado de una sola columna principal (variante 1) */}
        <div className="wrap max-w-4xl space-y-8 py-12">
          <section className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-xs sm:p-9">
            <span className="eyebrow">Titularidad y Transparencia</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-bc-ink sm:text-3xl">
              Propiedad legal y estándares editoriales de BabyCoche
            </h2>
            <div className="mt-4 space-y-4 text-[1.02rem] leading-relaxed text-[#293a4d]">
              <p>
                El portal <strong>babycoche.com</strong> es propiedad de{" "}
                <strong>
                  CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
                </strong>
                , domiciliado en <strong>{OWNER_LOCATION}</strong>. Como
                fundador, titular legal y director editorial del sitio, asumo la
                responsabilidad directa sobre nuestra línea informativa, las
                herramientas interactivas de cálculo y la veracidad de nuestras
                comparativas.
              </p>
              <p>
                Esta página oficial certifica la identidad del propietario con
                total claridad frente a familias lectoras, marcas y socios
                tecnológicos, en cumplimiento de las políticas de{" "}
                <strong>Google AdSense</strong>, el{" "}
                <strong>
                  Acuerdo Operativo de Amazon Afiliados (Amazon Associates
                  Operating Agreement)
                </strong>{" "}
                y los criterios <strong>E-E-A-T</strong> de experiencia,
                conocimiento, autoridad y confiabilidad promovidos por Google.
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-[var(--line)] bg-bc-cream/45 p-7 sm:p-9">
            <span className="eyebrow">Misión con las Familias</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-bc-ink sm:text-3xl">
              Por qué existe BabyCoche.com
            </h2>
            <div className="mt-4 space-y-4 text-[1.02rem] leading-relaxed text-[#293a4d]">
              <p>
                Elegir el primer cochecito de bebé, una silla ligera de cabina,
                un carrito gemelar o una silla de coche homologada i-Size (R129)
                suele abrumar a madres y padres primerizos. Entre decenas de
                modelos similares, rara vez se explica con claridad si un
                plegado entra realmente en un maletero urbano, cómo responde la
                suspensión en adoquines o qué permiten las aerolíneas al volar
                con un recién nacido.
              </p>
              <p>
                Desarrollamos <strong>babycoche.com</strong> para transformar
                esos criterios técnicos en guías claras, honestas y fáciles de
                aplicar —complementadas con calculadoras prácticas como el
                selector de cochecito, el comprobador de maletero y las guías de
                etapas— ayudando a cada familia a elegir con seguridad, ahorrar
                tiempo y evitar compras equivocadas.
              </p>
            </div>
          </section>

          {/* Tarjeta visual de credenciales y trayectoria empresarial */}
          <section className="overflow-hidden rounded-3xl border border-bc-ink/10 bg-bc-ink-2 p-7 text-white sm:p-9">
            <span className="inline-flex items-center gap-2 rounded-full bg-bc-mint/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-bc-mint">
              Trayectoria Empresarial
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Emprendimiento digital y construcción de marcas consolidadas
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
              Detrás de BabyCoche hay una trayectoria empresarial orientada a
              construir activos digitales de valor y marcas consolidadas con
              foco en la experiencia real del usuario. El recorrido profesional
              de Charlie Lingan incluye referencias empresariales reconocidas
              como:
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5">
                <p className="font-display text-lg font-extrabold text-bc-mint">
                  You Minox
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                  Marca y operación consolidada vinculada a la creación de
                  proyectos digitales, estrategia comercial y gestión de marca.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5">
                <p className="font-display text-lg font-extrabold text-bc-mint">
                  Venzzio
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                  Firma empresarial consolidada que refleja experiencia práctica
                  en posicionamiento, calidad de producto y relación con el
                  cliente.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5">
                <p className="font-display text-lg font-extrabold text-bc-mint">
                  Proflimsa
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                  Referencia comercial con trayectoria en operación y servicio,
                  respaldando el estándar de seriedad detrás de cada proyecto.
                </p>
              </div>
            </div>
          </section>

          {/* Cierre en 2 tarjetas: único enlace dofollow externo + contacto oficial */}
          <div className="grid gap-6 md:grid-cols-2">
            <section className="rounded-3xl border border-bc-sky/30 bg-bc-sky-soft/70 p-7">
              <span className="eyebrow">Perfil del Fundador</span>
              <h2 className="mt-2 font-display text-xl font-extrabold text-bc-ink">
                Conoce otros proyectos del autor
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#293a4d]">
                Si te interesa profundizar en mi perfil profesional, otras
                iniciativas de contenido especializado y mi enfoque como creador
                de portales útiles para el día a día, puedes visitar la{" "}
                <a
                  href="https://charlielingan.com"
                  className="font-bold text-bc-sky-deep underline decoration-bc-sky/45 underline-offset-4 hover:text-bc-sky"
                >
                  web oficial de Charlie Lingan
                </a>
                , donde reúno mi trayectoria y publicaciones principales.
              </p>
            </section>

            <section className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-xs">
              <span className="eyebrow">Contacto Directo</span>
              <h2 className="mt-2 font-display text-xl font-extrabold text-bc-ink">
                Consultas editoriales y comerciales
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#293a4d]">
                ¿Tienes dudas sobre un cochecito, quieres proponernos una
                corrección editorial, sugerir una guía o realizar una consulta
                comercial? Escríbenos directamente a nuestro correo oficial:
              </p>
              <a
                href="mailto:info@charlielingan.com"
                className="btn btn-sky mt-5 w-full text-sm"
              >
                info@charlielingan.com
              </a>
            </section>
          </div>

          <nav
            aria-label="Enlaces institucionales y legales"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-[var(--line)] pt-6 text-xs font-semibold text-bc-sky-deep"
          >
            <Link href="/metodologia-editorial/" className="hover:underline">
              Metodología editorial →
            </Link>
            <Link href="/aviso-de-afiliados/" className="hover:underline">
              Aviso de afiliados →
            </Link>
            <Link href="/aviso-legal/" className="hover:underline">
              Aviso legal →
            </Link>
            <Link href="/privacy-policy/" className="hover:underline">
              Política de privacidad →
            </Link>
          </nav>
        </div>
      </main>
      <Footer />
    </>
  );
}

import Link from "next/link";
import {
  ALL_SILOS,
  AMAZON_DISCLOSURE,
  LEGAL_LINKS,
  OWNER_EMAIL,
  OWNER_LOCATION,
  OWNER_NAME,
  TOOL_LINKS,
} from "@/lib/site";
import { LogoMark } from "./Logo";

export default function Footer() {
  const firstHalfSilos = ALL_SILOS.slice(0, 6);
  const secondHalfSilos = ALL_SILOS.slice(6);

  return (
    <footer className="relative mt-24 overflow-hidden bg-bc-ink-2 text-white/80">
      <div className="pointer-events-none absolute -top-36 left-1/3 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-bc-sky/15 blur-3xl" />
      <div className="pointer-events-none absolute -top-36 right-0 h-80 w-[28rem] rounded-full bg-bc-mint/12 blur-3xl" />

      <div className="wrap relative grid gap-12 py-16 lg:grid-cols-[1.25fr_2fr]">
        <div>
          <p className="flex items-center gap-3 font-display text-2xl font-extrabold text-white">
            <LogoMark className="h-10 w-10" />
            <span>
              Baby<span className="text-bc-mint">Coche</span>
            </span>
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
            Guías editoriales en español, herramientas prácticas y comparativas técnicas sobre
            coches de bebé, sillas de paseo, gemelares, seguridad infantil y viajes en familia.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/herramientas/selector-de-cochecito/" className="btn btn-mint text-sm">
              Selector de cochecito
            </Link>
            <Link href="/metodologia-editorial/" className="btn btn-glass text-sm">
              Metodología editorial
            </Link>
          </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <p className="font-display font-bold text-white">Coches y paseo</p>
            <ul className="mt-3 space-y-2 text-sm">
              {firstHalfSilos.map((s) => (
                <li key={s.slug}>
                  <Link href={`/category/${s.slug}/`} className="hover:text-bc-mint">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-display font-bold text-white">Seguridad y crianza</p>
            <ul className="mt-3 space-y-2 text-sm">
              {secondHalfSilos.map((s) => (
                <li key={s.slug}>
                  <Link href={`/category/${s.slug}/`} className="hover:text-bc-mint">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-display font-bold text-white">Herramientas</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/herramientas/" className="font-semibold text-white hover:text-bc-mint">
                  Todas las herramientas
                </Link>
              </li>
              {TOOL_LINKS.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className="hover:text-bc-mint">
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="wrap relative">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-xs leading-relaxed text-white/70">
          <p>
            <strong className="text-white/95">Titular del sitio web: {OWNER_NAME}</strong>,
            domiciliado en {OWNER_LOCATION}. Contacto:{" "}
            <a href={`mailto:${OWNER_EMAIL}`} className="text-bc-mint underline">
              {OWNER_EMAIL}
            </a>
            .
          </p>
          <p className="mt-2">
            Divulgación de afiliados: {AMAZON_DISCLOSURE} Los enlaces de Amazon usan los
            identificadores oficiales <code className="text-white/85">charlielingan-21</code>{" "}
            (Amazon.es) y <code className="text-white/85">charlielingan-20</code> (Amazon.com).
          </p>
          <p className="mt-2">
            Contenido informativo sobre puericultura y movilidad infantil. No sustituye el consejo
            de tu pediatra ni la lectura del manual homologado de cada fabricante.
          </p>
        </div>
      </div>

      <div className="mt-8 border-t border-white/10">
        <div className="wrap flex flex-col gap-3 py-6 text-xs text-white/65 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} babycoche.com · Esta web es Propiedad de{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-semibold text-bc-mint hover:underline"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            .
          </p>
          <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Legal e institucional">
            {LEGAL_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-white">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

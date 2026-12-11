import Link from "next/link";
import Header from "./Header";
import Footer from "./Footer";
import Breadcrumbs from "./Breadcrumbs";
import { OWNER_EMAIL, OWNER_LOCATION, OWNER_NAME } from "@/lib/site";

export default function SimplePage({
  title,
  crumb,
  href,
  intro,
  children,
}: {
  title: string;
  crumb: string;
  href: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="relative overflow-hidden border-b border-[var(--line)] bg-gradient-to-b from-bc-sky-soft to-white">
          <div className="wrap relative max-w-4xl pb-9 pt-10">
            <Breadcrumbs items={[{ name: crumb, href }]} />
            <h1 className="mt-5 text-3xl font-extrabold text-bc-ink sm:text-5xl">{title}</h1>
            {intro && <p className="mt-4 max-w-2xl text-lg text-[var(--muted)]">{intro}</p>}
          </div>
        </section>

        <div className="wrap max-w-4xl py-10">
          <div className="prose-bc">{children}</div>

          <aside className="mt-12 rounded-2xl border border-[var(--line)] bg-bc-sky-soft/65 p-6 text-sm text-[var(--muted)]">
            <p className="font-display text-base font-bold text-bc-ink">
              Datos del titular del sitio
            </p>
            <p className="mt-1.5">
              Sitio web <strong className="text-bc-ink">babycoche.com</strong> propiedad de{" "}
              <strong className="text-bc-ink">{OWNER_NAME}</strong>, con domicilio en{" "}
              <strong className="text-bc-ink">{OWNER_LOCATION}</strong>. Correo de contacto:{" "}
              <a
                href={`mailto:${OWNER_EMAIL}`}
                className="font-semibold text-bc-sky-deep underline"
              >
                {OWNER_EMAIL}
              </a>
              .
            </p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold">
              <Link href="/metodologia-editorial/" className="text-bc-sky-deep hover:underline">
                Metodología editorial
              </Link>
              <Link href="/aviso-de-afiliados/" className="text-bc-sky-deep hover:underline">
                Aviso de afiliados
              </Link>
              <Link href="/privacy-policy/" className="text-bc-sky-deep hover:underline">
                Política de privacidad
              </Link>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}

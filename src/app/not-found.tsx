import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="wrap grid min-h-[70vh] place-items-center pb-16 pt-28 text-center">
        <div className="max-w-xl">
          <p className="font-display text-7xl font-extrabold text-bc-sky sm:text-8xl">404</p>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-bc-ink sm:text-4xl">
            No encontramos esta página
          </h1>
          <p className="mt-3 text-base text-[var(--muted)]">
            Es posible que la dirección haya cambiado o se haya movido a una guía principal.
            Puedes seguir explorando desde aquí:
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-sky text-sm">
              Volver al inicio
            </Link>
            <Link href="/herramientas/selector-de-cochecito/" className="btn btn-mint text-sm">
              Selector de cochecito
            </Link>
            <Link href="/category/coches-de-bebe/" className="btn btn-ghost text-sm">
              Coches de bebé
            </Link>
            <Link href="/category/viajar/" className="btn btn-ghost text-sm">
              Viajar con bebé
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

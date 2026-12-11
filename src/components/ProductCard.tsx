import Image from "next/image";
import type { ArticleProduct } from "@/lib/content";
import { AMAZON_DISCLOSURE } from "@/lib/site";
import AmazonButton from "./AmazonButton";
import { CheckIcon, MinusIcon } from "./Icons";

export default function ProductCard({
  product,
  index,
  showDisclosure = false,
}: {
  product: ArticleProduct;
  index: number;
  showDisclosure?: boolean;
}) {
  const specs = product.specs ? Object.entries(product.specs) : [];

  return (
    <article className="card card-static overflow-hidden p-5 sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-bc-sky text-xs font-extrabold text-white">
              {index + 1}
            </span>
            {product.badge && (
              <span className="rounded-full bg-bc-mint/20 px-3 py-1 text-xs font-bold text-[#145843]">
                {product.badge}
              </span>
            )}
          </div>
          <h3 className="mt-2.5 font-display text-xl font-extrabold text-bc-ink sm:text-2xl">
            {product.name}
          </h3>
          {product.idealFor && (
            <p className="mt-1.5 text-sm font-semibold text-bc-sky-deep">
              Ideal para: <span className="font-normal text-bc-ink">{product.idealFor}</span>
            </p>
          )}
          {product.summary && (
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
              {product.summary}
            </p>
          )}
        </div>

        {product.image && (
          <div className="relative h-36 w-48 shrink-0 overflow-hidden rounded-2xl border border-[var(--line)] bg-bc-sky-soft/40">
            <Image
              src={product.image}
              alt={product.name}
              width={240}
              height={180}
              className="h-full w-full object-contain p-2"
            />
          </div>
        )}
      </div>

      {specs.length > 0 && (
        <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-[var(--line)] bg-bc-sky-soft/50 p-4 sm:grid-cols-4">
          {specs.map(([label, value]) => (
            <div key={label}>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                {label}
              </dt>
              <dd className="mt-0.5 font-display text-sm font-bold text-bc-ink">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {(product.pros?.length || product.cons?.length) && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {product.pros && product.pros.length > 0 && (
            <div className="rounded-2xl border border-[#cdeee3] bg-[#f4fbf8] p-4">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-[#145843]">
                Puntos fuertes
              </p>
              <ul className="mt-2.5 space-y-2 text-sm text-bc-ink">
                {product.pros.map((pro) => (
                  <li key={pro} className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0 text-[#1b7a5c]">
                      <CheckIcon className="h-4 w-4" />
                    </span>
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {product.cons && product.cons.length > 0 && (
            <div className="rounded-2xl border border-[#f5d8cf] bg-[#fff8f5] p-4">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-[#9d3a1e]">
                Aspectos a mejorar
              </p>
              <ul className="mt-2.5 space-y-2 text-sm text-bc-ink">
                {product.cons.map((con) => (
                  <li key={con} className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0 text-[#c95232]">
                      <MinusIcon className="h-4 w-4" />
                    </span>
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-col gap-2 border-t border-[var(--line)] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <AmazonButton
          queryES={product.query}
          queryUS={product.query}
          asinES={product.asinES}
          asinUS={product.asinUS}
          label="Ver precio en Amazon"
          className="btn btn-sky text-sm"
          showStoreName
        />
        {showDisclosure && (
          <p className="text-[11px] leading-snug text-[var(--muted)] sm:max-w-sm sm:text-right">
            {AMAZON_DISCLOSURE}
          </p>
        )}
      </div>
    </article>
  );
}

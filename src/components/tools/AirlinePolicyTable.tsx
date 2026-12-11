"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { AirlinePolicy } from "@/data/aerolineas";
import { ExternalIcon, InfoIcon } from "@/components/Icons";

export default function AirlinePolicyTable({
  airlines,
}: {
  airlines: AirlinePolicy[];
}) {
  const [query, setQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState<string>("Todas");
  const [onlyBassinet, setOnlyBassinet] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return airlines.filter((a) => {
      if (regionFilter !== "Todas" && a.region !== regionFilter) return false;
      if (onlyBassinet && !/disponible/i.test(a.bassinet)) return false;
      if (q && !`${a.name} ${a.region} ${a.strollerPolicy}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [airlines, query, regionFilter, onlyBassinet]);

  return (
    <div className="space-y-6">
      {/* Aviso obligatorio */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#bed9ee] bg-bc-sky-soft p-4 text-sm text-bc-ink">
        <span className="mt-0.5 shrink-0 text-bc-sky-deep">
          <InfoIcon className="h-5 w-5" />
        </span>
        <p>
          <strong>Aviso importante:</strong> Políticas sujetas a cambios; verifica siempre las
          condiciones vigentes de equipaje infantil en la web oficial de tu aerolínea antes de
          volar (pueden variar según tarifa o tipo de aeronave).
        </p>
      </div>

      {/* Filtros */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[var(--line)] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {["Todas", "España / Europa", "México / Latinoamérica", "Europa"].map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegionFilter(reg)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                regionFilter === reg
                  ? "bg-bc-sky text-white"
                  : "border border-[var(--line)] bg-bc-sky-soft/40 text-bc-ink hover:border-bc-sky"
              }`}
            >
              {reg}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-bc-ink">
            <input
              type="checkbox"
              checked={onlyBassinet}
              onChange={(e) => setOnlyBassinet(e.target.checked)}
              className="h-4 w-4 accent-bc-sky"
            />
            <span>Con cuna (bassinet)</span>
          </label>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar aerolínea..."
            aria-label="Filtrar por nombre de aerolínea"
            className="w-full rounded-xl border border-[var(--line)] bg-bc-sky-soft/45 px-3.5 py-2 text-sm text-bc-ink focus:border-bc-sky focus:outline-none sm:w-52"
          />
        </div>
      </div>

      {/* Tabla con scroll horizontal en móvil */}
      <div className="bc-table-outer">
        <p className="bc-table-hint" aria-hidden="true">
          Desliza para ver más →
        </p>
        <figure className="bc-table-wrap shadow-xs">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-bc-sky-soft font-display text-bc-ink">
              <th className="px-4 py-3.5 font-bold">Aerolínea</th>
              <th className="px-4 py-3.5 font-bold">Cochecito gratis (puerta / bodega)</th>
              <th className="px-4 py-3.5 font-bold">Equipaje de mano del bebé</th>
              <th className="px-4 py-3.5 font-bold">Cuna / Bassinet</th>
              <th className="px-4 py-3.5 font-bold">Edad mínima</th>
              <th className="px-4 py-3.5 font-bold">Política y guía</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a, idx) => (
              <tr key={a.name} className={idx % 2 === 1 ? "bg-bc-sky-soft/20" : "bg-white"}>
                <td className="border-t border-[var(--line)] px-4 py-3.5 align-top">
                  <p className="font-display font-extrabold text-bc-ink">{a.name}</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-[var(--muted)]">
                    {a.region}
                  </p>
                </td>
                <td className="border-t border-[var(--line)] px-4 py-3.5 align-top text-bc-ink">
                  <p>{a.strollerPolicy}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">{a.cabinStroller}</p>
                </td>
                <td className="border-t border-[var(--line)] px-4 py-3.5 align-top text-[var(--muted)]">
                  {a.babyCarryOn}
                </td>
                <td className="border-t border-[var(--line)] px-4 py-3.5 align-top text-[var(--muted)]">
                  {a.bassinet}
                </td>
                <td className="border-t border-[var(--line)] px-4 py-3.5 align-top text-[var(--muted)]">
                  {a.minAge}
                </td>
                <td className="border-t border-[var(--line)] px-4 py-3.5 align-top">
                  <div className="flex flex-col gap-1.5 text-xs font-bold">
                    <a
                      href={a.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-bc-sky-deep hover:underline"
                    >
                      <span>Web oficial</span>
                      <ExternalIcon className="h-3.5 w-3.5" />
                    </a>
                    {a.articlePath && (
                      <Link
                        href={a.articlePath}
                        className="text-bc-ink underline decoration-bc-mint decoration-2 underline-offset-2 hover:text-bc-sky-deep"
                      >
                        Leer guía BabyCoche →
                      </Link>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="border-t border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]"
                >
                  No hay aerolíneas que coincidan con los filtros seleccionados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </figure>
      </div>
    </div>
  );
}

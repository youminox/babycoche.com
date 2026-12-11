import type { ComparisonData } from "@/lib/content";

export default function ComparisonTable({
  comparison,
}: {
  comparison: ComparisonData;
}) {
  if (!comparison?.columns?.length || !comparison?.rows?.length) return null;

  return (
    <section aria-labelledby="tabla-comparativa" className="my-8">
      <h2
        id="tabla-comparativa"
        className="font-display text-2xl font-extrabold text-bc-ink sm:text-3xl"
      >
        Comparativa técnica rápida
      </h2>
      <div className="bc-table-outer">
        <p className="bc-table-hint" aria-hidden="true">
          Desliza para ver más →
        </p>
        <figure className="bc-table-wrap shadow-xs">
          <table className="w-full min-w-[540px] border-collapse text-sm">
            <thead>
              <tr className="bg-bc-sky-soft text-left font-display text-bc-ink">
                {comparison.columns.map((col, idx) => (
                  <th
                    key={`${col}-${idx}`}
                    scope="col"
                    className="px-4 py-3.5 font-bold"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={rIdx % 2 === 1 ? "bg-bc-sky-soft/25" : "bg-white"}
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`border-t border-[var(--line)] px-4 py-3 align-top ${
                        cIdx === 0 ? "font-semibold text-bc-ink" : "text-[var(--muted)]"
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      </div>
    </section>
  );
}

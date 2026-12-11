"use client";

import { useMemo, useState } from "react";
import { CheckIcon, InfoIcon } from "@/components/Icons";

type TrunkMode = "dimensions" | "liters";
type FitStatus = "cabe" | "sin-ruedas" | "no-cabe";

const PRESETS = [
  { label: "Cabina avión (52 × 44 × 20 cm)", l: 52, w: 44, h: 20 },
  { label: "Silla urbana media (70 × 52 × 32 cm)", l: 70, w: 52, h: 32 },
  { label: "Modular 2 en 1 (85 × 60 × 40 cm)", l: 85, w: 60, h: 40 },
  { label: "Gemelar paralelo (82 × 76 × 38 cm)", l: 82, w: 76, h: 38 },
];

function fitsAnyOrientation(
  box: [number, number, number],
  trunk: [number, number, number]
): boolean {
  const b = [...box].sort((a, c) => a - c);
  const t = [...trunk].sort((a, c) => a - c);
  return b[0] <= t[0] && b[1] <= t[1] && b[2] <= t[2];
}

export default function TrunkFitCalculator() {
  const [trunkMode, setTrunkMode] = useState<TrunkMode>("dimensions");
  const [trunkL, setTrunkL] = useState(96);
  const [trunkW, setTrunkW] = useState(76);
  const [trunkH, setTrunkH] = useState(48);
  const [trunkLiters, setTrunkLiters] = useState(380);

  const [strollerL, setStrollerL] = useState(72);
  const [strollerW, setStrollerW] = useState(54);
  const [strollerH, setStrollerH] = useState(34);

  const effectiveTrunk: [number, number, number] = useMemo(() => {
    if (trunkMode === "dimensions") {
      return [trunkL, trunkW, trunkH];
    }
    // Estimación conservadora de caja útil rectangular a partir de litros VDA
    if (trunkLiters < 280) return [88, 62, 40];
    if (trunkLiters < 360) return [94, 72, 44];
    if (trunkLiters < 460) return [102, 82, 48];
    return [110, 92, 54];
  }, [trunkMode, trunkL, trunkW, trunkH, trunkLiters]);

  const result = useMemo(() => {
    const strollerBox: [number, number, number] = [strollerL, strollerW, strollerH];
    const strollerVolL = Math.round((strollerL * strollerW * strollerH) / 1000);
    const trunkVolL =
      trunkMode === "liters"
        ? trunkLiters
        : Math.round((effectiveTrunk[0] * effectiveTrunk[1] * effectiveTrunk[2]) / 1000);

    const directFit = fitsAnyOrientation(strollerBox, effectiveTrunk);

    // Probar desmontando ruedas (suele reducir ~10 cm en la dimensión más larga o ancha y ~6 cm en grosor)
    const wheelReducedCandidates: [number, number, number][] = [
      [Math.max(20, strollerL - 10), Math.max(20, strollerW - 6), strollerH],
      [Math.max(20, strollerL - 6), Math.max(20, strollerW - 10), strollerH],
      [strollerL, Math.max(20, strollerW - 10), Math.max(15, strollerH - 6)],
    ];
    const noWheelsFit = wheelReducedCandidates.some((c) =>
      fitsAnyOrientation(c, effectiveTrunk)
    );

    let status: FitStatus = "no-cabe";
    let headline = "No cabe en el hueco útil";
    let detail =
      "Las medidas del cochecito plegado superan al menos una dimensión del maletero incluso girándolo. Tendrás que abatir un asiento trasero o elegir un chasis más compacto.";

    if (directFit) {
      status = "cabe";
      headline = "Cabe completo sin desmontar ruedas";
      detail =
        trunkMode === "liters"
          ? "Según las proporciones habituales de un maletero de esa capacidad, el plegado entra holgado. Mide igualmente la boca de carga para confirmar que no hay estrechamientos."
          : "Las tres dimensiones del cochecito plegado encajan dentro del hueco útil del maletero manteniendo las ruedas puestas.";
    } else if (noWheelsFit) {
      status = "sin-ruedas";
      headline = "Cabe desmontando las ruedas";
      detail =
        "Con ruedas montadas va demasiado justo en al menos un eje, pero quitando las ruedas traseras de clic rápido (unos 6–10 cm menos) entra dentro del maletero.";
    }

    const occupationPct = Math.min(100, Math.round((strollerVolL / Math.max(1, trunkVolL)) * 100));

    return {
      status,
      headline,
      detail,
      strollerVolL,
      trunkVolL,
      occupationPct,
    };
  }, [effectiveTrunk, strollerL, strollerW, strollerH, trunkMode, trunkLiters]);

  const badgeStyles: Record<FitStatus, string> = {
    cabe: "bg-bc-mint text-bc-ink-2",
    "sin-ruedas": "bg-bc-cream text-[#7b4910]",
    "no-cabe": "bg-[#ffdad0] text-[#7c220c]",
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.95fr]">
      <div className="space-y-6 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-xs sm:p-8">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold text-bc-ink">
              1. Tu maletero
            </h2>
            <div className="inline-flex rounded-full border border-[var(--line)] bg-bc-sky-soft/60 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setTrunkMode("dimensions")}
                className={`cursor-pointer rounded-full px-3 py-1 transition ${
                  trunkMode === "dimensions" ? "bg-bc-sky text-white" : "text-bc-ink"
                }`}
              >
                Medidas en cm
              </button>
              <button
                type="button"
                onClick={() => setTrunkMode("liters")}
                className={`cursor-pointer rounded-full px-3 py-1 transition ${
                  trunkMode === "liters" ? "bg-bc-sky text-white" : "text-bc-ink"
                }`}
              >
                Capacidad en litros
              </button>
            </div>
          </div>

          {trunkMode === "dimensions" ? (
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--muted)]">
                  Ancho (cm)
                </label>
                <input
                  type="number"
                  min={40}
                  max={160}
                  value={trunkL}
                  onChange={(e) => setTrunkL(Number(e.target.value) || 40)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-bc-sky-soft/45 px-3 py-2 font-display font-bold text-bc-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--muted)]">
                  Fondo (cm)
                </label>
                <input
                  type="number"
                  min={35}
                  max={140}
                  value={trunkW}
                  onChange={(e) => setTrunkW(Number(e.target.value) || 35)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-bc-sky-soft/45 px-3 py-2 font-display font-bold text-bc-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--muted)]">
                  Alto útil (cm)
                </label>
                <input
                  type="number"
                  min={25}
                  max={110}
                  value={trunkH}
                  onChange={(e) => setTrunkH(Number(e.target.value) || 25)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-bc-sky-soft/45 px-3 py-2 font-display font-bold text-bc-ink"
                />
              </div>
            </div>
          ) : (
            <div className="mt-4">
              <label className="block text-xs font-bold text-[var(--muted)]">
                Volumen del maletero: <span className="text-bc-sky-deep">{trunkLiters} litros</span>
              </label>
              <input
                type="range"
                min={200}
                max={650}
                step={10}
                value={trunkLiters}
                onChange={(e) => setTrunkLiters(Number(e.target.value))}
                className="mt-2.5 w-full accent-bc-sky"
              />
              <p className="mt-1.5 text-xs text-[var(--muted)]">
                Estimación de caja útil: ~{effectiveTrunk[0]} × {effectiveTrunk[1]} ×{" "}
                {effectiveTrunk[2]} cm (los pasos de rueda pueden reducir la anchura real).
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-[var(--line)] pt-5">
          <h2 className="font-display text-lg font-extrabold text-bc-ink">
            2. Plegado del cochecito (L × A × H en cm)
          </h2>

          <div className="mt-3 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setStrollerL(p.l);
                  setStrollerW(p.w);
                  setStrollerH(p.h);
                }}
                className="cursor-pointer rounded-full border border-[var(--line)] bg-bc-sky-soft/50 px-3 py-1 text-xs font-semibold text-bc-sky-deep hover:border-bc-sky"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--muted)]">
                Largo (cm)
              </label>
              <input
                type="number"
                min={30}
                max={130}
                value={strollerL}
                onChange={(e) => setStrollerL(Number(e.target.value) || 30)}
                className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-bc-sky-soft/45 px-3 py-2 font-display font-bold text-bc-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--muted)]">
                Ancho (cm)
              </label>
              <input
                type="number"
                min={25}
                max={100}
                value={strollerW}
                onChange={(e) => setStrollerW(Number(e.target.value) || 25)}
                className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-bc-sky-soft/45 px-3 py-2 font-display font-bold text-bc-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--muted)]">
                Alto (cm)
              </label>
              <input
                type="number"
                min={12}
                max={80}
                value={strollerH}
                onChange={(e) => setStrollerH(Number(e.target.value) || 12)}
                className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-bc-sky-soft/45 px-3 py-2 font-display font-bold text-bc-ink"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Resultado */}
      <div className="flex flex-col justify-between rounded-3xl border border-[var(--line)] bg-bc-ink-2 p-6 text-white sm:p-8">
        <div>
          <span
            className={`inline-block rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider ${badgeStyles[result.status]}`}
          >
            {result.status === "cabe"
              ? "Compatible"
              : result.status === "sin-ruedas"
                ? "Ajustado (sin ruedas)"
                : "Incompatible sin abatir"}
          </span>

          <h3 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">
            {result.headline}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
            {result.detail}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-white/15 bg-white/[0.06] p-4">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                Volumen del cochecito
              </dt>
              <dd className="mt-1 font-display text-xl font-extrabold text-bc-mint">
                ~{result.strollerVolL} L
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                Ocupación estimada
              </dt>
              <dd className="mt-1 font-display text-xl font-extrabold text-white">
                ~{result.occupationPct}% del maletero
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 space-y-2.5 border-t border-white/15 pt-5 text-xs text-white/75">
          <p className="flex items-start gap-2">
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-bc-mint" />
            <span>
              Si llevas capazo además del chasis, recuerda sumar unos 80 × 40 × 22 cm adicionales
              salvo que el capazo sea plegable.
            </span>
          </p>
          <p className="flex items-start gap-2">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-bc-mint" />
            <span>
              En coches sedán la altura libre de la boca de carga suele ser menor que el fondo
              interior.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

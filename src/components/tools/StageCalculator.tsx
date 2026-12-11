"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckIcon, InfoIcon } from "@/components/Icons";

export default function StageCalculator() {
  const [months, setMonths] = useState(4);
  const [weightKg, setWeightKg] = useState(6.5);
  const [heightCm, setHeightCm] = useState(64);

  const strollerAdvice = useMemo(() => {
    if (months < 6 && weightKg <= 9) {
      return {
        stage: "Capazo plano (o cochecito con reclinado ≥ 175°)",
        badge: "Etapa neonatal (0–6 meses)",
        summary:
          "Mientras el bebé no mantenga cabeza y tronco estables por sí mismo, debe pasear tumbado boca arriba sobre una base firme y plana (capazo homologado o asiento totalmente horizontal).",
        checks: [
          "Evita mantener al recién nacido horas seguidas en el portabebés del coche (grupo 0+) fuera del automóvil.",
          "Si usas silla directamente desde el nacimiento, comprueba que homologue 0 m+ con respaldo a 175°–180° y arnés de 5 puntos.",
        ],
      };
    }

    if (months < 15) {
      return {
        stage: "Silla de paseo reclinable (idealmente reversible)",
        badge: "Transición (6–15 meses)",
        summary:
          "Al sostenerse sentado o acercarse a los 9 kg del capazo, es momento de pasar a la silla de paseo. Los primeros meses resulta muy práctico orientarla hacia ti con buen reclinado para las siestas.",
        checks: [
          "Comprueba que el arnés de 5 puntos quede ajustado a la altura real de sus hombros.",
          "Verifica la carga máxima del cochecito: EN 1888-1 llega a 15 kg; EN 1888-2 amplía hasta 22 kg.",
        ],
      };
    }

    if (weightKg > 22) {
      return {
        stage: "Uso esporádico / patinete para hermano mayor",
        badge: "Más de 22 kg",
        summary:
          "La mayoría de sillas estándar bajo EN 1888-2 homologan hasta 22 kg. Si tu peque supera ese peso, conviene revisar la etiqueta del chasis o valorar patinetes/sillas especiales de carga superior.",
        checks: [
          "No superes el límite de peso especificado en la estructura ni cuelgues bolsas pesadas en el manillar.",
        ],
      };
    }

    return {
      stage: "Silla de paseo ligera o compacta",
      badge: "Autonomía y paseo (15+ meses)",
      summary:
        "A partir de los 15 meses, muchos bebés alternan caminar con descansos en la silla. Prioriza ligereza, plegado rápido y homologación hasta 22 kg (EN 1888-2) si pesa más de 12–13 kg.",
      checks: [
        weightKg > 15
          ? "Con más de 15 kg, asegúrate de que la silla esté homologada bajo EN 1888-2 (hasta 22 kg), no solo hasta 15 kg."
          : "Valora capota con buena ventilación y reposapiés ajustable para siestas.",
      ],
    };
  }, [months, weightKg]);

  const carSeatAdvice = useMemo(() => {
    const rearFacingMandatory = months < 15 || heightCm <= 76;

    if (heightCm < 40) {
      return {
        group: "Portabebés i-Size específico para prematuros / talla baja (< 40 cm)",
        range: "Menos de 40 cm",
        orientation: "A contramarcha obligatoria",
        detail:
          "Los portabebés R129 estándar suelen homologar desde 40 cm. Si tu bebé mide menos (prematuro o bajo peso al nacer), consulta con su pediatra y busca un SRI homologado desde talla inferior o con reductor clínico.",
      };
    }

    if (heightCm <= 87) {
      return {
        group: "Portabebés / Grupo 0+ i-Size (40–87 cm)",
        range: "40 – 87 cm (aprox. 0–15 meses)",
        orientation: "A contramarcha obligatoria (ECE R129)",
        detail:
          "La normativa i-Size exige viajar a contramarcha al menos hasta los 15 meses cumplidos y 76 cm de estatura. Cuando la cabeza llegue al borde superior del portabebés o supere el límite de peso, pasa a silla i-Size hasta 105 cm.",
      };
    }

    if (heightCm <= 105) {
      return {
        group: "Silla i-Size de continuación (76–105 cm)",
        range: "76 – 105 cm (aprox. 15 meses – 4 años)",
        orientation: rearFacingMandatory
          ? "A contramarcha obligatoria (menor de 15 meses)"
          : "Recomendable mantener a contramarcha hasta los 105 cm (~4 años)",
        detail:
          "Instalación habitual mediante ISOFIX y pata de apoyo o Top Tether con arnés integrado de 5 puntos. Aunque la ley permite mirar hacia adelante tras cumplir 15 meses y 76 cm, viajar a contramarcha hasta los 105 cm protege mucho mejor cuello y columna ante frenazos o colisiones frontales.",
      };
    }

    if (heightCm <= 150) {
      return {
        group: "Elevador con respaldo i-Size (100–150 cm)",
        range: "100 – 150 cm (aprox. 4 – 12 años)",
        orientation: "A favor de la marcha con cinturón de 3 puntos del vehículo",
        detail:
          "El elevador con respaldo guía el cinturón del automóvil correctamente sobre clavícula y caderas y aporta protección lateral de cabeza. En España es obligatorio usar sistema de retención homologado hasta los 135 cm y altamente recomendable hasta los 150 cm.",
      };
    }

    return {
      group: "Cinturón de seguridad de 3 puntos del vehículo (> 150 cm)",
      range: "Más de 150 cm",
      orientation: "Asiento del coche sin elevador",
      detail:
        "Al superar los 150 cm de estatura, el cinturón de tres puntos suele apoyar de forma natural sobre el hombro (sin tocar el cuello) y la pelvis con la espalda apoyada en el respaldo.",
    };
  }, [months, heightCm]);

  return (
    <div className="space-y-8">
      {/* Entradas */}
      <div className="grid gap-6 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-xs sm:grid-cols-3 sm:p-8">
        <div>
          <label htmlFor="bc-months" className="block font-display text-sm font-bold text-bc-ink">
            Edad del bebé: <span className="text-bc-sky-deep">{months} meses</span>
          </label>
          <input
            id="bc-months"
            type="range"
            min={0}
            max={60}
            step={1}
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="mt-3 w-full accent-bc-sky"
          />
          <div className="mt-1 flex justify-between text-xs text-[var(--muted)]">
            <span>0 m</span>
            <span>15 m</span>
            <span>36 m</span>
            <span>60 m</span>
          </div>
        </div>

        <div>
          <label htmlFor="bc-weight" className="block font-display text-sm font-bold text-bc-ink">
            Peso aproximado (kg)
          </label>
          <input
            id="bc-weight"
            type="number"
            min={2}
            max={45}
            step={0.5}
            value={weightKg}
            onChange={(e) => setWeightKg(Math.max(2, Number(e.target.value) || 2))}
            className="mt-2.5 w-full rounded-xl border border-[var(--line)] bg-bc-sky-soft/45 px-3.5 py-2.5 font-display text-base font-bold text-bc-ink focus:border-bc-sky focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="bc-height" className="block font-display text-sm font-bold text-bc-ink">
            Estatura en cm (clave i-Size)
          </label>
          <input
            id="bc-height"
            type="number"
            min={35}
            max={160}
            step={1}
            value={heightCm}
            onChange={(e) => setHeightCm(Math.max(35, Number(e.target.value) || 35))}
            className="mt-2.5 w-full rounded-xl border border-[var(--line)] bg-bc-sky-soft/45 px-3.5 py-2.5 font-display text-base font-bold text-bc-ink focus:border-bc-sky focus:outline-none"
          />
        </div>
      </div>

      {/* Dos paneles de resultado: Paseo + Coche */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#bed9ee] bg-gradient-to-br from-bc-sky-soft/75 to-white p-6 sm:p-7">
          <span className="inline-block rounded-full bg-bc-sky text-white px-3 py-1 text-xs font-bold">
            {strollerAdvice.badge}
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold text-bc-ink">
            Paseo: {strollerAdvice.stage}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
            {strollerAdvice.summary}
          </p>
          <ul className="mt-4 space-y-2 border-t border-[var(--line)] pt-4 text-sm text-bc-ink">
            {strollerAdvice.checks.map((c) => (
              <li key={c} className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0 text-bc-sky-deep">
                  <CheckIcon className="h-4 w-4" />
                </span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5">
            <Link
              href="/category/coches-de-bebe/"
              className="text-sm font-bold text-bc-sky-deep hover:underline"
            >
              Explorar guías de capazo y silla →
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--line)] bg-bc-ink-2 p-6 text-white sm:p-7">
          <span className="inline-block rounded-full bg-bc-mint/20 px-3 py-1 text-xs font-bold text-bc-mint">
            Normativa ECE R129 (i-Size) · {carSeatAdvice.range}
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold text-white">
            Automóvil: {carSeatAdvice.group}
          </h2>
          <p className="mt-2 text-sm font-bold text-bc-mint">{carSeatAdvice.orientation}</p>
          <p className="mt-2.5 text-sm leading-relaxed text-white/80">
            {carSeatAdvice.detail}
          </p>
          <div className="mt-5 border-t border-white/15 pt-4">
            <Link
              href="/category/sillas-de-coche/"
              className="text-sm font-bold text-bc-mint hover:underline"
            >
              Ver guías de sillas de coche i-Size →
            </Link>
          </div>
        </div>
      </div>

      {/* Aviso de seguridad */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#f5d8cf] bg-bc-cream p-5 text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
        <span className="mt-0.5 shrink-0 text-[#b44324]">
          <InfoIcon className="h-5 w-5" />
        </span>
        <p>
          <strong className="text-bc-ink">Nota orientativa:</strong> los rangos de esta
          calculadora siguen los umbrales generales de las normas europeas EN 1888 (paseo) y
          ECE R129 i-Size (retención infantil con contramarcha obligatoria hasta 15 meses y &gt; 76
          cm). Comprueba siempre la etiqueta de homologación, el límite exacto en kilos/centímetros
          y el manual de tu modelo antes de realizar el cambio, y consulta con tu pediatra si tu
          bebé presenta particularidades posturales.
        </p>
      </div>
    </div>
  );
}

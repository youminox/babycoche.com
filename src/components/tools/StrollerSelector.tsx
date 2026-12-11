"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import { CheckIcon } from "@/components/Icons";

type AgeStage = "newborn" | "mid" | "toddler";
type Terrain = "city" | "terrain" | "travel";
type TrunkSize = "small" | "medium" | "large";
type Budget = "budget" | "mid" | "premium";

interface SelectorResult {
  strollerType: string;
  tagline: string;
  criteria: string[];
  categories: { href: string; label: string }[];
  amazonQueryES: string;
  amazonQueryUS: string;
}

export default function StrollerSelector() {
  const [age, setAge] = useState<AgeStage>("newborn");
  const [terrain, setTerrain] = useState<Terrain>("city");
  const [trunk, setTrunk] = useState<TrunkSize>("medium");
  const [budget, setBudget] = useState<Budget>("mid");
  const [twins, setTwins] = useState(false);

  const result: SelectorResult = useMemo(() => {
    const budgetHintES =
      budget === "budget"
        ? "economico calidad precio"
        : budget === "premium"
          ? "gama alta modular"
          : "";

    if (twins) {
      const preferTandem = trunk === "small" || terrain === "city";
      return {
        strollerType: preferTandem
          ? "Cochecito gemelar en línea (tándem) o paralelo compacto (≤ 74 cm)"
          : "Cochecito gemelar en paralelo con capotas independientes",
        tagline:
          age === "newborn"
            ? "Prioriza dos capazos o asientos con reclinado completo (175°+) desde el nacimiento."
            : "Busca chasis ligero con carga homologada mínima de 15–22 kg por plaza.",
        criteria: [
          "Anchura exterior ≤ 74–76 cm si optas por paralelo para cruzar puertas estándar.",
          "Normativa EN 1888 verificada para doble carga y freno de bloqueo simultáneo.",
          trunk === "small"
            ? "Plegado plano o posibilidad de desmontar ruedas traseras rápido."
            : "Cesta inferior accesible para pañalera doble y compra diaria.",
        ],
        categories: [
          { href: "/category/gemelos/", label: "Guías de gemelos" },
          { href: "/herramientas/maletero-vs-plegado/", label: "Comprobar tu maletero" },
          { href: "/category/comparativas/", label: "Comparativas" },
        ],
        amazonQueryES: `cochecito gemelar ${preferTandem ? "en linea compacto" : "paralelo ligero"} ${budgetHintES}`.trim(),
        amazonQueryUS: preferTandem
          ? "tandem double stroller compact lightweight"
          : "side by side double stroller lightweight",
      };
    }

    if (terrain === "travel" && age !== "newborn") {
      return {
        strollerType: "Silla de paseo ultraligera apta para cabina de avión",
        tagline:
          "Peso contenido (5,5 a 7,5 kg), plegado con una mano y medidas de equipaje de mano.",
        criteria: [
          "Dimensiones plegadas en torno a 52 × 44 × 22 cm para equipaje superior de cabina.",
          "Respaldo reclinable al menos 150°–170° para siestas en aeropuertos.",
          "Homologación EN 1888-2 (hasta 22 kg) si quieres alargar su uso hasta los 4 años.",
        ],
        categories: [
          { href: "/category/viajar/", label: "Guías para viajar con bebé" },
          { href: "/herramientas/politicas-aerolineas-bebe/", label: "Políticas de aerolíneas" },
          { href: "/category/sillas-de-paseo/", label: "Sillas de paseo" },
        ],
        amazonQueryES: `silla de paseo ultraligera cabina avion plegable ${budgetHintES}`.trim(),
        amazonQueryUS: "ultra compact travel stroller airplane cabin size",
      };
    }

    if (age === "newborn") {
      if (terrain === "terrain" && trunk !== "small") {
        return {
          strollerType: "Cochecito 2 en 1 o 3 en 1 con ruedas grandes y suspensión",
          tagline:
            "Capazo amplio para los 6 primeros meses + chasis robusto para adoquines, tierra o parques.",
          criteria: [
            "Capazo plano (180°) ventilado y homologado desde 0 meses.",
            "Ruedas traseras grandes antipinchazos (EVA o goma) con suspensión en las 4 ruedas.",
            "Comprueba si el chasis plegado entra en tu maletero sin desmontar ruedas.",
          ],
          categories: [
            { href: "/category/coches-de-bebe/", label: "Coches de bebé" },
            { href: "/herramientas/maletero-vs-plegado/", label: "Medir maletero vs plegado" },
            { href: "/category/seguridad-y-normativa/", label: "Seguridad EN 1888" },
          ],
          amazonQueryES: `cochecito bebe 3 en 1 ruedas grandes suspension capazo ${budgetHintES}`.trim(),
          amazonQueryUS: "all terrain 2 in 1 baby stroller bassinet large wheels",
        };
      }

      if (trunk === "small" || terrain === "travel") {
        return {
          strollerType: "Cochecito 2 en 1 urbano compacto (con capazo plegable)",
          tagline:
            "Pensado para ascensores estrechos, maleteros pequeños (< 320 L) y transporte diario.",
          criteria: [
            "Capazo plegable o blando homologado desde recién nacido (reclinado plano 175°–180°).",
            "Ancho de chasis ≤ 54 cm y plegado tipo libro con la silla puesta.",
            "Si necesitas grupo 0+ para el coche, valora elegir una silla i-Size R129 aparte.",
          ],
          categories: [
            { href: "/category/coches-de-bebe/", label: "Coches de bebé" },
            { href: "/category/sillas-de-coche/", label: "Sillas de coche i-Size" },
            { href: "/herramientas/maletero-vs-plegado/", label: "Probar medidas de maletero" },
          ],
          amazonQueryES: `cochecito bebe 2 en 1 compacto plegado pequeno capazo ${budgetHintES}`.trim(),
          amazonQueryUS: "compact folding urban 2 in 1 stroller bassinet",
        };
      }

      return {
        strollerType: "Cochecito modular 2 en 1 (capazo + silla reversible)",
        tagline:
          "El equilibrio más versátil desde el nacimiento: capazo cómodo y silla mirando a los padres o al frente.",
        criteria: [
          "Asiento reversible: mirar hacia ti los primeros meses favorece el apego y el control visual.",
          "Reclinado total y reposapiés ajustable con arnés de 5 puntos.",
          "Capota extensible con protección solar UPF 50+ y cesta inferior amplia.",
        ],
        categories: [
          { href: "/category/coches-de-bebe/", label: "Guías de coches de bebé" },
          { href: "/category/recien-nacido/", label: "Recién nacido" },
          { href: "/herramientas/calculadora-etapas-capazo-silla/", label: "Calculadora de etapas" },
        ],
        amazonQueryES: `cochecito bebe 2 en 1 capazo silla reversible EN 1888 ${budgetHintES}`.trim(),
        amazonQueryUS: "modular 2 in 1 baby stroller bassinet reversible seat",
      };
    }

    if (terrain === "terrain") {
      return {
        strollerType: "Silla de paseo todoterreno de chasis reforzado",
        tagline:
          "Mayor diámetro de rueda y amortiguación para caminos de tierra, grava o aceras irregulares.",
        criteria: [
          "Ruedas delanteras bloqueables en línea recta sobre terrenos blandos.",
          "Capacidad homologada hasta 22 kg (EN 1888-2) para usar sin apuros hasta los 4 años.",
          "Capota amplia y tejido resistente y lavable.",
        ],
        categories: [
          { href: "/category/sillas-de-paseo/", label: "Sillas de paseo" },
          { href: "/category/resenas/", label: "Reseñas" },
          { href: "/herramientas/maletero-vs-plegado/", label: "Comprobar maletero" },
        ],
        amazonQueryES: `silla de paseo todoterreno ruedas grandes 22 kg ${budgetHintES}`.trim(),
        amazonQueryUS: "all terrain stroller large wheels 50 lbs suspension",
      };
    }

    return {
      strollerType:
        trunk === "small"
          ? "Silla de paseo ligera plegado compacto (EN 1888-2)"
          : "Silla de paseo urbana reclinable hasta 22 kg",
      tagline:
        "Más ágil y ligera que un coche modular para la etapa de 6 meses a 4 años.",
      criteria: [
        age === "mid"
          ? "Reclinado amplio (≥ 160°) para siestas cómodas fuera de casa."
          : "Asiento ancho y respaldo alto para acompañar el estirón del niño.",
        "Plegado rápido con una sola mano y peso inferior a 8–9 kg.",
        "Freno centralizado fiable, arnés de 5 puntos y barra frontal abatible.",
      ],
      categories: [
        { href: "/category/sillas-de-paseo/", label: "Sillas de paseo" },
        { href: "/category/comparativas/", label: "Comparativas" },
        { href: "/category/accesorios/", label: "Accesorios de paseo" },
      ],
      amazonQueryES: `silla de paseo ligera reclinable 22 kg plegado compacto ${budgetHintES}`.trim(),
      amazonQueryUS: "lightweight reclining toddler stroller compact fold",
    };
  }, [age, terrain, trunk, budget, twins]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_0.9fr]">
      {/* Formulario de criterios */}
      <div className="rounded-3xl border border-[var(--line)] bg-white p-6 shadow-xs sm:p-8">
        <h2 className="font-display text-xl font-extrabold text-bc-ink sm:text-2xl">
          Cuéntanos vuestra situación
        </h2>

        <div className="mt-6 space-y-6">
          <div>
            <p className="font-display text-sm font-bold text-bc-ink">
              1. Edad y peso del bebé
            </p>
            <div className="mt-2.5 grid auto-rows-fr gap-2 sm:grid-cols-3">
              {[
                { id: "newborn", label: "Recién nacido (0–6 m)" },
                { id: "mid", label: "6–18 meses (< 13 kg)" },
                { id: "toddler", label: "18+ meses (> 15 kg)" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAge(opt.id as AgeStage)}
                  className={`flex h-full min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition xl:text-[13px] ${
                    age === opt.id
                      ? "border-bc-sky bg-bc-sky-soft text-bc-sky-deep"
                      : "border-[var(--line)] bg-white text-bc-ink hover:border-bc-sky/60"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-display text-sm font-bold text-bc-ink">
              2. Uso principal
            </p>
            <div className="mt-2.5 grid auto-rows-fr gap-2 sm:grid-cols-3">
              {[
                { id: "city", label: "Ciudad y aceras" },
                { id: "terrain", label: "Campo / adoquines" },
                { id: "travel", label: "Viajes y avión" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTerrain(opt.id as Terrain)}
                  className={`flex h-full min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition xl:text-[13px] ${
                    terrain === opt.id
                      ? "border-bc-sky bg-bc-sky-soft text-bc-sky-deep"
                      : "border-[var(--line)] bg-white text-bc-ink hover:border-bc-sky/60"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-display text-sm font-bold text-bc-ink">
              3. Tamaño del maletero del coche
            </p>
            <div className="mt-2.5 grid auto-rows-fr gap-2 sm:grid-cols-3">
              {[
                { id: "small", label: "Pequeño (< 320 L)" },
                { id: "medium", label: "Mediano (320–450 L)" },
                { id: "large", label: "Grande (> 450 L)" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTrunk(opt.id as TrunkSize)}
                  className={`flex h-full min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition xl:text-[13px] ${
                    trunk === opt.id
                      ? "border-bc-sky bg-bc-sky-soft text-bc-sky-deep"
                      : "border-[var(--line)] bg-white text-bc-ink hover:border-bc-sky/60"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-display text-sm font-bold text-bc-ink">
              4. Rango de presupuesto
            </p>
            <div className="mt-2.5 grid auto-rows-fr gap-2 sm:grid-cols-3">
              {[
                { id: "budget", label: "Económico" },
                { id: "mid", label: "Gama media" },
                { id: "premium", label: "Gama alta" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBudget(opt.id as Budget)}
                  className={`flex h-full min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition xl:text-[13px] ${
                    budget === opt.id
                      ? "border-bc-sky bg-bc-sky-soft text-bc-sky-deep"
                      : "border-[var(--line)] bg-white text-bc-ink hover:border-bc-sky/60"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-display text-sm font-bold text-bc-ink">
              5. ¿Gemelos o dos bebés de edad cercana?
            </p>
            <div className="mt-2.5 grid auto-rows-fr grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTwins(false)}
                className={`flex h-full min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border px-4 py-2.5 text-xs font-bold transition xl:text-sm ${
                  !twins
                    ? "border-bc-sky bg-bc-sky-soft text-bc-sky-deep"
                    : "border-[var(--line)] bg-white text-bc-ink"
                }`}
              >
                No, un solo bebé
              </button>
              <button
                type="button"
                onClick={() => setTwins(true)}
                className={`flex h-full min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border px-4 py-2.5 text-xs font-bold transition xl:text-sm ${
                  twins
                    ? "border-bc-sky bg-bc-sky-soft text-bc-sky-deep"
                    : "border-[var(--line)] bg-white text-bc-ink"
                }`}
              >
                Sí, gemelos / doble
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Resultado recomendado */}
      <div className="flex flex-col justify-between rounded-3xl border border-[#bed9ee] bg-gradient-to-br from-bc-ink-2 via-[#132944] to-bc-sky-deep p-6 text-white shadow-xl sm:p-8">
        <div>
          <span className="inline-block rounded-full bg-bc-mint/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-bc-mint">
            Tipo de cochecito recomendado
          </span>

          <h3 className="mt-3 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
            {result.strollerType}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
            {result.tagline}
          </p>

          <div className="mt-6 rounded-2xl border border-white/15 bg-white/[0.06] p-5">
            <p className="font-display text-xs font-bold uppercase tracking-wider text-bc-mint">
              Criterios técnicos que debes comprobar
            </p>
            <ul className="mt-3 space-y-2.5 text-sm text-white/90">
              {result.criteria.map((c) => (
                <li key={c} className="flex items-start gap-2.5">
                  <span className="mt-0.5 shrink-0 text-bc-mint">
                    <CheckIcon className="h-4 w-4" />
                  </span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 space-y-4 border-t border-white/15 pt-5">
          <div className="flex flex-wrap gap-2">
            {result.categories.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                {cat.label} →
              </Link>
            ))}
          </div>

          <AmazonButton
            queryES={result.amazonQueryES}
            queryUS={result.amazonQueryUS}
            label="Explorar modelos"
            className="btn btn-mint w-full text-sm"
            showStoreName
          />
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import StageCalculator from "@/components/tools/StageCalculator";
import { findArticlesByKeywords, getCategories } from "@/lib/content";
import { BABYCOCHE_CATALOG } from "@/lib/amazon";
import { SITE_URL } from "@/lib/site";

const PATH = "/herramientas/calculadora-etapas-capazo-silla/";

export const metadata: Metadata = {
  title: {
    absolute: "Calculadora de etapas: capazo, silla de paseo e i-Size | BabyCoche",
  },
  description:
    "Calcula cuándo pasar del capazo a la silla de paseo y qué grupo de silla de coche ECE R129 (i-Size) corresponde según la edad, peso y estatura del bebé.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
};

const INTRO = [
  "Saber en qué momento pasar del capazo a la silla de paseo —o cuándo cambiar de portabebés a una silla de coche de continuación— genera dudas constantes durante el primer año. Usar una silla demasiado vertical antes de que el bebé controle el tronco sobrecarga su postura, mientras que alargar un capazo pequeño reduce su comodidad.",
  "En el paseo diario, el paso del capazo a la silla suele producirse en torno a los 6 meses, o antes si el bebé alcanza el límite de peso habitual del capazo (alrededor de 9 kg) o intenta incorporarse. En cuanto al límite superior de la silla de paseo, conviene comprobar si el modelo cumple EN 1888-1 (hasta 15 kg) o EN 1888-2 (hasta 22 kg).",
  "En el automóvil, la normativa vigente ECE R129 (i-Size) organiza las sillas por estatura en centímetros en lugar de kilos —habitualmente 40–87 cm, 76–105 cm y 100–150 cm— y establece la contramarcha obligatoria al menos hasta los 15 meses cumplidos y más de 76 cm. Introduce edad, peso y estatura para ver la orientación recomendada en ambos entornos.",
];

const FAQS = [
  {
    q: "¿Puedo pasar a mi bebé de 4 meses a la silla de paseo si ya no cabe en el capazo?",
    a: "Solo si la silla homologa desde 0 meses, reclina prácticamente en horizontal (175°–180°) y cuenta con arnés de 5 puntos bien ajustado. Si la silla solo reclina parcialmente, conviene esperar a que mantenga la cabeza y el tronco estables.",
  },
  {
    q: "¿Por qué la normativa i-Size obliga a ir a contramarcha hasta los 15 meses?",
    a: "La cabeza de un bebé representa una proporción mayor del peso corporal que en un adulto y su musculatura cervical aún es frágil. Viajar a contramarcha reparte las fuerzas de una deceleración brusca sobre todo el respaldo de la silla en lugar de tirar del cuello.",
  },
  {
    q: "¿Hasta qué estatura es obligatorio usar silla o elevador en el coche?",
    a: "En España, la normativa de tráfico obliga a usar un sistema de retención infantil homologado hasta que el menor alcanza los 135 cm de estatura, y la recomendación técnica es mantener un elevador con respaldo hasta los 150 cm para que el cinturón apoye bien en hombro y pelvis.",
  },
];

export default function CalculadoraEtapasPage() {
  const categories = getCategories();
  const categoryMap = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const related = findArticlesByKeywords(
    ["cuando-sentar", "cuando-poner", "3-meses", "recien-nacido", "asiento-de-coche"],
    4
  );

  return (
    <ToolPageLayout
      title="Calculadora de etapas: capazo, silla y retención i-Size"
      crumb="Calculadora de etapas"
      path={PATH}
      icon="baby"
      badge="Normativa EN 1888 y ECE R129"
      introParagraphs={INTRO}
      faqs={FAQS}
      relatedArticles={related}
      categoryMap={categoryMap}
      amazonProducts={[
        BABYCOCHE_CATALOG.STROLLER_2IN1_URBAN,
        BABYCOCHE_CATALOG.CARSEAT_ISIZE_360,
        BABYCOCHE_CATALOG.BUGGY_RECLINE_22KG,
      ]}
    >
      <StageCalculator />
    </ToolPageLayout>
  );
}

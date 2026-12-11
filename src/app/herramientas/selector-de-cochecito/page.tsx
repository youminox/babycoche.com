import type { Metadata } from "next";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import StrollerSelector from "@/components/tools/StrollerSelector";
import { findArticlesByKeywords, getCategories } from "@/lib/content";
import { BABYCOCHE_CATALOG } from "@/lib/amazon";
import { SITE_URL } from "@/lib/site";

const PATH = "/herramientas/selector-de-cochecito/";

export const metadata: Metadata = {
  title: {
    absolute: "Selector de cochecito ideal según tu bebé y maletero | BabyCoche",
  },
  description:
    "Encuentra qué tipo de coche de bebé o silla de paseo encaja contigo según la edad del bebé, tu maletero, el terreno diario y si esperas gemelos.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
};

const INTRO = [
  "Elegir entre un cochecito 3 en 1, una silla urbana ligera o un gemelar en paralelo depende mucho más de tu rutina diaria que de una ficha comercial. Antes de mirar marcas concretas, conviene acotar el formato que realmente se adapta al peso actual de tu bebé, al tipo de suelo que pisas cada día y al espacio disponible en tu coche o ascensor.",
  "Un recién nacido necesita descansar en posición horizontal (capazo plano o respaldo reclinable a 175°–180°) para proteger su respiración y su espalda durante los primeros seis meses. A partir de los 6–9 meses, cuando el bebé gana control postural, cobra protagonismo el peso del chasis, la facilidad para plegar con una mano y el límite de carga homologado bajo la norma europea EN 1888 (15 kg en EN 1888-1 o hasta 22 kg en EN 1888-2).",
  "En este selector analizamos cinco variables clave —etapa del bebé, terreno habitual, tamaño aproximado del maletero, presupuesto orientativo y si viajan uno o dos niños— para recomendarte la categoría de cochecito adecuada junto con los requisitos técnicos mínimos que deberías verificar antes de comprar.",
];

const FAQS = [
  {
    q: "¿Conviene comprar un coche 3 en 1 o un 2 en 1 con silla de coche aparte?",
    a: "Los sistemas 2 en 1 (capazo y silla) suelen ofrecer más flexibilidad para elegir por separado una silla de coche i-Size (ECE R129) de contramarcha prolongada. El 3 en 1 aporta la comodidad de acoplar el portabebés al chasis en trayectos breves, siempre evitando paseos largos dentro del grupo 0+.",
  },
  {
    q: "¿Cuál es el ancho máximo recomendable para pasar por puertas y ascensores?",
    a: "La mayoría de puertas interiores miden entre 70 y 80 cm, aunque algunos ascensores antiguos bajan de 60 cm. Para uso urbano en un solo bebé conviene buscar chasis de 50 a 58 cm; en gemelares en paralelo, alrededor de 73 a 75 cm.",
  },
  {
    q: "¿Qué diferencia hay entre EN 1888-1 y EN 1888-2?",
    a: "EN 1888-1 evalúa la seguridad estructural de cochecitos hasta 15 kg por asiento (alrededor de los 3 años). La extensión EN 1888-2 somete chasis, frenos y arnés a ensayos de carga de hasta 22 kg, prolongando la vida útil real de la silla.",
  },
];

export default function SelectorCochecitoPage() {
  const categories = getCategories();
  const categoryMap = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const related = findArticlesByKeywords(
    ["mejor-coche", "3-en-1", "ligero", "gemelos", "recien-nacido", "cochecito"],
    4
  );

  return (
    <ToolPageLayout
      title="Selector de cochecito ideal"
      crumb="Selector de cochecito"
      path={PATH}
      icon="stroller"
      badge="Herramienta interactiva"
      introParagraphs={INTRO}
      faqs={FAQS}
      relatedArticles={related}
      categoryMap={categoryMap}
      amazonProducts={[
        BABYCOCHE_CATALOG.STROLLER_3IN1,
        BABYCOCHE_CATALOG.BUGGY_RECLINE_22KG,
        BABYCOCHE_CATALOG.TWIN_SIDE_BY_SIDE,
      ]}
    >
      <StrollerSelector />
    </ToolPageLayout>
  );
}

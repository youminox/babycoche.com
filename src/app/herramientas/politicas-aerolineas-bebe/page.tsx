import type { Metadata } from "next";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import AirlinePolicyTable from "@/components/tools/AirlinePolicyTable";
import { AIRLINE_POLICIES } from "@/data/aerolineas";
import { findArticlesByKeywords, getCategories } from "@/lib/content";
import { BABYCOCHE_CATALOG } from "@/lib/amazon";
import { SITE_URL } from "@/lib/site";

const PATH = "/herramientas/politicas-aerolineas-bebe/";

export const metadata: Metadata = {
  title: {
    absolute: "Políticas de aerolíneas para viajar con bebé y cochecito | BabyCoche",
  },
  description:
    "Tabla comparativa filtrable sobre cochecito gratis, equipaje de mano del bebé, cuna a bordo y edad mínima en Iberia, Ryanair, Aeroméxico, Volaris y 12 aerolíneas más.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
};

const INTRO = [
  "Cada aerolínea aplica sus propios criterios sobre dónde se entrega el cochecito, cuántos bultos infantiles van incluidos sin coste y qué dimensiones tolera para subir la silla a cabina. Conocer estos detalles antes de salir hacia el aeropuerto evita cargos inesperados en la puerta de embarque y te ayuda a decidir si llevas tu coche diario o una silla plegable de viaje.",
  "En líneas generales, tanto las compañías tradicionales de largo radio (Iberia, Aeroméxico, LATAM, Avianca, Air France o Lufthansa) como las principales low-cost (Ryanair, Vueling, easyJet, Volaris o Viva Aerobus) permiten transportar al menos un cochecito totalmente plegable sin coste adicional, normalmente en bodega o entregado en la puerta del avión. Además, casi todas incluyen un bolso o pañalera para los artículos esenciales del bebé.",
  "En esta tabla interactiva puedes filtrar por región, buscar tu compañía aérea o comprobar cuáles disponen de cuna (bassinet) para vuelos de larga distancia. Como las condiciones cambian con frecuencia según tarifa y aeronave, enlazamos la página oficial de cada aerolínea junto a nuestras guías detalladas en español.",
];

const FAQS = [
  {
    q: "¿Puedo llevar el cochecito hasta la misma puerta del avión?",
    a: "En la mayoría de aerolíneas puedes usar el carrito por la terminal y entregarlo justo en la puerta del avión o en la escalerilla, donde lo etiquetan para bodega. Si buscas subirlo a cabina como equipaje de mano, debe cumplir estrictamente las medidas de cabina de esa compañía y haber espacio en los compartimentos.",
  },
  {
    q: "¿Necesito una bolsa protectora si entrego la silla en la puerta?",
    a: "Es muy recomendable. Las sillas entregadas en puerta viajan junto a maletas y pueden recibir golpes, rozaduras o lluvia en la pista. Una bolsa acolchada o impermeable protege el chasis, las ruedas y los textiles.",
  },
  {
    q: "¿Cómo se solicita la cuna (bassinet) en vuelos largos?",
    a: "Las cunas solo están disponibles en determinados aviones de largo alcance (habitualmente en filas de mamparo) y tienen límite de peso y edad según la compañía. Deben solicitarse por teléfono o gestión de reserva con suficiente antelación, ya que las plazas son limitadas.",
  },
];

export default function PoliticasAerolineasPage() {
  const categories = getCategories();
  const categoryMap = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const related = findArticlesByKeywords(
    ["iberia", "ryanair", "aeromexico", "volaris", "vivaaerobus", "avion"],
    4,
    ["viajar"]
  );

  return (
    <ToolPageLayout
      title="Políticas de aerolíneas para viajar con bebé"
      crumb="Políticas de aerolíneas"
      path={PATH}
      icon="plane"
      badge="Comparador de 16 aerolíneas"
      introParagraphs={INTRO}
      faqs={FAQS}
      relatedArticles={related}
      categoryMap={categoryMap}
      amazonProducts={[
        BABYCOCHE_CATALOG.BUGGY_CABIN,
        BABYCOCHE_CATALOG.STROLLER_TRAVEL_BAG,
        BABYCOCHE_CATALOG.TRAVEL_CRIB,
      ]}
    >
      <AirlinePolicyTable airlines={AIRLINE_POLICIES} />
    </ToolPageLayout>
  );
}

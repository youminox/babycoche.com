import type { Metadata } from "next";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import TrunkFitCalculator from "@/components/tools/TrunkFitCalculator";
import { findArticlesByKeywords, getCategories } from "@/lib/content";
import { BABYCOCHE_CATALOG } from "@/lib/amazon";
import { SITE_URL } from "@/lib/site";

const PATH = "/herramientas/maletero-vs-plegado/";

export const metadata: Metadata = {
  title: {
    absolute: "Maletero vs plegado del cochecito: comprueba si cabe | BabyCoche",
  },
  description:
    "Introduce las medidas de tu maletero en centímetros o litros y las dimensiones del cochecito plegado para saber si cabe o si exige quitar las ruedas.",
  alternates: { canonical: `${SITE_URL}${PATH}` },
};

const INTRO = [
  "Uno de los errores más frecuentes al comprar un cochecito de bebé es fijarse solo en el volumen total en litros del maletero y descubrir después que el chasis plegado choca con los pasos de rueda o no pasa por la boca de carga. Dos maleteros con la misma capacidad en litros pueden tener proporciones muy distintas según se trate de un compacto, un SUV o una berlina.",
  "Mientras una silla ultraligera de cabina ronda los 52 × 44 × 20 cm, un coche modular 2 en 1 suele ocupar entre 75 y 90 cm de largo plegado, y un gemelar paralelo puede superar los 74 cm de ancho. Además, en la mayoría de chasis actuales es posible extraer las ruedas traseras con un botón para arañar entre 6 y 10 centímetros decisivos.",
  "Con esta herramienta puedes comparar el largo, ancho y alto útil de tu maletero (o partir de una estimación en litros) frente a las medidas plegadas de cualquier carrito. El calculador prueba las distintas orientaciones posibles para indicarte si entra tal cual, si cabe desmontando las ruedas o si necesitarás abatir parte del respaldo.",
];

const FAQS = [
  {
    q: "¿Cómo medir bien el maletero antes de comprar un cochecito?",
    a: "Mide el ancho mínimo entre los pasos de rueda, el fondo desde la base del respaldo trasero hasta el borde del portón cerrado y la altura libre bajo la bandeja cubreequipajes. Esa caja rectangular mínima es la que determina si el carrito entra sin forzar el portón.",
  },
  {
    q: "¿Sirve quitar las ruedas para que quepa en coches pequeños?",
    a: "Sí: casi todos los cochecitos modulares y todoterreno incorporan ejes traseros de liberación rápida (clic). Quitar ambas ruedas suele reducir entre 6 y 10 cm de altura o anchura plegada, aunque conviene llevar una funda o bolsa para no manchar el maletero en días de lluvia.",
  },
  {
    q: "¿Debo sumar el tamaño del capazo por separado?",
    a: "Sí. Salvo los capazos plegables planos o los sistemas que pliegan con la silla colocada, un capazo rígido ocupa unos 80 × 40 × 22 cm adicionales que muchas veces hay que colocar encima del chasis o en el asiento del copiloto si viajas con equipaje.",
  },
];

export default function MaleteroVsPlegadoPage() {
  const categories = getCategories();
  const categoryMap = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const related = findArticlesByKeywords(
    ["ligero", "cochecito", "doble", "roadtrip", "viajar"],
    4
  );

  return (
    <ToolPageLayout
      title="Comprobador de maletero vs plegado del cochecito"
      crumb="Maletero vs plegado"
      path={PATH}
      icon="carseat"
      badge="Calculadora de dimensiones"
      introParagraphs={INTRO}
      faqs={FAQS}
      relatedArticles={related}
      categoryMap={categoryMap}
      amazonProducts={[
        BABYCOCHE_CATALOG.BUGGY_CABIN,
        BABYCOCHE_CATALOG.STROLLER_2IN1_URBAN,
        BABYCOCHE_CATALOG.STROLLER_TRAVEL_BAG,
      ]}
    >
      <TrunkFitCalculator />
    </ToolPageLayout>
  );
}

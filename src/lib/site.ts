export const SITE_URL = "https://babycoche.com";
export const SITE_NAME = "BabyCoche";
export const SITE_TAGLINE = "Guías prácticas, comparativas y herramientas para elegir coche de bebé";

export const OWNER_NAME = "CARLOS EDEN LINGAN BORJA";
export const OWNER_SHORT = "Carlos Eden Lingan Borja";
export const OWNER_LOCATION = "Lima, Perú";
export const OWNER_EMAIL = "info@charlielingan.com";

export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const GA_MEASUREMENT_ID = "G-8H28FJN4K2";

export const AMAZON_TAG_ES = "charlielingan-21";
export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_DISCLOSURE =
  "Como afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables, sin coste adicional para ti.";

export const PER_PAGE = 10;

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export interface NavCategoryItem {
  slug: string;
  name: string;
  icon: string;
}

export const ALL_SILOS: NavCategoryItem[] = [
  { slug: "coches-de-bebe", name: "Coches de bebé", icon: "stroller" },
  { slug: "sillas-de-paseo", name: "Sillas de paseo", icon: "buggy" },
  { slug: "resenas", name: "Reseñas", icon: "star" },
  { slug: "comparativas", name: "Comparativas", icon: "compare" },
  { slug: "gemelos", name: "Gemelos", icon: "twins" },
  { slug: "accesorios", name: "Accesorios", icon: "bag" },
  { slug: "seguridad-y-normativa", name: "Seguridad y normativa", icon: "shield" },
  { slug: "sillas-de-coche", name: "Sillas de coche", icon: "carseat" },
  { slug: "viajar", name: "Viajar", icon: "plane" },
  { slug: "recien-nacido", name: "Recién nacido", icon: "baby" },
  { slug: "curiosidades", name: "Curiosidades", icon: "spark" },
];

export const HEADER_MAIN_LINKS = [
  { href: "/category/coches-de-bebe/", label: "Coches de bebé" },
  { href: "/category/sillas-de-paseo/", label: "Sillas de paseo" },
  { href: "/category/gemelos/", label: "Gemelos" },
  { href: "/category/resenas/", label: "Reseñas" },
  { href: "/category/viajar/", label: "Viajar" },
  { href: "/herramientas/", label: "Herramientas" },
];

export const TOOL_LINKS = [
  {
    href: "/herramientas/selector-de-cochecito/",
    name: "Selector de cochecito",
    short: "Elige entre 3 en 1, silla urbana, cabina o gemelar según tu maletero y uso.",
    icon: "stroller",
  },
  {
    href: "/herramientas/calculadora-etapas-capazo-silla/",
    name: "Calculadora de etapas",
    short: "Capazo, silla reclinable y silla de coche i-Size (R129) según edad y estatura.",
    icon: "baby",
  },
  {
    href: "/herramientas/maletero-vs-plegado/",
    name: "Maletero vs plegado",
    short: "Comprueba si el carrito plegado cabe en tu coche antes de comprar.",
    icon: "carseat",
  },
  {
    href: "/herramientas/politicas-aerolineas-bebe/",
    name: "Aerolíneas con bebé",
    short: "Cochecito gratis, equipaje y cuna en Iberia, Ryanair, Aeroméxico, Volaris y más.",
    icon: "plane",
  },
];

export const LEGAL_LINKS = [
  { href: "/metodologia-editorial/", label: "Metodología editorial" },
  { href: "/aviso-de-afiliados/", label: "Aviso de afiliados" },
  { href: "/author/babycoche-com/", label: "Equipo editorial" },
  { href: "/hola-hablamos/", label: "¡Hola! ¿Hablamos?" },
  { href: "/aviso-legal/", label: "Aviso legal" },
  { href: "/privacy-policy/", label: "Política de privacidad" },
  { href: "/politica-de-cookies/", label: "Política de cookies" },
  { href: "/terminos-y-condiciones/", label: "Términos y condiciones" },
];

import { AMAZON_TAG_ES, AMAZON_TAG_US } from "./site";

export { AMAZON_TAG_ES, AMAZON_TAG_US };

export type AmazonStoreRegion = "ES" | "US";

export type AmazonIconType =
  | "stroller"
  | "buggy"
  | "twins"
  | "bag"
  | "shield"
  | "carseat"
  | "plane"
  | "baby"
  | "spark";

export interface AmazonProductRecommendation {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  features: string[];
  categoryType: AmazonIconType;
  asinES?: string;
  asinUS?: string;
  queryES: string;
  queryUS: string;
  ctaLabel: string;
}

export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "ES";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      lang === "es-es" ||
      tz.startsWith("Europe/")
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "ES";
  }
}

export function buildAmazonUrl(
  item: {
    queryES: string;
    queryUS?: string;
    asinES?: string;
    asinUS?: string;
  },
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (item.asinES) {
      return `https://www.amazon.es/dp/${encodeURIComponent(item.asinES)}?tag=${AMAZON_TAG_ES}`;
    }
    return `https://www.amazon.es/s?k=${encodeURIComponent(item.queryES)}&tag=${AMAZON_TAG_ES}`;
  }
  if (item.asinUS) {
    return `https://www.amazon.com/dp/${encodeURIComponent(item.asinUS)}?tag=${AMAZON_TAG_US}`;
  }
  const qUS = item.queryUS || item.queryES;
  return `https://www.amazon.com/s?k=${encodeURIComponent(qUS)}&tag=${AMAZON_TAG_US}`;
}

export const BABYCOCHE_CATALOG: Record<string, AmazonProductRecommendation> = {
  STROLLER_3IN1: {
    id: "coche-bebe-3-en-1",
    badge: "Desde el nacimiento",
    title: "Cochecito 3 en 1 con Capazo, Silla y Portabebés",
    subtitle:
      "Sistema modular completo con capazo homologado para los primeros meses, silla reversible y grupo 0+.",
    features: [
      "Capazo plano apto para recién nacidos con ventilación en capota",
      "Asiento reversible con reclinado completo y arnés de 5 puntos",
      "Chasis plegable con suspensión en las cuatro ruedas",
    ],
    categoryType: "stroller",
    queryES: "cochecito bebe 3 en 1 capazo silla portabebes EN 1888",
    queryUS: "3 in 1 modular baby stroller bassinet travel system",
    ctaLabel: "Ver precio en Amazon",
  },
  STROLLER_2IN1_URBAN: {
    id: "coche-bebe-2-en-1-urbano",
    badge: "Uso diario en ciudad",
    title: "Cochecito 2 en 1 Urbano Compacto (Capazo + Silla)",
    subtitle:
      "Chasis estrecho para ascensores pequeños, transporte público y paseos cómodos por acera.",
    features: [
      "Ancho contenido y plegado con silla colocada en ambos sentidos",
      "Manillar telescópico ajustable en altura y cesta de gran carga",
      "Capota extensible con protección solar UPF 50+",
    ],
    categoryType: "stroller",
    queryES: "cochecito bebe 2 en 1 compacto urbano capazo silla",
    queryUS: "compact urban 2 in 1 stroller bassinet reversible seat",
    ctaLabel: "Ver opciones en Amazon",
  },
  BUGGY_CABIN: {
    id: "silla-paseo-cabina-avion",
    badge: "Apta para equipaje de mano",
    title: "Silla de Paseo Ultraligera Plegable de Cabina",
    subtitle:
      "Pensada para viajar en avión, subir escaleras o caber sin esfuerzo en maleteros pequeños.",
    features: [
      "Plegado compacto tipo libro con asa o correa de transporte",
      "Peso reducido (alrededor de 6–7 kg) y manejo con una sola mano",
      "Respaldo reclinable multiposición y reposapiés regulable",
    ],
    categoryType: "buggy",
    queryES: "silla de paseo ligera plegado compacto cabina avion",
    queryUS: "ultra compact travel stroller airplane overhead cabin",
    ctaLabel: "Ver sillas de viaje",
  },
  BUGGY_RECLINE_22KG: {
    id: "silla-paseo-reclinable-22kg",
    badge: "Homologada hasta 22 kg",
    title: "Silla de Paseo Ligera con Reclinado Total (EN 1888-2)",
    subtitle:
      "Segunda silla robusta para siestas largas fuera de casa desde los 6 meses hasta los 4 años.",
    features: [
      "Respaldo reclinable casi plano para siestas cómodas",
      "Capota XXL ventilada con visor trasero para los padres",
      "Freno de pie centralizado y suspensión delantera",
    ],
    categoryType: "buggy",
    queryES: "silla de paseo ligera reclinable 22 kg capota XXL",
    queryUS: "lightweight reclining stroller 50 lbs UPF canopy",
    ctaLabel: "Ver precio en Amazon",
  },
  BUGGY_ALL_TERRAIN: {
    id: "silla-paseo-todoterreno",
    badge: "Ruedas grandes antipinchazos",
    title: "Cochecito Todoterreno de Ruedas Grandes y Suspensión",
    subtitle:
      "Estabilidad real en adoquines, parques de tierra, caminos rurales y bordillos altos.",
    features: [
      "Neumáticos grandes de goma o espuma EVA con giro bloqueable",
      "Amortiguación reforzada en chasis para absorber vibraciones",
      "Freno de mano y manillar ergonómico regulable",
    ],
    categoryType: "buggy",
    queryES: "cochecito silla paseo ruedas grandes todoterreno suspension",
    queryUS: "all terrain baby stroller large wheels suspension",
    ctaLabel: "Ver modelos en Amazon",
  },
  BUGGY_UMBRELLA: {
    id: "silla-paseo-baston-ligera",
    badge: "Sencilla y económica",
    title: "Silla de Paseo Tipo Bastón Ligera y Maniobrable",
    subtitle:
      "Opción práctica para trayectos cortos, recados diarios y guardar detrás de la puerta.",
    features: [
      "Estructura ligera fácil de abrir y cerrar en segundos",
      "Arnés de 5 puntos acolchado y barra frontal de seguridad",
      "Cesta inferior práctica para compras y pañalera",
    ],
    categoryType: "buggy",
    queryES: "silla de paseo baston ligera reclinable bebe",
    queryUS: "lightweight umbrella stroller reclining canopy",
    ctaLabel: "Ver en Amazon",
  },
  TWIN_SIDE_BY_SIDE: {
    id: "cochecito-gemelar-paralelo",
    badge: "Dos asientos independientes",
    title: "Cochecito Gemelar en Paralelo Compacto (Ancho Estándar)",
    subtitle:
      "Ambos bebés a la misma altura con capotas, respaldos y reposapiés independientes.",
    features: [
      "Anchura optimizada (~73–76 cm) para cruzar puertas estándar",
      "Reclinado individual compatible desde recién nacido con sacos o capazos",
      "Plegado compacto para transportar en el maletero familiar",
    ],
    categoryType: "twins",
    queryES: "silla de paseo gemelar paralelo compacto ligero",
    queryUS: "side by side double stroller compact lightweight",
    ctaLabel: "Ver gemelares en Amazon",
  },
  TWIN_TANDEM: {
    id: "coche-gemelar-tandem-linea",
    badge: "Ideal para aceras estrechas",
    title: "Cochecito Doble en Línea / Tándem (Gemelos o Hermanos)",
    subtitle:
      "Mismo ancho que un coche individual para entrar en pasillos de tiendas y ascensores.",
    features: [
      "Configuración modular para dos capazos, sillas o hermano mayor",
      "Cesta inferior extra amplia para el equipaje de dos niños",
      "Chasis reforzado con giro ágil pese a la doble carga",
    ],
    categoryType: "twins",
    queryES: "cochecito gemelar en linea tandem hermanos seguidos",
    queryUS: "tandem double stroller convertible infant toddler",
    ctaLabel: "Ver opciones en Amazon",
  },
  STROLLER_BOARD: {
    id: "patinete-cochecito-hermano",
    badge: "Para hermano mayor",
    title: "Patinete Universal para Cochecito con Asiento Desmontable",
    subtitle:
      "Se acopla al eje trasero de la mayoría de cochecitos para llevar de pie o sentado al mayor.",
    features: [
      "Brazos regulables en ancho y altura compatibles con casi todo chasis",
      "Asiento acolchado extraíble y plataforma antideslizante",
      "Ruedas giratorias suaves con buena holgura al caminar",
    ],
    categoryType: "twins",
    queryES: "patinete carro bebe universal con asiento",
    queryUS: "universal stroller board with detachable seat",
    ctaLabel: "Ver patinetes en Amazon",
  },
  FOOTMUFF: {
    id: "saco-abrigo-silla-paseo",
    badge: "Paseos en invierno",
    title: "Saco de Abrigo Universal para Silla de Paseo Impermeable",
    subtitle:
      "Interior polar o de algodón transpirable con exterior cortavientos y ojales universales.",
    features: [
      "Compatible con arneses de 3 y 5 puntos de casi cualquier silla",
      "Cremallera central o doble lateral para destapar en interiores",
      "Parte trasera antideslizante y lavable a máquina",
    ],
    categoryType: "bag",
    queryES: "saco silla paseo universal invierno impermeable polar",
    queryUS: "universal stroller footmuff winter waterproof bunting bag",
    ctaLabel: "Ver sacos en Amazon",
  },
  RAIN_COVER: {
    id: "burbuja-lluvia-universal",
    badge: "Lluvia y viento",
    title: "Burbuja y Plástico de Lluvia Universal para Cochecito",
    subtitle:
      "Protección transparente frente a lluvia, llovizna y viento con ventanas de ventilación lateral.",
    features: [
      "Material libre de PVC y ftalatos con alta transparencia",
      "Orificios laterales de ventilación para evitar condensación",
      "Ventana frontal con cremallera y bolsa de guardado compacta",
    ],
    categoryType: "bag",
    queryES: "burbuja plastico lluvia universal silla paseo capazo",
    queryUS: "universal stroller rain cover breathable window",
    ctaLabel: "Ver protectores en Amazon",
  },
  SUN_PARASOL: {
    id: "sombrilla-proteccion-uv",
    badge: "Protección UPF 50+",
    title: "Sombrilla Universal con Protección Solar UPF 50+ y Pinza",
    subtitle:
      "Brazo flexible orientable 360° para bloquear el sol directo en capazo o silla de paseo.",
    features: [
      "Tejido certificado UPF 50+ que filtra radiación UVA y UVB",
      "Abrazadera acolchada para chasis redondos u ovalados",
      "Desmontaje rápido sin quitar la pinza fija del tubo",
    ],
    categoryType: "bag",
    queryES: "sombrilla carrito bebe universal proteccion UV UPF 50",
    queryUS: "universal baby stroller sun umbrella UPF 50 clamp",
    ctaLabel: "Ver sombrillas en Amazon",
  },
  DIAPER_BACKPACK: {
    id: "bolso-cambiador-mochila",
    badge: "Organización diaria",
    title: "Mochila Bolso Cambiador con Ganchos para Carro y Térmicos",
    subtitle:
      "Espalda despejada o colgada del manillar con bolsillos isotérmicos y cambiador portátil.",
    features: [
      "Bolsillos térmicos para biberones y compartimento húmedo",
      "Tejido exterior impermeable y fácil de limpiar",
      "Incluye correas universales para colgar del manillar",
    ],
    categoryType: "bag",
    queryES: "mochila bolso carro bebe cambiador ganchos termicos",
    queryUS: "diaper bag backpack stroller straps changing pad",
    ctaLabel: "Ver bolsos en Amazon",
  },
  HANDLEBAR_ORGANIZER: {
    id: "organizador-manillar-cochecito",
    badge: "Acceso rápido",
    title: "Bolso Organizador de Manillar con Portavasos Térmicos",
    subtitle:
      "Móvil, llaves, toallitas y botella siempre a mano sin agacharse hasta la cesta inferior.",
    features: [
      "Dos portavasos aislados y bolsillo frontal para toallitas",
      "Cierre con velcro universal compatible con barra continua o doble",
      "Correa adicional para llevarlo al hombro al plegar el carro",
    ],
    categoryType: "bag",
    queryES: "bolso organizador manillar carrito bebe portavasos",
    queryUS: "universal stroller organizer cup holders zippered pocket",
    ctaLabel: "Ver organizadores en Amazon",
  },
  MOSQUITO_NET: {
    id: "mosquitera-universal-cochecito",
    badge: "Verano y campo",
    title: "Mosquitera Universal Elástica para Capazo y Silla",
    subtitle:
      "Malla fina transpirable que bloquea insectos sin reducir el paso de aire ni la visibilidad.",
    features: [
      "Borde elástico que se adapta a capazos, sillas y cunas de viaje",
      "Malla resistente lavable y ultra ligera en su bolsa",
      "Color neutro para ver al bebé con nitidez",
    ],
    categoryType: "bag",
    queryES: "mosquitera carrito bebe universal capazo silla paseo",
    queryUS: "universal baby stroller mosquito net breathable mesh",
    ctaLabel: "Ver mosquiteras en Amazon",
  },
  BREATHABLE_LINER: {
    id: "colchoneta-transpirable-verano",
    badge: "Confort térmico",
    title: "Colchoneta Transpirable 3D Antitranspiración para Silla",
    subtitle:
      "Reduce la sudoración de espalda y cabeza en verano y protege el tapizado original.",
    features: [
      "Tejido de malla 3D con cámara de aire o algodón orgánico",
      "Ranuras regulables para arneses de 3 y 5 puntos",
      "Fácil de quitar y lavar tras manchas o paseos largos",
    ],
    categoryType: "bag",
    queryES: "colchoneta silla paseo transpirable verano universal",
    queryUS: "breathable stroller seat liner summer cooling pad",
    ctaLabel: "Ver colchonetas en Amazon",
  },
  STROLLER_HOOKS: {
    id: "ganchos-mosqueton-carro",
    badge: "Extra práctico",
    title: "Set de Ganchos Mosquetón de Aluminio para Carro",
    subtitle:
      "Sujeta bolsas ligeras al manillar sin perder estabilidad (respetando siempre el límite de carga).",
    features: [
      "Correa de velcro antideslizante que no raya el manillar",
      "Mosquetón amplio fácil de abrir con una mano",
      "Útil para colgar mochilas, abrigos o bolsas de compra ligeras",
    ],
    categoryType: "bag",
    queryES: "ganchos mosqueton carrito bebe aluminio velcro",
    queryUS: "stroller hooks clips aluminum heavy duty velcro",
    ctaLabel: "Ver accesorios en Amazon",
  },
  BACKSEAT_MIRROR: {
    id: "espejo-retrovisor-bebe",
    badge: "Contramarcha segura",
    title: "Espejo Retrovisor Inastillable para Vigilar al Bebé en el Coche",
    subtitle:
      "Permite ver al bebé en silla a contramarcha desde el espejo interior sin girar la cabeza.",
    features: [
      "Superficie acrílica irrompible y gran angular convexo",
      "Doble correa de sujeción cruzada al reposacabezas trasero",
      "Rótula giratoria 360° para ajustar el ángulo exacto",
    ],
    categoryType: "carseat",
    queryES: "espejo retrovisor coche bebe contramarcha irrompible",
    queryUS: "baby car mirror rear facing shatterproof 360",
    ctaLabel: "Ver espejos en Amazon",
  },
  CARSEAT_ISIZE_360: {
    id: "silla-coche-isize-360",
    badge: "Normativa ECE R129",
    title: "Silla de Coche i-Size (R129) Giratoria 360° con ISOFIX",
    subtitle:
      "Contramarcha prolongada con giro hacia la puerta para sentar al bebé sin forzar la espalda.",
    features: [
      "Homologación europea ECE R129 (i-Size) por estatura",
      "Anclaje ISOFIX + pata de apoyo antirrotación con indicadores visuales",
      "Reductor neonatal evolutivo y protección lateral reforzada",
    ],
    categoryType: "carseat",
    queryES: "silla coche bebe i-Size R129 isofix giratoria 360 contramarcha",
    queryUS: "convertible car seat rotating 360 rear facing LATCH",
    ctaLabel: "Ver sillas i-Size en Amazon",
  },
  CARSEAT_PROTECTOR: {
    id: "protector-asiento-coche",
    badge: "Cuida la tapicería",
    title: "Protector de Asiento para Silla de Coche Compatible con ISOFIX",
    subtitle:
      "Evita marcas de presión, rozaduras y manchas en la banqueta trasera del automóvil.",
    features: [
      "Recortes inferiores para acceder libremente a los anclajes ISOFIX",
      "Material antideslizante impermeable y resistente",
      "Bolsillos frontales de malla para juguetes o toallitas",
    ],
    categoryType: "carseat",
    queryES: "protector asiento coche silla bebe compatible isofix",
    queryUS: "car seat protector mat under baby seat LATCH",
    ctaLabel: "Ver protectores en Amazon",
  },
  CAR_SUNSHADE: {
    id: "parasol-ventanilla-coche",
    badge: "Viajes en coche",
    title: "Parasol Estático para Ventanilla Trasera con Filtro UV",
    subtitle:
      "Reduce el deslumbramiento y el calor en el rostro del bebé durante trayectos soleados.",
    features: [
      "Fijación electrostática sin ventosas que se despeguen",
      "Bloqueo solar manteniendo visibilidad lateral para el conductor",
      "Incluye bolsa plegable compacta para guardar en la guantera",
    ],
    categoryType: "carseat",
    queryES: "parasol coche bebe ventanilla lateral estatico UV",
    queryUS: "car window sun shade baby UV protection cling",
    ctaLabel: "Ver parasoles en Amazon",
  },
  STROLLER_TRAVEL_BAG: {
    id: "bolsa-transporte-cochecito",
    badge: "Protección en bodega",
    title: "Bolsa Protectora para Transporte de Cochecito en Avión",
    subtitle:
      "Protege chasis, capota y ruedas de golpes, lluvia y suciedad al facturar o entregar en puerta.",
    features: [
      "Tejido resistente al desgarro y al agua con costuras reforzadas",
      "Asas acolchadas o tirantes tipo mochila para aeropuertos",
      "Etiqueta identificativa visible para equipaje especial",
    ],
    categoryType: "plane",
    queryES: "bolsa transporte silla paseo cochecito avion protector",
    queryUS: "stroller travel bag airplane gate check padded",
    ctaLabel: "Ver bolsas en Amazon",
  },
  TRAVEL_CRIB: {
    id: "cuna-viaje-plegable",
    badge: "Descanso en destino",
    title: "Cuna de Viaje Plegable Ligera con Laterales de Malla",
    subtitle:
      "Espacio seguro para dormir y jugar en hoteles o casas familiares con montaje rápido.",
    features: [
      "Laterales completos en malla ventilada para buena circulación de aire",
      "Plegado compacto con bolsa de transporte incluida",
      "Base estable y esquinas redondeadas",
    ],
    categoryType: "plane",
    queryES: "cuna de viaje plegable ligera bebe bolsa transporte",
    queryUS: "portable travel crib pack and play lightweight breathable mesh",
    ctaLabel: "Ver cunas de viaje",
  },
  FOLDABLE_BATHTUB: {
    id: "banera-plegable-portatil",
    badge: "Baño en casa o viaje",
    title: "Bañera Plegable para Bebé con Termómetro y Soporte",
    subtitle:
      "Se pliega plana tras el baño para ahorrar espacio en pisos pequeños o llevar en el maletero.",
    features: [
      "Patas antideslizantes con bloqueo de seguridad y tapón de desagüe",
      "Sensores o termómetro integrado para comprobar temperatura del agua",
      "Cojín o hamaca reductora apta para recién nacidos",
    ],
    categoryType: "baby",
    queryES: "banera plegable bebe termometro cojin recien nacido",
    queryUS: "collapsible baby bathtub foldable newborn cushion",
    ctaLabel: "Ver bañeras en Amazon",
  },
  PORTABLE_BOTTLE_WARMER: {
    id: "calentador-portatil-biberones",
    badge: "Biberones en ruta",
    title: "Calentador Portátil de Biberones por USB para Viajes y Paseos",
    subtitle:
      "Calienta agua o leche materna fuera de casa sin necesitar enchufe ni microondas.",
    features: [
      "Batería recargable USB-C y control digital de temperatura",
      "Diseño compacto que cabe en el portavasos o mochila cambiador",
      "Materiales libres de BPA y acero inoxidable higiénico",
    ],
    categoryType: "plane",
    queryES: "calentador portatil biberones bateria usb viaje",
    queryUS: "portable bottle warmer travel rechargeable USB",
    ctaLabel: "Ver calentadores en Amazon",
  },
  BABY_TRAVEL_KIT: {
    id: "kit-cuidado-higiene-viaje",
    badge: "Neceseres de viaje",
    title: "Kit de Higiene y Cuidado del Bebé con Estuche de Viaje",
    subtitle:
      "Tijeras punta roma, lima, cepillo suave, termómetro digital y aspirador nasal en un estuche.",
    features: [
      "Herramientas adaptadas al tamaño y uñas del recién nacido",
      "Estuche compacto fácil de llevar en el bolso de cabina",
      "Libre de BPA y fácil de limpiar",
    ],
    categoryType: "plane",
    queryES: "kit aseo bebe recien nacido estuche viaje termometro",
    queryUS: "baby grooming healthcare kit travel case newborn",
    ctaLabel: "Ver kits en Amazon",
  },
  PLAY_MAT_FOLDABLE: {
    id: "manta-actividades-plegable",
    badge: "Tummy time y gateo",
    title: "Alfombra de Juegos y Gateo Plegable Acolchada Impermeable",
    subtitle:
      "Superficie firme y acolchada para tiempo boca abajo, volteo y gateo seguro en casa o viaje.",
    features: [
      "Espuma XPE de alta densidad libre de tóxicos y fácil de limpiar",
      "Plegable en acordeón con bolsa para transportar",
      "Textura antideslizante reversible con ilustraciones suaves",
    ],
    categoryType: "spark",
    queryES: "alfombra gateo bebe plegable impermeable XPE",
    queryUS: "foldable baby play mat waterproof crawling XPE",
    ctaLabel: "Ver alfombras en Amazon",
  },
  BABY_CARRIER: {
    id: "mochila-portabebe-ergonomica",
    badge: "Porteo ergonómico en M",
    title: "Mochila Portabebés Ergonómica Evolutiva Transpirable",
    subtitle:
      "Alternativa manos libres al cochecito en escaleras, aeropuertos o tomas de calma.",
    features: [
      "Posición fisiológica en M que cuida caderas y espalda del bebé",
      "Cinturón lumbar ancho que reparte el peso en la cadera del adulto",
      "Panel regulable desde recién nacido hasta los 15–20 kg",
    ],
    categoryType: "baby",
    queryES: "mochila portabebe ergonomica recien nacido transpirable",
    queryUS: "ergonomic baby carrier newborn lumbar support breathable",
    ctaLabel: "Ver portabebés en Amazon",
  },
  BABY_WRAP: {
    id: "fular-elastico-portabebe",
    badge: "Primeros meses",
    title: "Fular Portabebés Elástico de Algodón Suave para Recién Nacido",
    subtitle:
      "Favorece el contacto piel con piel, regula la temperatura y calma el llanto vespertino.",
    features: [
      "Algodón transpirable con elasticidad controlada en dos sentidos",
      "Anudado previo cómodo para sacar y meter al bebé sin deshacer",
      "Apto desde el nacimiento y lavable a máquina",
    ],
    categoryType: "baby",
    queryES: "fular portabebes elastico algodon recien nacido",
    queryUS: "stretchy baby wrap carrier cotton newborn",
    ctaLabel: "Ver fulares en Amazon",
  },
  BABY_MONITOR: {
    id: "vigilabebes-camara-sin-wifi",
    badge: "Conexión privada FHSS",
    title: "Vigilabebés con Pantalla y Visión Nocturna (Sin Wi-Fi)",
    subtitle:
      "Controla las siestas en el capazo o cuna con señal directa cifrada y sensor térmico.",
    features: [
      "Transmisión privada sin depender de red Wi-Fi ni apps",
      "Visión nocturna infrarroja nítida y audio bidireccional",
      "Alarma de temperatura ambiental y modo eco VOX",
    ],
    categoryType: "shield",
    queryES: "vigilabebes camara pantalla sin wifi vision nocturna",
    queryUS: "video baby monitor no wifi night vision temperature",
    ctaLabel: "Ver vigilabebés en Amazon",
  },
  WHITE_NOISE: {
    id: "maquina-ruido-blanco-portatil",
    badge: "Sueño en paseos",
    title: "Máquina Portátil de Ruido Blanco con Gancho para Cochecito",
    subtitle:
      "Atenúa ruidos bruscos de la calle o aviones para ayudar al bebé a conciliar la siesta.",
    features: [
      "Sonidos continuos suaves (ruido blanco, lluvia, latido, shushing)",
      "Batería recargable USB y clip flexible para barra del carrito",
      "Temporizador y volumen máximo limitado para proteger el oído",
    ],
    categoryType: "spark",
    queryES: "maquina ruido blanco bebe portatil carrito recargable",
    queryUS: "portable baby white noise sound machine stroller clip",
    ctaLabel: "Ver en Amazon",
  },
  BREAST_PUMP: {
    id: "extractor-leche-portatil",
    badge: "Lactancia práctica",
    title: "Extractor de Leche Eléctrico Silencioso Libre de BPA",
    subtitle:
      "Facilita la extracción en casa o desplazamientos para mantener tomas de leche materna.",
    features: [
      "Modos de estimulación suave y extracción regulable",
      "Pocos componentes desmontables para limpieza y esterilización rápida",
      "Batería recargable y funcionamiento silencioso",
    ],
    categoryType: "baby",
    queryES: "extractor de leche electrico silencioso portatil sin BPA",
    queryUS: "portable electric breast pump quiet BPA free",
    ctaLabel: "Ver extractores en Amazon",
  },
  BATH_THERMOMETER: {
    id: "termometro-digital-bano",
    badge: "Seguridad en el baño",
    title: "Termómetro Digital Flotante para Agua de Baño y Habitación",
    subtitle:
      "Lectura rápida en pantalla LED con aviso visual si el agua supera los 38 °C.",
    features: [
      "Indicador de color para temperatura óptima del baño infantil (36–38 °C)",
      "Diseño sellado resistente al agua sin bordes cortantes",
      "Funciona también como medidor de temperatura en el dormitorio",
    ],
    categoryType: "shield",
    queryES: "termometro agua bano bebe digital flotante",
    queryUS: "digital baby bath water thermometer floating LED",
    ctaLabel: "Ver termómetros en Amazon",
  },
  CONTRAST_BOOKS: {
    id: "libros-alto-contraste-bebe",
    badge: "Estimulación visual 0-6m",
    title: "Libros de Tela de Alto Contraste Blanco y Negro para Bebé",
    subtitle:
      "Estimulan el enfoque visual en los primeros meses y se sujetan al capazo o la alfombra.",
    features: [
      "Ilustraciones blanco, negro y rojo pensadas para visión neonatal",
      "Tela suave lavable con papel crujiente sensorial y espejo seguro",
      "Cintas para atar en el capazo, cuna o durante el tummy time",
    ],
    categoryType: "spark",
    queryES: "libros tela alto contraste blanco negro bebe recien nacido",
    queryUS: "high contrast black and white baby cloth book tummy time",
    ctaLabel: "Ver libros en Amazon",
  },
  SENSORY_TOYS: {
    id: "juguetes-estimulacion-sensorial",
    badge: "Desarrollo temprano",
    title: "Set de Juguetes Sensoriales y Sonajeros de Silicona para Paseo",
    subtitle:
      "Texturas seguras para explorar con manos y boca, con anilla para fijar al cochecito.",
    features: [
      "Silicona alimentaria suave libre de BPA y ftalatos",
      "Colores y sonidos moderados que invitan a agarrar y coordinar",
      "Anilla de sujeción para evitar que caigan al suelo en la calle",
    ],
    categoryType: "spark",
    queryES: "juguetes sensoriales sonajero cochecito bebe silicona",
    queryUS: "baby sensory stroller toys silicone teether rattle",
    ctaLabel: "Ver juguetes en Amazon",
  },
  SLEEP_SACK: {
    id: "saco-dormir-algodon",
    badge: "Sueño seguro sin mantas",
    title: "Saco de Dormir para Bebé en Algodón Transpirable (TOG)",
    subtitle:
      "Mantiene una temperatura estable en capazo o cuna sin riesgo de destaparse ni cubrir la cara.",
    features: [
      "Cremallera bidireccional inferior para cambiar el pañal rápido",
      "Corte amplio en caderas que respeta el desarrollo natural",
      "Disponible en versiones ligeras de verano o acolchadas de invierno",
    ],
    categoryType: "baby",
    queryES: "saco de dormir bebe algodon TOG cremallera doble",
    queryUS: "baby sleep sack cotton wearable blanket two way zipper",
    ctaLabel: "Ver sacos en Amazon",
  },
  SAFETY_HARNESS_CLIP: {
    id: "colchoneta-reductor-capazo",
    badge: "Ergonomía neonatal",
    title: "Reductor Ergonómico y Protector Transpirable para Capazo o Silla",
    subtitle:
      "Aporta sujeción lateral suave para cabeza y tronco en los primeros paseos del recién nacido.",
    features: [
      "Soporte cervical acolchado con malla transpirable trasera",
      "Compatible con capazos, hamacas y sillas con arnés de 5 puntos",
      "Tejido suave apto para piel sensible y lavado frecuente",
    ],
    categoryType: "shield",
    queryES: "reductor silla paseo cochecito bebe transpirable recien nacido",
    queryUS: "infant stroller head body support cushion breathable",
    ctaLabel: "Ver reductores en Amazon",
  },
};

function pickUnique(items: AmazonProductRecommendation[]): [
  AmazonProductRecommendation,
  AmazonProductRecommendation,
  AmazonProductRecommendation,
] {
  const seen = new Set<string>();
  const out: AmazonProductRecommendation[] = [];
  for (const item of items) {
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
    if (out.length === 3) break;
  }
  const fallbacks = [
    BABYCOCHE_CATALOG.STROLLER_3IN1,
    BABYCOCHE_CATALOG.BUGGY_RECLINE_22KG,
    BABYCOCHE_CATALOG.DIAPER_BACKPACK,
  ];
  for (const fb of fallbacks) {
    if (out.length === 3) break;
    if (!seen.has(fb.id)) {
      seen.add(fb.id);
      out.push(fb);
    }
  }
  return [out[0], out[1], out[2]];
}

export function getContextualAmazonProducts(
  category: string,
  slug = "",
  title = ""
): [AmazonProductRecommendation, AmazonProductRecommendation, AmazonProductRecommendation] {
  const text = `${category} ${slug} ${title}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (text.includes("hermano-mayor") || text.includes("patinete")) {
    return pickUnique([
      BABYCOCHE_CATALOG.STROLLER_BOARD,
      BABYCOCHE_CATALOG.TWIN_TANDEM,
      BABYCOCHE_CATALOG.HANDLEBAR_ORGANIZER,
    ]);
  }
  if (text.includes("gemel") || text.includes("melliz") || text.includes("doble")) {
    return pickUnique([
      BABYCOCHE_CATALOG.TWIN_SIDE_BY_SIDE,
      BABYCOCHE_CATALOG.TWIN_TANDEM,
      BABYCOCHE_CATALOG.DIAPER_BACKPACK,
    ]);
  }
  if (
    text.includes("avion") ||
    text.includes("vuelo") ||
    text.includes("iberia") ||
    text.includes("ryanair") ||
    text.includes("aeromexico") ||
    text.includes("volaris") ||
    text.includes("vivaaerobus") ||
    text.includes("vueling") ||
    text.includes("cabina")
  ) {
    return pickUnique([
      BABYCOCHE_CATALOG.BUGGY_CABIN,
      BABYCOCHE_CATALOG.STROLLER_TRAVEL_BAG,
      BABYCOCHE_CATALOG.TRAVEL_CRIB,
    ]);
  }
  if (
    text.includes("espejo") ||
    text.includes("asiento") ||
    text.includes("silla-de-coche") ||
    text.includes("sillitas-de-coche") ||
    text.includes("auto") ||
    text.includes("isofix") ||
    text.includes("roadtrip")
  ) {
    return pickUnique([
      BABYCOCHE_CATALOG.CARSEAT_ISIZE_360,
      BABYCOCHE_CATALOG.BACKSEAT_MIRROR,
      BABYCOCHE_CATALOG.CAR_SUNSHADE,
    ]);
  }
  if (text.includes("baston") || text.includes("ligero")) {
    return pickUnique([
      BABYCOCHE_CATALOG.BUGGY_CABIN,
      BABYCOCHE_CATALOG.BUGGY_UMBRELLA,
      BABYCOCHE_CATALOG.HANDLEBAR_ORGANIZER,
    ]);
  }
  if (text.includes("sombrilla") || text.includes("calor") || text.includes("verano")) {
    return pickUnique([
      BABYCOCHE_CATALOG.SUN_PARASOL,
      BABYCOCHE_CATALOG.BREATHABLE_LINER,
      BABYCOCHE_CATALOG.MOSQUITO_NET,
    ]);
  }
  if (text.includes("lluvia") || text.includes("clima") || text.includes("frio") || text.includes("saco")) {
    return pickUnique([
      BABYCOCHE_CATALOG.RAIN_COVER,
      BABYCOCHE_CATALOG.FOOTMUFF,
      BABYCOCHE_CATALOG.DIAPER_BACKPACK,
    ]);
  }
  if (text.includes("moises") || text.includes("3-en-1") || text.includes("recien-nacido-en-coche")) {
    return pickUnique([
      BABYCOCHE_CATALOG.STROLLER_3IN1,
      BABYCOCHE_CATALOG.SAFETY_HARNESS_CLIP,
      BABYCOCHE_CATALOG.RAIN_COVER,
    ]);
  }
  if (
    text.includes("tren") ||
    text.includes("ave") ||
    text.includes("bus") ||
    text.includes("taxi") ||
    text.includes("viajar")
  ) {
    return pickUnique([
      BABYCOCHE_CATALOG.BUGGY_CABIN,
      BABYCOCHE_CATALOG.BABY_CARRIER,
      BABYCOCHE_CATALOG.BABY_TRAVEL_KIT,
    ]);
  }
  if (text.includes("sueno") || text.includes("dormid") || text.includes("sobresalt") || text.includes("nocturn")) {
    return pickUnique([
      BABYCOCHE_CATALOG.SLEEP_SACK,
      BABYCOCHE_CATALOG.WHITE_NOISE,
      BABYCOCHE_CATALOG.BABY_MONITOR,
    ]);
  }
  if (
    text.includes("color") ||
    text.includes("vision") ||
    text.includes("rostro") ||
    text.includes("sonido") ||
    text.includes("musica") ||
    text.includes("estimulacion")
  ) {
    return pickUnique([
      BABYCOCHE_CATALOG.CONTRAST_BOOKS,
      BABYCOCHE_CATALOG.SENSORY_TOYS,
      BABYCOCHE_CATALOG.PLAY_MAT_FOLDABLE,
    ]);
  }
  if (text.includes("gateo") || text.includes("tacto") || text.includes("jugar")) {
    return pickUnique([
      BABYCOCHE_CATALOG.PLAY_MAT_FOLDABLE,
      BABYCOCHE_CATALOG.SENSORY_TOYS,
      BABYCOCHE_CATALOG.CONTRAST_BOOKS,
    ]);
  }
  if (text.includes("alimenta") || text.includes("lactan") || text.includes("formula") || text.includes("snack")) {
    return pickUnique([
      BABYCOCHE_CATALOG.BREAST_PUMP,
      BABYCOCHE_CATALOG.PORTABLE_BOTTLE_WARMER,
      BABYCOCHE_CATALOG.DIAPER_BACKPACK,
    ]);
  }
  if (text.includes("piel") || text.includes("desapego") || text.includes("llanto") || text.includes("tranquilo")) {
    return pickUnique([
      BABYCOCHE_CATALOG.BABY_WRAP,
      BABYCOCHE_CATALOG.BABY_CARRIER,
      BABYCOCHE_CATALOG.WHITE_NOISE,
    ]);
  }
  if (text.includes("bano") || text.includes("banera") || text.includes("panal") || text.includes("higiene")) {
    return pickUnique([
      BABYCOCHE_CATALOG.FOLDABLE_BATHTUB,
      BABYCOCHE_CATALOG.BATH_THERMOMETER,
      BABYCOCHE_CATALOG.BABY_TRAVEL_KIT,
    ]);
  }

  switch (category) {
    case "coches-de-bebe":
      return pickUnique([
        BABYCOCHE_CATALOG.STROLLER_3IN1,
        BABYCOCHE_CATALOG.STROLLER_2IN1_URBAN,
        BABYCOCHE_CATALOG.RAIN_COVER,
      ]);
    case "sillas-de-paseo":
      return pickUnique([
        BABYCOCHE_CATALOG.BUGGY_CABIN,
        BABYCOCHE_CATALOG.BUGGY_RECLINE_22KG,
        BABYCOCHE_CATALOG.SUN_PARASOL,
      ]);
    case "resenas":
      return pickUnique([
        BABYCOCHE_CATALOG.STROLLER_3IN1,
        BABYCOCHE_CATALOG.BUGGY_CABIN,
        BABYCOCHE_CATALOG.BUGGY_RECLINE_22KG,
      ]);
    case "comparativas":
      return pickUnique([
        BABYCOCHE_CATALOG.STROLLER_2IN1_URBAN,
        BABYCOCHE_CATALOG.BUGGY_RECLINE_22KG,
        BABYCOCHE_CATALOG.TWIN_SIDE_BY_SIDE,
      ]);
    case "gemelos":
      return pickUnique([
        BABYCOCHE_CATALOG.TWIN_SIDE_BY_SIDE,
        BABYCOCHE_CATALOG.TWIN_TANDEM,
        BABYCOCHE_CATALOG.DIAPER_BACKPACK,
      ]);
    case "accesorios":
      return pickUnique([
        BABYCOCHE_CATALOG.FOOTMUFF,
        BABYCOCHE_CATALOG.RAIN_COVER,
        BABYCOCHE_CATALOG.HANDLEBAR_ORGANIZER,
      ]);
    case "seguridad-y-normativa":
      return pickUnique([
        BABYCOCHE_CATALOG.CARSEAT_ISIZE_360,
        BABYCOCHE_CATALOG.SAFETY_HARNESS_CLIP,
        BABYCOCHE_CATALOG.BACKSEAT_MIRROR,
      ]);
    case "sillas-de-coche":
      return pickUnique([
        BABYCOCHE_CATALOG.CARSEAT_ISIZE_360,
        BABYCOCHE_CATALOG.BACKSEAT_MIRROR,
        BABYCOCHE_CATALOG.CARSEAT_PROTECTOR,
      ]);
    case "viajar":
      return pickUnique([
        BABYCOCHE_CATALOG.BUGGY_CABIN,
        BABYCOCHE_CATALOG.STROLLER_TRAVEL_BAG,
        BABYCOCHE_CATALOG.TRAVEL_CRIB,
      ]);
    case "recien-nacido":
      return pickUnique([
        BABYCOCHE_CATALOG.BABY_CARRIER,
        BABYCOCHE_CATALOG.BABY_MONITOR,
        BABYCOCHE_CATALOG.SLEEP_SACK,
      ]);
    default:
      return pickUnique([
        BABYCOCHE_CATALOG.STROLLER_2IN1_URBAN,
        BABYCOCHE_CATALOG.CONTRAST_BOOKS,
        BABYCOCHE_CATALOG.BABY_CARRIER,
      ]);
  }
}

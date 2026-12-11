import type { Metadata } from "next";
import Link from "next/link";
import SimplePage from "@/components/SimplePage";
import { OWNER_EMAIL, OWNER_LOCATION, OWNER_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Metodología editorial y criterios de seguridad | BabyCoche" },
  description:
    "Cómo analizamos cochecitos, sillas de paseo y sillas de coche en BabyCoche: normativas EN 1888-1/2, ECE R129 i-Size, FMVSS 213, ergonomía neonatal y política editorial.",
  alternates: { canonical: `${SITE_URL}/metodologia-editorial/` },
};

export default function MetodologiaEditorialPage() {
  return (
    <SimplePage
      title="Metodología editorial"
      crumb="Metodología editorial"
      href="/metodologia-editorial/"
      intro="Los criterios técnicos, normativos y éticos que rigen todas las guías, comparativas y herramientas de babycoche.com."
    >
      <h2>1. Quién edita y supervisa el sitio</h2>
      <p>
        <strong>babycoche.com</strong> es una publicación especializada en movilidad infantil y
        equipamiento de paseo titularidad de <strong>{OWNER_NAME}</strong>, domiciliado en{" "}
        <strong>{OWNER_LOCATION}</strong>. Si necesitas proponer una corrección o aportar
        documentación técnica de un fabricante, puedes escribir a{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
      </p>

      <h2>2. Normativas y criterios técnicos verificables</h2>
      <p>
        Para que una guía o comparativa sea útil de verdad a madres y padres, evaluamos los
        productos en función de estándares técnicos contrastables en fichas oficiales y manuales:
      </p>
      <ul>
        <li>
          <strong>Normativa europea de cochecitos (EN 1888-1 y EN 1888-2):</strong> comprobamos si
          el cochecito está homologado hasta 15 kg (EN 1888-1) o hasta 22 kg (EN 1888-2), así como
          su estabilidad ante vuelco, sistemas de bloqueo en el plegado y eficacia de los frenos.
        </li>
        <li>
          <strong>Ergonomía neonatal (reclinado ≥ 175°):</strong> para recién nacidos (0–6 meses)
          priorizamos capazos planos o asientos homologados desde el nacimiento con reclinado
          prácticamente horizontal (175°–180°) que respeten la vía aérea y la postura fisiológica
          de la columna.
        </li>
        <li>
          <strong>Sujeción y seguridad diaria:</strong> valoramos arneses de 5 puntos bien
          ajustables, barra delantera desmontable, ventilación en capota y protección solar UPF
          50+.
        </li>
        <li>
          <strong>Retención infantil en automóvil (ECE R129 i-Size, R44/04 y FMVSS 213):</strong>{" "}
          en nuestras guías y en la{" "}
          <Link href="/herramientas/calculadora-etapas-capazo-silla/">
            calculadora de etapas
          </Link>{" "}
          tomamos como referencia la normativa vigente ECE R129 (i-Size) por estatura, la
          instalación ISOFIX con pata de apoyo o Top Tether, y el viaje obligatorio a contramarcha
          hasta los 15 meses cumplidos y más de 76 cm (con recomendación de prolongarlo hasta los
          105 cm siempre que el sistema lo permita). Para mercados americanos mencionamos también el
          estándar estadounidense FMVSS 213 cuando aplica a modelos vendidos en el continente.
        </li>
      </ul>

      <h2>3. Cómo comparamos modelos sin valoraciones inventadas</h2>
      <p>
        En BabyCoche <strong>no publicamos puntuaciones con estrellas inventadas ni reseñas
        patrocinadas</strong>. Cuando comparamos modelos mostramos dimensiones plegadas reales,
        peso declarado del chasis, límites de carga, puntos fuertes, limitaciones concretas y para
        qué perfil de familia encaja cada opción (ciudad, terreno irregular, maletero compacto o
        viajes en avión).
      </p>

      <h2>4. Política de actualización</h2>
      <p>
        Cada guía muestra su fecha de actualización. Revisamos periódicamente los artículos de
        comparativas y las políticas de equipaje infantil de aerolíneas para reflejar cambios de
        normativa o retirada de modelos antiguos.
      </p>

      <h2>5. Descargo informativo sobre salud infantil (YMYL)</h2>
      <p>
        Los contenidos sobre desarrollo del bebé, sueño, alimentación, lactancia o cuidados del
        recién nacido tienen carácter estrictamente divulgativo. En ningún caso constituyen
        diagnóstico médico ni sustituyen la valoración de un pediatra o profesional sanitario
        cualificado.
      </p>

      <h2>6. Transparencia comercial</h2>
      <p>
        Las recomendaciones no se venden a marcas. Nos financiamos mediante Google AdSense y
        enlaces de afiliado de Amazon tal como detallamos en el{" "}
        <Link href="/aviso-de-afiliados/">Aviso de afiliados</Link>.
      </p>
    </SimplePage>
  );
}

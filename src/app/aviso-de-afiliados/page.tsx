import type { Metadata } from "next";
import Link from "next/link";
import SimplePage from "@/components/SimplePage";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  OWNER_EMAIL,
  OWNER_LOCATION,
  OWNER_NAME,
  SITE_URL,
} from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Aviso de afiliados | BabyCoche" },
  description:
    "Transparencia sobre nuestra participación en el Programa de Afiliados de Amazon (Amazon.es y Amazon.com) y cómo financia babycoche.com.",
  alternates: { canonical: `${SITE_URL}/aviso-de-afiliados/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <SimplePage
      title="Aviso de afiliados"
      crumb="Aviso de afiliados"
      href="/aviso-de-afiliados/"
      intro="Transparencia total sobre cómo funcionan los enlaces a Amazon en babycoche.com."
    >
      <h2>Divulgación oficial de Amazon Associates</h2>
      <p>
        <strong>babycoche.com</strong> es un sitio web propiedad de{" "}
        <strong>{OWNER_NAME}</strong>, domiciliado en <strong>{OWNER_LOCATION}</strong> (contacto:{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>).
      </p>
      <p>
        Este sitio participa en el Programa de Afiliados de Amazon EU y Amazon Services LLC, un
        programa de publicidad para afiliados diseñado para ofrecer a los sitios web un modo de
        obtener comisiones por publicidad mediante la inclusión de enlaces a Amazon.es y
        Amazon.com.
      </p>
      <blockquote>
        <p>
          <strong>
            “Como afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los
            requisitos aplicables.”
          </strong>
        </p>
      </blockquote>

      <h2>Identificadores utilizados y detección regional</h2>
      <ul>
        <li>
          <strong>Amazon.es (España y Europa):</strong> etiqueta de afiliado{" "}
          <code>{AMAZON_TAG_ES}</code>.
        </li>
        <li>
          <strong>Amazon.com (Estados Unidos y Latinoamérica):</strong> etiqueta de afiliado{" "}
          <code>{AMAZON_TAG_US}</code>.
        </li>
      </ul>
      <p>
        La detección de tienda se realiza en el navegador según tu zona horaria o idioma, y
        siempre puedes cambiar manualmente entre <strong>Amazon.es</strong> y{" "}
        <strong>Amazon.com</strong> en nuestros bloques de recomendación.
      </p>

      <h2>¿Tiene algún coste adicional para ti?</h2>
      <p>
        No. El precio del producto en Amazon es exactamente el mismo que verías accediendo por tu
        cuenta. La comisión proviene del margen comercial de Amazon y nos permite mantener las
        guías y las <Link href="/herramientas/">herramientas gratuitas</Link> sin cuotas ni
        muros de pago.
      </p>

      <h2>Independencia editorial</h2>
      <p>
        La presencia de enlaces de afiliado nunca condiciona los criterios técnicos ni las
        advertencias de seguridad de nuestras guías. Consulta los detalles completos en nuestra{" "}
        <Link href="/metodologia-editorial/">Metodología editorial</Link>.
      </p>
    </SimplePage>
  );
}

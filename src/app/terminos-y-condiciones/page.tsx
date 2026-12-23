import type { Metadata } from "next";
import Link from "next/link";
import SimplePage from "@/components/SimplePage";
import { OWNER_EMAIL, OWNER_LOCATION, OWNER_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Términos y condiciones de uso | BabyCoche" },
  description:
    "Condiciones generales de uso de los contenidos y herramientas interactivas de babycoche.com, propiedad de Carlos Eden Lingan Borja.",
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosCondicionesPage() {
  return (
    <SimplePage
      title="Términos y condiciones"
      crumb="Términos y condiciones"
      href="/terminos-y-condiciones/"
      intro="Reglas aplicables al uso del sitio web, sus calculadoras interactivas y el contenido informativo."
    >
      <h2>1. Titularidad y aceptación</h2>
      <p>
        El sitio web <strong>babycoche.com</strong> pertenece a <strong>{OWNER_NAME}</strong>,
        domiciliado en <strong>{OWNER_LOCATION}</strong> (correo:{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>). Al acceder al sitio o emplear sus
        herramientas aceptas estos Términos y condiciones.
      </p>

      <h2>2. Uso de calculadoras y comparadores</h2>
      <p>
        Las herramientas de BabyCoche (selector de cochecito, calculadora de etapas capazo-silla e
        i-Size, comprobador de maletero y tabla de aerolíneas) ofrecen estimaciones orientativas
        basadas en estándares generales de puericultura y fuentes públicas. Antes de adquirir un
        producto o embarcar en un vuelo, debes verificar las especificaciones exactas en la web
        oficial del fabricante o aerolínea correspondiente.
      </p>

      <h2>3. Carácter informativo y no médico</h2>
      <p>
        Ningún artículo, respuesta del asistente virtual o tabla comparativa constituye diagnóstico
        médico ni asesoramiento pediátrico individualizado. Ante cualquier duda sobre la salud,
        postura o descanso de tu bebé, acude siempre a tu pediatra.
      </p>

      <h2>4. Enlaces comerciales y precios</h2>
      <p>
        BabyCoche no vende productos directamente ni gestiona pedidos, envíos ni devoluciones. Las
        compras realizadas a través de botones de Amazon se formalizan en Amazon.es o Amazon.com
        bajo sus propias condiciones y precios actualizados en tiempo real en la plataforma de
        destino. Consulta también nuestro{" "}
        <Link href="/aviso-de-afiliados/">Aviso de afiliados</Link>.
      </p>

      <h2>5. Modificaciones y contacto</h2>
      <p>
        El titular se reserva la facultad de actualizar el contenido, herramientas y estos
        términos para mantener la precisión técnica o adecuarse a cambios normativos. Si detectas
        cualquier dato desactualizado, puedes escribirnos a{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}

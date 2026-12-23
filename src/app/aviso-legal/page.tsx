import type { Metadata } from "next";
import Link from "next/link";
import SimplePage from "@/components/SimplePage";
import { OWNER_EMAIL, OWNER_LOCATION, OWNER_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Aviso legal | BabyCoche" },
  description:
    "Aviso legal e información identificativa de babycoche.com, titularidad de Carlos Eden Lingan Borja (Lima, Perú).",
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <SimplePage
      title="Aviso legal"
      crumb="Aviso legal"
      href="/aviso-legal/"
      intro="Información identificativa del titular de babycoche.com y condiciones generales de acceso."
    >
      <h2>1. Datos identificativos del titular</h2>
      <p>
        En cumplimiento de las obligaciones de transparencia e información general, se comunica
        que el sitio web <strong>https://babycoche.com/</strong> pertenece a{" "}
        <strong>{OWNER_NAME}</strong>, con domicilio en <strong>{OWNER_LOCATION}</strong>.
      </p>
      <ul>
        <li>
          <strong>Titular y responsable:</strong> {OWNER_NAME}
        </li>
        <li>
          <strong>Domicilio:</strong> {OWNER_LOCATION}
        </li>
        <li>
          <strong>Correo electrónico de contacto:</strong>{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>
        </li>
        <li>
          <strong>Actividad del sitio web:</strong> publicación de guías informativas,
          herramientas de comparación de movilidad infantil, exhibición de publicidad mediante
          Google AdSense y recomendación de productos mediante enlaces de afiliado de Amazon.
        </li>
      </ul>

      <h2>2. Condiciones de uso</h2>
      <p>
        El acceso y navegación por babycoche.com atribuye la condición de usuario e implica la
        aceptación de este Aviso Legal, de los{" "}
        <Link href="/terminos-y-condiciones/">Términos y condiciones</Link> y de la{" "}
        <Link href="/privacy-policy/">Política de privacidad</Link>.
      </p>
      <p>
        El usuario se compromete a hacer un uso lícito del sitio y de sus herramientas, evitando
        cualquier actuación que pueda dañar, sobrecargar o impedir el funcionamiento normal de la
        plataforma.
      </p>

      <h2>3. Propiedad intelectual</h2>
      <p>
        Los textos, guías editoriales, comparativas, código fuente, diseño gráfico, logotipo e
        iconografía propios de babycoche.com están protegidos por la normativa de propiedad
        intelectual aplicable. Queda prohibida su reproducción comercial, distribución o
        transformación total o parcial sin autorización previa de {OWNER_NAME}. Las marcas de
        fabricantes, aerolíneas o comercios mencionadas en el sitio pertenecen a sus respectivos
        titulares y se citan exclusivamente con fines informativos o comparativos.
      </p>

      <h2>4. Enlaces externos y afiliación</h2>
      <p>
        Este sitio incluye enlaces hacia plataformas de terceros (especialmente Amazon.es y
        Amazon.com, así como webs oficiales de aerolíneas y organismos de seguridad). Cuando
        accedes a una web externa o completas una compra en Amazon, la operación se rige por las
        condiciones, precios y políticas de dicho tercero. Puedes consultar los detalles en
        nuestro <Link href="/aviso-de-afiliados/">Aviso de afiliados</Link>.
      </p>

      <h2>5. Exclusión de responsabilidad</h2>
      <p>
        Los contenidos publicados en babycoche.com tienen carácter divulgativo y orientativo sobre
        puericultura, cochecitos, retención infantil y viajes con bebé. No sustituyen la lectura
        del manual oficial de cada fabricante ni el consejo individualizado de un profesional
        sanitario o pediatra.
      </p>
    </SimplePage>
  );
}

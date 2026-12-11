import type { Metadata } from "next";
import Link from "next/link";
import SimplePage from "@/components/SimplePage";
import { OWNER_EMAIL, OWNER_LOCATION, OWNER_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Política de cookies | BabyCoche" },
  description:
    "Información sobre el uso de cookies técnicas, de análisis (Google Analytics), publicidad (Google AdSense) y afiliación (Amazon) en babycoche.com.",
  alternates: { canonical: `${SITE_URL}/politica-de-cookies/` },
};

export default function PoliticaCookiesPage() {
  return (
    <SimplePage
      title="Política de cookies"
      crumb="Política de cookies"
      href="/politica-de-cookies/"
      intro="Qué cookies y almacenamiento local utiliza babycoche.com y cómo puedes configurarlos o bloquearlos."
    >
      <h2>1. Responsable</h2>
      <p>
        El sitio web <strong>babycoche.com</strong> es titularidad de{" "}
        <strong>{OWNER_NAME}</strong>, domiciliado en <strong>{OWNER_LOCATION}</strong>, con
        correo de contacto <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
      </p>

      <h2>2. ¿Qué es una cookie y qué tecnologías utilizamos?</h2>
      <p>
        Una cookie es un pequeño archivo de texto que el navegador guarda al visitar una página
        web. Además, ciertas herramientas interactivas (como el asistente virtual) utilizan el
        almacenamiento local del navegador (<code>localStorage</code>) para conservar tu sesión de
        chat en tu propio dispositivo.
      </p>

      <h2>3. Tipos de cookies utilizadas en este sitio</h2>
      <ul>
        <li>
          <strong>Cookies técnicas y de funcionamiento:</strong> necesarias para la navegación,
          seguridad y entrega correcta del sitio web.
        </li>
        <li>
          <strong>Almacenamiento local del asistente virtual:</strong> las claves{" "}
          <code>bc_chat_visitor_v1</code>, <code>bc_chat_session_v1</code> y{" "}
          <code>bc_chat_messages_v1</code> recuerdan el hilo de tu conversación cuando vuelves a
          abrir el chat; puedes borrarlas vaciando los datos del sitio en tu navegador.
        </li>
        <li>
          <strong>Cookies de análisis (Google Analytics):</strong> nos permiten conocer páginas más
          consultadas y mejorar la organización del contenido de forma estadística.
        </li>
        <li>
          <strong>Cookies publicitarias (Google AdSense):</strong> Google utiliza cookies para
          mostrar anuncios relevantes, limitar repeticiones y medir el rendimiento publicitario.
        </li>
        <li>
          <strong>Cookies de terceros de afiliación (Amazon):</strong> al pulsar en enlaces hacia
          Amazon.es o Amazon.com, Amazon instala cookies propias en su dominio para registrar la
          procedencia de la visita.
        </li>
      </ul>

      <h2>4. Cómo gestionar o desactivar las cookies</h2>
      <p>
        Puedes restringir, bloquear o borrar las cookies de babycoche.com o de cualquier otro
        sitio web desde los ajustes de privacidad de tu navegador (Chrome, Safari, Firefox o
        Edge). Ten en cuenta que bloquear determinadas cookies de terceros no impide leer las
        guías ni utilizar nuestras calculadoras gratuitas.
      </p>
      <p>
        Para ampliar información sobre el tratamiento de datos consulta nuestra{" "}
        <Link href="/privacy-policy/">Política de privacidad</Link>.
      </p>
    </SimplePage>
  );
}

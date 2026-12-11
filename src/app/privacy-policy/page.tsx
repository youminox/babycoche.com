import type { Metadata } from "next";
import Link from "next/link";
import SimplePage from "@/components/SimplePage";
import { OWNER_EMAIL, OWNER_LOCATION, OWNER_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Política de privacidad | BabyCoche" },
  description:
    "Política de privacidad de babycoche.com: tratamiento de datos, Google Analytics, Google AdSense, Amazon Associates, registros del chat en Supabase y derechos RGPD/LOPDGDD.",
  alternates: { canonical: `${SITE_URL}/privacy-policy/` },
};

export default function PrivacyPolicyPage() {
  return (
    <SimplePage
      title="Política de privacidad"
      crumb="Política de privacidad"
      href="/privacy-policy/"
      intro="Cómo tratamos los datos técnicos, cookies, analítica, publicidad y consultas del asistente virtual en babycoche.com."
    >
      <h2>1. Responsable del tratamiento</h2>
      <p>
        El responsable del tratamiento de este sitio web es <strong>{OWNER_NAME}</strong>, con
        domicilio en <strong>{OWNER_LOCATION}</strong> y correo electrónico{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
      </p>

      <h2>2. Datos que se recopilan y finalidad</h2>
      <p>
        babycoche.com no dispone de registro de usuarios ni solicita datos bancarios. Únicamente
        pueden tratarse los siguientes datos técnicos o de comunicación según tu interacción con
        el sitio:
      </p>
      <ul>
        <li>
          <strong>Comunicaciones directas por correo electrónico:</strong> si escribes a{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>, trataremos tu dirección y el
          contenido del mensaje para responder a tu consulta.
        </li>
        <li>
          <strong>Asistente virtual (registros en Supabase):</strong> cuando utilizas de forma
          voluntaria el Asistente BabyCoche, el mensaje enviado, la URL de origen, un identificador
          anónimo de sesión/visitante almacenado en el navegador (<code>localStorage</code>) y
          las guías recomendadas sobre las que haces clic se guardan en infraestructura alojada en
          Supabase para generar la respuesta de IA, mantener el historial de la conversación y
          mejorar la calidad editorial del sitio. No introduzcas datos personales sensibles ni
          información clínica identificativa en el chat.
        </li>
        <li>
          <strong>Analítica web (Google Analytics 4):</strong> utilizamos Google Analytics
          (propiedad <code>G-8H28FJN4K2</code>) para medir audiencia agregada, páginas visitadas
          y rendimiento técnico del sitio mediante cookies o identificadores técnicos.
        </li>
        <li>
          <strong>Publicidad personalizada y contextual (Google AdSense):</strong> este sitio
          muestra anuncios automáticos servidos por Google AdSense (<code>ca-pub-1070738569472471</code>).
          Google y sus proveedores asociados pueden emplear cookies (como la cookie de publicidad
          de Google) para mostrar anuncios basados en visitas anteriores a este u otros sitios web.
          Puedes gestionar tus preferencias desde la{" "}
          <a
            href="https://adssettings.google.com/"
            target="_blank"
            rel="noopener noreferrer nofollow"
          >
            Configuración de anuncios de Google
          </a>
          .
        </li>
        <li>
          <strong>Programa de Afiliados de Amazon (Amazon Associates):</strong> los enlaces a
          Amazon.es y Amazon.com incluyen etiquetas de afiliación. Al hacer clic, Amazon puede
          utilizar sus propias cookies para atribuir la referencia comercial conforme a su política
          de privacidad.
        </li>
      </ul>

      <h2>3. Base jurídica y conservación</h2>
      <p>
        La base jurídica del tratamiento es el interés legítimo en el funcionamiento técnico y
        seguridad de la web, el consentimiento del usuario para cookies analíticas y publicitarias
        cuando corresponda, y el consentimiento expreso al iniciar una consulta por correo o en el
        asistente virtual. Los datos se conservan únicamente durante el tiempo necesario para
        atender la finalidad descrita o cumplir obligaciones legales.
      </p>

      <h2>4. Derechos del usuario (RGPD y LOPDGDD)</h2>
      <p>
        De conformidad con el Reglamento (UE) 2016/679 (RGPD), la Ley Orgánica 3/2018 de
        Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD) y la
        normativa peruana de protección de datos personales (Ley N.º 29733), puedes ejercer en
        cualquier momento tus derechos de acceso, rectificación, supresión, oposición, limitación
        del tratamiento y portabilidad enviando una solicitud a{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
      </p>

      <h2>5. Más información sobre cookies</h2>
      <p>
        Puedes consultar el detalle técnico de las cookies propias y de terceros, así como la
        forma de desactivarlas en tu navegador, en nuestra{" "}
        <Link href="/politica-de-cookies/">Política de cookies</Link>.
      </p>
    </SimplePage>
  );
}

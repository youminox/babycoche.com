import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { getWpPageDoc } from "@/lib/content";
import { OWNER_EMAIL, OWNER_LOCATION, OWNER_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "¡Hola! ¿Hablamos? Sobre Carlos Eden Lingan Borja | BabyCoche" },
  description:
    "Conoce al titular y fundador de babycoche.com, Carlos Eden Lingan Borja (Lima, Perú), y cómo contactar con el equipo editorial.",
  alternates: { canonical: `${SITE_URL}/hola-hablamos/` },
};

export default function HolaHablamosPage() {
  const pageDoc = getWpPageDoc("wp-hola-hablamos.json");

  return (
    <SimplePage
      title={pageDoc?.title || "¡Hola! ¿Hablamos?"}
      crumb="¡Hola! ¿Hablamos?"
      href="/hola-hablamos/"
      intro={`Proyecto editorial sobre movilidad infantil y coches de bebé titularidad de ${OWNER_NAME}, domiciliado en ${OWNER_LOCATION}.`}
    >
      <figure style={{ margin: "0 0 1.5rem", display: "flex", gap: "1rem", alignItems: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/img/charlie-lingan.webp"
          alt="Carlos Eden Lingan Borja, fundador de BabyCoche"
          width={160}
          height={160}
          loading="lazy"
          style={{ borderRadius: "50%", width: 160, height: 160, objectFit: "cover" }}
        />
        <figcaption>
          <strong>{OWNER_NAME}</strong>
          <br />
          Fundador y responsable editorial de BabyCoche · {OWNER_LOCATION}
        </figcaption>
      </figure>
      {pageDoc?.html ? (
        <div dangerouslySetInnerHTML={{ __html: pageDoc.html }} />
      ) : (
        <p>
          BabyCoche es una guía especializada en coches de bebé, sillas de paseo, cochecitos
          gemelares y viajes con bebés.
        </p>
      )}

      <h2>Contacto directo</h2>
      <p>
        Si deseas enviar una consulta editorial, sugerir una actualización técnica o comunicarte
        con el titular del sitio web (<strong>{OWNER_NAME}</strong>, domiciliado en{" "}
        <strong>{OWNER_LOCATION}</strong>), escribe directamente a{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}

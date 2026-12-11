# babycoche.com — Arquitectura técnica (contrato de datos y rutas)

Sitio Next.js 16 (App Router) + React 19 + Tailwind v4, SSG en Vercel, `trailingSlash: true`, 100 % en español.

## Propiedad de carpetas
| Carpeta | Contenido | Generado por |
|---|---|---|
| `content/wp/*.json` | 360 posts migrados (vivos) | `scripts/parse-wp-xml.mjs` |
| `content/pages/wp-*.json` | Páginas WordPress originales | `scripts/parse-wp-xml.mjs` |
| `content/new/*.json` | Artículos nuevos (Etapa 2) | pipeline de redacción |
| `data/articles-index.json` | Índice ligero sin HTML | `scripts/build-index.mjs` (prebuild) |
| `data/related.json` | `{ "/cat/slug/": ["/cat/otro/", ...] }` | `scripts/build-index.mjs` |
| `data/categories.json` | Silos/categorías | manual |
| `data/redirects.json` | 301 de higiene (clones, familias, adjuntos) | `scripts/parse-wp-xml.mjs` |
| `data/wp-id-map.json` | `{ wpId: "/ruta/" }` para `?p=` | `scripts/parse-wp-xml.mjs` |
| `data/wp-migrated-urls.json` | Inventario 1:1 de URLs WordPress | `scripts/parse-wp-xml.mjs` |
| `data/seo-plan.json` | Plan de expansión (JSONL) | `scripts/build-seo-plan.mjs` |
| `public/img/articulos/*.webp` | 20 imágenes generadas (< 100 KB) | `scripts/generate-image.mjs` |

## Esquema de artículo (`content/wp|new/<slug>.json`)
```jsonc
{
  "source": "wp" | "new",
  "type": "legacy" | "informational" | "transactional",
  "status": "published",            // solo nuevos; ausente en wp
  "slug": "mejores-coches-de-bebe-3-en-1",
  "category": "coches-de-bebe",     // ver data/categories.json
  "path": "/coches-de-bebe/mejores-coches-de-bebe-3-en-1/",
  "title": "H1",
  "seoTitle": "50-60 caracteres",
  "metaDescription": "140-155 caracteres",
  "primaryKeyword": "string",       // nuevos
  "datePublished": "ISO", "dateModified": "ISO",
  "image": { "src": "/img/articulos/slug.webp", "alt": "español", "width": 1200, "height": 675 } | null,
  "quickAnswer": "40-60 palabras (Veredicto rápido)",   // nuevos
  "keyPoints": ["3-5 puntos clave"],                       // nuevos
  "comparison": { "columns": ["Modelo","Peso", "..."], "rows": [["..."]] },  // transaccionales
  "products": [{
    "name": "Cybex Balios S Lux", "badge": "Mejor calidad-precio",
    "query": "Cybex Balios S Lux",                 // búsqueda Amazon (siempre)
    "asinES": "B0...", "asinUS": "B0...",          // opcionales, solo si verificados
    "specs": { "Peso": "11,7 kg", "Plegado": "...", "Peso máximo": "22 kg", "Normativa": "EN 1888" },
    "idealFor": "...", "summary": "...", "pros": ["..."], "cons": ["..."]
  }],
  "html": "<h2 id=\"...\">...</h2><p>...</p>",       // cuerpo limpio: h2/h3 con id, p, ul/ol, table, strong, em, a, aside.related-inline
  "toc": [{ "id": "...", "text": "..." }],
  "faqs": [{ "q": "...", "a": "..." }],
  "sources": [{ "label": "...", "url": "..." }],
  "words": 1234,
  "indexable": true
}
```
Los posts `legacy` no tienen `quickAnswer/keyPoints/faqs`: la plantilla genera "Puntos clave" desde los primeros H2 del `toc` y usa `metaDescription` como resumen. `image` es siempre `null` en legacy (las miniaturas de WordPress eran de YouTube de terceros y no se republican).

## Rutas
| Ruta | Archivo | Notas |
|---|---|---|
| `/` | `src/app/page.tsx` | Home |
| `/[categoria]/[slug]/` | `src/app/[categoria]/[slug]/page.tsx` | `generateStaticParams` desde el índice, `dynamicParams = false` |
| `/category/[cat]/` y `/category/[cat]/page/[n]/` | `src/app/category/...` | Hub del silo, 10 por página (paridad con WordPress), paginación numerada completa |
| `/author/babycoche-com/` (+ `/page/[n]/`) | `src/app/author/...` | Equipo editorial (E-E-A-T) + listado |
| `/herramientas/` + 4 herramientas | `src/app/herramientas/...` | Componentes cliente ligeros |
| `/aviso-legal/`, `/privacy-policy/`, `/politica-de-cookies/`, `/hola-hablamos/` | rutas heredadas | 200 en su ruta exacta |
| `/terminos-y-condiciones/`, `/aviso-de-afiliados/`, `/metodologia-editorial/` | nuevas | |
| `/feed/` | `src/app/feed/route.ts` | RSS 2.0 |
| `/sitemap-index.xml`, `/sitemaps/*.xml` | route handlers | sitemaps divididos (≤ 500 URLs) |
| `/robots.txt` | `src/app/robots.ts` | |
| `?p=`, `?page_id=`, `?cat=`, `?attachment_id=` | `src/proxy.ts` | 301 vía `data/wp-id-map.json` |

## Monetización
- AdSense Auto Ads únicamente: `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1070738569472471" crossorigin="anonymous">` en `<head>` + `<meta name="google-adsense-account">`. Sin contenedores manuales, sin `min-height`, sin etiquetas "Publicidad".
- `public/ads.txt`: `google.com, pub-1070738569472471, DIRECT, f08c47fec0942fa0`
- Amazon: España → `amazon.es` + `charlielingan-21`; resto → `amazon.com` + `charlielingan-20`. Detección cliente por zona horaria (patrón viniloretro). `rel="nofollow sponsored noopener"`, `target="_blank"`.

## Chat
Supabase `ehwjvuhbimqakvzqbvvg`, Edge Function `babycoche-chat`, tablas `babycoche_chat_*` + `babycoche_articles`. Modelo por defecto `gpt-4o-mini`. Dashboard: charlielingan.com → sección "babycoche.com".

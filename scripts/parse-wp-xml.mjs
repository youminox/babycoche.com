#!/usr/bin/env node
// ETAPA 1 · Migración quirúrgica del XML de WordPress de babycoche.com
// - Localiza automáticamente el export .xml en la raíz del proyecto
// - Extrae posts, páginas, categorías, autor, adjuntos y fechas originales
// - Limpia HTML (shortcodes, bloques Orbital, preámbulos de IA) sin perder texto ni tablas
// - Corrige títulos heredados manteniendo intacto el slug
// - Consolida clones -N (D1) y familias de plantilla (D2) con 301 de un solo salto
// - Escribe content/wp/*.json, data/wp-migrated-urls.json, data/redirects.json, data/wp-id-map.json
import fs from 'node:fs';
import path from 'node:path';
import { findWxr, parseWxr } from './lib/wxr.mjs';

import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://babycoche.com';
const DRY = process.argv.includes('--dry');
const PER_PAGE = 10; // paginación original de WordPress

const file = findWxr(ROOT);
const { categories, items } = parseWxr(file);
console.log(`XML: ${path.basename(file)} · ${items.length} items`);

// ---------- utilidades ----------
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', laquo: '«', raquo: '»', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', iexcl: '¡', iquest: '¿' };
const decode = (s) => s.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1));
  return ENT[e.toLowerCase()] ?? m;
});
const stripTags = (h) => decode(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const words = (h) => stripTags(h).split(/\s+/).filter(Boolean).length;
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const STOP = new Set('de la el los las un una y en para con del al a que por como se su tu mi es o sin sobre lo mas'.split(' '));
const tokens = (s) => new Set(norm(s).split(' ').filter((w) => w.length > 2 && !STOP.has(w)));
const jaccard = (a, b) => { const A = tokens(a), B = tokens(b); if (!A.size || !B.size) return 0; let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i); };
export const slugify = (s) => norm(s).replace(/\s+/g, '-').slice(0, 70).replace(/-+$/, '');
const pathOf = (link) => new URL(link).pathname;
const toIso = (d) => (d && d !== '0000-00-00 00:00:00' ? d.replace(' ', 'T') + '-05:00' : null);

// ---------- limpieza de títulos (slug intacto) ----------
export function cleanTitle(raw) {
  let t = decode(raw).trim();
  t = t.replace(/^(¡\s*)?(por supuesto|claro)[!,.]?\s*/i, '');
  t = t.replace(/^(aqu[íi] tienes|te propongo|te presento)[^:]*:\s*/i, '');
  t = t.replace(/^(t[íi]tulo(\s+seo)?(\s+(sugerido|optimizado|propuesto))?|seo title|title|meta\s*t[íi]tulo)\s*:\s*/i, '');
  t = t.replace(/^["“«'‘]+/, '').replace(/["”»'’]+\s*$/, '');
  const dq = (t.match(/["“”]/g) || []).length;
  if (dq % 2) t = t.replace(/["“”]/g, '');
  const ga = (t.match(/«/g) || []).length, gc = (t.match(/»/g) || []).length;
  if (ga !== gc) t = t.replace(/[«»]/g, '');
  t = t.replace(/\s*(\(|\b)(en\s+)?20(1\d|2[0-5])\)?/gi, ' ');
  t = t.replace(/\s+([:,;.!?])/g, '$1').replace(/\s{2,}/g, ' ').replace(/\s*[|:–-]\s*$/, '').trim();
  t = t.replace(/\bGuía de Compra\s*$/i, 'Guía de Compra').replace(/:\s*:/g, ':');
  return t;
}

function seoTitleFrom(title) {
  if (title.length <= 60) return title;
  for (const sep of [':', ' – ', ' - ', ' | ', '?']) {
    const i = title.indexOf(sep);
    if (i >= 28 && i <= 60) return title.slice(0, sep === '?' ? i + 1 : i).trim();
  }
  const cut = title.slice(0, 58);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,:;–-]\s*$/, '').trim();
}

function metaFrom(html) {
  const paras = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => stripTags(m[1])).filter((p) => p.length > 60);
  let d = (paras[0] || stripTags(html)).trim();
  if (d.length <= 155) return d;
  const cut = d.slice(0, 152);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,:;]$/, '') + '…';
}

// ---------- inventario base ----------
const cats = Object.fromEntries(categories.map((c) => [c.slug, c]));
const posts = items.filter((i) => i.type === 'post' && i.status === 'publish');
const pages = items.filter((i) => i.type === 'page' && i.status === 'publish');
const atts = items.filter((i) => i.type === 'attachment');
const attById = new Map(atts.map((a) => [a.id, a]));
const byPath = new Map(posts.map((p) => [pathOf(p.link), p]));

const gsc = new Map();
const gscFile = fs.readdirSync(path.join(ROOT, 'data')).find((f) => f.startsWith('gsc-pages'));
if (gscFile) for (const l of fs.readFileSync(path.join(ROOT, 'data', gscFile), 'utf8').trim().split('\n')) { const [u, c, i] = l.split('\t'); gsc.set(pathOf(u), { clicks: +c, impressions: +i }); }
const impr = (p) => gsc.get(p)?.impressions || 0;

// ---------- D1: clones con sufijo numérico ----------
const redirects = new Map(); // fromPath -> { to, reason }
const donors = new Map(); // survivorPath -> [donorPaths]
for (const p of posts) {
  const m = p.slug.match(/^(.*)-(\d{1,2})$/);
  if (!m || /-en-1$/.test(p.slug) || p.slug.endsWith('3-en-1')) continue;
  const cat = pathOf(p.link).split('/')[1];
  const basePath = `/${cat}/${m[1]}/`;
  if (!byPath.has(basePath)) continue;
  redirects.set(pathOf(p.link), { to: basePath, reason: 'clon-sufijo-numerico' });
  (donors.get(basePath) || donors.set(basePath, []).get(basePath)).push(pathOf(p.link));
}

// ---------- D2: familias de plantilla (mismo tema con distinto envoltorio) ----------
const PREFIXES = [
  'guia-completa-para', 'checklist-para', 'importancia-del', 'mitos-y-verdades-del', 'mitos-y-verdades-sobre-el', 'mitos-y-verdades-sobre', 'consejos-de-expertos-sobre-el', 'consejos-de-expertos-sobre',
  'recomendaciones-de-expertos-para', 'recomendaciones-de-expertos-sobre', 'que-considerar-al', 'que-evitar-al', 'como-lograr-un', 'importancia-de', 'consejos-sobre',
  'errores-comunes-sobre-el', 'errores-comunes-en-el', 'errores-comunes-en', 'errores-comunes-sobre', 'como-estimular-el', 'que-debes-saber-sobre-el', 'que-debes-saber-sobre',
  'datos-curiosos-del', 'curiosidades-sobre-el', 'senales-de-alerta-en-el', 'senales-de-alerta-en', 'como-apoyar-el',
];
const PREF_ORDER = ['guia-completa-para', 'consejos-de-expertos-sobre', 'mitos-y-verdades-sobre', 'checklist-para', 'que-debes-saber-sobre', 'recomendaciones-de-expertos-para'];
const SUFFIXES = ['-durante-el-primer-ano', '-en-recien-nacidos', '-en-casa', '-naturalmente', '-sin-estres', '-para-tu-bebe', '-de-forma-natural'];
const coreKey = (s) => {
  let c = s;
  let changed = true;
  while (changed) { changed = false; for (const suf of SUFFIXES) if (c.endsWith(suf)) { c = c.slice(0, -suf.length); changed = true; } }
  return c.replace(/-(del|de|en)-bebes?(?=-|$)/g, '').replace(/-del-bebe$/g, '').replace(/^(el|la|los|las)-/, '');
};
const famMembers = new Map(); // key -> [{path, prefix}]
const livePosts = posts.filter((p) => !redirects.has(pathOf(p.link)));
for (const p of livePosts) {
  const pref = PREFIXES.find((x) => p.slug.startsWith(x + '-'));
  if (!pref) continue;
  const key = coreKey(p.slug.slice(pref.length + 1));
  (famMembers.get(key) || famMembers.set(key, []).get(key)).push({ path: pathOf(p.link), prefix: pref });
}
// incorporar el post "núcleo" sin prefijo si existe
const coreByKey = new Map();
for (const p of livePosts) if (!PREFIXES.some((x) => p.slug.startsWith(x + '-'))) coreByKey.set(coreKey(p.slug), pathOf(p.link));
const families = [];
for (const [key, mem] of famMembers) {
  const core = coreByKey.get(key);
  const all = core ? [{ path: core, prefix: '(nucleo)' }, ...mem] : mem;
  if (all.length < 2) continue;
  const score = (m) => [m.prefix === '(nucleo)' ? 1 : 0, impr(m.path), -Math.max(0, PREF_ORDER.findIndex((x) => m.prefix.startsWith(x)) === -1 ? 99 : PREF_ORDER.findIndex((x) => m.prefix.startsWith(x))), words(byPath.get(m.path).content)];
  const sorted = all.slice().sort((a, b) => { const A = score(a), B = score(b); for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) return B[i] - A[i]; return 0; });
  const survivor = sorted[0].path;
  families.push({ key, survivor, members: all.map((m) => m.path) });
  for (const m of sorted.slice(1)) {
    redirects.set(m.path, { to: survivor, reason: 'familia-plantilla' });
    (donors.get(survivor) || donors.set(survivor, []).get(survivor)).push(m.path);
  }
}
// consolidaciones manuales de intención duplicada (misma SERP), revisadas por el orquestador
const manualFile = path.join(ROOT, 'data', 'manual-consolidations.json');
if (fs.existsSync(manualFile)) for (const g of JSON.parse(fs.readFileSync(manualFile, 'utf8'))) {
  if (!byPath.has(g.survivor)) throw new Error('Superviviente inexistente: ' + g.survivor);
  for (const m of g.merge) {
    if (!byPath.has(m)) throw new Error('URL inexistente: ' + m);
    redirects.set(m, { to: g.survivor, reason: 'intencion-duplicada' });
    (donors.get(g.survivor) || donors.set(g.survivor, []).get(g.survivor)).push(m);
  }
}
// cerrar cadenas (A->B->C => A->C)
const finalTarget = (p, seen = new Set()) => { const r = redirects.get(p); if (!r || seen.has(p)) return p; seen.add(p); return finalTarget(r.to, seen); };
for (const [k, v] of redirects) v.to = finalTarget(v.to);

if (DRY) {
  console.log('Clones -N:', [...redirects.values()].filter((r) => r.reason === 'clon-sufijo-numerico').length);
  console.log('Familias plantilla:', families.length, 'redirigidas:', [...redirects.values()].filter((r) => r.reason === 'familia-plantilla').length);
  for (const f of families.sort((a, b) => b.members.length - a.members.length)) console.log(f.members.length, f.survivor, '<=', f.members.filter((m) => m !== f.survivor).map((m) => m.split('/')[2]).join(' | ').slice(0, 260));
  process.exit(0);
}

// ---------- limpieza HTML ----------
const AI_PREAMBLE = /^(¡?\s*por supuesto|claro[,!]|aqu[íi] tienes|a continuaci[óo]n,? (te presento|encontrar[áa]s) (el|un|una) (art[íi]culo|contenido|propuesta)|espero que este (art[íi]culo|contenido)|t[íi]tulo seo|meta ?descripci[óo]n|palabra clave)/i;
const resolveInternal = (url) => {
  try {
    const u = new URL(url, SITE);
    if (u.hostname !== 'babycoche.com') return null;
    let p = u.pathname.endsWith('/') ? u.pathname : u.pathname + '/';
    p = finalTarget(p);
    return p;
  } catch { return null; }
};
const titleByPath = new Map(posts.map((p) => [pathOf(p.link), cleanTitle(p.title)]));

function splitH2(html) {
  const parts = html.split(/(?=<h2[\s>])/);
  return parts;
}

function cleanHtml(raw, ctx) {
  let h = raw.replace(/\r/g, '');
  const products = [];
  // bloques Orbital con enlaces personalizados (Amazon)
  h = h.replace(/<!--\s*wp:orbital\/cluster\s+(\{[\s\S]*?\})\s*\/-->/g, (m, json) => {
    try {
      const cfg = JSON.parse(json);
      if (cfg.display === 'custom-links' && cfg.settings) {
        const s = JSON.parse(cfg.settings);
        for (const v of Object.values(s)) if (v.heading) products.push({ name: decode(v.heading).trim(), query: decode(v.heading).trim(), image: v.urlThumbnail || null });
      }
    } catch {}
    return '';
  });
  h = h.replace(/<!--[\s\S]*?-->/g, '');
  // vídeos de YouTube de terceros incrustados por el plugin (no se republican)
  h = h.replace(/(<br\s*\/?>\s*)?<div id='video-container'[\s\S]*?<\/noscript>\s*<\/div>(\s*<br\s*\/?>)?/g, '');
  h = h.replace(/<iframe[\s\S]*?<\/iframe>/g, '');
  h = h.replace(/<pre>\s*<\/pre>/g, '');
  // related inline
  h = h.replace(/(<p>\s*)?\[aib_post_related\s+url='([^']*)'[^\]]*\](\s*<\/p>)?/g, (m, a, url) => {
    const target = resolveInternal(url);
    if (!target || target === ctx.path || !titleByPath.has(target)) return '';
    return `<aside class="related-inline"><span>Quizás también te interese:</span> <a href="${target}">${titleByPath.get(target)}</a></aside>`;
  });
  h = h.replace(/\[skin-to-skin\]/g, '(piel con piel)');
  h = h.replace(/\[\/?[a-z_][\w-]*(\s[^\]]*)?\]/gi, ''); // shortcodes muertos residuales
  h = h.replace(/<(\/?)b>/g, '<$1strong>').replace(/<(\/?)i>/g, '<$1em>');
  h = h.replace(/<h1([^>]*)>/g, '<h2$1>').replace(/<\/h1>/g, '</h2>');
  h = h.replace(/\s(class|style|id|data-[\w-]+|width|height|align)=("[^"]*"|'[^']*')/g, '');
  h = h.replace(/<img[^>]*>/g, ''); // sin imágenes heredadas en el cuerpo
  h = h.replace(/<br\s*\/?>\s*(?=<(h2|h3|p|ul|ol|table))/g, '');
  h = h.replace(/<span>([\s\S]*?)<\/span>/g, '$1');
  // enlaces internos absolutos -> relativos y resueltos; externos con rel
  h = h.replace(/<a\s+([^>]*?)href="([^"]+)"([^>]*)>/g, (m, pre, href, post) => {
    if (/amzn\.to|amazon\./i.test(href)) return `<a href="${href}" rel="nofollow sponsored noopener" target="_blank">`;
    const t = resolveInternal(href);
    if (t) return `<a href="${t}">`;
    if (/^https?:/.test(href)) return `<a href="${href}" rel="noopener" target="_blank">`;
    return `<a href="${href}">`;
  });
  // párrafos de preámbulo de IA
  h = h.replace(/<p>([\s\S]*?)<\/p>/g, (m, inner) => (AI_PREAMBLE.test(stripTags(inner)) ? '' : m));
  // encabezado "Introducción" redundante al inicio
  h = h.replace(/^\s*<h2>\s*Introducci[óo]n\s*<\/h2>/i, '');
  // títulos con prefijos filtrados en h2/h3
  h = h.replace(/<(h[23])>([\s\S]*?)<\/\1>/g, (m, tg, inner) => `<${tg}>${cleanTitle(stripTags(inner))}</${tg}>`);
  h = h.replace(/<noscript>[\s\S]*?<\/noscript>/g, '');
  h = h.replace(/<span>\s*<\/span>/g, '');
  for (let k = 0; k < 3; k++) h = h.replace(/<p>\s*(<br\s*\/?>|&nbsp;|\s)*\s*<\/p>/g, '').replace(/<div>\s*<\/div>/g, '');
  h = h.replace(/<\/?div>/g, '');
  h = h.replace(/<aside>/g, '<aside class="related-inline">');
  h = h.replace(/\n{2,}/g, '\n').trim();
  return { html: h, products };
}

function addAnchors(html) {
  // Proper nouns: palabras que aparecen capitalizadas a mitad de frase en los párrafos
  const proper = new Set();
  const lowerSeen = new Set();
  for (const m of html.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
    const t = stripTags(m[1]);
    for (const w of t.matchAll(/[^.!?¿¡:]\s([A-ZÁÉÍÓÚÑ][\wáéíóúñü-]+)/g)) proper.add(w[1]);
    for (const w of t.matchAll(/\b([a-záéíóúñü][\wáéíóúñü-]+)/g)) lowerSeen.add(w[1]);
  }
  for (const w of [...proper]) if (lowerSeen.has(w.toLowerCase())) proper.delete(w);
  const KEEP = /^(EN|ECE|R129|R44|ISOFIX|i-Size|IATA|DNI|DGT|AENA|UE|OMS|AEP|SIDS|TOG|UPF|UV)$/;
  const sentence = (txt) => {
    const ws = txt.split(/\s+/);
    const long = ws.filter((w) => w.replace(/[^\wáéíóúñüÁÉÍÓÚÑ]/g, '').length > 3);
    const caps = long.filter((w) => /^[¿¡"(«]*[A-ZÁÉÍÓÚÑ]/.test(w)).length;
    if (ws.length < 3 || !long.length || caps / long.length < 0.6) return txt;
    let first = true;
    return ws.map((w) => {
      const core = w.replace(/^[¿¡"(«]+/, '');
      const out = first || KEEP.test(core.replace(/[^\w-]/g, '')) || proper.has(core.replace(/[^\wáéíóúñüÁÉÍÓÚÑ-]/g, '')) || /^[A-Z0-9]{2,}$/.test(core) ? w : w.toLowerCase();
      first = /[:.?!]$/.test(w);
      return out;
    }).join(' ');
  };
  html = html.replace(/<(h[23])>([\s\S]*?)<\/\1>/g, (m, tg, inner) => (/<[a-z]/i.test(inner) ? m : `<${tg}>${sentence(inner.trim())}</${tg}>`));
  const used = new Set();
  const toc = [];
  const out = html.replace(/<(h[23])>([\s\S]*?)<\/\1>/g, (m, tg, inner) => {
    let id = slugify(stripTags(inner)) || 'seccion';
    let n = 2; while (used.has(id)) id = `${slugify(stripTags(inner))}-${n++}`;
    used.add(id);
    if (tg === 'h2') toc.push({ id, text: stripTags(inner) });
    return `<${tg} id="${id}">${inner}</${tg}>`;
  });
  return { html: out, toc };
}

// fusionar secciones H2 únicas de los donantes en el superviviente
function mergeDonorSections(baseHtml, donorPaths, max) {
  const baseHeads = [...baseHtml.matchAll(/<h2>([\s\S]*?)<\/h2>/g)].map((m) => stripTags(m[1]));
  const picked = [];
  const sortedDonors = donorPaths.slice().sort((a, b) => impr(b) - impr(a));
  for (const d of sortedDonors) {
    if (picked.length >= max) break;
    const dp = byPath.get(d);
    const { html } = cleanHtml(dp.content, { path: d });
    for (const sec of splitH2(html)) {
      if (picked.length >= max) break;
      const hm = sec.match(/^<h2>([\s\S]*?)<\/h2>/);
      if (!hm) continue;
      const head = stripTags(hm[1]);
      if (/introducci|conclusi|preguntas frecuentes|resumen/i.test(head)) continue;
      const all = baseHeads.concat(picked.map((p) => p.head));
      if (all.some((x) => jaccard(x, head) >= 0.34)) continue;
      if (words(sec) < 120) continue;
      picked.push({ head, html: sec.replace(/<aside class="related-inline">[\s\S]*?<\/aside>/g, '') });
    }
  }
  if (!picked.length) return { html: baseHtml, merged: 0 };
  const block = picked.map((p) => p.html).join('\n');
  const conclIdx = baseHtml.search(/<h2>\s*(Conclusi[óo]n|En conclusi[óo]n|Reflexi[óo]n final)/i);
  const html = conclIdx > 0 ? baseHtml.slice(0, conclIdx) + block + '\n' + baseHtml.slice(conclIdx) : baseHtml + '\n' + block;
  return { html, merged: picked.length };
}

// ---------- imágenes ----------
function imageFor(p) {
  const a = attById.get(+p.meta._thumbnail_id);
  if (!a || !a.attachmentUrl) return null;
  const u = new URL(a.attachmentUrl);
  const rel = u.pathname.replace(/^\/wp-content\/uploads\//, '').replace(/\.(jpe?g|png|gif)$/i, '.webp');
  const alt = cleanTitle(a.meta._wp_attachment_image_alt || '') || cleanTitle(p.title);
  return { src: `/img/wp/${rel}`, original: a.attachmentUrl, alt, width: 1200, height: 675 };
}

// ---------- escritura ----------
// Metadatos reescritos (H1 / seoTitle / metaDescription) por el pase editorial: data/meta-drafts/part-*.json
const META_OVERRIDES = {};
const mdDir = path.join(ROOT, 'data', 'meta-drafts');
if (fs.existsSync(mdDir)) for (const f of fs.readdirSync(mdDir).filter((x) => x.endsWith('.json'))) Object.assign(META_OVERRIDES, JSON.parse(fs.readFileSync(path.join(mdDir, f), 'utf8')));
const outDir = path.join(ROOT, 'content', 'wp');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const inventory = [];
const idMap = {};
const catCountsLive = {};
const catCountsOrig = {};
let mergedTotal = 0;

for (const p of posts) {
  const pth = pathOf(p.link);
  const cat = pth.split('/')[1];
  catCountsOrig[cat] = (catCountsOrig[cat] || 0) + 1;
  const title = cleanTitle(p.title);
  const r = redirects.get(pth);
  idMap[p.id] = r ? r.to : pth;
  const base = { url: SITE + pth, path: pth, wpId: p.id, type: 'post', category: cat, originalTitle: decode(p.title), title, datePublished: toIso(p.date), dateModified: toIso(p.modified), gsc: gsc.get(pth) || null };
  if (r) { inventory.push({ ...base, expect: 301, target: r.to, reason: r.reason }); continue; }
  catCountsLive[cat] = (catCountsLive[cat] || 0) + 1;
  let { html, products } = cleanHtml(p.content, { path: pth });
  let merged = 0;
  if (donors.has(pth)) {
    const isClone = donors.get(pth).some((d) => redirects.get(d)?.reason === 'clon-sufijo-numerico');
    ({ html, merged } = mergeDonorSections(html, donors.get(pth), isClone ? 2 : 3));
    mergedTotal += merged;
  }
  const { html: anchored, toc } = addAnchors(html);
  const ov = META_OVERRIDES[pth] || {};
  // Las imágenes destacadas de WordPress son miniaturas de YouTube de terceros (1280x720/640x480/480x360):
  // NO se publican (riesgo de copyright y políticas AdSense). Los posts migrados usan la plantilla tipográfica.
  const legacy = imageFor(p);
  const image = null;
  const doc = {
    source: 'wp', type: 'legacy', wpId: p.id, slug: p.slug, category: cat, path: pth,
    title: ov.title || title, seoTitle: ov.seoTitle || seoTitleFrom(title), metaDescription: ov.metaDescription || metaFrom(anchored), originalTitle: decode(p.title),
    datePublished: toIso(p.date), dateModified: toIso(p.modified), image, html: anchored, toc, products,
    legacyImageUrl: legacy?.original || null, words: words(anchored), mergedFrom: donors.get(pth) || [], mergedSections: merged, indexable: true,
  };
  fs.writeFileSync(path.join(outDir, `${p.slug}.json`), JSON.stringify(doc));
  inventory.push({ ...base, expect: 200, words: doc.words, mergedSections: merged });
}

// páginas
const pagesOut = path.join(ROOT, 'content', 'pages');
fs.mkdirSync(pagesOut, { recursive: true });
for (const pg of pages) {
  const pth = pathOf(pg.link);
  idMap[pg.id] = pth;
  const { html } = cleanHtml(pg.content, { path: pth });
  fs.writeFileSync(path.join(pagesOut, `wp-${pg.slug}.json`), JSON.stringify({ wpId: pg.id, slug: pg.slug, path: pth, title: cleanTitle(pg.title), html, datePublished: toIso(pg.date), dateModified: toIso(pg.modified) }));
  inventory.push({ url: SITE + pth, path: pth, wpId: pg.id, type: pth === '/' ? 'home' : 'page', title: cleanTitle(pg.title) || 'Inicio', expect: 200 });
}

// categorías + paginación original
for (const c of categories) {
  const pth = `/category/${c.slug}/`;
  const orig = catCountsOrig[c.slug] || 0;
  if (!orig) { inventory.push({ url: SITE + pth, path: pth, type: 'category', category: c.slug, expect: 301, target: '/', reason: 'categoria-vacia' }); redirects.set(pth, { to: '/', reason: 'categoria-vacia' }); continue; }
  inventory.push({ url: SITE + pth, path: pth, type: 'category', category: c.slug, title: c.name, expect: 200 });
  const pagesN = Math.ceil(orig / PER_PAGE);
  for (let n = 2; n <= pagesN; n++) inventory.push({ url: `${SITE}${pth}page/${n}/`, path: `${pth}page/${n}/`, type: 'category-page', category: c.slug, expect: '200|301' });
}
// autor
const authorPages = Math.ceil(posts.length / PER_PAGE);
inventory.push({ url: `${SITE}/author/babycoche-com/`, path: '/author/babycoche-com/', type: 'author', expect: 200 });
for (let n = 2; n <= authorPages; n++) inventory.push({ url: `${SITE}/author/babycoche-com/page/${n}/`, path: `/author/babycoche-com/page/${n}/`, type: 'author-page', expect: '200|301' });
// adjuntos (páginas de adjunto -> post padre)
const attRedirects = [];
for (const a of atts) {
  const pth = pathOf(a.link);
  const parent = items.find((i) => i.id === a.parent);
  let to = '/';
  if (parent && (parent.type === 'post' || parent.type === 'page')) to = finalTarget(pathOf(parent.link));
  if (/\/attachment\/[^/]+\/$/.test(pth) && pth.split('/').filter(Boolean).length === 4) continue; // cubierto por regla genérica
  attRedirects.push({ source: pth, destination: to });
  inventory.push({ url: SITE + pth, path: pth, type: 'attachment', expect: 301, target: to, reason: 'pagina-adjunto' });
}
// archivos de imagen antiguos (/wp-content/uploads/...) -> post padre vivo (no se republican miniaturas de terceros)
for (const a of atts) {
  if (!a.attachmentUrl) continue;
  const src = pathOf(a.attachmentUrl);
  const parent = items.find((i) => i.id === a.parent);
  const to = parent && (parent.type === 'post' || parent.type === 'page') ? finalTarget(pathOf(parent.link)) : '/';
  attRedirects.push({ source: src, destination: to, kind: 'archivo-imagen' });
}
// feed
inventory.push({ url: `${SITE}/feed/`, path: '/feed/', type: 'feed', expect: 200 });

// redirects.json (consumido por next.config.ts)
const redirectList = [...redirects].map(([source, r]) => ({ source, destination: r.to, reason: r.reason })).concat(attRedirects.map((a) => ({ source: a.source, destination: a.destination, reason: a.kind || 'pagina-adjunto' })));
fs.writeFileSync(path.join(ROOT, 'data', 'redirects.json'), JSON.stringify(redirectList, null, 0).replace(/\},\{/g, '},\n{'));
fs.writeFileSync(path.join(ROOT, 'data', 'wp-id-map.json'), JSON.stringify(idMap));
fs.writeFileSync(path.join(ROOT, 'data', 'wp-categories.json'), JSON.stringify(categories.map((c) => ({ ...c, postsOriginal: catCountsOrig[c.slug] || 0, postsLive: catCountsLive[c.slug] || 0 })), null, 1));
fs.writeFileSync(path.join(ROOT, 'data', 'wp-families.json'), JSON.stringify(families, null, 1));

const summary = {
  generatedAt: new Date().toISOString(), source: path.basename(file),
  totals: {
    postsXml: posts.length, postsLive200: inventory.filter((i) => i.type === 'post' && i.expect === 200).length,
    clones301: [...redirects.values()].filter((r) => r.reason === 'clon-sufijo-numerico').length,
    template301: [...redirects.values()].filter((r) => r.reason === 'familia-plantilla').length,
    pages: pages.length, categories: categories.length, urlsTotal: inventory.length, sectionsMerged: mergedTotal,
    titlesCleaned: posts.filter((p) => cleanTitle(p.title) !== decode(p.title).trim()).length,
  },
  urls: inventory,
};
fs.writeFileSync(path.join(ROOT, 'data', 'wp-migrated-urls.json'), JSON.stringify(summary, null, 0).replace(/\},\{/g, '},\n{'));
console.log(JSON.stringify(summary.totals, null, 1));
console.log('Categorías vivas:', catCountsLive);

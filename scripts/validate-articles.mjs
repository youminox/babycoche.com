#!/usr/bin/env node
// Validador editorial y técnico de artículos nuevos (content/new/*.json)
// Uso: node scripts/validate-articles.mjs --slug <slug> | --batch <n> | --all   [--json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const plan = fs.readFileSync(path.join(ROOT, 'data/seo-plan.json'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/articles-index.json'), 'utf8'));
const NEW_DIR = path.join(ROOT, 'content/new');

const BANNED = [
  'en el mundo actual', 'sumérgete', 'sumergete', 'en conclusión', 'en conclusion', 'ya seas padre primerizo', 'es crucial destacar', 'cabe destacar que',
  'en resumen,', 'adentrémonos', 'no busques más', 'te lo contamos todo', 'en este artículo exploraremos', 'en este artículo te contamos', 'descubre todo lo que',
  'un mundo de posibilidades', 'sin lugar a dudas', 'en la era actual', 'es importante destacar', 'navegar por', 'viaje fascinante', 'como modelo de lenguaje',
];
const strip = (h) => (h || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const wc = (s) => strip(s).split(/\s+/).filter(Boolean).length;

const live = new Set(index.map((a) => a.path));
const legacy = new Set(index.filter((a) => a.source === 'wp').map((a) => a.path));
const planPaths = new Set(plan.map((p) => p.path));
const allMeta = index.map((a) => ({ path: a.path, seoTitle: a.seoTitle, desc: a.excerpt }));

export function validateDoc(item, opts = {}) {
  const errors = [], warnings = [];
  const file = path.join(NEW_DIR, `${item.slug}.json`);
  if (!fs.existsSync(file)) return { slug: item.slug, ok: false, errors: ['archivo no existe'], warnings };
  let d;
  try { d = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return { slug: item.slug, ok: false, errors: ['JSON inválido: ' + e.message], warnings }; }
  const tx = item.type === 'transactional';
  for (const k of ['title', 'seoTitle', 'metaDescription', 'quickAnswer', 'keyPoints', 'html', 'faqs', 'products']) if (d[k] == null) errors.push(`falta ${k}`);
  if (d.slug !== item.slug) errors.push('slug distinto al plan');
  if (d.path !== item.path) errors.push(`path/canonical distinto: ${d.path} ≠ ${item.path}`);
  if (d.category !== item.category) errors.push('categoría distinta');
  if (d.type !== item.type) errors.push('type distinto');
  if (errors.length) return { slug: item.slug, ok: false, errors, warnings };

  const st = d.seoTitle.length, md = d.metaDescription.length;
  if (st < 50 || st > 60) errors.push(`seoTitle ${st} car. (50-60)`);
  if (md < 140 || md > 155) errors.push(`metaDescription ${md} car. (140-155)`);
  if (/20\d\d/.test(d.slug)) errors.push('año en el slug');
  const qa = wc(d.quickAnswer);
  if (qa < 35 || qa > 80) errors.push(`quickAnswer ${qa} palabras (35-80)`);
  if (!Array.isArray(d.keyPoints) || d.keyPoints.length < 3 || d.keyPoints.length > 6) errors.push('keyPoints debe tener 3-6');
  const h2 = (d.html.match(/<h2[\s>]/g) || []).length;
  if (h2 < 4 || h2 > 9) errors.push(`${h2} H2 (4-9)`);
  if (/<h1[\s>]/.test(d.html)) errors.push('no se permite <h1> en el cuerpo');
  const hasTable = /<table[\s>]/.test(d.html);
  if (!tx && !hasTable && !/<(ul|ol)[\s>]/.test(d.html)) errors.push('informativo sin tabla ni listado técnico');
  if (!tx && !hasTable) warnings.push('informativo sin tabla HTML');
  if (!Array.isArray(d.faqs) || d.faqs.length < 3) errors.push('mínimo 3 FAQs');
  else d.faqs.forEach((f, i) => { if (!f.q || !f.a || wc(f.a) < 20) errors.push(`FAQ ${i + 1} incompleta (respuesta ≥ 20 palabras)`); });
  const prods = Array.isArray(d.products) ? d.products : [];
  if (tx) {
    if (prods.length < 4 || prods.length > 6) errors.push(`transaccional con ${prods.length} productos (4-6)`);
    prods.forEach((p, i) => {
      if (!p.name || !p.query) errors.push(`producto ${i + 1} sin name/query`);
      if (!Array.isArray(p.pros) || p.pros.length < 2 || !Array.isArray(p.cons) || p.cons.length < 1) errors.push(`producto ${i + 1} sin pros/contras`);
      if (!p.specs || Object.keys(p.specs).length < 3) errors.push(`producto ${i + 1} con < 3 specs`);
      if (!p.idealFor) errors.push(`producto ${i + 1} sin idealFor`);
    });
    if (!d.comparison || !Array.isArray(d.comparison.columns) || !Array.isArray(d.comparison.rows) || d.comparison.rows.length < 4) errors.push('falta tabla comparativa superior (comparison con ≥ 4 filas)');
  } else if (prods.length < 1) errors.push('informativo sin tarjeta contextual de Amazon (products ≥ 1)');

  // Extensión
  const productText = prods.map((p) => [p.summary, p.idealFor, ...(p.pros || []), ...(p.cons || [])].join(' ')).join(' ');
  const total = wc(d.html) + wc(d.quickAnswer) + wc((d.keyPoints || []).join(' ')) + wc(d.faqs.map((f) => f.q + ' ' + f.a).join(' ')) + wc(productText);
  d.words = total;
  if (tx && total < 1100) errors.push(`${total} palabras (< 1100 mínimo transaccional)`);
  if (!tx && total < 850) errors.push(`${total} palabras (< 850 mínimo informativo)`);
  if (tx && total > 2100) warnings.push(`${total} palabras (> 1800 objetivo)`);
  if (!tx && total > 1600) warnings.push(`${total} palabras (> 1300 objetivo)`);

  // Respuesta directa al inicio
  const firstP = (d.html.match(/<p>([\s\S]*?)<\/p>/) || [])[1] || '';
  if (wc(firstP) < 25) warnings.push('primer párrafo corto para featured snippet');

  // Muletillas IA
  const text = strip([d.title, d.quickAnswer, d.html, d.faqs.map((f) => f.a).join(' ')].join(' ')).toLowerCase();
  for (const b of BANNED) if (text.includes(b)) errors.push(`muletilla prohibida: "${b}"`);
  if (/[a-z]{3,}\s+(the|and|with|stroller)\s+[a-z]{3,}/i.test(strip(d.html)) && /\b(the|and)\b/.test(strip(d.html))) warnings.push('posible texto en inglés');

  // Enlaces internos
  const links = [...d.html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  const internal = links.filter((h) => h.startsWith('/'));
  const allowed = new Set([...live, ...(opts.batchPaths || [])]);
  const bad = internal.filter((h) => !allowed.has(h.split('#')[0]) && !h.startsWith('/herramientas/') && !h.startsWith('/category/'));
  if (bad.length) errors.push(`enlaces internos inválidos: ${bad.slice(0, 4).join(', ')}`);
  if (internal.length < 3) errors.push(`${internal.length} enlaces internos (mínimo 3)`);
  if (!internal.some((h) => legacy.has(h.split('#')[0]))) errors.push('sin enlace a una URL histórica de WordPress');
  if (links.some((h) => /amazon\.|amzn\./i.test(h))) errors.push('enlaces de Amazon crudos en el cuerpo (usar products)');
  if (links.some((h) => /^https?:/.test(h) && !/babycoche\.com/.test(h)) && !(d.sources || []).length) warnings.push('enlaces externos sin sources');

  // Unicidad de metadatos
  for (const m of allMeta) {
    if (m.path === d.path) continue;
    if (m.seoTitle && m.seoTitle.toLowerCase() === d.seoTitle.toLowerCase()) errors.push(`seoTitle duplicado con ${m.path}`);
    if (m.desc && m.desc.toLowerCase() === d.metaDescription.toLowerCase()) errors.push(`metaDescription duplicada con ${m.path}`);
  }
  for (const other of opts.batchDocs || []) {
    if (other.slug === d.slug) continue;
    if (other.seoTitle?.toLowerCase() === d.seoTitle.toLowerCase()) errors.push(`seoTitle duplicado en el lote con ${other.slug}`);
  }

  // Imagen
  if (item.requiresImage) {
    if (d.image) {
      const f = path.join(ROOT, 'public', d.image.src);
      if (!fs.existsSync(f)) errors.push('imagen declarada no existe');
      else if (fs.statSync(f).size >= 100 * 1024) errors.push('imagen ≥ 100 KB');
      if (!d.image.alt || d.image.alt.length < 15) errors.push('alt de imagen insuficiente');
    } else if (!opts.allowMissingImage) errors.push('requiresImage sin imagen');
  } else if (d.image) errors.push('imagen en un ítem sin requiresImage (tope de 20)');

  const bytes = Buffer.byteLength(JSON.stringify(d));
  if (bytes > 140 * 1024) errors.push(`documento de ${Math.round(bytes / 1024)} KB (demasiado pesado)`);
  return { slug: item.slug, ok: errors.length === 0, words: total, errors, warnings };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const a = process.argv;
  const sel = a.includes('--slug') ? plan.filter((p) => p.slug === a[a.indexOf('--slug') + 1])
    : a.includes('--batch') ? plan.filter((p) => p.batch === +a[a.indexOf('--batch') + 1])
    : a.includes('--all') ? plan.filter((p) => fs.existsSync(path.join(NEW_DIR, `${p.slug}.json`))) : [];
  if (!sel.length) { console.log('Uso: --slug <slug> | --batch <n> | --all'); process.exit(2); }
  const batchPaths = plan.filter((p) => sel.some((s) => s.batch === p.batch)).map((p) => p.path);
  const batchDocs = sel.map((p) => { try { return JSON.parse(fs.readFileSync(path.join(NEW_DIR, `${p.slug}.json`), 'utf8')); } catch { return {}; } });
  const res = sel.map((p) => validateDoc(p, { batchPaths, batchDocs, allowMissingImage: a.includes('--allow-missing-image') }));
  if (a.includes('--json')) console.log(JSON.stringify(res, null, 1));
  else for (const r of res) console.log(`${r.ok ? '✓' : '✗'} ${r.slug} ${r.words ? `(${r.words} palabras)` : ''}${r.errors.length ? '\n   ERRORES: ' + r.errors.join(' | ') : ''}${r.warnings.length ? '\n   avisos: ' + r.warnings.join(' | ') : ''}`);
  process.exit(res.every((r) => r.ok) ? 0 : 1);
}

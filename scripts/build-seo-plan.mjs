#!/usr/bin/env node
// Construye data/seo-plan.json (JSONL, 1 objeto por línea) a partir de data/plan-drafts/*.jsonl
// Valida por script: 0 % de colisión con las 884 URLs de WordPress (vivas o consolidadas), 0 duplicados internos,
// sin canibalizar paseocompacto.com (transaccional) ni paseandobebe.com, linkTo válidos y exactamente 20 requiresImage.
// Reanudable: conserva el estado (pending/completed) de los ítems ya existentes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://babycoche.com';
const IMAGES = 20;
const BATCH = 25;
const TARGET = { transactional: 250, informational: 450 };

const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const STOP = new Set('de la el los las un una unos unas y en para con del al a que por como se su sus tu tus mi es o sin sobre lo mas muy bebe bebes guia completa todo saber cual cuales cuando donde hay entre desde hasta'.split(' '));
const tokens = (s) => new Set(norm(s.replace(/-/g, ' ')).split(' ').filter((w) => (w.length > 2 || /^\d+$/.test(w)) && !STOP.has(w)));
const jac = (A, B) => { if (!A.size || !B.size) return 0; let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i); };
const contains = (small, big) => small.size >= 3 && [...small].every((w) => big.has(w));

const cats = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/categories.json'), 'utf8')).map((c) => c.slug));
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/articles-index.json'), 'utf8'));
const livePaths = new Set(index.filter((a) => a.source === 'wp').map((a) => a.path));
const wp = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/wp-migrated-urls.json'), 'utf8')).urls.filter((u) => u.type === 'post');
const wpSlugs = new Set(wp.map((u) => u.path.split('/')[2]));
const wpTok = wp.map((u) => ({ path: u.path, t: tokens(`${u.title} ${u.path.split('/')[2]}`), s: tokens(u.path.split('/')[2]) }));
const pc = fs.readFileSync(path.join(ROOT, 'data/external/paseocompacto-slugs.txt'), 'utf8').trim().split('\n').map((s) => ({ s, t: tokens(s) }));
const pb = fs.readFileSync(path.join(ROOT, 'data/external/paseandobebe-paths.txt'), 'utf8').trim().split('\n').map((s) => ({ s, t: tokens(s.split('/')[1] || s) }));

const drafts = [];
const dDir = path.join(ROOT, 'data/plan-drafts');
for (const f of fs.readdirSync(dDir).filter((x) => x.endsWith('.jsonl')).sort()) {
  fs.readFileSync(path.join(dDir, f), 'utf8').split('\n').filter((l) => l.trim()).forEach((l, i) => {
    try { drafts.push({ ...JSON.parse(l), _src: `${f}:${i + 1}` }); } catch (e) { console.error('JSON inválido', f, i + 1); }
  });
}

const accepted = [];
const rejected = [];
const seenSlugs = new Set();
for (const d of drafts) {
  const slug = norm(d.slug || '').replace(/\s+/g, '-').slice(0, 70).replace(/-+$/, '');
  const type = d.type === 'transactional' ? 'transactional' : 'informational';
  const reasons = [];
  if (!cats.has(d.category)) reasons.push(`categoría inválida ${d.category}`);
  if (!slug || /20\d\d/.test(slug)) reasons.push('slug inválido o con año');
  if (wpSlugs.has(slug)) reasons.push('slug existe en WordPress');
  if (seenSlugs.has(slug)) reasons.push('slug duplicado en el plan');
  const kt = tokens(`${d.primaryKeyword} ${slug}`);
  const kOnly = tokens(d.primaryKeyword);
  for (const w of wpTok) {
    const j = jac(kt, w.t);
    if (j >= 0.6 || contains(w.s, kOnly) || contains(kOnly, w.s)) { reasons.push(`colisión WP ${w.path} (${j.toFixed(2)})`); break; }
  }
  for (const a of accepted) {
    const j = jac(kOnly, a._kt);
    if (j >= 0.85 || (kOnly.size >= 2 && [...kOnly].join(' ') === [...a._kt].join(' '))) { reasons.push(`duplica intención de ${a.slug} (${j.toFixed(2)})`); break; }
  }
  if (type === 'transactional') for (const p of pc) { if (jac(kt, p.t) >= 0.6) { reasons.push(`canibaliza paseocompacto ${p.s}`); break; } }
  for (const p of pb) { if (jac(kt, p.t) >= 0.65) { reasons.push(`canibaliza paseandobebe ${p.s}`); break; } }
  if (reasons.length) { rejected.push({ slug, src: d._src, primaryKeyword: d.primaryKeyword, reasons }); continue; }
  seenSlugs.add(slug);
  const linkTo = (d.linkTo || []).filter((p) => livePaths.has(p));
  if (linkTo.length < 2) {
    const sc = index.filter((a) => a.source === 'wp').map((a) => [jac(kt, tokens(`${a.title} ${a.slug}`)) + (a.category === d.category ? 0.1 : 0), a.path]).sort((a, b) => b[0] - a[0]);
    for (const [, p] of sc) { if (linkTo.length >= 3) break; if (!linkTo.includes(p)) linkTo.push(p); }
  }
  accepted.push({
    slug, path: `/${d.category}/${slug}/`, url: `${SITE}/${d.category}/${slug}/`, category: d.category, type, cluster: d.cluster || d.category,
    primaryKeyword: d.primaryKeyword, secondaryKeywords: d.secondaryKeywords || [], searchIntent: d.searchIntent || '', title: d.title,
    uniqueAngle: d.uniqueAngle || '', outline: d.outline || [], products: d.products || [], linkTo: linkTo.slice(0, 3), market: d.market || 'global',
    imageCandidate: !!d.imageCandidate, _kt: kOnly,
  });
}

// requiresImage: exactamente 20 transaccionales estratégicos
const tx = accepted.filter((a) => a.type === 'transactional');
let img = tx.filter((a) => a.imageCandidate);
if (img.length > IMAGES) img = img.slice(0, IMAGES);
if (img.length < IMAGES) img = img.concat(tx.filter((a) => !img.includes(a) && /^mejor/.test(norm(a.primaryKeyword))).slice(0, IMAGES - img.length));
const SUBJECT = [
  [/gemel|doble|herman/, 'a modern side-by-side double stroller for twins', 'Coche gemelar'],
  [/3 en 1|trio|travel system/, 'a modern 3-in-1 travel system pram with bassinet', 'Coche de bebé 3 en 1'],
  [/2 en 1|duo|capazo/, 'a modern 2-in-1 pram with a newborn bassinet', 'Coche de bebé con capazo'],
  [/todoterreno|campo|montana|correr|jogging/, 'an all-terrain three-wheel jogging stroller with air tyres', 'Cochecito todoterreno'],
  [/saco|cubrepies|invierno/, 'a cosy padded footmuff fitted on a stroller seat', 'Saco de abrigo en una silla de paseo'],
  [/sombrilla|parasol|sol|verano|ventilador/, 'a stroller with a clip-on parasol and sun canopy extended', 'Silla de paseo con sombrilla'],
  [/bolso|organizador|cambiador/, 'a stylish changing bag and organiser hanging safely on a pram', 'Bolso cambiador en un cochecito'],
  [/patinete|plataforma/, 'a ride-on buggy board attached behind a stroller', 'Patinete acoplable para cochecito'],
  [/silla de paseo|sillita|paseo/, 'a modern everyday pushchair with a reclining seat', 'Silla de paseo'],
];
for (const a of accepted) {
  a.requiresImage = img.includes(a);
  if (a.requiresImage) {
    const k = norm(`${a.primaryKeyword} ${a.category}`);
    const m = SUBJECT.find(([re]) => re.test(k)) || [null, 'a modern full-size baby stroller', 'Coche de bebé'];
    a.imageSubject = m[1];
    a.imageAltBase = m[2];
  }
}

// Recorte a los objetivos aprobados (250 / 450), priorizando imágenes
const pick = (type) => { const arr = accepted.filter((a) => a.type === type); const must = arr.filter((a) => a.requiresImage); return must.concat(arr.filter((a) => !a.requiresImage)).slice(0, TARGET[type]); };
const finalTx = pick('transactional');
const finalInf = pick('informational');

// Lotes: lote 1 = 20 con imagen + 5 informativos; después intercalado por tipo y cluster
const prev = new Map();
const planFile = path.join(ROOT, 'data/seo-plan.json');
if (fs.existsSync(planFile)) for (const l of fs.readFileSync(planFile, 'utf8').trim().split('\n')) { if (!l) continue; const o = JSON.parse(l); prev.set(o.slug, o); }
const first = finalTx.filter((a) => a.requiresImage).concat(finalInf.slice(0, BATCH - IMAGES));
const restTx = finalTx.filter((a) => !a.requiresImage);
const restInf = finalInf.slice(BATCH - IMAGES);
const ordered = [...first];
// intercalar ~9 informativos : ~5 transaccionales por lote, rotando categorías
const byCat = (arr) => { const g = {}; arr.forEach((a) => (g[a.category] ||= []).push(a)); const out = []; let added = true; while (added) { added = false; for (const k of Object.keys(g)) if (g[k].length) { out.push(g[k].shift()); added = true; } } return out; };
const rt = byCat(restTx), ri = byCat(restInf);
while (rt.length || ri.length) {
  for (let i = 0; i < 16 && ri.length; i++) ordered.push(ri.shift());
  for (let i = 0; i < 9 && rt.length; i++) ordered.push(rt.shift());
}
const lines = ordered.map((a, i) => {
  const { _kt, imageCandidate, ...rest } = a;
  const old = prev.get(a.slug);
  return JSON.stringify({ id: i + 1, batch: Math.floor(i / BATCH) + 1, status: old?.status || 'pending', ...rest, requiresImage: a.requiresImage });
});
fs.writeFileSync(planFile, lines.join('\n') + '\n');
fs.writeFileSync(path.join(ROOT, 'data/plan-collisions.json'), JSON.stringify({ drafts: drafts.length, accepted: accepted.length, rejected }, null, 1));
const out = ordered;
console.log({
  drafts: drafts.length, accepted: accepted.length, rejected: rejected.length,
  planTotal: out.length, transactional: out.filter((a) => a.type === 'transactional').length, informational: out.filter((a) => a.type === 'informational').length,
  requiresImage: out.filter((a) => a.requiresImage).length, batches: Math.ceil(out.length / BATCH),
  shortfall: { transactional: TARGET.transactional - finalTx.length, informational: TARGET.informational - finalInf.length },
});
const perCat = {}; out.forEach((a) => (perCat[a.category + ':' + a.type[0]] = (perCat[a.category + ':' + a.type[0]] || 0) + 1)); console.log(perCat);

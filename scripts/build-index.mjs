#!/usr/bin/env node
// Genera data/articles-index.json (ligero, sin HTML) a partir de content/wp y content/new.
// Se ejecuta automáticamente antes de `next build` (prebuild).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dirs = ['content/wp', 'content/new'];
const index = [];
for (const d of dirs) {
  const abs = path.join(ROOT, d);
  if (!fs.existsSync(abs)) continue;
  for (const f of fs.readdirSync(abs).filter((x) => x.endsWith('.json'))) {
    const doc = JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8'));
    if (doc.status && doc.status !== 'published') continue;
    let image = doc.image || null;
    if (image && !fs.existsSync(path.join(ROOT, 'public', image.src))) image = null; // nunca imágenes rotas
    index.push({
      path: doc.path, slug: doc.slug, category: doc.category, source: doc.source, type: doc.type,
      title: doc.title, seoTitle: doc.seoTitle, excerpt: doc.metaDescription, image,
      datePublished: doc.datePublished, dateModified: doc.dateModified, words: doc.words,
      readingMinutes: Math.max(3, Math.round((doc.words || 900) / 220)), indexable: doc.indexable !== false,
      primaryKeyword: doc.primaryKeyword || null, file: `${d}/${f}`,
    });
  }
}
index.sort((a, b) => (b.datePublished || '').localeCompare(a.datePublished || ''));
const paths = new Set();
for (const i of index) { if (paths.has(i.path)) throw new Error('Ruta duplicada: ' + i.path); paths.add(i.path); }
fs.writeFileSync(path.join(ROOT, 'data', 'articles-index.json'), JSON.stringify(index));

// ---- Interlinking: relacionados por similitud temática (bidireccional, 0 huérfanos) ----
const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ');
const STOP = new Set('de la el los las un una y en para con del al a que por como se su tu mi es o sin sobre lo mas guia completa consejos todo saber debes cual cuales cuando donde bebe bebes'.split(' '));
const tok = (a) => new Set(norm(`${a.title} ${a.primaryKeyword || ''} ${a.slug.replace(/-/g, ' ')}`).split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)));
const toks = index.map(tok);
const live = index.map((a, i) => i).filter((i) => index[i].indexable);
const related = {};
const inbound = new Map(index.map((a) => [a.path, 0]));
for (const i of live) {
  const A = toks[i];
  const scored = [];
  for (const j of live) {
    if (i === j) continue;
    const B = toks[j];
    let inter = 0; for (const w of A) if (B.has(w)) inter++;
    let s = inter / (A.size + B.size - inter || 1);
    if (index[i].category === index[j].category) s += 0.12;
    if (index[i].source === 'wp' && index[j].source === 'new') s += 0.06; // históricos -> nuevos del mismo cluster
    if (index[i].source === 'new' && index[j].source === 'wp') s += 0.04; // nuevos -> históricos
    scored.push([s, j]);
  }
  scored.sort((a, b) => b[0] - a[0]);
  related[index[i].path] = scored.slice(0, 6).map(([, j]) => index[j].path);
  for (const p of related[index[i].path]) inbound.set(p, inbound.get(p) + 1);
}
// garantizar al menos 1 enlace entrante contextual por artículo
for (const i of live) {
  const p = index[i].path;
  if (inbound.get(p) > 0) continue;
  const host = live.filter((j) => j !== i && index[j].category === index[i].category).sort((a, b) => related[index[a].path].length - related[index[b].path].length)[0];
  if (host !== undefined) { related[index[host].path].push(p); inbound.set(p, 1); }
}
fs.writeFileSync(path.join(ROOT, 'data', 'related.json'), JSON.stringify(related));
console.log(`articles-index.json: ${index.length} artículos (${index.filter((i) => i.image).length} con imagen verificada)`);

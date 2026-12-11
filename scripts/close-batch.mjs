#!/usr/bin/env node
// Cierra un lote de la ETAPA 2: normaliza, valida y marca "completed" en data/seo-plan.json (estado persistente).
// Uso: node scripts/close-batch.mjs --batch <n> [--allow-missing-image]   |   --status
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateDoc } from './validate-articles.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLAN = path.join(ROOT, 'data/seo-plan.json');
const NEW_DIR = path.join(ROOT, 'content/new');
const REP = path.join(ROOT, 'data/batch-reports');
fs.mkdirSync(REP, { recursive: true });

const readPlan = () => fs.readFileSync(PLAN, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const writePlan = (p) => fs.writeFileSync(PLAN, p.map((o) => JSON.stringify(o)).join('\n') + '\n');
const plan = readPlan();

if (process.argv.includes('--status')) {
  const c = {}; plan.forEach((p) => (c[p.status] = (c[p.status] || 0) + 1));
  const next = plan.find((p) => p.status !== 'completed');
  console.log({ total: plan.length, ...c, nextBatch: next?.batch ?? null, batches: Math.max(...plan.map((p) => p.batch)) });
  process.exit(0);
}

const n = +process.argv[process.argv.indexOf('--batch') + 1];
const items = plan.filter((p) => p.batch === n);
if (!items.length) { console.error('Lote inexistente'); process.exit(2); }

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').trim().replace(/\s+/g, '-').slice(0, 70).replace(/-+$/, '');
const strip = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// 1) Normalización determinista
for (const it of items) {
  const f = path.join(NEW_DIR, `${it.slug}.json`);
  if (!fs.existsSync(f)) continue;
  let d;
  try { d = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { continue; }
  const now = new Date().toISOString();
  d.source = 'new'; d.type = it.type; d.slug = it.slug; d.category = it.category; d.path = it.path; d.primaryKeyword = it.primaryKeyword;
  d.datePublished ||= now; d.dateModified = d.dateModified && d.dateModified > d.datePublished ? d.dateModified : d.datePublished; d.indexable = true;
  const used = new Set(); const toc = [];
  d.html = (d.html || '').replace(/<(h[23])(\s[^>]*)?>([\s\S]*?)<\/\1>/g, (m, tg, attrs, inner) => {
    let id = (attrs || '').match(/id="([^"]+)"/)?.[1] || norm(strip(inner)) || 'seccion';
    let k = 2; const base = id; while (used.has(id)) id = `${base}-${k++}`; used.add(id);
    if (tg === 'h2') toc.push({ id, text: strip(inner) });
    return `<${tg} id="${id}">${inner}</${tg}>`;
  });
  d.toc = toc;
  // imagen: solo si el ítem tiene requiresImage y el archivo existe (< 100 KB)
  const img = path.join(ROOT, 'public/img/articulos', `${it.slug}.webp`);
  if (it.requiresImage && fs.existsSync(img)) {
    const log = fs.existsSync(path.join(ROOT, 'data/used-image-prompts.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data/used-image-prompts.json'), 'utf8')) : { images: [] };
    const entry = log.images.find((x) => x.slug === it.slug);
    d.image = { src: `/img/articulos/${it.slug}.webp`, alt: entry?.alt || d.image?.alt || it.imageAltBase || d.title, width: entry?.w || 1200, height: entry?.h || 675 };
  } else if (!it.requiresImage) d.image = null;
  d.status = d.status === 'published' ? 'published' : 'draft';
  fs.writeFileSync(f, JSON.stringify(d));
}

// 2) Validación del lote
const batchPaths = items.map((p) => p.path);
const batchDocs = items.map((p) => { try { return JSON.parse(fs.readFileSync(path.join(NEW_DIR, `${p.slug}.json`), 'utf8')); } catch { return {}; } });
const results = items.map((p) => validateDoc(p, { batchPaths, batchDocs, allowMissingImage: process.argv.includes('--allow-missing-image') }));

// 3) Publicar los válidos y marcar completed (los enlaces a ítems del lote que fallen se retiran para no dejar 404)
const okSlugs = new Set(results.filter((r) => r.ok).map((r) => r.slug));
const failedPaths = new Set(items.filter((p) => !okSlugs.has(p.slug)).map((p) => p.path));
for (const it of items) {
  if (!okSlugs.has(it.slug)) continue;
  const f = path.join(NEW_DIR, `${it.slug}.json`);
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (failedPaths.size) d.html = d.html.replace(/<a href="([^"]+)">([\s\S]*?)<\/a>/g, (m, h, t) => (failedPaths.has(h) ? t : m));
  d.status = 'published';
  d.words = results.find((r) => r.slug === it.slug).words;
  fs.writeFileSync(f, JSON.stringify(d));
}
const fresh = readPlan();
for (const p of fresh) if (p.batch === n) p.status = okSlugs.has(p.slug) ? 'completed' : 'pending';
writePlan(fresh);
execSync('node scripts/build-index.mjs', { cwd: ROOT, stdio: 'inherit' });

const report = { batch: n, closedAt: new Date().toISOString(), ok: okSlugs.size, failed: results.filter((r) => !r.ok).map((r) => ({ slug: r.slug, errors: r.errors })), warnings: results.filter((r) => r.warnings.length).map((r) => ({ slug: r.slug, warnings: r.warnings })) };
fs.writeFileSync(path.join(REP, `batch-${String(n).padStart(2, '0')}.json`), JSON.stringify(report, null, 1));
console.log(`Lote ${n}: ${okSlugs.size}/${items.length} completados`);
for (const f of report.failed) console.log(`✗ ${f.slug}: ${f.errors.join(' | ')}`);
process.exit(report.failed.length ? 1 : 0);

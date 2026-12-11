#!/usr/bin/env node
// Verificación 1:1 de TODAS las URLs originales del XML de WordPress + enlaces internos + cobertura de sitemaps.
// Regla: 200 OK en su ruta exacta, o UN solo 301 hacia un destino que responde 200 (sin cadenas ni 404).
// Uso: node scripts/verify-wp-urls.mjs [--base http://localhost:3123] [--serve]
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argBase = process.argv.indexOf('--base');
const PORT = 3123;
const BASE = argBase > -1 ? process.argv[argBase + 1] : `http://localhost:${PORT}`;
const SERVE = process.argv.includes('--serve');

let server;
if (SERVE) {
  server = spawn('npx', ['next', 'start', '-p', String(PORT)], { cwd: ROOT, stdio: 'ignore', detached: true });
  for (let i = 0; i < 60; i++) { try { await fetch(BASE + '/robots.txt'); break; } catch { await new Promise((r) => setTimeout(r, 1000)); } }
}
const stop = () => { if (server) try { process.kill(-server.pid); } catch {} };

const { urls } = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'wp-migrated-urls.json'), 'utf8'));
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'articles-index.json'), 'utf8'));
const redirects = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'redirects.json'), 'utf8'));

async function check(u) {
  const url = BASE + u.path;
  const r = await fetch(url, { redirect: 'manual' });
  const res = { path: u.path, expect: u.expect, status: r.status, ok: false };
  if (r.status === 200) { res.ok = u.expect === 200 || u.expect === '200|301'; return res; }
  if (r.status === 301) {
    const loc = new URL(r.headers.get('location'), BASE);
    res.location = loc.pathname;
    if (u.expect === 301 && u.target && loc.pathname !== u.target) { res.error = `destino ${loc.pathname} ≠ esperado ${u.target}`; return res; }
    const r2 = await fetch(BASE + loc.pathname + loc.search, { redirect: 'manual' });
    res.finalStatus = r2.status;
    res.ok = (u.expect === 301 || u.expect === '200|301') && r2.status === 200;
    if (r2.status !== 200) res.error = r2.status >= 300 && r2.status < 400 ? 'cadena de redirecciones' : `destino responde ${r2.status}`;
    return res;
  }
  res.error = `HTTP ${r.status}`;
  return res;
}

const results = [];
const queue = urls.slice();
await Promise.all(Array.from({ length: 16 }, async () => { while (queue.length) { const u = queue.shift(); try { results.push(await check(u)); } catch (e) { results.push({ path: u.path, ok: false, error: String(e.message) }); } } }));

// ?p= (IDs de WordPress)
const idMap = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'wp-id-map.json'), 'utf8'));
const sampleIds = Object.keys(idMap).slice(0, 25);
for (const id of sampleIds) {
  const r = await fetch(`${BASE}/?p=${id}`, { redirect: 'manual' });
  const ok = r.status === 301 && new URL(r.headers.get('location'), BASE).pathname === idMap[id];
  results.push({ path: `/?p=${id}`, expect: 301, status: r.status, ok, error: ok ? undefined : `esperado 301 -> ${idMap[id]}` });
}

// Enlaces internos dentro de los artículos (estático): deben apuntar a una ruta viva (sin 301 ni 404)
const live = new Set(index.map((a) => a.path));
const extra = ['/', '/herramientas/', '/aviso-legal/', '/privacy-policy/', '/politica-de-cookies/', '/hola-hablamos/', '/terminos-y-condiciones/', '/aviso-de-afiliados/', '/metodologia-editorial/', '/author/babycoche-com/'];
extra.forEach((p) => live.add(p));
const cats = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'categories.json'), 'utf8'));
cats.forEach((c) => live.add(`/category/${c.slug}/`));
const brokenLinks = [];
for (const a of index) {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, a.file), 'utf8'));
  for (const m of (doc.html || '').matchAll(/href="(\/[^"#?]*)/g)) {
    const p = m[1];
    if (p.startsWith('/herramientas/') || p.startsWith('/category/')) continue;
    if (!live.has(p)) brokenLinks.push({ from: a.path, to: p, redirected: redirects.some((r) => r.source === p) });
  }
}

// Cobertura de sitemaps
let sitemapMissing = [];
try {
  const idx = await (await fetch(BASE + '/sitemap-index.xml')).text();
  const maps = [...idx.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const inMaps = new Set();
  for (const m of maps) { const x = await (await fetch(BASE + m)).text(); for (const l of x.matchAll(/<loc>([^<]+)<\/loc>/g)) inMaps.add(new URL(l[1]).pathname); }
  sitemapMissing = index.filter((a) => a.indexable && !inMaps.has(a.path)).map((a) => a.path);
} catch (e) { sitemapMissing = ['(no se pudo leer sitemap-index.xml: ' + e.message + ')']; }

stop();
const failed = results.filter((r) => !r.ok);
const summary = {
  checkedAt: new Date().toISOString(), base: BASE, total: results.length,
  ok200: results.filter((r) => r.ok && r.status === 200).length, ok301: results.filter((r) => r.ok && r.status === 301).length,
  failed: failed.length, brokenInternalLinks: brokenLinks.length, sitemapMissing: sitemapMissing.length,
};
fs.writeFileSync(path.join(ROOT, 'data', 'verify-report.json'), JSON.stringify({ summary, failed, brokenLinks: brokenLinks.slice(0, 500), sitemapMissing }, null, 1));
console.log(summary);
if (failed.length) console.log('Fallos (primeros 20):', failed.slice(0, 20));
if (brokenLinks.length) console.log('Enlaces internos rotos (primeros 10):', brokenLinks.slice(0, 10));
if (sitemapMissing.length) console.log('Fuera del sitemap (primeros 10):', sitemapMissing.slice(0, 10));
process.exit(failed.length || brokenLinks.length || sitemapMissing.length ? 1 : 0);

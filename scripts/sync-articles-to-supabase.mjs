#!/usr/bin/env node
// Sincroniza el catálogo de artículos publicados con Supabase (tabla babycoche_articles) para el chat IA.
// Usa la Edge Function babycoche-sync (token en .env.local). Uso: node scripts/sync-articles-to-supabase.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = Object.fromEntries((fs.existsSync(path.join(ROOT, '.env.local')) ? fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8') : '').split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const TOKEN = process.env.BC_IMG_TOKEN || env.BC_IMG_TOKEN;
const cats = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/categories.json'), 'utf8')).map((c) => [c.slug, c.name]));
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/articles-index.json'), 'utf8')).filter((a) => a.indexable);
const rows = index.map((a) => ({
  slug: a.slug, title: a.title, category: a.category, category_name: cats[a.category] || a.category, excerpt: a.excerpt,
  featured_image: a.image ? `https://babycoche.com${a.image.src}` : null, read_time: `${a.readingMinutes} min`,
  search_text: [a.primaryKeyword, a.title, a.excerpt, a.slug.replace(/-/g, ' ')].filter(Boolean).join(' '),
}));
const r = await fetch('https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/babycoche-sync', {
  method: 'POST', headers: { 'content-type': 'application/json', 'x-bc-token': TOKEN }, body: JSON.stringify({ rows, deactivateMissing: true }),
});
console.log(r.status, await r.text());

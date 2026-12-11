// Lector mínimo de WXR (WordPress eXtended RSS) sin dependencias.
import fs from 'node:fs';
import path from 'node:path';

export function findWxr(dir) {
  const f = fs.readdirSync(dir).find((n) => /\.xml$/i.test(n) && /wordpress/i.test(n));
  if (!f) throw new Error(`No se encontró ningún export .xml de WordPress en ${dir}`);
  return path.join(dir, f);
}

const cdata = (s) => (s ?? '').replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '');
export const tag = (block, name) => {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  return m ? cdata(m[1].trim()) : '';
};

export function parseWxr(file) {
  const xml = fs.readFileSync(file, 'utf8');
  const head = xml.slice(0, xml.indexOf('<item>'));
  const categories = [...head.matchAll(/<wp:category>([\s\S]*?)<\/wp:category>/g)].map((m) => ({
    id: +tag(m[1], 'wp:term_id'),
    slug: tag(m[1], 'wp:category_nicename'),
    name: tag(m[1], 'wp:cat_name'),
    parent: tag(m[1], 'wp:category_parent'),
    description: tag(m[1], 'wp:category_description'),
  }));
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => {
    const b = m[1];
    const meta = {};
    for (const pm of b.matchAll(/<wp:postmeta>([\s\S]*?)<\/wp:postmeta>/g)) meta[tag(pm[1], 'wp:meta_key')] = tag(pm[1], 'wp:meta_value');
    const terms = [...b.matchAll(/<category domain="([^"]+)" nicename="([^"]+)"><!\[CDATA\[([\s\S]*?)\]\]><\/category>/g)].map((c) => ({ domain: c[1], slug: c[2], name: c[3] }));
    return {
      id: +tag(b, 'wp:post_id'),
      title: tag(b, 'title'),
      link: tag(b, 'link'),
      type: tag(b, 'wp:post_type'),
      status: tag(b, 'wp:status'),
      slug: tag(b, 'wp:post_name'),
      parent: +tag(b, 'wp:post_parent'),
      date: tag(b, 'wp:post_date'),
      dateGmt: tag(b, 'wp:post_date_gmt'),
      modified: tag(b, 'wp:post_modified'),
      content: tag(b, 'content:encoded'),
      excerpt: tag(b, 'excerpt:encoded'),
      attachmentUrl: tag(b, 'wp:attachment_url'),
      terms,
      meta,
    };
  });
  return { categories, items, channel: { title: tag(head, 'title'), description: tag(head, 'description') } };
}

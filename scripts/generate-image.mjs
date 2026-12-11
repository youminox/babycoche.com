#!/usr/bin/env node
// Pipeline de imágenes con TOPE ESTRICTO: "Generar: 20 imagenes en articulos transaccionales"
// - Solo ítems de data/seo-plan.json con requiresImage === true
// - Llama a la Edge Function babycoche-images (gpt-image-2.5-flare · quality low · webp); la clave OpenAI vive en Supabase
// - Contador de seguridad local (archivos + registro) y remoto (token_usage) => nunca más de 20 llamadas exitosas
// - sharp: 1200x675, .webp < 100 KB · registro en data/used-image-prompts.json
// Uso: node scripts/generate-image.mjs --slug <slug> | --all
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_TOTAL_IMAGES = 20; // tope de la primera parte del encargo
const MAX_BYTES = 95 * 1000; // margen bajo 100 KB
const ENDPOINT = 'https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/babycoche-images';
const OUT_DIR = path.join(ROOT, 'public', 'img', 'articulos');
const LOG = path.join(ROOT, 'data', 'used-image-prompts.json');
const PLAN = path.join(ROOT, 'data', 'seo-plan.json');

const env = Object.fromEntries((fs.existsSync(path.join(ROOT, '.env.local')) ? fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8') : '').split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const TOKEN = process.env.BC_IMG_TOKEN || env.BC_IMG_TOKEN;
if (!TOKEN) throw new Error('Falta BC_IMG_TOKEN en .env.local');

const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : { max: MAX_TOTAL_IMAGES, apiCalls: 0, images: [] };
const saveLog = () => fs.writeFileSync(LOG, JSON.stringify(log, null, 1));
const plan = fs.readFileSync(PLAN, 'utf8').trim().split('\n').map((l) => JSON.parse(l));

// Variedad visual determinista: entornos, luz, ángulos y escenas (cero similitud en la Home)
const SETTINGS = [
  'a sunny urban park path lined with plane trees', 'the open boot of a family hatchback in a residential street', 'a bright modern airport terminal near a boarding gate',
  'a calm nursery room with white wooden furniture', 'a gravel forest trail in early autumn', 'a seaside promenade with a low stone wall',
  'a cobblestone old-town square in Spain', 'a quiet suburban sidewalk with hedges', 'a covered shopping street on a rainy day',
  'a mountain lakeside boardwalk', 'a train station platform with clean modern tiles', 'a family apartment hallway next to the front door',
  'a botanical garden with tropical plants', 'a riverside bike lane at golden hour', 'a café terrace in a pedestrian street',
  'a snowy park path in winter', 'an underground car park next to an SUV', 'a beach boardwalk with wooden planks', 'a hotel lobby with marble floor', 'a farmers market street',
];
const SETTINGS_ES = [
  'en un parque urbano con árboles', 'junto al maletero abierto de un coche familiar', 'en la terminal de un aeropuerto moderno',
  'en una habitación infantil luminosa', 'en un sendero de bosque en otoño', 'en un paseo marítimo', 'en una plaza empedrada del casco antiguo',
  'en una acera tranquila de un barrio residencial', 'en una calle comercial cubierta un día de lluvia', 'en una pasarela junto a un lago de montaña',
  'en el andén de una estación de tren', 'en el recibidor de un piso familiar', 'en un jardín botánico', 'junto a un carril bici al atardecer',
  'en una terraza de una calle peatonal', 'en un parque nevado en invierno', 'en un aparcamiento subterráneo junto a un todoterreno',
  'en una pasarela de madera junto a la playa', 'en el vestíbulo de un hotel', 'en una calle con mercado de productores',
];
const LIGHT = ['soft morning light', 'warm golden-hour backlight', 'bright overcast daylight', 'diffused window light', 'late afternoon side light', 'cool blue-hour ambient light'];
const ANGLE = ['eye-level three-quarter view', 'low angle from wheel height', 'over-the-shoulder view of a parent pushing', 'wide establishing shot', 'close-up detail of the frame and wheels with shallow depth of field', 'side profile view'];
const PEOPLE = ['a parent pushing the stroller, face out of frame', 'two parents walking side by side, seen from behind', 'a grandmother adjusting the canopy, face partially hidden', 'no people, the stroller parked', 'a father folding the stroller, hands visible', 'a mother checking on the baby under the canopy, face turned away'];

const hash = (s) => parseInt(crypto.createHash('md5').update(s).digest('hex').slice(0, 8), 16);
function buildPrompt(item, attempt = 0) {
  const usedSigs = new Set(log.images.map((i) => i.signature));
  const usedSettings = new Set(log.images.map((i) => i.setting));
  let h = hash(item.slug) + attempt * 7;
  for (let k = 0; k < 400; k++, h++) {
    const setting = SETTINGS[h % SETTINGS.length];
    if (usedSettings.has(setting) && usedSettings.size < SETTINGS.length) continue; // un entorno distinto por imagen
    const light = LIGHT[(h >>> 3) % LIGHT.length];
    const angle = ANGLE[(h >>> 5) % ANGLE.length];
    const people = PEOPLE[(h >>> 7) % PEOPLE.length];
    const signature = `${setting}|${light}|${angle}`;
    if (usedSigs.has(signature)) continue;
    const subject = item.imageSubject || `a modern ${item.cluster?.includes('gemel') ? 'side-by-side double (twin) stroller' : 'baby stroller'} related to: ${item.primaryKeyword}`;
    const prompt = `Photograph of ${subject}, in ${setting}, ${people}, ${angle}, ${light}`;
    const alt = `${item.imageAltBase || 'Coche de bebé'} ${SETTINGS_ES[SETTINGS.indexOf(setting)]}`;
    return { prompt, setting, light, angle, people, subject, signature, alt };
  }
  throw new Error('No quedan combinaciones visuales únicas');
}

async function compress(buf) {
  for (const q of [70, 62, 55, 48, 42, 36]) {
    const out = await sharp(buf).resize(1200, 675, { fit: 'cover', position: 'attention' }).webp({ quality: q, effort: 6 }).toBuffer();
    if (out.length < MAX_BYTES) return out;
  }
  return sharp(buf).resize(1000, 563, { fit: 'cover' }).webp({ quality: 40 }).toBuffer();
}

async function generate(item) {
  const dest = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(dest) && fs.statSync(dest).size < MAX_BYTES) { console.log('✓ ya existe', item.slug); return; }
  const done = fs.existsSync(OUT_DIR) ? fs.readdirSync(OUT_DIR).filter((f) => f.endsWith('.webp')).length : 0;
  if (log.apiCalls >= MAX_TOTAL_IMAGES || done >= MAX_TOTAL_IMAGES) throw new Error(`TOPE ALCANZADO: ${MAX_TOTAL_IMAGES} imágenes. Bloqueada cualquier llamada extra al API.`);
  if (!item.requiresImage) throw new Error(`${item.slug} no tiene requiresImage: true`);
  const p = buildPrompt(item);
  const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json', 'x-bc-token': TOKEN }, body: JSON.stringify({ slug: item.slug, prompt: p.prompt }) });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error(`API: ${j.error || r.status}`);
  log.apiCalls++;
  const out = await compress(Buffer.from(j.b64, 'base64'));
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(dest, out);
  const meta = await sharp(out).metadata();
  log.images.push({ slug: item.slug, ...p, model: j.model, quality: 'low', bytes: out.length, w: meta.width, h: meta.height, createdAt: new Date().toISOString() });
  saveLog();
  console.log(`✓ ${item.slug} · ${(out.length / 1024).toFixed(1)} KB · ${log.apiCalls}/${MAX_TOTAL_IMAGES}`);
}

const arg = process.argv.indexOf('--slug');
const targets = arg > -1 ? plan.filter((i) => i.slug === process.argv[arg + 1]) : process.argv.includes('--all') ? plan.filter((i) => i.requiresImage) : [];
if (!targets.length) { console.log('Uso: --slug <slug> | --all'); process.exit(1); }
if (plan.filter((i) => i.requiresImage).length > MAX_TOTAL_IMAGES) throw new Error('El plan marca más de 20 requiresImage');
for (const t of targets) {
  try { await generate(t); } catch (e) { console.error('✗', t.slug, e.message); if (/TOPE|billing|quota|unauthorized|model/i.test(e.message)) break; }
}

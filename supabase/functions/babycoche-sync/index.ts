import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// babycoche-sync — upsert del catálogo de artículos (babycoche_articles) que usa el chat para recomendar guías.
// Protegido por el mismo token que babycoche-images (solo se guarda su hash SHA-256).
const TOKEN_SHA256 = "50b35f0274f8dcf8fddf6305533ce5ab3106585a6f80f5991069ce6093efd9ed";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  try {
    if ((await sha256(req.headers.get("x-bc-token") || "")) !== TOKEN_SHA256) return json({ ok: false, error: "unauthorized" }, 401);
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { rows, deactivateMissing } = await req.json();
    if (!Array.isArray(rows) || rows.length > 1000) return json({ ok: false, error: "rows inválidas" }, 400);
    const clean = rows.map((r: Record<string, unknown>) => ({
      slug: String(r.slug).slice(0, 200), title: String(r.title).slice(0, 300), category: String(r.category).slice(0, 100),
      category_name: String(r.category_name).slice(0, 100), excerpt: r.excerpt ? String(r.excerpt).slice(0, 400) : null,
      featured_image: r.featured_image ? String(r.featured_image).slice(0, 300) : null, read_time: String(r.read_time || "6 min").slice(0, 20),
      search_text: r.search_text ? String(r.search_text).slice(0, 1500) : null, active: true, updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase.from("babycoche_articles").upsert(clean, { onConflict: "slug" });
    if (error) return json({ ok: false, error: error.message }, 500);
    if (deactivateMissing) {
      const keep = new Set(clean.map((r) => r.slug));
      const { data } = await supabase.from("babycoche_articles").select("slug").eq("active", true);
      const stale = (data || []).map((r: { slug: string }) => r.slug).filter((s: string) => !keep.has(s));
      if (stale.length) await supabase.from("babycoche_articles").update({ active: false }).in("slug", stale);
    }
    return json({ ok: true, upserted: clean.length });
  } catch (e) {
    return json({ ok: false, error: String((e as Error).message || e) }, 500);
  }
});

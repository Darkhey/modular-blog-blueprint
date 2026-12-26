// Manual article generator of the admin area. Same model, prompt and quality
// rules as the auto-pilot (auto-generate-daily-post).
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { rejectUnauthorized } from "../_shared/requireAdmin.ts";
import { buildInsertRow, buildSystemPrompt, parseAiJson } from "../_shared/blogPrompt.ts";
import { generateText } from "../_shared/claude.ts";
import { validateArticle } from "../_shared/contentStructure.ts";
import { resolveHeroImage } from "../_shared/heroImage.ts";
import { startInteractiveStep } from "../_shared/interactiveStep.ts";
import { keepAliveJson } from "../_shared/keepAlive.ts";

const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
const UNSPLASH_ACCESS_KEY = Deno.env.get("UNSPLASH_ACCESS_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const LENGTHS: Record<string, { instruction: string; minWords: number; hardMinWords: number }> = {
  short: { instruction: "Schreibe einen kompakten Artikel (ca. 900-1.200 Wörter), der eine Frage gründlich beantwortet.", minWords: 900, hardMinWords: 600 },
  medium: { instruction: "Schreibe einen ausführlichen Fachartikel (ca. 1.800-2.500 Wörter).", minWords: 1500, hardMinWords: 1000 },
  long: { instruction: "Schreibe einen umfassenden Ratgeber (ca. 3.000-4.000 Wörter), der das Thema abschließend behandelt.", minWords: 2800, hardMinWords: 1800 },
};

const fail = (error: string, status: number) =>
  new Response(JSON.stringify({ success: false, error }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const rejection = await rejectUnauthorized(req, corsHeaders);
  if (rejection) return rejection;
  if (!LOVABLE_API_KEY) return fail("LOVABLE_API_KEY missing", 500);
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SERVICE_ROLE_KEY) return fail("Supabase environment missing", 500);

  // Works with the rights of the signed-in user: only admins may write posts,
  // and nobody else may trigger paid generations.
  const { createClient } = await import("npm:@supabase/supabase-js");
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: role, error: roleErr } = await supabase.rpc("get_current_user_role");
  if (roleErr || role !== "admin") return fail("Nur für Administratoren.", 403);

  let body: any = {};
  try {
    body = (await req.json()) ?? {};
  } catch {
    body = {};
  }
  return keepAliveJson(generate(supabase, body), corsHeaders);
});

async function generate(supabase: any, body: any): Promise<Record<string, unknown>> {
  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 200) : "";
  const length = LENGTHS[body.articleLength] ?? LENGTHS.medium;
  const status = body.autoPublish ? "published" : "draft";

  const [{ data: categories, error: catErr }, { data: authors }, { data: posts, error: postsErr }] = await Promise.all([
    supabase.from("blog_categories").select("*"),
    supabase.from("blog_authors").select("id").limit(1),
    supabase.from("blog_posts").select("slug, title, status").order("published_at", { ascending: false }),
  ]);
  if (catErr || !categories?.length) {
    throw new Error("Error fetching categories: " + (catErr?.message || "No categories found"));
  }
  if (postsErr) throw new Error("Error fetching existing posts: " + postsErr.message);

  const category =
    categories.find((c: any) => c.slug === body.categorySlug) ??
    categories[Math.floor(Math.random() * categories.length)];
  const published = (posts || []).filter((p: any) => p.status === "published");

  const output = await generateText(
    buildSystemPrompt({
      topicName: category.name,
      lengthInstruction: length.instruction,
      minWords: length.minWords,
      // A topic chosen by the admin may deliberately be close to an existing article.
      existingTitles: topic ? undefined : (posts || []).slice(0, 120).map((p: any) => p.title),
      linkableSlugs: published.slice(0, 40),
    }),
    topic
      ? `Schreibe einen Artikel zum Thema "${topic}" in der Kategorie "${category.name}".`
      : `Schreibe einen neuen Artikel in der Kategorie "${category.name}". Wähle ein Unterthema, das noch NICHT in der obigen Liste vorkommt.`,
  );
  const article = parseAiJson(output);
  const issues = validateArticle(article, null, length.hardMinWords);
  if (issues.length > 0) {
    throw new Error("Qualitätsprüfung fehlgeschlagen: " + issues.map((i) => i.message).join("; "));
  }

  const image = body.imageUrl
    ? { url: String(body.imageUrl), alt: article.image_alt ?? null, credit: null }
    : await resolveHeroImage({
        title: article.title,
        topic: category.name,
        keywords: Array.isArray(article.keywords) ? article.keywords : [],
        imageBrief: article.image_brief,
        imageAlt: article.image_alt,
        unsplashKey: UNSPLASH_ACCESS_KEY,
      });

  const row = buildInsertRow(article, {
    categoryId: category.id,
    authorId: authors?.[0]?.id ?? null,
    topicName: category.name,
    topicColor: category.color || "#2563eb",
    status,
    heroImageUrl: image.url,
    imageAlt: image.alt,
    imageCredit: image.credit,
    existingSlugs: new Set<string>((posts || []).map((p: any) => p.slug)),
  });
  const { error: insertErr } = await supabase.from("blog_posts").insert([row]);
  if (insertErr) throw new Error("Database insert error: " + insertErr.message);

  console.log(`[Generate] Created "${row.title}" (${row.slug}, ${status})`);
  if (row.interactive_elements) startInteractiveStep(SUPABASE_URL!, SERVICE_ROLE_KEY!, row.slug);
  return { success: true, slug: row.slug, title: row.title, status, image_url: image.url };
}

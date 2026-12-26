import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { rejectUnauthorized } from "../_shared/requireAdmin.ts";
import { buildSystemPrompt, parseAiJson, buildInsertRow } from "../_shared/blogPrompt.ts";

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
const OPENAI_MODEL = Deno.env.get("OPENAI_MODEL") || "gpt-4o-mini";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_KEY = Deno.env.get("SUPABASE_ANON_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const rejection = await rejectUnauthorized(req, corsHeaders);
  if (rejection) return rejection;

  // Basic request logging
  console.log(`[Edge] AI Blogpost Cronjob gestartet`);

  // Check for required environment variables
  if (!OPENAI_API_KEY) {
    return new Response(JSON.stringify({ error: "OPENAI_API_KEY missing in project secrets." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (!SUPABASE_URL) {
    return new Response(JSON.stringify({ error: "SUPABASE_URL missing in project secrets." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (!SUPABASE_KEY) {
    return new Response(JSON.stringify({ error: "SUPABASE_ANON_KEY missing in project secrets." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // --- Supabase client initialisieren
  const { createClient } = await import("npm:@supabase/supabase-js");
  const supabase = createClient(SUPABASE_URL!, SUPABASE_KEY!);

  try {
    // 1. Kategorie bestimmen
    const { data: categories, error: catErr } = await supabase
      .from("blog_categories")
      .select("*");
    if (catErr || !categories || categories.length === 0) {
      throw new Error("Keine Kategorien gefunden oder Fehler: " + (catErr?.message ?? "Unbekannt"));
    }

    // Zufällige Kategorie wählen
    const randomCat = categories[Math.floor(Math.random() * categories.length)];
    const topic = randomCat.name;
    const topic_color = randomCat.color || "#2563eb";

    // 2. Prompt für OpenAI bauen (einheitlicher SEO-Standard)
    const sysPrompt = buildSystemPrompt({ topicName: topic });

    // 3. Anfrage an OpenAI
    const userPrompt = `Bitte schreibe einen neuen, eigenständigen Blogartikel in deinem Stil zum Thema "${topic}" für 2025. Wähle ein Unterthema, das Hausbesitzer interessiert. Baue Links zu verwandten Blogs, binde konkrete Tipps oder Fördermittel mit ein.`;

    const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: [
          { role: "system", content: sysPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.85,
        max_tokens: 1800,
      }),
    });

    if (!aiResponse.ok) {
      const err = await aiResponse.text();
      console.error("Fehler von OpenAI:", err);
      throw new Error("OpenAI Fehler: " + err);
    }
    const result = await aiResponse.json();
    const out = result.choices?.[0]?.message?.content;

    if (!out) throw new Error("Keine Antwort von OpenAI.");

    // 4. JSON parsen (direkt, mit Regex-Fallback)
    const meta = parseAiJson(out);

    // 5. AI-Autor als Fallback bestimmen
    const { data: authors } = await supabase
      .from("blog_authors")
      .select("id")
      .limit(1);

    const authorId = authors?.[0]?.id ?? null;
    const catId = randomCat.id ?? null;

    // 6. Einheitliche Insert-Zeile bauen (Slug, faq, Fallbacks, Trimming)
    const row = buildInsertRow(meta, {
      categoryId: catId,
      authorId,
      topicName: topic,
      topicColor: topic_color,
      status: "published",
    });
    meta.slug = row.slug;

    // 7. In blog_posts einfügen
    const { error: insErr } = await supabase.from("blog_posts").insert([row]);

    if (insErr) throw new Error("Fehler beim Speichern im Blog: " + insErr.message);

    console.log("Blogartikel erfolgreich erstellt:", meta.slug);

    return new Response(JSON.stringify({ success: true, slug: meta.slug }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });

  } catch (err) {
    console.error("Konnte AI-Blogartikel nicht erstellen:", err);
    return new Response(JSON.stringify({ error: (err instanceof Error ? err.message : String(err)) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});

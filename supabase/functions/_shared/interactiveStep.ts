// Second generation step: turns the planned interactive elements of an article
// into finished ones. Runs as its own invocation so the article is already
// stored and a slow or failed run never blocks it.

import { parseAiJson } from "./blogPrompt.ts";
import { generateText } from "./claude.ts";
import {
  assembleElements,
  assemblePlays,
  attachInteractiveElements,
  buildPlayUserPrompt,
  buildWidgetSystemPrompt,
  buildWidgetUserPrompt,
  type FinishedInteractive,
  type InteractiveBrief,
  isFinished,
  isPending,
  isPlayBrief,
  parseWidgetResponse,
  type StoredInteractive,
} from "./interactiveElements.ts";
import { buildPlaySystemPrompt } from "./playModules.ts";

interface BuildResult {
  elements: FinishedInteractive[];
  rejected: Array<{ id: string; issues: string[] }>;
}

/** No second attempt after this time, so the run stays within the wall-clock limit. */
const RETRY_BUDGET_MS = 150_000;

/** Generates one group of elements; rejected ones get one more try with the reasons. */
async function build(
  post: { title: string; content: string },
  briefs: InteractiveBrief[],
  kind: "tool" | "play",
): Promise<BuildResult> {
  if (briefs.length === 0) return { elements: [], rejected: [] };
  const startedAt = Date.now();
  const system = kind === "tool" ? buildWidgetSystemPrompt() : buildPlaySystemPrompt();

  const attempt = async (open: InteractiveBrief[], feedback = ""): Promise<BuildResult> => {
    const prompt =
      kind === "tool"
        ? buildWidgetUserPrompt(post.title, post.content, open)
        : buildPlayUserPrompt(post.title, post.content, open);
    const output = await generateText(system, prompt + feedback);
    if (kind === "tool") return assembleElements(open, parseWidgetResponse(output));
    let modules: unknown;
    try {
      modules = parseAiJson(output)?.modules;
    } catch {
      return { elements: [], rejected: open.map((b) => ({ id: b.id, issues: ["Antwort war kein gültiges JSON"] })) };
    }
    return assemblePlays(open, modules);
  };

  const first = await attempt(briefs);
  if (first.rejected.length === 0 || Date.now() - startedAt > RETRY_BUDGET_MS) return first;

  const rejectedIds = new Set(first.rejected.map((r) => r.id));
  try {
    const second = await attempt(
      briefs.filter((b) => rejectedIds.has(b.id)),
      `\n\nDer vorherige Versuch wurde abgelehnt. Behebe das vollständig:\n${first.rejected
        .map((r) => `- ${r.id}: ${r.issues.join("; ")}`)
        .join("\n")}`,
    );
    return { elements: [...first.elements, ...second.elements], rejected: second.rejected };
  } catch (err) {
    console.error("[Interactive] Second attempt failed:", err);
    return first;
  }
}

/** Finishes the planned elements of one article (or of the latest one with open plans). */
export async function programInteractiveElements(supabase: any, slug: string | null) {
  let query = supabase
    .from("blog_posts")
    .select("id, slug, title, content, interactive_elements")
    .not("interactive_elements", "is", null)
    .order("updated_at", { ascending: false })
    .limit(60);
  if (slug) query = query.eq("slug", slug);
  const { data: posts, error } = await query;
  if (error) throw new Error("Error fetching posts: " + error.message);

  const post = (posts || []).find(
    (p: any) => Array.isArray(p.interactive_elements) && p.interactive_elements.some(isPending),
  );
  if (!post) return { slug, programmed: 0, rejected: [], message: "Keine geplanten Elemente offen." };

  const stored = post.interactive_elements as StoredInteractive[];
  const finished = stored.filter(isFinished);
  const briefs = stored.filter(isPending);

  // Independent calls: a failing tool never costs the article its game and vice versa.
  const results = await Promise.allSettled([
    build(post, briefs.filter((b) => !isPlayBrief(b)), "tool"),
    build(post, briefs.filter(isPlayBrief), "play"),
  ]);
  const built = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  const added = built.flatMap((b) => b.elements);
  const rejected = built.flatMap((b) => b.rejected);

  // Plans that could not be finished are dropped so the article stays clean.
  const elements = [...finished, ...added];
  const { content } = attachInteractiveElements(post.content, elements);
  const { error: updateErr } = await supabase
    .from("blog_posts")
    .update({ content, interactive_elements: elements.length > 0 ? elements : null })
    .eq("id", post.id);
  if (updateErr) throw new Error("Database update error: " + updateErr.message);

  if (rejected.length > 0) console.warn("[Interactive] Rejected:", JSON.stringify(rejected));
  const failure = results.find((r): r is PromiseRejectedResult => r.status === "rejected");
  if (failure) {
    console.error("[Interactive] Generation failed:", failure.reason);
    if (added.length === 0) throw failure.reason;
  }
  console.log(`[Interactive] Finished ${added.length} element(s) for "${post.slug}"`);
  return { slug: post.slug, programmed: added.length, rejected };
}

/** Starts the second step as a separate invocation of auto-generate-daily-post. */
export function startInteractiveStep(supabaseUrl: string, key: string, slug: string) {
  const call = fetch(`${supabaseUrl}/functions/v1/auto-generate-daily-post`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ mode: "interactive", slug }),
  })
    .then((res) => res.text())
    .catch((e) => console.error("[Interactive] Step failed to start:", e));
  const runtime = (globalThis as any).EdgeRuntime;
  if (runtime?.waitUntil) runtime.waitUntil(call);
}

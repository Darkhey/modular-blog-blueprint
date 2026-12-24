// Access guard for functions that spend AI credits or write with the service
// role. The gateway's verify_jwt is no protection: the public anon key passes it.

interface Env {
  get(name: string): string | undefined;
}

/** Compares digests, so the duration reveals nothing about the secret. */
async function sameSecret(given: string, expected: string | undefined): Promise<boolean> {
  if (!given || !expected) return false;
  const digest = async (s: string) =>
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [a, b] = await Promise.all([digest(given), digest(expected)]);
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0;
}

/**
 * Allows the service role (self-invocation), cron jobs sending `x-cron-secret`
 * (function secret CRON_SECRET) and signed-in admins. Returns the rejection
 * to send back, or null if the caller may proceed.
 */
export async function rejectUnauthorized(
  req: Request,
  corsHeaders: Record<string, string>,
  env: Env = (globalThis as unknown as { Deno: { env: Env } }).Deno.env,
): Promise<Response | null> {
  const reject = (error: string, status: number) =>
    new Response(JSON.stringify({ success: false, error }), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (await sameSecret(req.headers.get("x-cron-secret") ?? "", env.get("CRON_SECRET"))) return null;

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return reject("Anmeldung erforderlich.", 401);
  if (await sameSecret(token, env.get("SUPABASE_SERVICE_ROLE_KEY"))) return null;

  // The database verifies the token and reads the role of its user.
  try {
    const res = await fetch(`${env.get("SUPABASE_URL")}/rest/v1/rpc/get_current_user_role`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: env.get("SUPABASE_ANON_KEY") ?? "",
        "Content-Type": "application/json",
      },
      body: "{}",
    });
    if (res.status === 401) return reject("Anmeldung ungültig oder abgelaufen.", 401);
    if (res.ok && (await res.json()) === "admin") return null;
  } catch (err) {
    console.error("[Auth] Role check failed:", err);
  }
  return reject("Nur für Administratoren.", 403);
}

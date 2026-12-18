// Text generation with Claude through the Lovable AI Gateway (Messages API).
import type {} from "./ai-gateway/models.d.ts";
import {
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  streamMessage,
} from "npm:@lovable.dev/ai-gateway@0.3.7";

export const ARTICLE_MODEL = "anthropic/claude-opus-5-5";

function coded(message: string, code: string) {
  const e = new Error(message);
  (e as Error & { code?: string }).code = code;
  return e;
}

/** Streams one Claude answer to its end and returns the full text. */
export async function generateText(system: string, user: string): Promise<string> {
  try {
    const stream = await streamMessage({
      model: ARTICLE_MODEL,
      max_tokens: 32000,
      system,
      messages: [{ role: "user", content: user }],
    });

    let text = "";
    let stopReason: string | null | undefined;
    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        text += event.delta.text;
      } else if (event.type === "message_delta") {
        stopReason = event.delta.stop_reason;
      }
    }
    if (!text.trim()) throw coded("Leere Antwort vom KI-Modell.", "gateway_error");
    if (stopReason === "max_tokens") throw coded("Antwort des KI-Modells wurde abgeschnitten.", "gateway_error");
    if (stopReason === "refusal") throw coded("Das KI-Modell hat die Anfrage abgelehnt.", "gateway_error");
    return text;
  } catch (err) {
    if (err instanceof RateLimitError) {
      throw coded("Rate-Limit erreicht – bitte später erneut versuchen.", "rate_limited");
    }
    if (err instanceof PaymentRequiredError) {
      throw coded(
        "Guthaben aufgebraucht: Bitte Credits im Lovable-Workspace aufladen, sonst pausiert der Auto-Pilot.",
        "credits_exhausted",
      );
    }
    if (err instanceof GatewayError) {
      throw coded(`AI Gateway Fehler (${err.httpStatus ?? err.code}): ${String(err.message).slice(0, 500)}`, "gateway_error");
    }
    throw err;
  }
}

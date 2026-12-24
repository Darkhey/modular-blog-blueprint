// Long article runs exceed the 150 s idle limit of edge requests. The response
// therefore starts immediately and sends whitespace until the JSON result is
// ready (leading whitespace is valid JSON). The status is always 200; callers
// check `success` in the body.

export function keepAliveJson(
  work: Promise<Record<string, unknown>>,
  headers: Record<string, string>,
  intervalMs = 10_000,
): Response {
  const result = work.catch((err) => ({
    success: false,
    error: err instanceof Error ? err.message : String(err),
  }));
  // Finish the run even when the caller (e.g. a cron job) disconnects early.
  const runtime = (globalThis as { EdgeRuntime?: { waitUntil?: (p: Promise<unknown>) => void } }).EdgeRuntime;
  runtime?.waitUntil?.(result);

  const encoder = new TextEncoder();
  let timer: ReturnType<typeof setInterval> | undefined;
  let open = true;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(" "));
      timer = setInterval(() => open && controller.enqueue(encoder.encode(" ")), intervalMs);
      result.then((body) => {
        clearInterval(timer);
        if (!open) return;
        open = false;
        controller.enqueue(encoder.encode(JSON.stringify(body)));
        controller.close();
      });
    },
    cancel() {
      open = false;
      clearInterval(timer);
    },
  });
  return new Response(stream, { headers: { ...headers, "Content-Type": "application/json" } });
}

// Never log raw reports: URLs can contain receipt tokens and search terms.
const directives = new Set([
  "default-src", "base-uri", "object-src", "frame-ancestors", "form-action",
  "script-src", "script-src-elem", "script-src-attr", "style-src", "style-src-elem",
  "style-src-attr", "font-src", "img-src", "media-src", "worker-src", "connect-src", "frame-src",
]);
const samples = new Map<string, number>();
const limit = 16 * 1024;

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, {status:403});
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/csp-report") return new Response(null, {status:415});
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, {status:400});
  try {
    let size = 0;
    const decoder = new TextDecoder();
    let json = "";
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return new Response(null, {status:413});
      }
      json += decoder.decode(value, {stream:true});
    }
    const report = JSON.parse(json + decoder.decode())?.["csp-report"];
    const directive = report?.["effective-directive"] ?? report?.["violated-directive"];
    if (!directives.has(directive)) return new Response(null, {status:400});
    const blocked = report["blocked-uri"];
    const kind = blocked === "inline" || blocked === "eval" ? blocked : "resource";
    const key = directive + " " + kind;
    const now = Date.now();
    if (now - (samples.get(key) ?? 0) >= 60_000) {
      samples.set(key, now);
      console.warn("[CSP report-only]", key);
    }
    return new Response(null, {status:204});
  } catch {
    return new Response(null, {status:400});
  }
}


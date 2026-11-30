/**
 * Privacy-safe error reporting. Off unless ERROR_WEBHOOK_URL is set.
 * Pure helpers live here so they can be unit tested; the Next.js hook is in src/instrumentation.ts.
 *
 * What is sent: error name, a scrubbed message, a scrubbed route, the Next.js digest, time, environment.
 * What is never sent: request headers, cookies, bodies, IP addresses, emails, names, or private link tokens.
 */

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const TOKENISH = /[A-Za-z0-9_-]{20,}/g; // private-link tokens, API keys, ids
const URL_QUERY = /(\?[^\s"')]*)/g;

export function scrubText(input: string, max = 300): string {
  // Database driver errors can echo the SQL and its parameter values (names, emails, tokens). Never forward them.
  if (/^Failed query/i.test(input) || /\nparams:/i.test(input)) return "Database query failed";
  return input.replace(EMAIL, "[email]").replace(URL_QUERY, "?[query]").replace(TOKENISH, "[redacted]").slice(0, max);
}

/** /g/<adminToken> and /r/<token>/wishlist become /g/[token] and /r/[token]/wishlist. Query strings are dropped. */
export function scrubRoute(path: string): string {
  const [pathname] = path.split("?");
  return pathname.replace(/^\/(g|r)\/[^/]+/, "/$1/[token]").replace(TOKENISH, "[redacted]");
}

export interface ErrorReport {
  name: string;
  message: string;
  route: string;
  digest?: string;
  env: string;
  at: string;
}

export function buildReport(err: unknown, path: string, env = process.env.NODE_ENV ?? "unknown"): ErrorReport {
  const e = err instanceof Error ? err : new Error(String(err));
  return {
    name: e.name,
    message: scrubText(e.message),
    route: scrubRoute(path),
    digest: (err as { digest?: string } | null)?.digest,
    env,
    at: new Date().toISOString(),
  };
}

/** Never throws, never blocks the request for long. */
export async function sendReport(report: ErrorReport, url = process.env.ERROR_WEBHOOK_URL): Promise<boolean> {
  if (!url) return false;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: `Secret Santa error in ${report.route}: ${report.name}: ${report.message}`, ...report }),
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

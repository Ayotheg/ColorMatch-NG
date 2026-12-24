/* global process */
// PostHog Logs export for the Vercel functions (the "_" prefix keeps it from being routed).
// Only lines passed to logToPostHog() are exported; console output is not.
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";

const token = process.env.VITE_POSTHOG_PROJECT_TOKEN?.trim();
const host = process.env.VITE_POSTHOG_HOST?.trim();

const FLUSH_TIMEOUT_MS = 2000;
const SEVERITY_NUMBERS = { info: 9, warn: 13, error: 17 };

// null when unconfigured; _posthog.js already warns about the missing variable.
function createProvider() {
  if (!token || !host) return null;
  try {
    return new LoggerProvider({
      resource: resourceFromAttributes({
        "service.name": "colormatch-api",
        "deployment.environment": process.env.VERCEL_ENV || "development",
      }),
      processors: [
        new BatchLogRecordProcessor({
          exporter: new OTLPLogExporter({
            url: `${host.replace(/\/+$/, "")}/i/v1/logs`,
            headers: { Authorization: `Bearer ${token}` },
            timeoutMillis: FLUSH_TIMEOUT_MS,
          }),
        }),
      ],
    });
  } catch (err) {
    console.warn("[posthog-logs] Setup failed:", err?.message || err);
    return null;
  }
}

const provider = createProvider();
const logger = provider?.getLogger("colormatch-api");

export function logToPostHog(req, level, body, attributes = {}) {
  const distinctId = req.headers?.["x-posthog-distinct-id"];
  const sessionId = req.headers?.["x-posthog-session-id"];
  try {
    logger?.emit({
      severityNumber: SEVERITY_NUMBERS[level],
      severityText: level,
      body,
      attributes: {
        ...attributes,
        ...(distinctId ? { posthogDistinctId: String(distinctId) } : {}),
        ...(sessionId ? { sessionId: String(sessionId) } : {}),
      },
    });
  } catch (err) {
    console.warn("[posthog-logs] Emit failed:", err?.message || err);
  }
}

// Vercel can freeze a function once it responds, so each invocation flushes before
// returning. The wait is capped and never throws.
export async function flushLogs() {
  if (!provider) return;
  let timer;
  try {
    await Promise.race([
      provider.forceFlush(),
      new Promise((resolve) => {
        timer = setTimeout(resolve, FLUSH_TIMEOUT_MS);
      }),
    ]);
  } catch (err) {
    console.warn("[posthog-logs] Flush failed:", err?.message || err);
  } finally {
    clearTimeout(timer);
  }
}

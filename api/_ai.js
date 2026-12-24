// PostHog AI Observability for the Gemini REST calls in chat.js and suggest.js
// (the "_" prefix keeps this file from being routed).
import { randomUUID } from "node:crypto";
import { posthog } from "./_posthog.js";

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

// Room photo bytes are never sent: the privacy policy says photos are not stored.
function toMessage(content) {
  return {
    role: content.role === "model" ? "assistant" : "user",
    content: (content.parts || []).map((part) => ({
      type: "text",
      text: part.inline_data ? "[room photo omitted]" : part.text,
    })),
  };
}

function toProperties({ request, data }) {
  const config = request.generationConfig || {};
  const usage = data?.usageMetadata;
  const candidate = data?.candidates?.[0];
  const reply = (candidate?.content?.parts || [])
    .filter((p) => typeof p?.text === "string" && !p.thought)
    .map((p) => p.text)
    .join("");

  return {
    $ai_input: [
      { role: "system", content: request.system_instruction.parts[0].text },
      ...request.contents.map(toMessage),
    ],
    $ai_output_choices: reply ? [{ role: "assistant", content: reply }] : undefined,
    $ai_input_tokens: usage?.promptTokenCount,
    // Gemini bills thinking tokens as output.
    $ai_output_tokens: usage
      ? (usage.candidatesTokenCount || 0) + (usage.thoughtsTokenCount || 0)
      : undefined,
    $ai_cache_read_input_tokens: usage?.cachedContentTokenCount,
    $ai_stop_reason: candidate?.finishReason,
    $ai_temperature: config.temperature,
    $ai_max_tokens: config.maxOutputTokens,
  };
}

/**
 * One trace per API request (one turn). Every model attempt in it, including the
 * fallback model, becomes a generation. Await `flush()` before responding,
 * because a Vercel function can freeze once the response is sent.
 */
export function startTrace(req, { spanName, sessionId = null }) {
  const traceId = randomUUID();
  const headerId = req.headers?.["x-posthog-distinct-id"];
  const browserSessionId = req.headers?.["x-posthog-session-id"];
  const pending = [];

  return {
    generation(model) {
      let request = null;
      let status;
      let data = null;
      let startedAt = 0;

      return {
        request(body) {
          request = body;
          startedAt = Date.now();
        },
        response(httpStatus, body) {
          status = httpStatus;
          data = body;
        },
        end(error) {
          if (!posthog || !request) return;
          try {
            const sent = posthog.captureImmediate({
              distinctId: headerId || traceId,
              event: "$ai_generation",
              properties: {
                ...toProperties({ request, data }),
                $ai_trace_id: traceId,
                $ai_session_id: sessionId,
                $ai_span_id: randomUUID(),
                $ai_span_name: spanName,
                $ai_provider: "gemini",
                $ai_model: model,
                $ai_base_url: GEMINI_BASE_URL,
                $ai_latency: (Date.now() - startedAt) / 1000,
                $ai_http_status: status,
                $ai_is_error: Boolean(error),
                $ai_error: error ? String(error.message || error) : undefined,
                ...(browserSessionId ? { $session_id: browserSessionId } : {}),
                ...(headerId ? {} : { $process_person_profile: false }),
              },
            });
            pending.push(Promise.resolve(sent).catch(() => {}));
          } catch {
            /* analytics must never fail the request */
          }
        },
      };
    },
    flush: () => Promise.all(pending),
  };
}

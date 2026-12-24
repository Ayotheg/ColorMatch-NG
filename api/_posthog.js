/* global process */
// Shared PostHog client for the Vercel functions (the "_" prefix keeps it from being routed).
import { PostHog } from "posthog-node";

const token = process.env.VITE_POSTHOG_PROJECT_TOKEN?.trim();
const host = process.env.VITE_POSTHOG_HOST?.trim();

if ((!token || !host) && process.env.VERCEL_ENV !== "production") {
  const missing = token ? "VITE_POSTHOG_HOST" : "VITE_POSTHOG_PROJECT_TOKEN";
  console.warn(
    `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`
  );
}

// null when unconfigured. Functions can freeze after responding, so send with
// `await posthog?.captureImmediate(...)`.
export const posthog =
  token && host
    ? new PostHog(token, {
        host,
        flushAt: 1,
        flushInterval: 0,
        requestTimeout: 3000,
        fetchRetryCount: 0,
      })
    : null;

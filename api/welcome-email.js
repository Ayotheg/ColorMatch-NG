// ============================================================
// Vercel Serverless Function: /api/welcome-email
// Sends a one-time welcome email using a Resend hosted Template
// (RESEND_WELCOME_TEMPLATE_ID) and syncs opted-in users to a
// Resend Audience (RESEND_AUDIENCE_ID) for Broadcasts.
// ============================================================

const RESEND_API_BASE = "https://api.resend.com";

function getFirstName(fullName = "", email = "") {
  const clean = String(fullName || "").trim();
  if (clean) return clean.split(/\s+/)[0];
  const local = String(email || "").split("@")[0] || "";
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : "there";
}

function getSupabaseEnv() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").replace(/\/+$/, "");
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return { url, anonKey, serviceKey };
}

async function verifySupabaseUser(accessToken, { url, anonKey, serviceKey }) {
  const apiKey = serviceKey || anonKey;
  if (!url || !apiKey || !accessToken) return null;

  const res = await fetch(`${url}/auth/v1/user`, {
    method: "GET",
    headers: {
      apikey: apiKey,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) return null;
  const user = await res.json();
  if (!user?.id || !user?.email) return null;
  return user;
}

function makePostgrestHeaders(accessToken, { anonKey, serviceKey }) {
  if (serviceKey) {
    return {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
    };
  }
  return {
    apikey: anonKey,
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  };
}

async function ensureProfileRow(user, accessToken, env, optInValue) {
  const headers = makePostgrestHeaders(accessToken, env);
  const fullName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email.split("@")[0] ||
    "";

  const payload = {
    id: user.id,
    full_name: fullName,
    ...(typeof optInValue === "boolean" ? { marketing_opt_in: optInValue } : {}),
  };

  await fetch(`${env.url}/rest/v1/profiles?on_conflict=id`, {
    method: "POST",
    headers: {
      ...headers,
      Prefer: "resolution=ignore-duplicates,return=minimal",
    },
    body: JSON.stringify(payload),
  });
}

async function updateOptInColumn(userId, marketingOptIn, accessToken, env) {
  const headers = makePostgrestHeaders(accessToken, env);
  await fetch(`${env.url}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`, {
    method: "PATCH",
    headers: {
      ...headers,
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      marketing_opt_in: Boolean(marketingOptIn),
      updated_at: new Date().toISOString(),
    }),
  });
}

async function claimWelcomeSend(userId, accessToken, env, { marketingOptIn } = {}) {
  const headers = makePostgrestHeaders(accessToken, env);
  const nowIso = new Date().toISOString();
  const body = {
    welcome_email_sent_at: nowIso,
    updated_at: nowIso,
    ...(typeof marketingOptIn === "boolean" ? { marketing_opt_in: marketingOptIn } : {}),
  };

  const res = await fetch(
    `${env.url}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&welcome_email_sent_at=is.null`,
    {
      method: "PATCH",
      headers: {
        ...headers,
        Prefer: "return=representation",
      },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Profile claim failed (${res.status}): ${errText}`);
  }

  const rows = await res.json();
  return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
}

async function releaseWelcomeClaim(userId, accessToken, env) {
  const headers = makePostgrestHeaders(accessToken, env);
  await fetch(`${env.url}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`, {
    method: "PATCH",
    headers: {
      ...headers,
      Prefer: "return=minimal",
    },
    body: JSON.stringify({ welcome_email_sent_at: null }),
  }).catch(() => {});
}

async function syncResendAudience({ apiKey, audienceId, email, fullName, subscribed }) {
  if (!apiKey || !audienceId || !email) return { synced: false };

  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  const firstName = parts[0] || "";
  const lastName = parts.slice(1).join(" ");

  const res = await fetch(
    `${RESEND_API_BASE}/audiences/${encodeURIComponent(audienceId)}/contacts`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        ...(firstName ? { first_name: firstName } : {}),
        ...(lastName ? { last_name: lastName } : {}),
        unsubscribed: !subscribed,
      }),
    }
  );

  return { synced: res.ok, status: res.status };
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const authHeader = String(req.headers?.authorization || req.headers?.Authorization || "");
  const accessToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!accessToken) {
    return res.status(401).json({ error: "Missing authorization token." });
  }

  const env = getSupabaseEnv();
  if (!env.url || !(env.serviceKey || env.anonKey)) {
    return res.status(200).json({ ok: true, skipped: "SUPABASE_NOT_CONFIGURED" });
  }

  const user = await verifySupabaseUser(accessToken, env);
  if (!user) {
    return res.status(401).json({ error: "Invalid or expired session." });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const action = body.action === "sync_preferences" ? "sync_preferences" : "welcome";
  const hasExplicitOptIn = typeof body.marketingOptIn === "boolean";

  const resendApiKey = (process.env.RESEND_API_KEY || "").trim();
  const resendTemplateId = (process.env.RESEND_WELCOME_TEMPLATE_ID || "").trim();
  const resendFrom = (process.env.RESEND_FROM_EMAIL || "").trim();
  const resendAudienceId = (process.env.RESEND_AUDIENCE_ID || "").trim();

  const fullName =
    body.fullName ||
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    "";

  try {
    await ensureProfileRow(user, accessToken, env, hasExplicitOptIn ? body.marketingOptIn : undefined);

    if (action === "sync_preferences") {
      if (hasExplicitOptIn) {
        await updateOptInColumn(user.id, body.marketingOptIn, accessToken, env);
      }
      const audienceRes = hasExplicitOptIn
        ? await syncResendAudience({
            apiKey: resendApiKey,
            audienceId: resendAudienceId,
            email: user.email,
            fullName,
            subscribed: body.marketingOptIn,
          })
        : { synced: false };

      return res.status(200).json({
        ok: true,
        action: "sync_preferences",
        audienceSynced: audienceRes.synced,
      });
    }

    if (!resendApiKey) {
      if (hasExplicitOptIn) {
        await updateOptInColumn(user.id, body.marketingOptIn, accessToken, env);
      }
      return res.status(200).json({ ok: true, skipped: "RESEND_NOT_CONFIGURED" });
    }

    // Always sync Resend Audience first if user explicitly opted in
    let audienceRes = { synced: false };
    if (hasExplicitOptIn) {
      await updateOptInColumn(user.id, body.marketingOptIn, accessToken, env);
      audienceRes = await syncResendAudience({
        apiKey: resendApiKey,
        audienceId: resendAudienceId,
        email: user.email,
        fullName,
        subscribed: body.marketingOptIn,
      });
    }

    // Require a hosted Resend template ID — no inline HTML in code
    if (!resendTemplateId) {
      return res.status(200).json({
        ok: true,
        skipped: "RESEND_TEMPLATE_NOT_CONFIGURED",
        audienceSynced: audienceRes.synced,
      });
    }

    const claimedRow = await claimWelcomeSend(user.id, accessToken, env, {
      marketingOptIn: hasExplicitOptIn ? body.marketingOptIn : undefined,
    });

    if (!claimedRow) {
      return res.status(200).json({
        ok: true,
        alreadySent: true,
        audienceSynced: audienceRes.synced,
      });
    }

    const effectiveOptIn = hasExplicitOptIn
      ? body.marketingOptIn
      : Boolean(claimedRow.marketing_opt_in ?? user.user_metadata?.marketing_opt_in);

    if (!hasExplicitOptIn && effectiveOptIn) {
      audienceRes = await syncResendAudience({
        apiKey: resendApiKey,
        audienceId: resendAudienceId,
        email: user.email,
        fullName: claimedRow.full_name || fullName,
        subscribed: true,
      });
    }

    const originHeader = String(req.headers?.origin || "");
    const appUrl =
      process.env.APP_URL ||
      (/^https?:\/\//i.test(originHeader) ? originHeader : "https://colormatch-ng.vercel.app");

    const firstName = getFirstName(claimedRow.full_name || fullName, user.email);

    const payload = {
      to: [user.email],
      ...(resendFrom ? { from: resendFrom } : {}),
      template: {
        id: resendTemplateId,
        variables: {
          first_name: firstName,
          app_url: appUrl,
        },
      },
    };

    const sendRes = await fetch(`${RESEND_API_BASE}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!sendRes.ok) {
      const errBody = await sendRes.text().catch(() => "");
      console.error("[/api/welcome-email] Resend template send failed:", sendRes.status, errBody);
      await releaseWelcomeClaim(user.id, accessToken, env);
      return res.status(502).json({
        error: "Could not send welcome email via Resend.",
        audienceSynced: audienceRes.synced,
      });
    }

    const sendData = await sendRes.json().catch(() => ({}));

    return res.status(200).json({
      ok: true,
      sent: true,
      emailId: sendData?.id || null,
      audienceSynced: audienceRes.synced,
    });
  } catch (err) {
    console.error("[/api/welcome-email] Error:", err);
    return res.status(500).json({ error: "Welcome email service error." });
  }
}

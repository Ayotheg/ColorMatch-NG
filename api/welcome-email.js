// ============================================================
// Vercel Serverless Function: /api/welcome-email
// Sends a one-time branded ColorMatch NG welcome email via Resend
// on first login (Google OAuth or Email) and optionally syncs
// email announcement opt-in to a Resend Audience for Broadcasts.
// ============================================================

const RESEND_API_BASE = "https://api.resend.com";

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getFirstName(fullName = "", email = "") {
  const clean = String(fullName || "").trim();
  if (clean) return clean.split(/\s+/)[0];
  const local = String(email || "").split("@")[0] || "";
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : "there";
}

export function buildWelcomeEmail({ fullName = "", email = "", marketingOptIn = false, appUrl = "" } = {}) {
  const firstName = getFirstName(fullName, email);
  const safeName = escapeHtml(firstName);
  const safeUrl = escapeHtml(appUrl || "https://colormatch-ng.vercel.app");

  const subject = "Welcome to ColorMatch NG — Your Nigerian Paint Studio";

  const announcementLineHtml = marketingOptIn
    ? `<p style="margin:16px 0 0;font-size:13px;line-height:1.6;color:#5A534C;">You're also subscribed to <strong>ColorMatch NG announcements &amp; paint tips</strong>. You can update this anytime in your Profile.</p>`
    : `<p style="margin:16px 0 0;font-size:13px;line-height:1.6;color:#5A534C;">Want seasonal paint guides and new chart updates later? Turn on <strong>Email Announcements</strong> anytime in your Profile.</p>`;

  const announcementLineText = marketingOptIn
    ? "You're also subscribed to ColorMatch NG announcements & paint tips. You can update this anytime in your Profile."
    : "Want seasonal paint guides and new chart updates later? Turn on Email Announcements anytime in your Profile.";

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FAF6F0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#171615;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF6F0;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border-radius:24px;border:1px solid #EAE2D6;overflow:hidden;">
            <tr>
              <td style="padding:28px 32px 20px;background:linear-gradient(135deg,#221F1D 0%,#141210 100%);">
                <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#F2A66B;">
                  COLORMATCH NG · PAINT STUDIO
                </p>
                <h1 style="margin:10px 0 0;font-size:24px;line-height:1.25;font-weight:800;color:#FFFFFF;">
                  Welcome to your paint studio, ${safeName}.
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px 32px;">
                <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#2E2A27;">
                  Thanks for signing in to <strong>ColorMatch NG</strong>. You're all set to pick real Finecoat/Shield and Prestige walk-in paint codes without guesswork.
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF6F0;border-radius:16px;border:1px solid #EFE7DB;margin:18px 0 22px;">
                  <tr>
                    <td style="padding:18px 20px;">
                      <p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#B24A03;">
                        WHAT YOU UNLOCKED
                      </p>
                      <p style="margin:0 0 8px;font-size:14px;line-height:1.55;color:#2E2A27;">
                        <strong>• 6-Step Studio &amp; 1-Color Catalog:</strong> Preview Emulsion, Satin, Texcoat, and Gloss (doors &amp; windows) with exact shop codes.
                      </p>
                      <p style="margin:0 0 8px;font-size:14px;line-height:1.55;color:#2E2A27;">
                        <strong>• 3 Daily Matchi AI Checks:</strong> Snap or upload your room photo for instant tile and daylight matching.
                      </p>
                      <p style="margin:0;font-size:14px;line-height:1.55;color:#2E2A27;">
                        <strong>• Cloud-Synced Palettes:</strong> Save paint slips and open them right at the paint shop from any device.
                      </p>
                    </td>
                  </tr>
                </table>

                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 8px;">
                  <tr>
                    <td align="center" bgcolor="#B24A03" style="border-radius:999px;">
                      <a href="${safeUrl}/step1-room" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 26px;font-size:13px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#FFFFFF;text-decoration:none;">
                        Open Paint Studio
                      </a>
                    </td>
                  </tr>
                </table>

                ${announcementLineHtml}

                <hr style="border:none;border-top:1px solid #EFE7DB;margin:24px 0 16px;" />
                <p style="margin:0;font-size:12px;line-height:1.6;color:#7A7269;">
                  Always test a small sample pot in your room's natural daylight before painting full walls.<br />
                  — ColorMatch NG
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `Welcome to ColorMatch NG, ${firstName}!`,
    "",
    "Thanks for signing in. You're all set to pick real Finecoat/Shield and Prestige walk-in paint codes without guesswork:",
    "- 6-Step Studio & 1-Color Catalog: Preview Emulsion, Satin, Texcoat, and Gloss (doors & windows) with exact shop codes.",
    "- 3 Daily Matchi AI Checks: Upload or snap a room photo for tile & daylight matching.",
    "- Cloud-Synced Palettes: Keep your paint shop slips ready across devices.",
    "",
    `Open Paint Studio: ${appUrl || "https://colormatch-ng.vercel.app"}/step1-room`,
    "",
    announcementLineText,
    "",
    "— ColorMatch NG",
  ].join("\n");

  return { subject, html, text };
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

  // Insert-if-missing without overwriting an existing welcome_email_sent_at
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

  const res = await fetch(`${RESEND_API_BASE}/audiences/${encodeURIComponent(audienceId)}/contacts`, {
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
  });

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
  const resendApiKey = process.env.RESEND_API_KEY || "";
  const resendFrom = process.env.RESEND_FROM_EMAIL || "ColorMatch NG <onboarding@resend.dev>";
  const resendAudienceId = process.env.RESEND_AUDIENCE_ID || "";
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

    const claimedRow = await claimWelcomeSend(user.id, accessToken, env, {
      marketingOptIn: hasExplicitOptIn ? body.marketingOptIn : undefined,
    });

    if (!claimedRow) {
      if (hasExplicitOptIn) {
        await updateOptInColumn(user.id, body.marketingOptIn, accessToken, env);
        await syncResendAudience({
          apiKey: resendApiKey,
          audienceId: resendAudienceId,
          email: user.email,
          fullName,
          subscribed: body.marketingOptIn,
        });
      }
      return res.status(200).json({ ok: true, alreadySent: true });
    }

    const effectiveOptIn = hasExplicitOptIn
      ? body.marketingOptIn
      : Boolean(claimedRow.marketing_opt_in ?? user.user_metadata?.marketing_opt_in);

    const originHeader = String(req.headers?.origin || "");
    const appUrl =
      process.env.APP_URL ||
      (/^https?:\/\//i.test(originHeader) ? originHeader : "https://colormatch-ng.vercel.app");

    const { subject, html, text } = buildWelcomeEmail({
      fullName: claimedRow.full_name || fullName,
      email: user.email,
      marketingOptIn: effectiveOptIn,
      appUrl,
    });

    const sendRes = await fetch(`${RESEND_API_BASE}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: resendFrom,
        to: [user.email],
        subject,
        html,
        text,
      }),
    });

    if (!sendRes.ok) {
      const errBody = await sendRes.text().catch(() => "");
      console.error("[/api/welcome-email] Resend send failed:", sendRes.status, errBody);
      await releaseWelcomeClaim(user.id, accessToken, env);
      return res.status(502).json({ error: "Could not send welcome email via Resend." });
    }

    const sendData = await sendRes.json().catch(() => ({}));

    const audienceRes = effectiveOptIn
      ? await syncResendAudience({
          apiKey: resendApiKey,
          audienceId: resendAudienceId,
          email: user.email,
          fullName: claimedRow.full_name || fullName,
          subscribed: true,
        })
      : { synced: false };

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

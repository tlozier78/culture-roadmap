// Culture ROADmap Worker.
// Serves the website files as before. Adds one private address, /api/lead-alert, that the
// database calls when someone submits the pilot, certification or Coach Report form.
// It then emails the ALERT_TO address(es) in wrangler.jsonc through Resend.
//
// Settings (Cloudflare > Workers > culture-roadmap > Settings > Variables and secrets):
//   RESEND_API_KEY  secret  API key from resend.com
//   ALERT_SECRET    secret  long random password, also saved in Supabase (supabase/schema-alerts.sql)
//   ALERT_TO, ALERT_FROM are plain settings in wrangler.jsonc

const FORMS = {
  pilot_interest: {
    label: "Pilot program request",
    subject: (r) => `New pilot request: ${r.organization || r.name || "unknown organization"}`,
    fields: [["Name", "name"], ["Email", "email"], ["Organization", "organization"], ["Employees", "employees"], ["Message", "message"]],
  },
  cert_interest: {
    label: "Facilitator certification interest",
    subject: (r) => `New certification interest: ${r.name || r.email}`,
    fields: [["Name", "name"], ["Email", "email"], ["Organization", "organization"], ["Role", "role"], ["Path", "path"], ["Message", "message"]],
  },
  premium_interest: {
    label: "Coach Report notify request",
    subject: (r) => `Coach Report notify request: ${r.email}`,
    fields: [["Email", "email"], ["Primary style", "primary_style"], ["Result ID", "response_id"]],
  },
};

// Constant-time comparison so the secret can't be guessed by timing.
function sameSecret(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !b) return false;
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

const clean = (v, max = 2000) => String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, max);

async function leadAlert(request, env) {
  if (request.method !== "POST") return new Response("Not found", { status: 404 });
  if (!sameSecret(request.headers.get("x-alert-secret"), env.ALERT_SECRET)) return new Response("Not found", { status: 404 });

  let body;
  try { body = await request.json(); } catch { return new Response("Bad request", { status: 400 }); }
  const form = FORMS[body?.table];
  const r = body?.record || {};
  if (!form) return new Response("Unknown form", { status: 400 });

  const lines = form.fields.map(([label, key]) => `${label}: ${clean(r[key]) || "(blank)"}`);
  const text = [
    `${form.label} from the Culture ROADmap website.`,
    "",
    ...lines,
    "",
    `Submitted: ${clean(r.created_at) || new Date().toISOString()}`,
    "",
    "Reply to this email to respond directly. The full list is in Supabase > Table Editor > " + body.table + ".",
  ].join("\n");

  const email = clean(r.email, 320);
  const payload = {
    from: env.ALERT_FROM,
    to: String(env.ALERT_TO).split(",").map((s) => s.trim()).filter(Boolean),
    subject: clean(form.subject(r), 150),
    text,
  };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) payload.reply_to = email;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    console.log("Resend error", res.status, await res.text());
    return new Response("Email failed", { status: 502 });
  }
  return new Response("Sent", { status: 200 });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/lead-alert") return leadAlert(request, env);
    return env.ASSETS.fetch(request);
  },
};

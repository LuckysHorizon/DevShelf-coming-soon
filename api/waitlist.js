// POST /api/waitlist
// Saves a waitlist signup to Supabase (table: public.waitlist, see supabase/schema.sql).
// Optional: sends a confirmation email through Resend when RESEND_API_KEY and WAITLIST_FROM are set.
//
// Env vars (set in Vercel > Project > Settings > Environment Variables):
//   SUPABASE_URL               https://<project>.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY  service role key (server only, never exposed to the browser)
//   RESEND_API_KEY             optional
//   WAITLIST_FROM              optional, e.g. "devShelf <hello@devshelf.in>"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HANDLE = /^[a-z0-9][a-z0-9_-]{2,29}$/;
const ROLES = new Set(["developer", "recruiter", "buyer"]);
const RESERVED = new Set(["admin", "api", "app", "www", "help", "support", "login", "signup", "settings", "devshelf", "about", "jobs", "market", "blog"]);

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

async function sendConfirmation(email, handle) {
  const key = process.env.RESEND_API_KEY, from = process.env.WAITLIST_FROM;
  if (!key || !from) return;
  const held = handle ? `<p>We are holding <b>devshelf.in/${handle}</b> for you.</p>` : "";
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: [email],
        subject: "You are on the devShelf waitlist",
        html: `<p>Thanks for joining the devShelf waitlist.</p>${held}<p>We will email you once, on the day early access opens.</p><p>devShelf</p>`
      })
    });
  } catch (_) { /* the signup is saved; a failed confirmation email should not fail the request */ }
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return send(res, 405, { error: "method_not_allowed" }); }

  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return send(res, 500, { error: "not_configured" });

  let body;
  try { body = await readBody(req); } catch (_) { return send(res, 400, { error: "invalid_json" }); }

  // Honeypot: bots fill the hidden "company" field. Pretend success, store nothing.
  if (body.company) return send(res, 200, { status: "ok" });

  const email = String(body.email || "").trim().toLowerCase().slice(0, 254);
  const handle = body.handle ? String(body.handle).trim().replace(/^@/, "").toLowerCase() : null;
  const role = ROLES.has(body.role) ? body.role : "developer";
  const source = String(body.source || "").slice(0, 40) || null;

  if (!EMAIL.test(email)) return send(res, 400, { error: "invalid_email" });
  if (handle && !HANDLE.test(handle)) return send(res, 400, { error: "invalid_handle" });
  if (handle && RESERVED.has(handle)) return send(res, 409, { error: "handle_taken" });

  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const rest = url.replace(/\/$/, "") + "/rest/v1/waitlist";

  let r;
  try {
    r = await fetch(rest, { method: "POST", headers: { ...headers, Prefer: "return=minimal" }, body: JSON.stringify({ email, handle, role, source }) });
  } catch (_) { return send(res, 502, { error: "storage_unreachable" }); }

  if (r.ok) {
    await sendConfirmation(email, handle);
    return send(res, 201, { status: "added", handle });
  }

  if (r.status === 409) {
    const text = await r.text();
    if (text.includes("waitlist_handle_key")) {
      // Same person re-submitting with the handle they already hold is fine.
      const q = await fetch(`${rest}?select=email,handle&handle=eq.${encodeURIComponent(handle)}`, { headers });
      const rows = q.ok ? await q.json() : [];
      if (rows[0] && rows[0].email === email) return send(res, 200, { status: "already", handle });
      return send(res, 409, { error: "handle_taken" });
    }
    if (text.includes("waitlist_email_key")) {
      const q = await fetch(`${rest}?select=handle&email=eq.${encodeURIComponent(email)}`, { headers });
      const rows = q.ok ? await q.json() : [];
      return send(res, 200, { status: "already", handle: rows[0] ? rows[0].handle : null });
    }
  }
  return send(res, 500, { error: "storage_error" });
};

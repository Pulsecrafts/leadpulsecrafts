// BookMyCall AI lead capture.
// Stores nothing by itself: logs structured JSON (visible in Vercel logs) and
// forwards to LEAD_WEBHOOK_URL / Resend email when those env vars are set.
// No secrets in code — configure in Vercel project settings.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  const b = req.body || {};
  if (b.company_website) return res.status(200).json({ ok: true }); // honeypot

  const clean = (v, max = 300) => String(v || "").trim().slice(0, max);
  const lead = {
    type: "bookmycall_lead",
    name: clean(b.name, 120),
    business: clean(b.business, 160),
    trade: clean(b.trade, 40),
    location: clean(b.location, 120),
    email: clean(b.email, 160),
    phone: clean(b.phone, 40),
    callVolume: clean(b.callVolume, 40),
    plan: clean(b.plan, 60),
    message: clean(b.message, 2000),
    consent: Boolean(b.consent),
    source: clean(b.source, 120),
    page: clean(b.page, 300),
    submittedAt: clean(b.submittedAt, 40) || new Date().toISOString(),
    ip: (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || null,
    city: req.headers["x-vercel-ip-city"] || null,
    region: req.headers["x-vercel-ip-country-region"] || null,
    country: req.headers["x-vercel-ip-country"] || null
  };

  if (!lead.name || !lead.business || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(lead.email) || !lead.consent) {
    return res.status(400).json({ ok: false, error: "Name, business, valid email and consent are required." });
  }

  console.log(JSON.stringify(lead));

  const jobs = [];
  if (process.env.LEAD_WEBHOOK_URL) {
    jobs.push(fetch(process.env.LEAD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead)
    }).catch(err => console.error("webhook failed", String(err))));
  }
  if (process.env.RESEND_API_KEY && process.env.LEAD_TO_EMAIL) {
    const text = [
      `New BookMyCall AI demo request`,
      `Name: ${lead.name}`, `Business: ${lead.business}`, `Trade: ${lead.trade}`,
      `Location: ${lead.location}`, `Email: ${lead.email}`, `Phone: ${lead.phone}`,
      `Calls/month: ${lead.callVolume}`, `Plan: ${lead.plan}`,
      `Message: ${lead.message}`, `City/Country: ${lead.city || ""} ${lead.country || ""}`,
      `Submitted: ${lead.submittedAt}`
    ].join("\n");
    jobs.push(fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`
      },
      body: JSON.stringify({
        from: process.env.LEAD_FROM_EMAIL || "BookMyCall AI <onboarding@resend.dev>",
        to: [process.env.LEAD_TO_EMAIL],
        reply_to: lead.email,
        subject: `Demo request — ${lead.business} (${lead.trade})`,
        text
      })
    }).catch(err => console.error("resend failed", String(err))));
  }
  await Promise.allSettled(jobs);
  return res.status(200).json({ ok: true });
}

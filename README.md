# BookMyCall AI

AI receptionist MVP for US HVAC companies and dental practices: answers
after-hours / overflow calls, books appointments, triages emergencies, and
sends the owner a summary + transcript after every call.

**Pricing:** $299 one-time setup + $149 / $199 / $249 per month
(Starter / Growth / Pro). See the landing page pricing section.

This repo is the **marketing site + demo simulator + dashboard mock + sales
kit**. The live voice agent runs on a voice provider (below) — this site
sells it and captures demo leads.

## Files

| Path | What it is |
|---|---|
| `index.html` | Landing page: hero, trade toggle (HVAC/Dental), demo simulator, dashboard mock, pricing, lead form, FAQ |
| `styles.css` | Indigo/violet + coral theme, mobile responsive |
| `script.js` | Demo call simulator (booking / emergency / pricing / hours + free-text), dashboard sample data, lead form |
| `api/lead.js` | Vercel serverless lead capture (log + optional webhook/email) |
| `logo.svg` | Official BookMyCall AI logo — use this only, do not redraw |
| `sales/outreach-emails.md` | Cold email, follow-up, close, and referral templates |
| `sales/call-script.md` | Phone script, objection handling, voicemail script |
| `sales/lead-research-criteria.md` | ICP, buying signals, scoring, first-batch plan |
| `vercel.json` | Static hosting config |

Demo conversations and dashboard data are **illustrative samples** — no real
clients, results, or testimonials are claimed anywhere on the page.

## Run locally

```bash
cd ~/workspace/pulse-receptionist
python3 -m http.server 8080
# open http://localhost:8080
```

The lead form posts to `/api/lead`; on plain static hosting it falls back
to a pre-filled email to hello@bookmycall.ai so no lead is lost.

## Deploy (Vercel)

1. Push this folder to a GitHub repo (e.g. `bookmycall-ai`).
2. Vercel → Add New Project → import the repo. Framework preset: **Other**.
   No build command, output directory = repo root.
3. Add the domain (e.g. `bookmycall.ai`) in Project →
   Settings → Domains, then add the DNS record Vercel shows at the domain registrar.
   Do not touch existing MX/SPF/DKIM email records.
4. Set environment variables (Project → Settings → Environment Variables):

   | Variable | Purpose |
   |---|---|
   | `LEAD_WEBHOOK_URL` | Optional. CRM / Sheets / Zapier webhook for demo leads |
   | `RESEND_API_KEY` | Optional. Email each lead via Resend |
   | `LEAD_TO_EMAIL` | Where lead emails go (e.g. hello@bookmycall.ai) |
   | `LEAD_FROM_EMAIL` | Optional verified sender for Resend |

   With none set, leads are still in Vercel → Logs as structured JSON
   (`type: "bookmycall_lead"`), but set at least one for durability.

## Voice provider setup (the actual phone agent)

Pick one provider. All three connect a phone number to an LLM voice agent
with function calling for booking/escalation. **Never commit API keys** —
they live in the provider dashboard and Vercel env vars only.

Indicative costs from Dec 2026 research — verify current pricing before
quoting margins:

| Provider | Indicative cost | Notes |
|---|---|---|
| Retell AI | ~$0.11/min all-in example | Fast setup, good voice quality, built-in telephony |
| Vapi | ~$0.05/min platform + model/voice/telephony providers | Most flexible, more moving parts to configure |
| Bland AI | ~$0.14/min | Simple API, strong outbound features |

At Growth plan ($199/mo, 250 min included), voice cost is roughly
$14–$35/mo per client — healthy margin before support time.

### Setup steps (per client)

1. **Create the agent** in the provider dashboard. System prompt includes:
   business name, trade, services, office hours, service area, approved
   prices only (diagnostic/exam fee), emergency rules, booking rules, and
   "never invent prices, availability, or medical/technical advice."
2. **Voice**: pick a natural US voice; set greeting, e.g. "Thanks for
   calling [Business], this is Mia, how can I help?"
3. **Tools / functions** the agent can call:
   - `check_availability` / `book_appointment` → client's calendar
     (Google Calendar / Calendly / CRM webhook)
   - `escalate_emergency` → SMS + call to on-call number with caller details
   - `take_message` → summary to owner
4. **Phone number**: buy a number in the provider (or import via Twilio),
   then set call forwarding on the client's existing line: after-hours
   and/or on-no-answer/overflow to the BookMyCall AI number. Client keeps their
   public number.
5. **Post-call webhook** → your endpoint: store transcript + recording,
   text/email the owner the summary, create the dashboard record, and
   (Growth+) schedule the Google review request after job completion.
6. **Test before go-live**: booking, emergency, pricing, hours, angry
   caller, Spanish speaker, bad connection. Client approves a test call.
7. **Compliance basics**: disclose it's an AI assistant if asked (and where
   required), get consent before recording where state law requires it,
   never collect card payments or sensitive health details on the call,
   and keep transcripts access-controlled. This is an operations note, not
   legal advice — confirm requirements per state/client.

### Per-client onboarding checklist

- [ ] Setup fee paid ($299) + monthly plan chosen
- [ ] Services, hours, service area, approved prices collected
- [ ] Emergency definition + on-call number confirmed
- [ ] Calendar connected, booking windows/rules set
- [ ] Forwarding configured and tested from an outside phone
- [ ] Owner summary destination (text/email) verified
- [ ] Test call approved by client
- [ ] Go-live date + first-week review call booked

## Sales kit

Start with `sales/lead-research-criteria.md` (one metro, HVAC first),
then `sales/outreach-emails.md` and `sales/call-script.md`. Goal of every
touch: permission to build the free demo. Log everything in the lead
tracker; honour opt-outs immediately.

## Roadmap after first clients

- Real dashboard (auth, live calls/bookings/transcripts from provider
  webhooks) replacing the mock
- Review-request automation, recall reminders (dental), tune-up reminders
  (HVAC)
- Spanish-language agent option
- Second trade playbook once HVAC is proven


## Live-ready app pages (2026-12-29)
- `signup.html` / `login.html` — demo auth in localStorage (hashed, browser-only). Production: replace with Clerk/Auth.js/Supabase + DB.
- `onboarding.html` — 5-step wizard: business, hours, services/prices, FAQs, calendar.
- `dashboard.html` — calls/bookings, filters/search, transcripts, CSV export (sample data until voice webhook live).
- `agent.html`, `billing.html` (Stripe at go-live), `settings.html` (export/delete demo data).
- `privacy.html`, `terms.html`, `robots.txt`, `sitemap.xml`, OG/JSON-LD on landing, analytics placeholder (`BMC_ANALYTICS_ID`, no tracking until set + consent).
- Shared: `app.js` / `app.css`. Separate brand/site from PulseCrafts; deploy own repo/domain bookmycall.ai.

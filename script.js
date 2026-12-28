"use strict";

/* ---------- Trade content ---------- */
const TRADES = {
  hvac: {
    biz: "Summit Air HVAC",
    line: "Built for HVAC: no-cool / no-heat emergencies, tune-up bookings, service-area checks, and dispatch-ready job notes.",
    heroCustomer: "Sarah M. · Austin, TX",
    heroJob: "AC no-cool diagnostic",
    tryAsking: [
      "My AC is blowing warm air",
      "How much is a tune-up?",
      "Are you open on Sunday?",
      "There's a burning smell from my furnace",
      "I need to reschedule my appointment"
    ],
    scenarios: {
      booking: [
        ["caller", "Hi, my AC is blowing warm air. Can someone come out?"],
        ["agent", "Hi, this is Mia with Summit Air HVAC — I can help with that. Is the system running but not cooling, or not turning on at all?"],
        ["caller", "It's running, just warm air."],
        ["agent", "Got it. I have tomorrow between 8–10 AM or 1–3 PM for a diagnostic visit. Which works better?"],
        ["caller", "Tomorrow 8 to 10 works."],
        ["agent", "Perfect — you're booked for tomorrow, 8–10 AM. Can I get your name and the service address? You'll get a confirmation text shortly, and the tech will call when they're on the way."]
      ],
      emergency: [
        ["caller", "Our heat went out and it's freezing. My dad is 82 and lives with us."],
        ["agent", "I'm sorry — with your dad at home, I'm treating this as urgent. I'm alerting our on-call technician right now with your number. Can you confirm the address and whether anyone is feeling unwell from the cold?"],
        ["caller", "We're okay for now, just cold. Address is on file."],
        ["agent", "Thank you. The on-call tech has been paged and will call you within 15 minutes. If anyone feels unwell, please call 911 first. Stay warm — help is on the way."]
      ],
      pricing: [
        ["caller", "How much do you charge to fix an AC?"],
        ["agent", "Great question. Our diagnostic visit is a flat fee that we confirm before booking, and it goes toward the repair if you proceed. Exact repair pricing depends on the part needed, so the tech quotes it on site before any work starts — no surprises. Want me to book a diagnostic?"],
        ["caller", "Okay, that sounds fair."],
        ["agent", "I can do tomorrow 10 AM–12 PM. Shall I hold that slot for you?"]
      ],
      hours: [
        ["caller", "Are you open on weekends?"],
        ["agent", "Our office hours are Monday to Friday, 7 AM–7 PM, and Saturday 8 AM–2 PM. For emergencies we have an on-call technician 24/7. Would you like to book a visit, or is this urgent?"],
        ["caller", "Just booking a tune-up."],
        ["agent", "I have Saturday at 9 AM available for a tune-up. Want me to reserve it?"]
      ]
    },
    outcomes: {
      booking: { outcome: "Appointment booked", urgency: "Normal", detail: "AC no-cool diagnostic", when: "Tomorrow, 8–10 AM", next: "Confirmation text sent · Job notes to dispatch" },
      emergency: { outcome: "Emergency escalated", urgency: "HIGH", detail: "No heat, elderly resident at home", when: "Immediate", next: "On-call tech paged · Callback within 15 min" },
      pricing: { outcome: "Price question answered", urgency: "Normal", detail: "Diagnostic fee explained, repair quoted on site", when: "Tomorrow, 10 AM–12 PM (offered)", next: "Awaiting caller confirmation" },
      hours: { outcome: "Hours answered + booking offered", urgency: "Normal", detail: "Weekend hours + 24/7 emergency cover explained", when: "Saturday, 9 AM (offered)", next: "Awaiting caller confirmation" }
    }
  },
  dental: {
    biz: "BrightSmile Dental",
    line: "Built for dental: new-patient bookings, tooth-pain triage, insurance questions, and recall reminders that fill your chairs.",
    heroCustomer: "James L. · Denver, CO",
    heroJob: "Tooth pain — urgent exam",
    tryAsking: [
      "I have a bad toothache",
      "Do you take my insurance?",
      "How much is a cleaning?",
      "I chipped my tooth, what do I do?",
      "Are you open on Saturday?"
    ],
    scenarios: {
      booking: [
        ["caller", "Hi, I'd like to book a cleaning. I'm a new patient."],
        ["agent", "Welcome to BrightSmile Dental — happy to help. For new patients we start with an exam, X-rays, and cleaning. I have Thursday at 9 AM or Friday at 2 PM. Which suits you?"],
        ["caller", "Thursday 9 AM, please."],
        ["agent", "You're booked for Thursday, 9 AM. Can I take your full name and date of birth? We'll text you a short intake form and a reminder the day before."]
      ],
      emergency: [
        ["caller", "I fell and chipped my front tooth. It really hurts."],
        ["agent", "I'm sorry that happened — let's get you seen today. Is there bleeding that won't stop, or swelling? And is the tooth loose?"],
        ["caller", "No bleeding, just sharp pain."],
        ["agent", "Okay — I'm flagging this as urgent and holding today's 3:30 PM emergency slot for you. Rinse gently with warm water and avoid biting on that side. If swelling starts or pain becomes severe, call us back immediately. Can I confirm your name and phone number?"]
      ],
      pricing: [
        ["caller", "How much is a cleaning without insurance?"],
        ["agent", "For new patients, our exam, X-rays, and cleaning bundle has a set fee that I'll confirm before booking, and we also offer a membership plan that covers cleanings. If you do have insurance, we can verify your benefits before your visit so there are no surprises. Want me to check a time for you?"],
        ["caller", "Yes, please."],
        ["agent", "I have Friday at 10 AM. Shall I book it and verify your insurance in the meantime?"]
      ],
      hours: [
        ["caller", "What are your hours? Are you open Saturday?"],
        ["agent", "We're open Monday to Thursday, 8 AM–5 PM, Friday 8 AM–2 PM, and two Saturdays a month, 9 AM–1 PM. This Saturday we have a 10 AM opening. Would you like me to book it?"],
        ["caller", "That works."],
        ["agent", "Booked for Saturday, 10 AM. You'll get a confirmation text with parking and check-in details."]
      ]
    },
    outcomes: {
      booking: { outcome: "Appointment booked", urgency: "Normal", detail: "New patient exam + cleaning", when: "Thursday, 9:00 AM", next: "Intake form + reminder text scheduled" },
      emergency: { outcome: "Emergency slot held", urgency: "HIGH", detail: "Chipped front tooth, sharp pain", when: "Today, 3:30 PM", next: "Doctor notified · First-aid guidance given" },
      pricing: { outcome: "Price question answered", urgency: "Normal", detail: "New-patient bundle + insurance verification offered", when: "Friday, 10:00 AM (offered)", next: "Insurance check before visit" },
      hours: { outcome: "Hours answered + booked", urgency: "Normal", detail: "Saturday hours explained", when: "Saturday, 10:00 AM", next: "Confirmation text sent" }
    }
  }
};

let currentTrade = "hvac";

/* ---------- Demo simulator ---------- */
const chatEl = document.getElementById("chat");
const callStatus = document.getElementById("callStatus");
const callTimer = document.getElementById("callTimer");
const outcomeCard = document.getElementById("outcomeCard");
let timerId = null, seconds = 0, demoStarted = false;

function fmtTime(s) {
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}
function startTimer() {
  stopTimer(); seconds = 0; callTimer.textContent = "00:00";
  timerId = setInterval(() => { seconds++; callTimer.textContent = fmtTime(seconds); }, 1000);
}
function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }

function addMsg(who, text) {
  const div = document.createElement("div");
  div.className = "msg " + (who === "caller" ? "msg-caller" : who === "system" ? "msg-system" : "msg-agent");
  if (who !== "system") {
    const label = document.createElement("small");
    label.textContent = who === "caller" ? "Caller" : "Mia · BookMyCall AI";
    div.appendChild(label);
  }
  div.appendChild(document.createTextNode(text));
  chatEl.appendChild(div);
  chatEl.scrollTop = chatEl.scrollHeight;
  return div;
}
function showTyping() {
  const t = document.createElement("div");
  t.className = "typing"; t.id = "typing"; t.textContent = "Mia is speaking…";
  chatEl.appendChild(t); chatEl.scrollTop = chatEl.scrollHeight;
}
function hideTyping() { const t = document.getElementById("typing"); if (t) t.remove(); }
const wait = ms => new Promise(r => setTimeout(r, ms));

function setOutcome(o) {
  const urgClass = o.urgency === "HIGH" ? "urgency-high" : "urgency-normal";
  outcomeCard.innerHTML = "";
  const dl = document.createElement("dl");
  [["Outcome", o.outcome], ["Urgency", o.urgency], ["Detail", o.detail], ["When", o.when], ["Next step", o.next]]
    .forEach(([k, v]) => {
      const dt = document.createElement("dt"); dt.textContent = k;
      const dd = document.createElement("dd"); dd.textContent = v;
      if (k === "Urgency") dd.className = urgClass;
      dl.append(dt, dd);
    });
  outcomeCard.appendChild(dl);
}

let playing = false;
async function playScenario(name) {
  if (playing) return;
  playing = true;
  document.querySelectorAll(".chip[data-scenario]").forEach(c =>
    c.classList.toggle("is-active", c.dataset.scenario === name));
  chatEl.innerHTML = "";
  demoStarted = true;
  callStatus.textContent = "● Call in progress — " + TRADES[currentTrade].biz;
  startTimer();
  addMsg("system", "📞 Incoming call answered by Mia (after-hours)");
  const lines = TRADES[currentTrade].scenarios[name];
  for (const [who, text] of lines) {
    if (who === "agent") { showTyping(); await wait(900); hideTyping(); }
    else await wait(650);
    addMsg(who, text);
  }
  await wait(500);
  addMsg("system", "✅ Summary texted to owner · Transcript saved to dashboard");
  callStatus.textContent = "Call ended — summary sent to you";
  stopTimer();
  setOutcome(TRADES[currentTrade].outcomes[name]);
  playing = false;
}

function resetDemo() {
  if (playing) return;
  chatEl.innerHTML = "";
  stopTimer(); callTimer.textContent = "00:00";
  callStatus.textContent = "Ready — tap a scenario to start";
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("is-active"));
  outcomeCard.innerHTML = '<p class="outcome-empty">Run a scenario and the booking summary, urgency, and next step will appear here — exactly what gets texted to you after a real call.</p>';
  greet();
}
function greet() {
  addMsg("agent", "Hi, thanks for calling " + TRADES[currentTrade].biz + ". This is Mia, your AI receptionist. How can I help — booking, an emergency, pricing, or our hours?");
}

/* Free-text rule-based replies */
function replyTo(text) {
  const t = text.toLowerCase();
  const hvac = currentTrade === "hvac";
  if (/(emergency|urgent|burning smell|gas|flood|no heat|freezing|chipped|knocked out|swelling|bleeding|severe pain)/.test(t))
    return { msg: hvac
        ? "That sounds urgent — I'm alerting the on-call technician now with your number. Please confirm your address, and if you smell gas, leave the house and call 911 first."
        : "That sounds urgent — I'm flagging this for the doctor and holding our next emergency slot. Is there swelling or bleeding that won't stop?",
      outcome: TRADES[currentTrade].outcomes.emergency };
  if (/(price|cost|how much|charge|fee|insurance)/.test(t))
    return { msg: TRADES[currentTrade].scenarios.pricing[1][1], outcome: TRADES[currentTrade].outcomes.pricing };
  if (/(hour|open|close|sunday|saturday|weekend|when)/.test(t))
    return { msg: TRADES[currentTrade].scenarios.hours[1][1], outcome: TRADES[currentTrade].outcomes.hours };
  if (/(reschedule|cancel|change my)/.test(t))
    return { msg: "No problem — I can move that for you. Can I take your name and the current appointment time? I have openings later this week I can offer instead.",
      outcome: { outcome: "Reschedule requested", urgency: "Normal", detail: "Caller asked to move appointment", when: "To confirm", next: "Office notified · New time offered" } };
  if (/(book|appointment|schedule|tune-up|tune up|cleaning|checkup|warm air|not cooling|toothache|pain|broken|repair|come out|visit)/.test(t))
    return { msg: TRADES[currentTrade].scenarios.booking[1][1] + " " + TRADES[currentTrade].scenarios.booking[3][1],
      outcome: TRADES[currentTrade].outcomes.booking };
  if (/(human|person|manager|owner|complaint)/.test(t))
    return { msg: "Of course — I'll pass your message and number to the team right away and they'll call you back during office hours. Is there anything urgent I should flag for them?",
      outcome: { outcome: "Message taken", urgency: "Normal", detail: "Caller asked for a human callback", when: "Next office hours", next: "Callback task created for office" } };
  return { msg: "I can help with booking an appointment, an emergency, pricing, or our hours. Which of those do you need?",
    outcome: { outcome: "General enquiry", urgency: "Normal", detail: "Caller exploring options", when: "—", next: "Guided to booking / emergency / pricing" } };
}

document.getElementById("chatForm").addEventListener("submit", async e => {
  e.preventDefault();
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text || playing) return;
  input.value = "";
  if (!demoStarted) { demoStarted = true; startTimer(); callStatus.textContent = "● Call in progress — " + TRADES[currentTrade].biz; }
  addMsg("caller", text);
  showTyping(); await wait(800); hideTyping();
  const r = replyTo(text);
  addMsg("agent", r.msg);
  setOutcome(r.outcome);
});

document.querySelectorAll(".chip[data-scenario]").forEach(c =>
  c.addEventListener("click", () => playScenario(c.dataset.scenario)));
document.getElementById("resetDemo").addEventListener("click", resetDemo);

function renderTryList() {
  const ul = document.getElementById("tryList");
  ul.innerHTML = "";
  TRADES[currentTrade].tryAsking.forEach(q => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button"; b.textContent = "“" + q + "”";
    b.addEventListener("click", () => {
      document.getElementById("chatInput").value = q;
      document.getElementById("chatForm").requestSubmit();
    });
    li.appendChild(b); ul.appendChild(li);
  });
}

/* ---------- Trade toggle ---------- */
function setTrade(trade) {
  currentTrade = trade;
  document.querySelectorAll(".trade-btn").forEach(b => {
    const active = b.dataset.trade === trade;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-selected", String(active));
  });
  const c = TRADES[trade];
  document.getElementById("tradeLine").textContent = c.line;
  document.getElementById("heroCustomer").textContent = c.heroCustomer;
  document.getElementById("heroJob").textContent = c.heroJob;
  document.getElementById("phoneBiz").textContent = c.biz;
  document.getElementById("demoTradeNote").textContent =
    "Showing " + (trade === "hvac" ? "HVAC" : "dental") + " flow — switch trade above to see the other.";
  const sel = document.querySelector('select[name="trade"]');
  if (sel) sel.value = trade === "hvac" ? "HVAC" : "Dental";
  renderTryList();
  resetDemo();
}
document.querySelectorAll(".trade-btn").forEach(b =>
  b.addEventListener("click", () => setTrade(b.dataset.trade)));

/* ---------- Dashboard mock (sample data) ---------- */
const SAMPLE_CALLS = [
  { time: "Today 11:42 PM", caller: "Sarah M.", reason: "AC no-cool", outcome: "booked", duration: "2m 14s", afterHours: true,
    transcript: "Caller: Our AC stopped cooling and it's 89 degrees inside.\nMia: I'm sorry — let's get a tech out. I can book tomorrow 8–10 AM, or escalate tonight's on-call tech.\nCaller: Tomorrow morning works.\nMia: Booked. You'll get a confirmation text shortly." },
  { time: "Today 9:17 PM", caller: "Robert D.", reason: "No heat, elderly resident", outcome: "emergency", duration: "1m 48s", afterHours: true,
    transcript: "Caller: Our heat went out and my dad is 82.\nMia: I'm treating this as urgent and paging the on-call technician now. They'll call within 15 minutes." },
  { time: "Today 6:03 PM", caller: "Priya K.", reason: "Tune-up price", outcome: "info", duration: "1m 05s", afterHours: false,
    transcript: "Caller: How much is a tune-up?\nMia: I explained the flat tune-up fee and offered Saturday 9 AM. Caller said she'd check her calendar." },
  { time: "Today 1:26 PM", caller: "Mike T.", reason: "Reschedule visit", outcome: "booked", duration: "1m 31s", afterHours: false,
    transcript: "Caller: I need to move Thursday's visit.\nMia: Done — moved to Friday 10 AM–12 PM. Confirmation text sent." },
  { time: "Yesterday 10:58 PM", caller: "Elena V.", reason: "Furnace noise", outcome: "booked", duration: "2m 02s", afterHours: true,
    transcript: "Caller: Furnace is making a loud banging noise.\nMia: Booked a diagnostic for tomorrow 10 AM–12 PM and noted the noise description for the tech." },
  { time: "Yesterday 7:44 PM", caller: "Unknown", reason: "Weekend hours", outcome: "info", duration: "0m 47s", afterHours: true,
    transcript: "Caller: Are you open Sunday?\nMia: Office closed Sunday, 24/7 emergency cover available. Offered Saturday booking." },
  { time: "Yesterday 12:15 PM", caller: "David W.", reason: "New system quote", outcome: "booked", duration: "3m 20s", afterHours: false,
    transcript: "Caller: I need a quote for a new AC system.\nMia: Booked an in-home estimate for Wednesday 4 PM and collected home size and current system age." },
  { time: "Mon 11:31 PM", caller: "Grace H.", reason: "Water leak at unit", outcome: "emergency", duration: "2m 37s", afterHours: true,
    transcript: "Caller: Water is pooling around the indoor unit.\nMia: Guided caller to switch the system off at the thermostat, escalated to on-call tech." }
];
const BOOKINGS = [
  { when: "Tomorrow · 8–10 AM", who: "Sarah M.", what: "AC no-cool diagnostic", where: "Austin, TX" },
  { when: "Tomorrow · 10 AM–12 PM", who: "Elena V.", what: "Furnace noise diagnostic", where: "Round Rock, TX" },
  { when: "Friday · 10 AM–12 PM", who: "Mike T.", what: "Maintenance visit (rescheduled)", where: "Cedar Park, TX" },
  { when: "Saturday · 9:00 AM", who: "Priya K. (tentative)", what: "Seasonal tune-up", where: "Austin, TX" },
  { when: "Wednesday · 4:00 PM", who: "David W.", what: "New system estimate", where: "Pflugerville, TX" },
  { when: "Today · On-call", who: "Robert D.", what: "No-heat emergency — tech paged", where: "Austin, TX" }
];

function renderDashboard() {
  const filter = document.getElementById("dashFilter").value;
  const q = document.getElementById("dashSearch").value.trim().toLowerCase();
  const body = document.getElementById("dashBody");
  body.innerHTML = "";
  const rows = SAMPLE_CALLS.filter(c =>
    (filter === "all" || c.outcome === filter) &&
    (!q || (c.caller + " " + c.reason + " " + c.transcript).toLowerCase().includes(q)));
  document.getElementById("dashEmpty").hidden = rows.length > 0;
  rows.forEach((c, i) => {
    const tr = document.createElement("tr");
    const label = c.outcome === "booked" ? "Booked" : c.outcome === "emergency" ? "Emergency" : "Info only";
    tr.innerHTML = "";
    [c.time, c.caller, c.reason].forEach(v => {
      const td = document.createElement("td"); td.textContent = v; tr.appendChild(td);
    });
    const tdOut = document.createElement("td");
    const pill = document.createElement("span");
    pill.className = "outcome-pill outcome-" + c.outcome; pill.textContent = label;
    tdOut.appendChild(pill); tr.appendChild(tdOut);
    const tdDur = document.createElement("td"); tdDur.textContent = c.duration; tr.appendChild(tdDur);
    const tdBtn = document.createElement("td");
    const btn = document.createElement("button");
    btn.className = "transcript-btn"; btn.type = "button"; btn.textContent = "Transcript";
    btn.setAttribute("aria-expanded", "false");
    tdBtn.appendChild(btn); tr.appendChild(tdBtn);
    body.appendChild(tr);

    const trT = document.createElement("tr");
    trT.className = "transcript-row"; trT.hidden = true;
    const tdT = document.createElement("td");
    tdT.colSpan = 6; tdT.textContent = c.transcript;
    trT.appendChild(tdT); body.appendChild(trT);
    btn.addEventListener("click", () => {
      trT.hidden = !trT.hidden;
      btn.setAttribute("aria-expanded", String(!trT.hidden));
      btn.textContent = trT.hidden ? "Transcript" : "Hide";
    });
  });
  document.getElementById("statCalls").textContent = SAMPLE_CALLS.length * 6 + 14;
  document.getElementById("statBooked").textContent = SAMPLE_CALLS.filter(c => c.outcome === "booked").length * 6;
  document.getElementById("statEmergency").textContent = SAMPLE_CALLS.filter(c => c.outcome === "emergency").length * 3;
  document.getElementById("statAfterHours").textContent = SAMPLE_CALLS.filter(c => c.afterHours).length * 5;
}
function renderBookings() {
  const grid = document.getElementById("bookingGrid");
  grid.innerHTML = "";
  BOOKINGS.forEach(b => {
    const card = document.createElement("article");
    card.className = "booking-card";
    const strong = document.createElement("strong"); strong.textContent = b.when;
    const p1 = document.createElement("p"); p1.textContent = b.who + " — " + b.what;
    const p2 = document.createElement("p"); p2.textContent = "📍 " + b.where;
    card.append(strong, p1, p2);
    grid.appendChild(card);
  });
}
document.getElementById("dashFilter").addEventListener("change", renderDashboard);
document.getElementById("dashSearch").addEventListener("input", renderDashboard);

/* ---------- Pricing -> form prefill ---------- */
document.querySelectorAll("[data-plan]").forEach(a =>
  a.addEventListener("click", () => {
    document.getElementById("planSelect").value = a.dataset.plan;
  }));

/* ---------- Lead form ---------- */
document.getElementById("leadForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.target;
  const status = document.getElementById("formStatus");
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.company_website) return; // honeypot
  if (!data.name || !data.business || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email || "")) {
    status.className = "form-status err";
    status.textContent = "Please add your name, business name, and a valid work email.";
    return;
  }
  if (!data.consent) {
    status.className = "form-status err";
    status.textContent = "Please tick the consent box so we can contact you about the demo.";
    return;
  }
  status.className = "form-status";
  status.textContent = "Sending…";
  const payload = { ...data, source: "BookMyCall AI landing page", page: location.href, submittedAt: new Date().toISOString() };
  try {
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("bad status");
    status.className = "form-status ok";
    status.textContent = "✅ Thanks, " + data.name.split(" ")[0] + " — your free demo request is in. We'll email " + data.email + " shortly to set it up.";
    form.reset();
  } catch (_) {
    // Static hosting without the API: fall back to email so no lead is lost.
    const subject = encodeURIComponent("Free demo request — " + data.business);
    const body = encodeURIComponent(
      "Name: " + data.name + "\nBusiness: " + data.business + "\nTrade: " + data.trade +
      "\nLocation: " + (data.location || "") + "\nEmail: " + data.email + "\nPhone: " + (data.phone || "") +
      "\nCalls/month: " + data.callVolume + "\nPlan: " + data.plan + "\nMessage: " + (data.message || ""));
    status.className = "form-status ok";
    status.innerHTML = 'Almost done — <a href="mailto:hello@bookmycall.ai?subject=' + subject + "&body=" + body + '">tap here to send your demo request by email</a>.';
  }
});

/* ---------- Init ---------- */
renderTryList();
greet();
renderDashboard();
renderBookings();

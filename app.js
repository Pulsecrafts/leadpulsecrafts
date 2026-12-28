/* BookMyCall AI app shell — DEMO auth/state in localStorage.
   Production TODO: replace with real auth (Clerk/Auth.js/Supabase), DB, Stripe, voice provider webhooks. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const LS={users:"bmc_users",session:"bmc_session",state:"bmc_state_"};
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
async function hash(s){try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("bmc-demo:"+s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch{return "demo-"+s.length}}
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* Analytics placeholder: set window.BMC_ANALYTICS_ID (GA4/Plausible) in production. No tracking until configured + consent. */
window.bmcTrack=function(event,props){ if(window.BMC_ANALYTICS_ID && window.gtag) gtag("event",event,props||{}); else console.debug("[analytics placeholder]",event,props||{}); };

function seed(email){
 return {profile:{name:"",business:"",trade:"HVAC",phone:"",city:"",timezone:"America/Chicago"},
  hours:{mon:"8:00 AM – 6:00 PM",tue:"8:00 AM – 6:00 PM",wed:"8:00 AM – 6:00 PM",thu:"8:00 AM – 6:00 PM",fri:"8:00 AM – 6:00 PM",sat:"9:00 AM – 2:00 PM",sun:"Closed"},
  services:[{name:"Diagnostic visit",price:"$89",duration:"60 min"},{name:"Tune-up",price:"$129",duration:"90 min"}],
  faqs:[{q:"Do you offer free estimates?",a:"Estimates for replacements are free; diagnostics are $89, waived with repair."}],
  calendar:{provider:"Google Calendar",connected:false,bookingWindow:"Next 7 days",buffer:"30 min"},
  agent:{name:"Mia",voice:"Warm female (US)",language:"English",greeting:"Thanks for calling {business}, this is Mia. How can I help?",mode:"After-hours + overflow",escalation:"",emergencyRules:"No heat/cool with vulnerable person, gas smell, flooding, dental trauma → escalate immediately.",recordCalls:true,reviewRequests:true},
  plan:{name:"Growth",price:199,setup:299,status:"Trial",minutesUsed:86,minutesIncluded:250,renews:"—"},
  onboarded:false,
  calls:[
   {id:1,time:"Today 11:42 PM",caller:"Sarah M.",phone:"(512) 555-0142",reason:"AC no-cool",outcome:"booked",duration:"2:41",urgency:"Normal",transcript:"Caller: Our AC stopped cooling.\nMia: I'm sorry — let's get a tech out. I can book tomorrow 8–10 AM.\nCaller: Tomorrow morning works."},
   {id:2,time:"Today 9:18 PM",caller:"James R.",phone:"(512) 555-0198",reason:"No heat, elderly parent",outcome:"emergency",duration:"1:57",urgency:"High",transcript:"Caller: No heat and my mother is 82.\nMia: I'm escalating to your on-call tech right now and staying on the line."},
   {id:3,time:"Today 6:03 PM",caller:"Priya K.",phone:"(737) 555-0111",reason:"Tune-up pricing",outcome:"info",duration:"1:12",urgency:"Normal",transcript:"Caller: How much is a tune-up?\nMia: Tune-ups are $129. Would you like me to book one this week?"},
   {id:4,time:"Yesterday 10:26 PM",caller:"Marcus T.",phone:"(512) 555-0177",reason:"Reschedule visit",outcome:"booked",duration:"2:05",urgency:"Normal",transcript:"Caller: Can I move Thursday to Friday?\nMia: Done — Friday 10 AM–12 PM. You'll get a text confirmation."},
   {id:5,time:"Yesterday 7:44 PM",caller:"Elena V.",phone:"(512) 555-0130",reason:"Service area check",outcome:"info",duration:"0:48",urgency:"Normal",transcript:"Caller: Do you serve Round Rock?\nMia: Yes, we do. Would you like to book a diagnostic?"}],
  bookings:[
   {when:"Tomorrow 8–10 AM",customer:"Sarah M.",job:"AC no-cool diagnostic",status:"Confirmed"},
   {when:"Tomorrow 1–3 PM",customer:"David L.",job:"Seasonal tune-up",status:"Confirmed"},
   {when:"Friday 10 AM–12 PM",customer:"Marcus T.",job:"Repair follow-up",status:"Confirmed"}]};
}
function currentUser(){const e=localStorage.getItem(LS.session); if(!e) return null; return read(LS.users,[]).find(u=>u.email===e)||null}
function state(){const u=currentUser(); if(!u) return null; let s=read(LS.state+u.email,null); if(!s){s=seed(u.email); s.profile.name=u.name; s.profile.business=u.business||""; write(LS.state+u.email,s)} return s}
function saveState(s){const u=currentUser(); if(u) write(LS.state+u.email,s)}
function requireAuth(){ if(!currentUser()){ location.href="login.html?next="+encodeURIComponent(location.pathname.split("/").pop()||"dashboard.html"); return false} return true}
function shell(active){
 const u=currentUser(), s=state();
 const nav=[["dashboard.html","Dashboard"],["onboarding.html","Onboarding"],["agent.html","Agent"],["billing.html","Billing"],["settings.html","Settings"]];
 const el=$("#appShell"); if(!el) return;
 el.innerHTML=`<header class="site-header"><a class="brand" href="index.html"><img src="logo.svg" alt="" class="brand-logo"><span><strong>BookMyCall <span class="brand-accent">AI</span></strong><small>${esc(s?.profile.business||"Your workspace")}</small></span></a>
 <nav class="main-nav app-nav">${nav.map(([h,l])=>`<a href="${h}" class="${h===active?"is-active":""}">${l}</a>`).join("")}</nav>
 <span class="user-chip" title="${esc(u?.email)}">${esc((u?.name||"U").slice(0,1).toUpperCase())}</span>
 <button class="btn btn-ghost" id="logoutBtn">Log out</button></header>`;
 $("#logoutBtn").onclick=()=>{localStorage.removeItem(LS.session); bmcTrack("logout"); location.href="index.html"};
}
window.BMC={$,$$,read,write,hash,esc,currentUser,state,saveState,requireAuth,shell,seed};
})();

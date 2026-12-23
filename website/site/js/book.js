// "Book a call": a calendar in a dialog. Pick a day, pick a time (shown in
// the visitor's own time zone), then leave a name, email and a line about
// the problem. Any element with [data-book] opens it.
//
// Where the request goes: FormSubmit (formsubmit.co), a free form-to-email
// service, emails each request to support@ straight from the page. The very
// first request sends FormSubmit's one-time activation email to support@;
// until that link is clicked, and if the service is ever unreachable, the
// page falls back to opening the visitor's email app with the request
// filled in, so no request is lost. After activation FormSubmit offers a
// random alias: put it in place of the address below to hide it.
(() => {
  // Booking requests go to the formsubmit.io form (its field names below match that form).
  const ENDPOINT = "https://formsubmit.io/f/1388bdf0-e657-4aab-823b-fca067c5f064";
  const TO = "support@aletheiaai.tech";
  const TZ_HOME = "Asia/Kolkata"; // working hours are set in India time
  const OPEN = 10, CLOSE = 19, STEP = 30, LEN = 30; // 10:00 to 19:00, 30-minute calls
  const DAYS_AHEAD = 30, MIN_NOTICE_H = 12;

  const here = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const fmt = (o, d) => new Intl.DateTimeFormat(undefined, { timeZone: here, ...o }).format(d);
  const zone = (new Intl.DateTimeFormat(undefined, { timeZone: here, timeZoneName: "long" }).formatToParts(new Date()).find((p) => p.type === "timeZoneName") || {}).value || here.replace(/_/g, " ");
  const key = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: here }).format(d); // YYYY-MM-DD, local

  // India has no daylight saving, so IST is a fixed UTC+5:30.
  const istToDate = (y, m, d, h, min) => new Date(Date.UTC(y, m, d, h, min) - 330 * 60000);

  // Every open slot for the next DAYS_AHEAD days, grouped by the visitor's local day.
  function slots() {
    const byDay = new Map();
    const now = Date.now();
    const start = new Date(now + 330 * 60000); // "today" in India
    for (let i = 0; i <= DAYS_AHEAD; i++) {
      const t = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + i));
      const wd = t.getUTCDay();
      if (wd === 0 || wd === 6) continue; // Monday to Friday, India time
      for (let m = OPEN * 60; m + LEN <= CLOSE * 60; m += STEP) {
        const s = istToDate(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), Math.floor(m / 60), m % 60);
        if (s - now < MIN_NOTICE_H * 3600000) continue;
        const k = key(s);
        if (!byDay.has(k)) byDay.set(k, []);
        byDay.get(k).push(s);
      }
    }
    return byDay;
  }

  const AR = '<svg class="ar" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8h13M9.5 3.5 14 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  const BACK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M15 8H2M6.5 3.5 2 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  const dlg = document.createElement("dialog");
  dlg.className = "bk";
  dlg.setAttribute("aria-labelledby", "bk-t");
  dlg.innerHTML = `
    <button class="bk-x" type="button" aria-label="Close">×</button>
    <aside class="bk-side">
      <span class="lg"><i>a</i>lētheia</span>
      <h2 id="bk-t">First call</h2>
      <ul class="bk-facts">
        <li><b>30 min</b> Video call, link sent with the invite</li>
        <li><b>With the engineer</b> who would design and build it, not sales</li>
        <li><b>No preparation</b> Bring the problem as it is</li>
      </ul>
      <p class="bk-pick" hidden><span class="lab">Your time</span><strong></strong><em></em></p>
    </aside>
    <div class="bk-main">
      <section class="bk-step" data-s="1">
        <div class="bk-cal">
          <div class="bk-mh"><button type="button" class="bk-nav" data-d="-1" aria-label="Previous month">‹</button><p class="bk-month"></p><button type="button" class="bk-nav" data-d="1" aria-label="Next month">›</button></div>
          <div class="bk-wd" aria-hidden="true"></div>
          <div class="bk-grid" role="grid"></div>
          <p class="bk-tz">Times in <b></b></p>
        </div>
        <div class="bk-times"><p class="bk-day">Pick a day</p><div class="bk-list" role="list"></div></div>
      </section>
      <form class="bk-step" data-s="2" hidden novalidate>
        <button type="button" class="bk-back">${BACK} Change time</button>
        <h3>Your details</h3>
        <div class="bk-f2">
          <label><span>Name</span><input name="name" autocomplete="name" required></label>
          <label><span>Work email</span><input name="email" type="email" autocomplete="email" required></label>
        </div>
        <input class="bk-hp" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label><span>Company <em>optional</em></span><input name="company" autocomplete="organization"></label>
        <label><span>What should AI take off your team’s plate? <em>optional</em></span><textarea name="note" rows="3" placeholder="We spend two days every month matching invoices to orders…"></textarea></label>
        <p class="bk-err" role="alert"></p>
        <button class="bk-go" type="submit">Request this time ${AR}</button>
        <p class="bk-small">We reply within one working day with a calendar invite and a video link.</p>
      </form>
      <section class="bk-step bk-done" data-s="3" hidden>
        <span class="bk-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17 19 7" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></span>
        <h3></h3>
        <p class="bk-msg"></p>
        <div class="bk-acts"><a class="bk-ics" download="aletheia-first-call.ics">Add to my calendar</a><button type="button" class="bk-close">Done</button></div>
      </section>
    </div>`;
  document.body.append(dlg);

  const $ = (s) => dlg.querySelector(s);
  const all = slots();
  const firstDay = [...all.keys()][0];
  let view = firstDay ? new Date(firstDay + "T12:00:00") : new Date();
  view.setDate(1);
  let day = null, slot = null;

  $(".bk-tz b").textContent = zone;
  // Monday-first weekday names in the visitor's language.
  $(".bk-wd").innerHTML = [...Array(7)].map((_, i) => `<span>${new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(new Date(2024, 0, 1 + i))}</span>`).join("");

  function drawMonth() {
    const y = view.getFullYear(), m = view.getMonth();
    $(".bk-month").textContent = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(view);
    const lead = (new Date(y, m, 1).getDay() + 6) % 7;
    const n = new Date(y, m + 1, 0).getDate();
    let h = "<span></span>".repeat(lead);
    for (let d = 1; d <= n; d++) {
      const k = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const open = all.has(k);
      h += `<button type="button" data-k="${k}" ${open ? "" : "disabled"} class="${k === day ? "on" : ""}" aria-label="${new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" }).format(new Date(y, m, d))}${open ? "" : ", no times"}">${d}</button>`;
    }
    $(".bk-grid").innerHTML = h;
    const months = [...all.keys()].map((k) => k.slice(0, 7));
    const cur = `${y}-${String(m + 1).padStart(2, "0")}`;
    $('.bk-nav[data-d="-1"]').disabled = cur <= months[0];
    $('.bk-nav[data-d="1"]').disabled = cur >= months[months.length - 1];
  }

  function drawTimes() {
    const list = $(".bk-list");
    if (!day) { $(".bk-day").textContent = "Pick a day"; list.innerHTML = ""; return; }
    $(".bk-day").textContent = fmt({ weekday: "long", day: "numeric", month: "long" }, all.get(day)[0]);
    list.innerHTML = all.get(day).map((s, i) => `<button type="button" role="listitem" data-i="${i}" style="--d:${i * 18}ms"><span>${fmt({ hour: "numeric", minute: "2-digit" }, s)}</span><b>Next ${AR}</b></button>`).join("");
  }

  function go(n) {
    dlg.querySelectorAll(".bk-step").forEach((s) => (s.hidden = s.dataset.s !== String(n)));
    dlg.dataset.step = n;
    const p = $(".bk-pick");
    p.hidden = !slot || n === 1;
    if (slot) {
      p.querySelector("strong").textContent = fmt({ weekday: "long", day: "numeric", month: "long" }, slot);
      const end = new Date(+slot + LEN * 60000);
      p.querySelector("em").textContent = `${fmt({ hour: "numeric", minute: "2-digit" }, slot)} – ${fmt({ hour: "numeric", minute: "2-digit" }, end)}`;
    }
    if (n === 2) setTimeout(() => (dlg.querySelector('[name="name"]').value ? dlg.querySelector('[name="email"]') : dlg.querySelector('[name="name"]')).focus(), 30);
  }

  $(".bk-grid").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-k]");
    if (!b) return;
    day = b.dataset.k;
    drawMonth();
    drawTimes();
    dlg.classList.add("picked");
  });
  dlg.querySelectorAll(".bk-nav").forEach((b) => b.addEventListener("click", () => { view.setMonth(view.getMonth() + +b.dataset.d); drawMonth(); }));
  $(".bk-list").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    slot = all.get(day)[+b.dataset.i];
    go(2);
  });
  $(".bk-back").addEventListener("click", () => go(1));

  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  function ics(name) {
    const end = new Date(+slot + LEN * 60000);
    return "data:text/calendar;charset=utf-8," + encodeURIComponent([
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Aletheia AI//First call//EN", "BEGIN:VEVENT",
      `UID:${stamp(slot)}-${Math.random().toString(36).slice(2)}@aletheiaai.tech`, `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(slot)}`, `DTEND:${stamp(end)}`,
      `SUMMARY:First call with Aletheia AI (requested)`,
      `DESCRIPTION:Requested by ${name}. Aletheia confirms by email with a video link.`,
      "END:VEVENT", "END:VCALENDAR"].join("\r\n"));
  }

  $('[data-s="2"]').addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, err = $(".bk-err");
    const v = Object.fromEntries(new FormData(f));
    v.name = v.name.trim();
    if (!v.name) { err.textContent = "Please add your name."; f.name.focus(); return; }
    if (!f.email.checkValidity() || !v.email) { err.textContent = "Please add a valid email so we can send the invite."; f.email.focus(); return; }
    err.textContent = "";
    const go2 = f.querySelector(".bk-go");
    go2.disabled = true;
    go2.classList.add("busy");
    const when = `${fmt({ weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }, slot)} (${zone})`;
    const whenIST = new Intl.DateTimeFormat("en-IN", { timeZone: TZ_HOME, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(slot) + " IST";
    let sent = false;
    if (ENDPOINT && !v._honey) {
      const body = new URLSearchParams({
        "Full name": v.name,
        "Work email": v.email,
        Company: v.company || "",
        "Preferred time": `${whenIST} (visitor: ${when}; UTC ${slot.toISOString()})`,
        "What would you like to cover?": v.note || "",
        _formsubmit_id: "", // the form's honeypot: always empty from a person
      });
      try {
        // A plain form POST: the browser always sends it. It lets us read the reply only once the form
        // allows this site (CORS); until then fetch throws after the request has already gone out.
        const r = await fetch(ENDPOINT, { method: "POST", body, headers: { Accept: "application/json" } });
        sent = r.ok;
      } catch {
        sent = navigator.onLine; // offline: nothing went out, so fall back to email below
      }
    }
    if (v._honey) sent = true; // a bot filled the hidden field: pretend it worked, send nothing
    if (!sent) {
      const lines = [`Name: ${v.name}`, `Email: ${v.email}`];
      if (v.company) lines.push(`Company: ${v.company}`);
      lines.push(`Requested time: ${when}`, `In India: ${whenIST}`);
      if (v.note) lines.push("", v.note);
      const body = lines.join("\n");
      location.href = `mailto:${TO}?subject=${encodeURIComponent(`First call request: ${v.name}${v.company ? `, ${v.company}` : ""}`)}&body=${encodeURIComponent(body)}`;
    }
    $(".bk-done h3").textContent = sent ? "Request received." : "Almost there.";
    $(".bk-msg").textContent = sent
      ? `We’ll send an invite for ${when} to ${v.email} within one working day.`
      : `Your email app has opened with the request filled in. Press send, and we’ll confirm ${when} with an invite to ${v.email}.`;
    $(".bk-ics").href = ics(v.name);
    go2.disabled = false;
    go2.classList.remove("busy");
    go(3);
  });

  let lastFocus = null;
  function open(email) {
    lastFocus = document.activeElement;
    if (email) dlg.querySelector('[name="email"]').value = email;
    if (dlg.dataset.step === "3") { slot = null; day = null; dlg.classList.remove("picked"); dlg.querySelector("form").reset(); if (email) dlg.querySelector('[name="email"]').value = email; }
    if (!day && firstDay) { day = firstDay; dlg.classList.add("picked"); } // show times straight away
    drawMonth();
    drawTimes();
    go(slot ? 2 : 1);
    dlg.showModal();
    document.documentElement.classList.add("bk-lock");
    window.lenis?.stop?.();
  }
  function close() { dlg.close(); }
  dlg.addEventListener("close", () => { document.documentElement.classList.remove("bk-lock"); window.lenis?.start?.(); lastFocus?.focus?.(); });
  $(".bk-x").addEventListener("click", close);
  $(".bk-close").addEventListener("click", close);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-book]");
    if (!t) return;
    e.preventDefault();
    const form = t.closest("form");
    const em = form?.querySelector('input[type="email"]');
    if (em && em.value && !em.checkValidity()) { em.reportValidity(); return; }
    open(em?.value);
  });
  // A link to #book (from another page) opens it on arrival.
  if (location.hash === "#book") addEventListener("load", () => open());
})();

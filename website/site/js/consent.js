// Cookie consent. Nothing that sets cookies loads until the visitor
// agrees. Reject and Accept are equal choices; "Choose" opens a short list.
// The choice is kept in localStorage (no cookie) and can be changed from
// the footer's "Cookie settings" link at any time.
//
// The only optional cookies are Google Analytics (GA4). On localhost it is
// never loaded, so testing the site does not send visits to the real report.
(() => {
  const KEY = "aletheia-consent-v1";
  const GA = "G-T8T16K884P";
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const save = (analytics) => {
    const c = { analytics, at: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {}
    apply(c);
  };

  let loaded = false;
  function apply(c) {
    if (!c || !c.analytics) {
      // Withdrawn after loading: tell Google to stop and clear its cookies.
      if (loaded && window.gtag) gtag("consent", "update", { analytics_storage: "denied" });
      document.cookie.split(";").map((x) => x.split("=")[0].trim()).filter((n) => /^_ga/.test(n))
        .forEach((n) => { document.cookie = `${n}=; Max-Age=0; path=/`; document.cookie = `${n}=; Max-Age=0; path=/; domain=.${location.hostname.replace(/^www\./, "")}`; });
      return;
    }
    if (loaded) { gtag("consent", "update", { analytics_storage: "granted" }); return; }
    loaded = true;
    if (local) { console.info("[consent] analytics accepted (Google Analytics is not loaded on localhost)"); return; }
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    gtag("js", new Date());
    gtag("config", GA, { anonymize_ip: true });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA}`;
    document.head.append(s);
  }

  const box = document.createElement("section");
  box.className = "ck";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Cookie choices");
  box.innerHTML = `
    <div class="ck-main">
      <p class="ck-t">Cookies, only if you agree.</p>
      <p class="ck-p">We’d like to use analytics cookies to see which pages help. Nothing else, and no advertising. <a href="privacy.html#cookies">Details</a></p>
      <div class="ck-more" hidden>
        <label class="ck-row"><span><b>Necessary</b><em>Remembers this choice. Always on.</em></span><input type="checkbox" checked disabled></label>
        <label class="ck-row"><span><b>Analytics</b><em>Google Analytics: pages visited, roughly where from. No ads.</em></span><input type="checkbox" class="ck-a"></label>
      </div>
      <div class="ck-acts">
        <button type="button" class="ck-no">Reject</button>
        <button type="button" class="ck-yes">Accept</button>
        <button type="button" class="ck-choose">Choose</button>
        <button type="button" class="ck-save" hidden>Save choice</button>
      </div>
    </div>`;
  const $ = (s) => box.querySelector(s);
  const show = (detail) => {
    const c = read();
    $(".ck-a").checked = !!c?.analytics;
    $(".ck-more").hidden = !detail;
    $(".ck-choose").hidden = detail;
    $(".ck-save").hidden = !detail;
    if (!box.isConnected) document.body.append(box);
    void box.offsetWidth; // start the slide-in from the hidden state, even in a background tab
    box.classList.add("on");
  };
  const hide = () => { box.classList.remove("on"); setTimeout(() => box.remove(), 400); };
  $(".ck-no").addEventListener("click", () => (save(false), hide()));
  $(".ck-yes").addEventListener("click", () => (save(true), hide()));
  $(".ck-choose").addEventListener("click", () => show(true));
  $(".ck-save").addEventListener("click", () => (save($(".ck-a").checked), hide()));

  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-cookies]")) return;
    e.preventDefault();
    show(true);
  });

  const c = read();
  if (c) apply(c);
  else if (document.readyState === "loading") addEventListener("DOMContentLoaded", () => setTimeout(() => show(false), 900));
  else setTimeout(() => show(false), 900);
})();

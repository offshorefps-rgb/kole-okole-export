/* UGEIL spoke fallback copy of www.ugandan.gold/widget.js. Ship as js/ugeil-widget-fallback.js when the hub URL is unreachable. */
(() => {
  const HUB = "https://www.ugandan.gold";
  const script = document.currentScript || document.querySelector('script[data-spoke][src*="widget.js"]');
  const spoke = (script && script.getAttribute("data-spoke")) || "unknown";
  const seenKey = "ugeil_hub_popup_seen:" + spoke;
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function hashSpoke(value) {
    let h = 2166136261;
    for (let i = 0; i < value.length; i++) {
      h ^= value.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    return function next() {
      seed |= 0;
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  const seed = hashSpoke(spoke);
  const rand = mulberry32(seed);
  const pick = (list) => list[Math.floor(rand() * list.length) % list.length];
  const accent = pick([
    { gold: "#e4c56a", deep: "#8a6a12", edge: "#d4af37", ink: "#fff4cc", panel: "#14110b" },
    { gold: "#f0d27a", deep: "#9a7418", edge: "#e0b84a", ink: "#fff8d8", panel: "#1a1408" },
    { gold: "#c9a227", deep: "#6e5210", edge: "#b8922a", ink: "#f6e7b2", panel: "#100e0a" },
    { gold: "#eccb62", deep: "#8f6f14", edge: "#d8b040", ink: "#fff1c4", panel: "#17120a" },
    { gold: "#d4af37", deep: "#7d5f12", edge: "#c6a34a", ink: "#f8ecd0", panel: "#1c160c" },
    { gold: "#e8c547", deep: "#a07818", edge: "#dfb84f", ink: "#fff6d6", panel: "#120f09" },
  ]);
  // Corner floats only — never centered/full-bleed panels that cover the page.
  const layout = pick(["rail", "compact", "sheet"]);
  const radius = pick(["14px", "18px", "22px", "10px"]);
  const titleSize = pick(["clamp(17px,3.8vw,21px)", "clamp(18px,4vw,22px)", "clamp(16px,3.6vw,20px)"]);
  const ctaShape = pick(["14px", "999px", "10px"]);
  const pillText = pick([
    "UGEIL desk live",
    "Kampala desk live",
    "UGEIL online",
    "Live with UGEIL",
    "Export desk open",
    "Assay desk live",
  ]);
  const dockText = pick([
    "WhatsApp live",
    "Chat on WhatsApp",
    "WhatsApp UGEIL",
    "Message UGEIL",
    "Talk to Kampala",
    "WhatsApp export desk",
  ]);
  const popupTitle = pick([
    "Ugandan Gold Exporters",
    "Talk with UGEIL",
    "UGEIL export desk",
    "Gold Dore enquiries",
    "Ready for assay & export?",
    "Kampala mineral desk",
    "Need Entebbe logistics?",
    "Partner with UGEIL",
    "94–97% Gold Dore Bars",
    "Licensed dealer, live now",
  ]);
  const popupBody = pick([
    "WhatsApp the Kampala desk, Telegram @ugandangold, or follow @Ugandan_Gold — page stays open.",
    "Quick assay / export question? Ping WhatsApp or @ugandangold. No overlay — keep browsing.",
    "94–97% Gold Dore: WhatsApp, Telegram, or X. Small float only.",
    "Licensing, smelting, refinery routing — live desk on WhatsApp / Telegram @ugandangold.",
    "Uganda–DRC–TZ–SS–KE–CAR corridors. Same-day intro on WhatsApp.",
    "50kg–1,000kg/mo via Entebbe. WhatsApp or share on X when ready.",
    "Verification before export? WhatsApp or follow @Ugandan_Gold.",
    "Mine gate to assay: WhatsApp urgent, Telegram @ugandangold for follow-ups.",
    "JV / offtake? WhatsApp Business + @ugandangold — page stays clickable.",
    "Forms route to ugandan.gold. WhatsApp, Telegram, Facebook, or X share.",
    "Kampala · +256 753 331-155 · WhatsApp or Telegram @ugandangold.",
    "Social first? facebook.com/ugandanGoldexport + @Ugandan_Gold, then WhatsApp.",
  ]);
  const liveBadge = pick([
    "Live now",
    "Desk open",
    "Available now",
    "Online",
    "Kampala live",
    "Responding now",
    "Export desk open",
  ]);
  const closeLabel = pick(["Close", "Not now", "Maybe later", "Keep browsing"]);
  const pulseSec = (2.1 + rand() * 1.2).toFixed(2);
  const shimmerSec = (3.8 + rand() * 2.4).toFixed(2);
  const dockSide = rand() < 0.5 ? "right" : "left";
  // Popup corner opposite the dock when possible so chrome does not stack.
  const popupCorner = pick(["br", "bl"]);
  const themeName = "theme-" + (seed % 6);
  // Swifter: ~6s–16s (reduced-motion ~3s–5s). Page stays fully visible.
  const baseDelay = 6000 + Math.floor(rand() * 10001);
  const sessionJitter = Math.floor(Math.random() * 2001) - 1000;
  const popupDelay = reduceMotion
    ? 3000 + Math.floor(rand() * 2000)
    : Math.max(5000, Math.min(18000, baseDelay + sessionJitter));

  function go(path) {
    return HUB + path + "?spoke=" + encodeURIComponent(spoke);
  }

  function waGo() {
    return go("/go/wa") + "&host=" + encodeURIComponent(location.hostname) + "&path=" + encodeURIComponent(location.pathname || "/");
  }

  function fieldValue(el) {
    if (!el || el.disabled) return null;
    const type = (el.type || "").toLowerCase();
    if (type === "submit" || type === "button" || type === "file" || type === "reset") return null;
    if ((type === "checkbox" || type === "radio") && !el.checked) return null;
    return el.value;
  }

  async function submitForm(form) {
    const payload = { spoke_id: spoke, page_url: location.href };
    const elements = form.querySelectorAll("input, select, textarea");
    elements.forEach((el, index) => {
      const value = fieldValue(el);
      if (value == null || value === "") return;
      const key = el.name || el.id || ("field_" + index);
      payload[key] = value;
    });
    const response = await fetch(HUB + "/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("lead_failed");
    return response.json();
  }

  function hijackForms() {
    document.querySelectorAll("form").forEach((form) => {
      if (form.dataset.ugeilBound === "1") return;
      form.dataset.ugeilBound = "1";
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        try {
          await submitForm(form);
          form.reset();
          alert("Thank you. UGEIL has received your enquiry.");
        } catch (err) {
          alert("Sorry, the enquiry could not be sent. Please use WhatsApp.");
        }
      });
    });
  }

  function injectStyles() {
    if (document.getElementById("ugeil-hub-style")) return;
    const style = document.createElement("style");
    style.id = "ugeil-hub-style";
    const dockPos = dockSide === "left"
      ? "left:max(12px,env(safe-area-inset-left));right:auto;"
      : "right:max(12px,env(safe-area-inset-right));left:auto;";
    const pillPos = dockSide === "left"
      ? "right:max(12px,env(safe-area-inset-right));left:auto;"
      : "left:max(12px,env(safe-area-inset-left));right:auto;";
    style.textContent = [
      ":root{--ugeil-gold:" + accent.gold + ";--ugeil-deep:" + accent.deep + ";--ugeil-edge:" + accent.edge + ";--ugeil-ink:" + accent.ink + ";--ugeil-panel:" + accent.panel + ";--ugeil-radius:" + radius + ";--ugeil-title:" + titleSize + ";--ugeil-cta-radius:" + ctaShape + ";}",
      "@keyframes ugeilPulse{0%,100%{transform:scale(1);box-shadow:0 8px 24px rgba(0,0,0,.35),0 0 0 0 rgba(212,175,55,.45)}50%{transform:scale(1.03);box-shadow:0 10px 28px rgba(0,0,0,.4),0 0 0 10px rgba(212,175,55,0)}}",
      "@keyframes ugeilLiveBlink{0%,100%{opacity:1}50%{opacity:.35}}",
      "@keyframes ugeilRise{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}",
      "@keyframes ugeilFadeIn{from{opacity:0}to{opacity:1}}",
      "@keyframes ugeilShimmer{0%{background-position:0% 50%}100%{background-position:100% 50%}}",
      "html.ugeil-hub-live{scroll-behavior:smooth}",
      "body.ugeil-hub-live{padding-bottom:calc(88px + env(safe-area-inset-bottom,0px))!important}",
      "#ugeil-live-pill,#ugeil-wa-dock,#ugeil-popup a,#ugeil-popup button{-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none}",
      "#ugeil-live-pill{position:fixed;" + pillPos + "bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:2147483000;display:flex;align-items:center;gap:8px;min-height:44px;background:rgba(16,14,10,.94);color:#f3e6c0;border:1px solid var(--ugeil-edge);border-radius:999px;padding:10px 14px;font:600 12px/1.2 Georgia,serif;backdrop-filter:blur(6px);animation:ugeilRise .55s ease both;max-width:calc(100vw - 160px)}",
      "#ugeil-live-pill .dot{width:8px;height:8px;flex:0 0 auto;border-radius:50%;background:#3ecf8e;animation:ugeilLiveBlink 1.4s ease-in-out infinite}",
      "#ugeil-wa-dock{position:fixed;" + dockPos + "bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:2147483000;display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:48px;min-width:48px;background:linear-gradient(120deg,var(--ugeil-deep),var(--ugeil-edge),var(--ugeil-deep));background-size:200% 200%;color:var(--ugeil-ink);border:1px solid var(--ugeil-edge);border-radius:999px;padding:12px 16px;font:600 14px/1.2 Georgia,serif;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,.35);animation:ugeilPulse " + pulseSec + "s ease-in-out infinite,ugeilShimmer " + shimmerSec + "s linear infinite}",
      "#ugeil-wa-dock .dot{width:8px;height:8px;flex:0 0 auto;border-radius:50%;background:#3ecf8e;animation:ugeilLiveBlink 1.4s ease-in-out infinite}",
      "#ugeil-popup,#ugeil-popup[data-ugeil-layout],#ugeil-popup[data-ugeil-layout=\"sheet\"],#ugeil-popup[data-ugeil-layout=\"centered\"],#ugeil-popup[data-ugeil-layout=\"rail\"],#ugeil-popup[data-ugeil-layout=\"compact\"]{position:fixed!important;inset:auto!important;top:auto!important;z-index:2147483001;width:auto!important;height:auto!important;max-width:min(340px,calc(100vw - 24px))!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;outline:none;box-shadow:none!important;background:none!important;background-color:transparent!important;background-image:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;opacity:1;pointer-events:none!important;display:block!important;overflow:visible!important}",
      "#ugeil-popup::before,#ugeil-popup::after{content:none!important;display:none!important;background:none!important;width:0!important;height:0!important}",
      "body.ugeil-hub-lock,html.ugeil-hub-lock{overflow:visible!important;touch-action:auto!important}",
      "#ugeil-popup[data-ugeil-corner=\"br\"],#ugeil-popup:not([data-ugeil-corner]){left:auto!important;right:max(12px,env(safe-area-inset-right,0px))!important;top:auto!important;bottom:calc(78px + env(safe-area-inset-bottom,0px))!important;transform:none!important}",
      "#ugeil-popup[data-ugeil-corner=\"bl\"]{right:auto!important;left:max(12px,env(safe-area-inset-left,0px))!important;top:auto!important;bottom:calc(78px + env(safe-area-inset-bottom,0px))!important;transform:none!important}",
      "#ugeil-popup[data-ugeil-corner=\"tr\"]{left:auto!important;right:max(12px,env(safe-area-inset-right,0px))!important;top:auto!important;bottom:calc(78px + env(safe-area-inset-bottom,0px))!important;transform:none!important}",
      "#ugeil-popup[data-ugeil-corner=\"tl\"]{right:auto!important;left:max(12px,env(safe-area-inset-left,0px))!important;top:auto!important;bottom:calc(78px + env(safe-area-inset-bottom,0px))!important;transform:none!important}",
      "#ugeil-popup .card{pointer-events:auto;display:block;box-sizing:border-box;width:min(320px,calc(100vw - 24px))!important;height:auto;min-height:0!important;max-height:min(42vh,360px);flex:none;align-self:auto;overflow:auto;-webkit-overflow-scrolling:touch;background:linear-gradient(160deg,var(--ugeil-panel),#100e0a 55%,#1d170d);color:#f3e6c0;border:1px solid var(--ugeil-edge);border-radius:var(--ugeil-radius);padding:14px 16px;font:14px/1.45 Georgia,serif;box-shadow:0 12px 32px rgba(0,0,0,.4);animation:ugeilRise .4s ease}",
      "#ugeil-popup .live{display:inline-flex;align-items:center;gap:7px;margin:0 0 10px;color:#cbb98a;font:600 12px Georgia,serif;letter-spacing:.04em;text-transform:uppercase}",
      "#ugeil-popup .live .dot{width:7px;height:7px;border-radius:50%;background:#3ecf8e;animation:ugeilLiveBlink 1.4s ease-in-out infinite}",
      "#ugeil-popup h2{margin:0 0 8px;color:var(--ugeil-gold);font-size:var(--ugeil-title)}",
      "#ugeil-popup p{margin:0 0 16px}",
      "#ugeil-popup .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}",
      "#ugeil-popup a,#ugeil-popup button{display:inline-flex;align-items:center;justify-content:center;min-height:48px;border-radius:var(--ugeil-cta-radius);padding:12px 14px;font:600 14px/1.2 Georgia,serif;cursor:pointer;text-decoration:none;text-align:center}",
      "#ugeil-popup a.wa{background:var(--ugeil-deep);color:var(--ugeil-ink);border:1px solid var(--ugeil-edge)}",
      "#ugeil-popup a.tg{background:#1c1810;color:#f3e6c0;border:1px solid var(--ugeil-edge)}",
      "#ugeil-popup a.fb{background:#1877f2;color:#fff;border:1px solid #3b82f6}",
      "#ugeil-popup a.x{background:#0f1419;color:#fff;border:1px solid #536471}",
      "#ugeil-popup a.share{background:#1c1810;color:var(--ugeil-gold);border:1px solid var(--ugeil-edge)}",
      "#ugeil-popup button{grid-column:1 / -1;background:transparent;color:#cbb98a;border:1px solid #6d5a2a}",
      "#ugeil-popup[data-ugeil-layout=\"rail\"] .card{width:min(300px,calc(100vw - 24px))!important;border-radius:var(--ugeil-radius)}",
      "#ugeil-popup[data-ugeil-layout=\"compact\"] .card{width:min(280px,calc(100vw - 24px))!important;padding:12px 14px}",
      "#ugeil-popup[data-ugeil-layout=\"compact\"] .row{grid-template-columns:1fr}",
      "#ugeil-popup[data-ugeil-layout=\"compact\"] button{grid-column:auto}",
      "#ugeil-popup[data-ugeil-theme=\"theme-1\"] .card{border-width:2px}",
      "#ugeil-popup[data-ugeil-theme=\"theme-2\"] .live{border:1px solid var(--ugeil-edge);border-radius:999px;padding:6px 10px}",
      "#ugeil-popup[data-ugeil-theme=\"theme-3\"] h2{letter-spacing:.02em;text-transform:uppercase;font-size:clamp(15px,3.4vw,18px)}",
      "#ugeil-popup[data-ugeil-theme=\"theme-4\"] .card{box-shadow:0 0 0 1px var(--ugeil-edge),0 14px 36px rgba(0,0,0,.45)}",
      "#ugeil-popup[data-ugeil-theme=\"theme-5\"] .row{gap:8px}",
      "#ugeil-video-showcase[data-ugeil-video-hook],#ugeil-video-showcase{opacity:0;transform:translateY(12px);transition:opacity .7s ease,transform .7s ease;margin-inline:auto;padding-inline:max(0px, env(safe-area-inset-left))}",
      "#ugeil-video-showcase.ugeil-live{opacity:1;transform:none}",
      "#ugeil-video-showcase video{display:block;width:100%;max-width:min(920px,100%);height:auto;aspect-ratio:16 / 9;object-fit:cover;border:1px solid rgba(198,163,74,.45);border-radius:12px;background:#0b0a07;box-shadow:0 16px 40px rgba(0,0,0,.28)}",
      "@media (min-width:768px){#ugeil-popup .card{border-radius:var(--ugeil-radius);padding:16px 18px}#ugeil-popup .row{grid-template-columns:1fr 1fr}#ugeil-popup[data-ugeil-layout=\"compact\"] .row{grid-template-columns:1fr}#ugeil-popup button{grid-column:1 / -1}#ugeil-live-pill,#ugeil-wa-dock{bottom:calc(22px + env(safe-area-inset-bottom,0px))}}",
      "@media (min-width:1024px){#ugeil-wa-dock{padding:14px 18px;font-size:15px}#ugeil-live-pill{font-size:13px}#ugeil-popup .card{width:min(320px,calc(100vw - 32px))!important}#ugeil-popup[data-ugeil-layout=\"rail\"] .card{width:min(300px,calc(100vw - 32px))!important}}",
      "@media (max-width:420px){#ugeil-live-pill{top:calc(12px + env(safe-area-inset-top,0px));bottom:auto;left:12px;right:12px;max-width:none;justify-content:center;animation:ugeilFadeIn .55s ease both}#ugeil-wa-dock{left:12px;right:12px;width:auto;justify-content:center}#ugeil-popup,#ugeil-popup[data-ugeil-layout=\"rail\"],#ugeil-popup[data-ugeil-layout=\"sheet\"],#ugeil-popup[data-ugeil-layout=\"compact\"],#ugeil-popup[data-ugeil-layout=\"centered\"]{left:12px!important;right:12px!important;bottom:calc(72px + env(safe-area-inset-bottom,0px))!important;max-width:none!important;transform:none!important}#ugeil-popup .card{width:auto!important;max-width:none!important;border-radius:var(--ugeil-radius)}}",
      "@media (hover:hover) and (pointer:fine){#ugeil-wa-dock:hover,#ugeil-popup a:hover,#ugeil-popup button:hover{filter:brightness(1.08)}#ugeil-wa-dock:active,#ugeil-popup a:active,#ugeil-popup button:active{transform:scale(.98)}}",
      "@media (prefers-reduced-motion:reduce){#ugeil-wa-dock,#ugeil-live-pill,#ugeil-live-pill .dot,#ugeil-wa-dock .dot,#ugeil-popup .card,#ugeil-popup .live .dot{animation:none!important}#ugeil-video-showcase{opacity:1;transform:none;transition:none}}"
    ].join("");
    document.head.appendChild(style);
  }

  function renderLivePill() {
    if (document.getElementById("ugeil-live-pill")) return;
    const pill = document.createElement("div");
    pill.id = "ugeil-live-pill";
    pill.setAttribute("aria-live", "polite");
    pill.dataset.spoke = spoke;
    pill.innerHTML = '<span class="dot" aria-hidden="true"></span><span></span>';
    pill.querySelector("span:last-child").textContent = pillText;
    document.body.appendChild(pill);
  }

  function renderDock() {
    if (document.getElementById("ugeil-wa-dock")) return;
    const dock = document.createElement("a");
    dock.id = "ugeil-wa-dock";
    dock.href = waGo();
    dock.target = "_blank";
    dock.rel = "noopener";
    dock.dataset.spoke = spoke;
    dock.setAttribute("aria-label", "Chat with UGEIL on WhatsApp Business");
    dock.innerHTML = '<span class="dot" aria-hidden="true"></span><span></span>';
    dock.querySelector("span:last-child").textContent = dockText;
    document.body.appendChild(dock);
  }

  function shuffleInPlace(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = items[i];
      items[i] = items[j];
      items[j] = tmp;
    }
    return items;
  }

  function renderPopup() {
    if (sessionStorage.getItem(seenKey) === "1") return;
    if (document.getElementById("ugeil-popup")) return;
    sessionStorage.setItem(seenKey, "1");
    const wrap = document.createElement("div");
    wrap.id = "ugeil-popup";
    wrap.dataset.spoke = spoke;
    wrap.dataset.ugeilDelayMs = String(popupDelay);
    wrap.dataset.ugeilLayout = layout;
    wrap.dataset.ugeilTheme = themeName;
    wrap.dataset.ugeilCorner = popupCorner;
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "false");
    wrap.setAttribute("aria-label", "UGEIL live contact");
    // Inline belt: host is card-sized only — never a full/half-page painted panel.
    wrap.style.cssText = "position:fixed;inset:auto;width:auto;height:auto;max-width:calc(100vw - 24px);margin:0;padding:0;border:0;outline:none;box-shadow:none;background:transparent;background-color:transparent;background-image:none;backdrop-filter:none;-webkit-backdrop-filter:none;pointer-events:none;display:block;overflow:visible;z-index:2147483001;";
    const actions = shuffleInPlace([
      { cls: "wa", href: waGo(), label: pick(["WhatsApp Business", "WhatsApp desk", "Chat WhatsApp"]) },
      { cls: "tg", href: go("/go/tg"), label: pick(["Telegram", "Telegram @ugandangold", "Message Telegram"]) },
      { cls: "fb", href: go("/go/fb"), label: pick(["Facebook", "Facebook page", "Follow Facebook"]) },
      { cls: "x", href: go("/go/x"), label: pick(["Follow on X", "X @Ugandan_Gold", "Follow X"]) },
      { cls: "share", href: go("/go/x-share") + "&url=" + encodeURIComponent(location.href), label: pick(["Share on X", "Share this page", "Post to X"]) },
    ]);
    const rowHtml = actions.map((item) =>
      '<a class="' + item.cls + '" target="_blank" rel="noopener" href="' + item.href + '">' + item.label + "</a>"
    ).join("") + '<button type="button"></button>';
    wrap.innerHTML = '<div class="card"><div class="live"><span class="dot" aria-hidden="true"></span><span class="live-label"></span></div><h2></h2><p></p><div class="row">' + rowHtml + "</div></div>";
    wrap.querySelector(".live-label").textContent = liveBadge;
    wrap.querySelector("h2").textContent = popupTitle;
    wrap.querySelector("p").textContent = popupBody;
    wrap.querySelector("button").textContent = closeLabel;
    const close = () => {
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      else wrap.remove();
      document.body.classList.remove("ugeil-hub-lock");
      document.documentElement.classList.remove("ugeil-hub-lock");
      document.querySelectorAll("#ugeil-popup").forEach((node) => node.remove());
    };
    wrap.querySelector("button").addEventListener("click", close);
    document.addEventListener("keydown", function onKey(event) {
      if (event.key === "Escape") {
        close();
        document.removeEventListener("keydown", onKey);
      }
    });
    // No body blackout / scroll lock — card floats over the live page.
    document.body.appendChild(wrap);
    const first = wrap.querySelector("a,button");
    if (first && typeof first.focus === "function") first.focus();
  }

  function pickHubVideo() {
    const n = ((spoke.replace(/\D/g, "").split("").reduce((a, d) => a + Number(d), 0) || 1) % 3) + 1;
    return HUB + "/media/vid_00" + n + ".mp4";
  }

  function activateVideos() {
    let hosts = Array.from(document.querySelectorAll("#ugeil-video-showcase, [data-ugeil-video-hook]"));
    if (!hosts.length) {
      const host = document.createElement("section");
      host.id = "ugeil-video-showcase";
      host.setAttribute("data-ugeil-video-hook", "hub");
      host.innerHTML = "<h2>UGEIL export showcase</h2>";
      const main = document.querySelector("main") || document.body;
      main.appendChild(host);
      hosts = [host];
    }
    hosts.forEach((host) => {
      host.hidden = false;
      host.removeAttribute("hidden");
      let video = host.querySelector("video");
      if (!video) {
        video = document.createElement("video");
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.src = pickHubVideo();
        host.appendChild(video);
      } else if (!video.getAttribute("src") && !video.querySelector("source")) {
        video.src = pickHubVideo();
      }
      video.setAttribute("playsinline", "");
      video.muted = true;
      video.loop = true;
      if (!reduceMotion) {
        const play = video.play();
        if (play && typeof play.catch === "function") play.catch(() => {});
      }
      requestAnimationFrame(() => host.classList.add("ugeil-live"));
    });
  }

  function wakePage() {
    document.documentElement.classList.add("ugeil-hub-live");
    document.body.classList.add("ugeil-hub-live");
  }

  function boot() {
    injectStyles();
    wakePage();
    hijackForms();
    renderLivePill();
    renderDock();
    activateVideos();
    document.documentElement.dataset.ugeilSpoke = spoke;
    document.documentElement.dataset.ugeilPopupDelayMs = String(popupDelay);
    document.documentElement.dataset.ugeilLayout = layout;
    document.documentElement.dataset.ugeilTheme = themeName;
    document.documentElement.dataset.ugeilCorner = popupCorner;
    setTimeout(renderPopup, popupDelay);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

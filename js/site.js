(function () {
  var reducedMotion = typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  /* ── Mobile nav ── */
  var menuToggle = document.getElementById("menu-toggle");
  var mobileNav = document.getElementById("mobile-nav");

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      var expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.classList.toggle("hidden");
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileNav.classList.add("hidden");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ── Proof strip: pause / play toggle (WCAG 2.2.2) ── */
  document.querySelectorAll("[data-proof-toggle]").forEach(function (button) {
    var strip = button.closest(".proof-strip");
    if (!strip) return;
    button.addEventListener("click", function () {
      var paused = strip.classList.toggle("is-paused");
      button.setAttribute("aria-pressed", String(paused));
      button.textContent = paused ? "Play" : "Pause";
    });
  });

  /* ── Scale readouts: count up to the reading shown in the photo ──
     The final value is already in the HTML; animation only runs when motion is allowed. */
  var canAnimateReadout = !reducedMotion && typeof window.requestAnimationFrame === "function";

  function readoutParts(readout) {
    var digits = readout.querySelector("[data-readout-digits]");
    var target = parseFloat(readout.getAttribute("data-readout"));
    var decimals = parseInt(readout.getAttribute("data-readout-decimals"), 10) || 0;
    if (!digits || isNaN(target)) return null;
    return {
      digits: digits,
      target: target,
      format: function (value) {
        return value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
      }
    };
  }

  function resetReadout(readout) {
    var parts = readoutParts(readout);
    if (parts && canAnimateReadout) parts.digits.textContent = parts.format(0);
  }

  function runReadout(readout, delay) {
    var parts = readoutParts(readout);
    if (!parts || !canAnimateReadout) return;
    var duration = 1600;
    var start = null;
    parts.digits.textContent = parts.format(0);

    var tick = function (now) {
      if (start === null) start = now;
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 4);
      parts.digits.textContent = parts.format(parts.target * eased);
      if (progress < 1) window.requestAnimationFrame(tick);
    };
    window.setTimeout(function () { window.requestAnimationFrame(tick); }, delay || 0);
  }

  document.querySelectorAll("[data-readout]:not([data-readout-trigger='manual'])").forEach(function (readout) {
    runReadout(readout, 350);
  });

  /* ── Documented trade: sticky consignment scene ──
     Without IntersectionObserver the section stays a static photo grid + list. */
  function initConsignment() {
    var root = document.querySelector("[data-consignment]");
    if (!root || !("IntersectionObserver" in window)) return;

    var steps = Array.prototype.slice.call(root.querySelectorAll("[data-consignment-step]"));
    var photos = Array.prototype.slice.call(root.querySelectorAll("[data-consignment-photo]"));
    var nodes = Array.prototype.slice.call(root.querySelectorAll("[data-route-node]"));
    var progress = root.querySelector("[data-route-progress]");
    var count = root.querySelector("[data-consignment-count]");
    var readout = root.querySelector("[data-readout]");
    var readoutDone = false;
    var current = -1;
    if (!steps.length) return;

    var pad = function (n) { return n < 10 ? "0" + n : String(n); };

    // The scene shows one photo at a time, so the hidden ones must not be read out
    function setActive(index) {
      if (index === current || index < 0) return;
      current = index;
      steps.forEach(function (step, i) { step.classList.toggle("is-active", i === index); });
      photos.forEach(function (photo, i) {
        var active = i === index;
        photo.classList.toggle("is-active", active);
        photo.setAttribute("aria-hidden", String(!active));
      });
      nodes.forEach(function (node, i) { node.classList.toggle("is-reached", i <= index); });
      if (progress) {
        var fraction = steps.length > 1 ? index / (steps.length - 1) : 1;
        progress.style.strokeDashoffset = String(100 - fraction * 100);
      }
      if (count) count.textContent = "Stage " + pad(index + 1) + " / " + pad(steps.length);
      if (readout && !readoutDone && index === steps.length - 1) {
        readoutDone = true;
        runReadout(readout, 250);
      }
    }

    root.classList.add("is-scrolly");
    if (readout) resetReadout(readout);
    setActive(0);

    // Active step = the last one whose top has crossed the trigger line.
    // Below 1024px the stage sticks to the top of the screen, so the line sits
    // lower (under the stage) instead of at the vertical centre.
    var stackedQuery = typeof window.matchMedia === "function" ? window.matchMedia("(max-width: 1023px)") : null;
    var ticking = false;

    function update() {
      ticking = false;
      var line = window.innerHeight * (stackedQuery && stackedQuery.matches ? 0.7 : 0.5);
      var index = 0;
      steps.forEach(function (step, i) {
        if (step.getBoundingClientRect().top <= line) index = i;
      });
      setActive(index);
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    // Only listen while the scene is near the viewport
    var sceneObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          window.addEventListener("scroll", requestUpdate, { passive: true });
          window.addEventListener("resize", requestUpdate);
          requestUpdate();
        } else {
          window.removeEventListener("scroll", requestUpdate);
          window.removeEventListener("resize", requestUpdate);
        }
      });
    });
    sceneObserver.observe(root);
  }

  initConsignment();

  /* ── Process ledger: rail fills with scroll; each row's stamp inks in once ──
     Without JS, IntersectionObserver or with reduced motion, everything stays stamped. */
  function initLedger() {
    var root = document.querySelector("[data-ledger]");
    if (!root || reducedMotion || !("IntersectionObserver" in window)) return;
    var rows = Array.prototype.slice.call(root.querySelectorAll("[data-ledger-row]"));
    if (!rows.length) return;

    root.classList.add("is-enhanced");
    var ticking = false;

    function update() {
      ticking = false;
      var line = window.innerHeight * 0.72;
      var rect = root.getBoundingClientRect();
      var progress = Math.max(0, Math.min(1, (line - rect.top) / rect.height));
      root.style.setProperty("--ledger-progress", progress.toFixed(3));
      rows.forEach(function (row) {
        if (row.getBoundingClientRect().top + 24 <= line) row.classList.add("is-stamped");
      });
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          window.addEventListener("scroll", requestUpdate, { passive: true });
          window.addEventListener("resize", requestUpdate);
          requestUpdate();
        } else {
          window.removeEventListener("scroll", requestUpdate);
          window.removeEventListener("resize", requestUpdate);
        }
      });
    }).observe(root);

    update();
  }

  initLedger();

  var ENTER_SELECTOR = ".reveal, .reveal-stagger";

  /* ── Scroll-reveal ── */
  function markEnterVisible(node) {
    node.classList.add("is-visible");
    window.setTimeout(function () {
      node.classList.add("reveal-complete");
    }, reducedMotion ? 0 : 2300);
  }

  if (reducedMotion) {
    document.querySelectorAll(ENTER_SELECTOR).forEach(markEnterVisible);
  } else if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            markEnterVisible(entry.target);
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px 15% 0px" }
    );
    document.querySelectorAll(ENTER_SELECTOR).forEach(function (node) {
      revealObserver.observe(node);
    });
  } else {
    document.querySelectorAll(ENTER_SELECTOR).forEach(markEnterVisible);
  }

  /* ── Locations: map pins + selector show one office at a time ──
     Without JS all office panels stay visible and the selector stays hidden. */
  function initOffices() {
    var root = document.querySelector("[data-offices]");
    if (!root) return;
    var group = root.querySelector(".offices-tabs");
    var tabs = Array.prototype.slice.call(root.querySelectorAll("[data-office-select]"));
    var panels = Array.prototype.slice.call(root.querySelectorAll("[data-office-panel]"));
    var pins = Array.prototype.slice.call(root.querySelectorAll("[data-office-pin]"));
    if (!group || !tabs.length || !panels.length) return;

    function select(id) {
      tabs.forEach(function (tab) {
        tab.setAttribute("aria-pressed", String(tab.getAttribute("data-office-select") === id));
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-office-panel") !== id;
      });
      pins.forEach(function (pin) {
        // SVG elements: classList is supported, but keep setAttribute for older engines
        var cls = (pin.getAttribute("class") || "").replace(/\s*is-active/g, "");
        pin.setAttribute("class", pin.getAttribute("data-office-pin") === id ? cls + " is-active" : cls);
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () { select(tab.getAttribute("data-office-select")); });
    });

    // Pins are a mouse/touch shortcut; keyboard and screen-reader users use the buttons
    pins.forEach(function (pin) {
      pin.addEventListener("click", function () { select(pin.getAttribute("data-office-pin")); });
    });

    group.hidden = false;
    root.classList.add("is-enhanced");
    select(tabs[0].getAttribute("data-office-select"));
  }

  initOffices();

  /* ── Operations gallery filters and lightbox ── */
  function initOperationsGallery() {
    var gallery = document.querySelector(".operations-gallery");
    if (!gallery) return;

    var filters = Array.from(gallery.querySelectorAll("[data-gallery-filter]"));
    var items = Array.from(gallery.querySelectorAll(".operations-gallery-item"));
    var status = gallery.querySelector("#gallery-filter-status");
    var dialog = document.getElementById("gallery-dialog");
    if (!dialog) return;

    var dialogImage = dialog.querySelector(".operations-gallery-dialog-image");
    var dialogTitle = dialog.querySelector("#gallery-dialog-title");
    var dialogCaption = dialog.querySelector("#gallery-dialog-caption");
    var closeButton = dialog.querySelector("[data-gallery-close]");
    var previousButton = dialog.querySelector("[data-gallery-previous]");
    var nextButton = dialog.querySelector("[data-gallery-next]");
    var visibleItems = items.slice();
    var currentIndex = 0;
    var lastTrigger = null;

    function setDialogContent(index) {
      if (visibleItems.length === 0) return;
      currentIndex = (index + visibleItems.length) % visibleItems.length;

      var item = visibleItems[currentIndex];
      var image = item.querySelector(".operations-gallery-open img");
      var title = item.querySelector(".operations-gallery-caption h2");
      var caption = item.querySelector(".operations-gallery-caption p:last-child");

      dialogImage.src = image.currentSrc || image.src;
      dialogImage.alt = image.alt;
      dialogTitle.textContent = title.textContent;
      dialogCaption.textContent = caption.textContent;

      var disableNavigation = visibleItems.length < 2;
      previousButton.disabled = disableNavigation;
      nextButton.disabled = disableNavigation;
    }

    function applyFilter(category) {
      filters.forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.dataset.galleryFilter === category));
      });

      items.forEach(function (item) {
        item.hidden = category !== "all" && item.dataset.category !== category;
      });

      visibleItems = items.filter(function (item) { return !item.hidden; });
      if (status) {
        status.textContent = visibleItems.length + (visibleItems.length === 1 ? " image shown." : " images shown.");
      }
    }

    filters.forEach(function (button) {
      button.addEventListener("click", function () {
        applyFilter(button.dataset.galleryFilter);
      });
    });

    items.forEach(function (item) {
      var trigger = item.querySelector(".operations-gallery-open");
      if (!trigger) return;
      trigger.addEventListener("click", function () {
        lastTrigger = trigger;
        currentIndex = visibleItems.indexOf(item);
        if (currentIndex < 0) return;
        setDialogContent(currentIndex);
        document.body.classList.add("dialog-open");
        dialog.showModal();
        closeButton.focus();
      });
    });

    closeButton.addEventListener("click", function () { dialog.close(); });
    previousButton.addEventListener("click", function () { setDialogContent(currentIndex - 1); });
    nextButton.addEventListener("click", function () { setDialogContent(currentIndex + 1); });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("keydown", function (event) {
      if (event.key === "Tab") {
        var focusable = Array.from(dialog.querySelectorAll("button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"));
        var firstFocusable = focusable[0];
        var lastFocusable = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === firstFocusable) {
          event.preventDefault();
          lastFocusable.focus();
        } else if (!event.shiftKey && document.activeElement === lastFocusable) {
          event.preventDefault();
          firstFocusable.focus();
        }
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setDialogContent(currentIndex - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setDialogContent(currentIndex + 1);
      }
    });

    dialog.addEventListener("close", function () {
      document.body.classList.remove("dialog-open");
      dialogImage.removeAttribute("src");
      if (lastTrigger) lastTrigger.focus();
    });

    applyFilter("all");
  }

  initOperationsGallery();

  /* ── Contact form feedback (?error= on contact page, ?success=1 on home) ── */
  function initContactFeedback() {
    var params = new URLSearchParams(window.location.search);
    var err = params.get("error");
    var success = params.get("success");
    var contactSection = document.getElementById("contact");

    var errEl = document.getElementById("contact-form-error");
    if (errEl && err) {
      var map = {
        name: "Please enter your name.",
        email: "Please enter a valid email address.",
        buyer_type: "Please choose a buyer type.",
        message: "Please enter your message.",
        send: "Your message could not be sent. Please try again later or email info@transmara.co.tz directly."
      };
      errEl.textContent = map[err] || "Something went wrong. Please try again.";
      errEl.removeAttribute("hidden");
      // Point the failing field at the message so assistive tech announces it
      var fieldIds = { name: "name", email: "email", buyer_type: "buyer_type", message: "message" };
      var badField = fieldIds[err] ? document.getElementById(fieldIds[err]) : null;
      if (badField) {
        badField.setAttribute("aria-invalid", "true");
        badField.setAttribute("aria-describedby", "contact-form-error");
        badField.addEventListener("input", function () { badField.removeAttribute("aria-invalid"); }, { once: true });
        badField.addEventListener("change", function () { badField.removeAttribute("aria-invalid"); }, { once: true });
      }
      errEl.focus();
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      }
    }

    var okEl = document.getElementById("form-success-banner");
    if (okEl && success === "1") {
      okEl.textContent =
        "Thank you — your message was sent. We typically respond within one business day.";
      okEl.removeAttribute("hidden");
      okEl.focus();
      okEl.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
    }
  }

  initContactFeedback();

  /* ── Footer year ── */
  var year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();

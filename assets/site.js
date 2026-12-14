(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header border on scroll */
  var top = $(".top");
  var onScroll = function () { top.classList.toggle("scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* "Join the waitlist" in the header: scroll and focus the email field */
  $$("[data-focus-join]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      $("#join").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      var f = $("#join-email"); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, reduced ? 0 : 500);
    });
  });

  /* Touch bubble: a glass droplet blooms from where a button is pressed */
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest(".btn, [role=tab], .nav nav a");
    if (!b || reduced || e.button > 0) return;
    var r = b.getBoundingClientRect(), d = Math.hypot(r.width, r.height) * 2;
    var s = document.createElement("span");
    s.className = "bubble";
    s.style.setProperty("--x", (e.clientX - r.left) + "px");
    s.style.setProperty("--y", (e.clientY - r.top) + "px");
    s.style.setProperty("--d", d + "px");
    b.appendChild(s);
    s.addEventListener("animationend", function () { s.remove(); });
  });

  /* Shelf tilt follows the pointer */
  var shelf = $("#win");
  if (shelf && !reduced && window.matchMedia("(pointer:fine)").matches) {
    var stage = shelf.parentElement, raf = 0;
    stage.parentElement.addEventListener("pointermove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = stage.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        shelf.style.setProperty("--ry", (x * 3).toFixed(2) + "deg");
        shelf.style.setProperty("--rx", (-y * 2).toFixed(2) + "deg");
      });
    });
    stage.parentElement.addEventListener("pointerleave", function () {
      shelf.style.setProperty("--ry", "0deg"); shelf.style.setProperty("--rx", "0deg");
    });
  }

  /* Tabs */
  var tabs = $$('[role="tab"]'), glide = $(".tab-glide");
  function placeGlide(t) {
    if (!glide) return;
    glide.style.width = t.offsetWidth + "px";
    glide.style.transform = "translateX(" + (t.offsetLeft - 5) + "px)";
  }
  function select(t, focus) {
    tabs.forEach(function (o) {
      var on = o === t;
      o.setAttribute("aria-selected", on); o.tabIndex = on ? 0 : -1;
      document.getElementById(o.getAttribute("aria-controls")).hidden = !on;
    });
    placeGlide(t); if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      var n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (e.key === "Home") n = -i; if (e.key === "End") n = tabs.length - 1 - i;
      if (n === undefined) return;
      e.preventDefault(); select(tabs[(i + n + tabs.length) % tabs.length], true);
    });
  });
  if (tabs.length) {
    var place = function () { placeGlide($('[role="tab"][aria-selected="true"]')); };
    window.addEventListener("resize", place); place();
    if (document.fonts) document.fonts.ready.then(place);
  }

  /* Listings rail */
  var L = [
    ["TravelBilling", "AI billing for travel agencies", "travelbilling.png", "SaaS"],
    ["TravelMind", "Trips planned by AI agents", "travelmind.png", "AI"],
    ["Hyperswitch", "Open source payments", "hyperswitch.png", "Open source"],
    ["ChronoTask", "Task planner landing page", "chronotask.webp", "Productivity"],
    ["Codera", "Fleet tracking landing page", "codera.webp", "Logistics"],
    ["Redacted", "Client churn analytics", "redacted.webp", "Analytics"],
    ["Twinkle.ai", "Build apps from a prompt", "twinkle-ideas.webp", "AI"],
    ["PeakHealth", "Find a care provider", "peakhealth.webp", "Health"],
    ["Twinkle Sales", "AI sales agents", "twinkle-sales.webp", "AI"],
    ["Marketeam", "Hire marketing talent", "marketeam.webp", "Marketing"],
    ["Olympus", "Trade global markets", "olympus.webp", "Fintech"],
    ["Jevi", "Supplement storefront", "jevi.webp", "E-commerce"]
  ];
  var rail = $("#rail");
  if (rail) {
    var html = "";
    for (var k = 0; k < 2; k++) L.forEach(function (p) {
      html += '<article class="card"><div class="ph"><img src="assets/shots/' + p[2] + '" alt="" loading="lazy"></div>' +
        '<div class="meta"><div><b>' + p[0] + '</b><small>' + p[1] + '</small></div><em class="tag">' + p[3] + '</em></div></article>';
    });
    rail.innerHTML = html;
  }

  /* Launch: early access opens 15 days from 15 December 2026 */
  var LAUNCH = new Date("2026-12-30T09:00:00+05:30").getTime();
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var cd = { d: $("#cd-d"), h: $("#cd-h"), m: $("#cd-m"), s: $("#cd-s") };
  var statusText = $("#status-text");
  function tick() {
    var q = Math.max(0, Math.floor((LAUNCH - Date.now()) / 1000));
    if (cd.d) {
      cd.d.textContent = pad(Math.floor(q / 86400)); cd.h.textContent = pad(Math.floor(q % 86400 / 3600));
      cd.m.textContent = pad(Math.floor(q % 3600 / 60)); cd.s.textContent = pad(q % 60);
    }
    if (statusText) {
      var days = Math.floor(q / 86400);
      statusText.textContent = q <= 0 ? "Early access is open" : days < 1 ? "Early access opens today" : days === 1 ? "Early access opens tomorrow" : "Early access opens in " + days + " days, on 30 December";
    }
  }
  tick(); setInterval(tick, 1000);

  /* Live handle: the window's address bar and profile follow what is typed */
  var liveEls = $$("[data-handle-live]"), initial = $("[data-initial]"), win = $("#win");
  var heroHandle = $("#hero-handle"), typingTimer;
  var clean = function (v) { return String(v || "").trim().replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 30); };
  function mirror(v) {
    var h = clean(v) || "yourname";
    liveEls.forEach(function (el) { el.textContent = h; });
    if (initial) {
      var c = h === "yourname" ? "Y" : h.charAt(0).toUpperCase();
      if (initial.textContent !== c) { initial.textContent = c; initial.classList.remove("bump"); void initial.offsetWidth; initial.classList.add("bump"); }
    }
  }
  $$('input[name="handle"]').forEach(function (inp) {
    inp.addEventListener("input", function () {
      var c = inp.value.replace(/[^a-zA-Z0-9_@-]/g, "");
      if (c !== inp.value) inp.value = c;
      mirror(inp.value);
      if (win) { win.classList.add("typing"); clearTimeout(typingTimer); typingTimer = setTimeout(function () { win.classList.remove("typing"); }, 900); }
    });
  });

  /* Waitlist */
  var ENDPOINT = window.DEVSHELF_WAITLIST_ENDPOINT || "/api/waitlist";
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var HANDLE = /^[a-z0-9][a-z0-9_-]{2,29}$/;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var CK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function burst(el) {
    if (reduced) return;
    var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var colors = ["rgba(52,209,127,.85)", "rgba(201,242,218,.9)", "rgba(18,150,86,.8)", "rgba(243,178,63,.75)", "rgba(140,190,255,.75)"];
    for (var i = 0; i < 22; i++) {
      var s = document.createElement("span"), a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 110;
      s.className = "spark";
      s.style.left = cx + (Math.random() - .5) * r.width * .6 + "px"; s.style.top = cy + "px";
      s.style.setProperty("--s", 6 + Math.random() * 14 + "px");
      s.style.setProperty("--c", colors[i % colors.length]);
      s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d - 30 + "px");
      s.style.animationDelay = Math.random() * 0.12 + "s";
      document.body.appendChild(s);
      s.addEventListener("animationend", function () { this.remove(); });
    }
  }

  function showDone(form, data, quiet) {
    var title = data.already ? "You are already on the waitlist" : "Joined the waitlist";
    var body = "We will notify you at " + esc(data.email) + " when early access opens";
    body += data.handle ? ". devshelf.in/" + esc(data.handle) + " is held for you." : ".";
    var box = document.createElement("div");
    box.className = "done"; box.setAttribute("role", "status"); box.tabIndex = -1;
    box.innerHTML = CK + "<div><b>" + title + "</b><p>" + body + "</p></div>";
    form.replaceWith(box); if (!quiet) box.focus({ preventScroll: true });
    if (data.handle) mirror(data.handle);
  }

  $$("form[data-waitlist]").forEach(function (form) {
    var msg = $(".msg", form), btn = $("button[type=submit]", form), label = btn.querySelector("span").textContent;
    var email = form.elements.email, handle = form.elements.handle, claim = $(".claim", form), joined = false;
    function setStep(n) {
      if (!claim) return;
      claim.setAttribute("data-step", n);
      var chip = $("[data-handle-chip]", form);
      if (chip) chip.textContent = clean(handle.value) || "skip";
      var chipBtn = $(".handle-chip", form); if (chipBtn) chipBtn.hidden = !clean(handle.value);
      setTimeout(function () { (n === 2 ? email : handle).focus(); }, reduced ? 0 : 260);
    }
    function fail(text, field) {
      msg.textContent = text; msg.className = "msg err";
      if (field) {
        if (claim && field === handle) setStep(1);
        field.setAttribute("aria-invalid", "true"); (field.closest(".inp") || field).setAttribute("aria-invalid", "true"); field.focus();
      }
    }
    function nextStep() {
      var hd = clean(handle.value);
      if (hd && !HANDLE.test(hd)) return fail("Handles use 3 to 30 letters, numbers, dashes or underscores.", handle);
      msg.textContent = ""; msg.className = "msg"; setStep(2);
    }
    var next = $("[data-next]", form), back = $("[data-back]", form);
    if (next) next.addEventListener("click", nextStep);
    if (back) back.addEventListener("click", function () { setStep(1); });

    form.addEventListener("input", function (e) {
      e.target.removeAttribute("aria-invalid");
      var w = e.target.closest(".inp"); if (w) w.removeAttribute("aria-invalid");
      if (msg.classList.contains("err")) { msg.textContent = ""; msg.className = "msg"; }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (claim && claim.getAttribute("data-step") !== "2") return nextStep();
      var em = email.value.trim().toLowerCase();
      var hd = handle ? clean(handle.value) : "";
      if (!EMAIL.test(em)) return fail("Enter an email address like you@domain.dev.", email);
      if (hd && !HANDLE.test(hd)) return fail("Handles use 3 to 30 letters, numbers, dashes or underscores.", handle);
      var role = form.elements.role ? (form.elements.role.value || "developer") : "developer";
      var payload = { email: em, handle: hd || null, role: role, source: form.elements.source ? form.elements.source.value : "", company: form.elements.company ? form.elements.company.value : "" };
      btn.disabled = true; btn.querySelector("span").textContent = "Joining…"; msg.textContent = ""; msg.className = "msg";
      fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); })
        .then(function (res) {
          if (res.ok) {
            joined = true;
            var data = { email: em, handle: res.j.handle || null, already: res.j.status === "already" };
            try { localStorage.setItem("devshelf-waitlist", JSON.stringify({ email: em, handle: data.handle })); } catch (_) {}
            btn.disabled = false; btn.classList.add("joined");
            btn.querySelector("span").innerHTML = CK + (data.already ? "Already on the waitlist" : "Joined the waitlist");
            burst(btn);
            setTimeout(function () { showDone(form, data); }, reduced ? 0 : 1300);
            return;
          }
          if (res.j.error === "handle_taken") return fail("devshelf.in/" + hd + " is already reserved. Try another handle.", handle);
          if (res.j.error === "invalid_email") return fail("Enter an email address like you@domain.dev.", email);
          if (res.j.error === "invalid_handle") return fail("Handles use 3 to 30 letters, numbers, dashes or underscores.", handle);
          fail("The waitlist could not save your email right now. Try again in a minute.");
        })
        .catch(function () { fail("Could not reach the waitlist. Check your connection and try again."); })
        .then(function () { if (!joined && btn.isConnected) { btn.disabled = false; btn.querySelector("span").textContent = label; } });
    });
  });

  /* Returning visitor who already joined */
  try {
    var saved = JSON.parse(localStorage.getItem("devshelf-waitlist") || "null");
    if (saved && saved.email) $$("form[data-waitlist]").forEach(function (f) { showDone(f, { email: saved.email, handle: saved.handle, already: true }, true); });
  } catch (_) {}
})();

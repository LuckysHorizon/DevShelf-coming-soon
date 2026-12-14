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
  var shelf = $("#shelf");
  if (shelf && !reduced && window.matchMedia("(pointer:fine)").matches) {
    var stage = shelf.parentElement, raf = 0;
    stage.parentElement.addEventListener("pointermove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = stage.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        shelf.style.setProperty("--ry", (x * 6).toFixed(2) + "deg");
        shelf.style.setProperty("--rx", (-y * 4).toFixed(2) + "deg");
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
    ["Invoicely", "Next.js, Postgres", "JKUTrJ4vK00", "live", "Live"],
    ["Trailmate", "React Native", "nOY38cJyZaA", "live", "Live"],
    ["Landing kit", "Astro template", "U6L073YlbMo", "sale", "$120"],
    ["Pixel CRM", "Laravel", "zXA0jx1vrVk", "offer", "Taking offers"],
    ["Northline Studio", "Webflow site", "Ylk5n_nd9dA", "sale", "$850"],
    ["Pulse", "Flutter", "s_YxJc7cdqc", "live", "Live"],
    ["Quanta UI", "Design system", "_x335IZXxfc", "sale", "$60"],
    ["Auth starter", "Node, TypeScript", "xrVDYZRGdw4", "sale", "$45"],
    ["Fitwise", "Swift, Kotlin", "rIC8rWEe7cs", "live", "Live"],
    ["Brightside", "Responsive site", "z41dNJVqSxo", "offer", "Taking offers"]
  ];
  var rail = $("#rail");
  if (rail) {
    var html = "";
    for (var k = 0; k < 2; k++) L.forEach(function (p) {
      html += '<article class="card"><div class="ph"><img src="assets/img/' + p[2] + '.jpg" alt="" loading="lazy" width="1400" height="933"></div>' +
        '<div class="meta"><div><b>' + p[0] + '</b><small>' + p[1] + '</small></div><em class="tag ' + p[3] + '">' + p[4] + '</em></div></article>';
    });
    rail.innerHTML = html;
  }

  /* Countdown to early access */
  var LAUNCH = new Date("2027-02-01T09:00:00+05:30").getTime();
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var cd = { d: $("#cd-d"), h: $("#cd-h"), m: $("#cd-m"), s: $("#cd-s") };
  function tick() {
    var q = Math.max(0, Math.floor((LAUNCH - Date.now()) / 1000));
    cd.d.textContent = pad(Math.floor(q / 86400)); cd.h.textContent = pad(Math.floor(q % 86400 / 3600));
    cd.m.textContent = pad(Math.floor(q % 3600 / 60)); cd.s.textContent = pad(q % 60);
  }
  if (cd.d) { tick(); setInterval(tick, 1000); }

  /* Waitlist */
  var ENDPOINT = window.DEVSHELF_WAITLIST_ENDPOINT || "/api/waitlist";
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var tick_svg = '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="17" fill="#15995a"/><path d="M10 17.5l4.5 4.5L24 12.5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function showDone(form, data, quiet) {
    var title = data.already ? "You are already on the waitlist." : "Added to the waitlist.";
    var body = "We will notify you at " + esc(data.email) + " when early access opens";
    body += data.handle ? ", and devshelf.in/" + esc(data.handle) + " is held for you." : ".";
    var box = document.createElement("div");
    box.className = "done"; box.setAttribute("role", "status"); box.tabIndex = -1;
    box.innerHTML = tick_svg + "<div><b>" + title + "</b><p>" + body + "</p></div>";
    form.replaceWith(box); if (!quiet) box.focus({ preventScroll: true });
  }

  $$("form[data-waitlist]").forEach(function (form) {
    var msg = $(".msg", form), btn = $("button[type=submit]", form), label = btn.querySelector("span").textContent;
    var email = form.elements.email, handle = form.elements.handle;
    function fail(text, field) {
      msg.textContent = text; msg.className = "msg err";
      if (field) { field.setAttribute("aria-invalid", "true"); (field.closest(".inp") || field).setAttribute("aria-invalid", "true"); field.focus(); }
    }
    form.addEventListener("input", function (e) {
      e.target.removeAttribute("aria-invalid");
      var w = e.target.closest(".inp"); if (w) w.removeAttribute("aria-invalid");
      if (msg.classList.contains("err")) { msg.textContent = ""; msg.className = "msg"; }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var em = email.value.trim().toLowerCase();
      var hd = handle ? handle.value.trim().replace(/^@/, "").toLowerCase() : "";
      if (!EMAIL.test(em)) return fail("Enter an email address like you@domain.dev.", email);
      if (hd && !/^[a-z0-9][a-z0-9_-]{2,29}$/.test(hd)) return fail("Handles use 3 to 30 letters, numbers, dashes or underscores.", handle);
      var role = form.elements.role ? (form.elements.role.value || "developer") : "developer";
      var payload = { email: em, handle: hd || null, role: role, source: form.elements.source ? form.elements.source.value : "", company: form.elements.company ? form.elements.company.value : "" };
      btn.disabled = true; btn.querySelector("span").textContent = "Joining…"; msg.textContent = ""; msg.className = "msg";
      fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); })
        .then(function (res) {
          if (res.ok) {
            try { localStorage.setItem("devshelf-waitlist", JSON.stringify({ email: em, handle: res.j.handle || null })); } catch (_) {}
            return showDone(form, { email: em, handle: res.j.handle || null, already: res.j.status === "already" });
          }
          if (res.j.error === "handle_taken") return fail("devshelf.in/" + hd + " is already reserved. Try another handle.", handle);
          if (res.j.error === "invalid_email") return fail("Enter an email address like you@domain.dev.", email);
          if (res.j.error === "invalid_handle") return fail("Handles use 3 to 30 letters, numbers, dashes or underscores.", handle);
          fail("The waitlist could not save your email right now. Try again in a minute.");
        })
        .catch(function () { fail("Could not reach the waitlist. Check your connection and try again."); })
        .then(function () { if (btn.isConnected) { btn.disabled = false; btn.querySelector("span").textContent = label; } });
    });
  });

  /* Returning visitor who already joined */
  try {
    var saved = JSON.parse(localStorage.getItem("devshelf-waitlist") || "null");
    if (saved && saved.email) $$("form[data-waitlist]").forEach(function (f) { showDone(f, { email: saved.email, handle: saved.handle, already: true }, true); });
  } catch (_) {}
})();

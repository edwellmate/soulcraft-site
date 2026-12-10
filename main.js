/* soulcraft.me, no dependencies. */
var FORM_ENDPOINT = "https://opa4vcnq7gnw4dudy2lbhn6rf40tfdfr.lambda-url.ap-southeast-2.on.aws/";   // Lambda Function URL: newsletter signup and chat requests

(function () {
  "use strict";

  var DM = "https://ig.me/m/eduardo.mexaus";   // no email address on the site (Ed, 2026-12-11)

  /* ---- email form: #sc-signup (join); success goes to welcome.html (REQUIREMENTS §6) ---- */
  var MSG_OK = "You\u2019re in. Talk soon.";
  var MSG_ALREADY = "You\u2019re already on the list.";
  var MSG_ERR = "That didn\u2019t go through. Message me on Instagram instead: ";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setMsg(el, text, isErr) {
    if (!el) return;
    el.textContent = text;
    if (isErr) {
      var a = document.createElement("a");
      a.href = DM;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "@eduardo.mexaus";
      el.appendChild(a);
      el.appendChild(document.createTextNode("."));
    }
  }

  function handleSignup(form) {
    var input = form.querySelector("input[type=email]");
    var button = form.querySelector("button");
    var msg = document.getElementById(form.id + "-msg");
    var source = form.getAttribute("data-source") || "join";
    var email = (input.value || "").trim();

    if (!EMAIL_RE.test(email)) {
      setMsg(msg, "Please enter a valid email address.");
      input.focus();
      return;
    }
    var consent = form.querySelector("input[name=consent]");
    if (consent && !consent.checked) {
      setMsg(msg, "Please tick the box so I\u2019m allowed to email you.");
      consent.focus();
      return;
    }
    if (!FORM_ENDPOINT) {
      window.location.href = DM;
      return;
    }
    button.disabled = true;
    setMsg(msg, "");
    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, source: source })
    }).then(function (r) {
      return r.json().then(function (data) { return { ok: r.ok, data: data }; });
    }).then(function (res) {
      if (res.ok && res.data && res.data.ok) {
        if (res.data.already) {
          setMsg(msg, MSG_ALREADY);
        } else {
          form.reset();
          window.location.href = "welcome.html";   // the thank-you page; the welcome email comes from Sender
        }
      } else {
        setMsg(msg, MSG_ERR, true);
      }
    }).catch(function () {
      setMsg(msg, MSG_ERR, true);
    }).then(function () {
      button.disabled = false;
    });
  }

  var forms = document.querySelectorAll(".js-signup");
  for (var f = 0; f < forms.length; f++) {
    forms[f].addEventListener("submit", function (e) {
      e.preventDefault();
      handleSignup(this);
    });
  }

  /* ---- chat request: #sc-chat; answers go to Ed by email, never to the newsletter (v2, 2026-12-10) ---- */
  var chatForm = document.getElementById("sc-chat");
  if (chatForm) {
    chatForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var form = this;
      var msg = document.getElementById("sc-chat-msg");
      var button = form.querySelector("button[type=submit]");
      var data = {};
      var fields = form.querySelectorAll("input, select, textarea");
      for (var n = 0; n < fields.length; n++) data[fields[n].name] = (fields[n].value || "").trim();
      if (data.website) return;   // honeypot: bots fill it, people never see it
      var required = form.querySelectorAll("[required]");
      for (var q = 0; q < required.length; q++) {
        if (!required[q].value.trim()) {
          setMsg(msg, "Please fill in \u201c" + form.querySelector("label[for=" + required[q].id + "]").textContent + "\u201d.");
          required[q].focus();
          return;
        }
      }
      if (!EMAIL_RE.test(data.email)) {
        setMsg(msg, "Please enter a valid email address.");
        form.querySelector("#chat-email").focus();
        return;
      }
      delete data.website;
      if (!FORM_ENDPOINT) {
        window.location.href = DM;
        return;
      }
      data.source = "chat-request";
      button.disabled = true;
      setMsg(msg, "");
      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      }).then(function (r) {
        return r.json().then(function (d) { return { ok: r.ok, data: d }; });
      }).then(function (res) {
        if (res.ok && res.data && res.data.ok) {
          form.reset();
          form.hidden = true;
          setMsg(msg, "Thank you. I\u2019ll read this properly and reply within one working day with a time.");
          msg.setAttribute("tabindex", "-1");
          msg.focus();
        } else {
          setMsg(msg, MSG_ERR, true);
        }
      }).catch(function () {
        setMsg(msg, MSG_ERR, true);
      }).then(function () {
        button.disabled = false;
      });
    });
  }

  /* ---- podcast embeds: load only when the section is near the viewport ----
     loading="lazy" on an iframe is distance-based and generous; after the AI learning
     section was removed (v1.2) the three players sat inside that distance on a phone
     and loaded before first paint: 22 requests to Spotify, 11 to Apple, Lighthouse 72.
     Observing #podcast with a 300px margin gives the same "appears as you scroll"
     behaviour without paying for three players on every visit. */
  var podcast = document.getElementById("podcast");
  if (podcast) {
    var frames = podcast.querySelectorAll("iframe[data-src]");
    var loadFrames = function () {
      for (var k = 0; k < frames.length; k++) {
        if (!frames[k].getAttribute("src")) frames[k].setAttribute("src", frames[k].getAttribute("data-src"));
      }
    };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        for (var e = 0; e < entries.length; e++) {
          if (entries[e].isIntersecting) { loadFrames(); io.disconnect(); break; }
        }
      }, { rootMargin: "300px 0px" });
      io.observe(podcast);
    } else {
      loadFrames();
    }
  }

  /* ---- mobile nav ---- */
  var nav = document.querySelector(".site-nav");
  var toggle = document.querySelector(".nav-toggle");
  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a") : null;
      if (a && nav.classList.contains("nav-open")) {
        nav.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("nav-open")) {
        nav.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }
})();

/* Podcast tabs: one player area, YouTube first. Spotify and Apple load the first time they show. */
(function () {
  var tabs = document.querySelectorAll(".tabs .tab");
  if (!tabs.length) return;
  function pick(t, focus) {
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i] === t, panel = document.getElementById(tabs[i].getAttribute("aria-controls"));
      tabs[i].setAttribute("aria-selected", on ? "true" : "false");
      tabs[i].tabIndex = on ? 0 : -1;
      panel.hidden = !on;
      if (on) {
        var f = panel.querySelector("iframe[data-tab-src]");
        if (f && !f.getAttribute("src")) f.setAttribute("src", f.getAttribute("data-tab-src"));
      }
    }
    if (focus) t.focus();
  }
  /* Auto-rotate YouTube, Spotify, Apple every 4 s while the player is on screen (Ed, 2026-12-11).
     Pauses on hover or focus, stops for good once the visitor picks a tab or clicks into a player,
     and never runs with reduced motion. */
  var player = document.querySelector(".player"), timer = null, stopped = false, inView = false, held = false;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function current() { for (var i = 0; i < tabs.length; i++) if (tabs[i].getAttribute("aria-selected") === "true") return i; return 0; }
  function tick() { pick(tabs[(current() + 1) % tabs.length]); }
  function sync() {
    var run = !stopped && !reduce && inView && !held && !document.hidden;
    if (run && !timer) timer = setInterval(tick, 4000);
    if (!run && timer) { clearInterval(timer); timer = null; }
  }
  function stop() { stopped = true; sync(); }
  if (player && !reduce && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; sync(); }, { threshold: 0.5 }).observe(player);
    player.addEventListener("mouseenter", function () { held = true; sync(); });
    player.addEventListener("mouseleave", function () { held = false; sync(); });
    player.addEventListener("focusin", function () { held = true; sync(); });
    player.addEventListener("focusout", function () { held = false; sync(); });
    player.addEventListener("touchstart", stop, { passive: true });
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("blur", function () {
      setTimeout(function () { var a = document.activeElement; if (a && a.tagName === "IFRAME" && player.contains(a)) stop(); }, 0);
    });
  }
  for (var i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener("click", function () { stop(); pick(this); });
    tabs[i].addEventListener("keydown", function (e) {
      var k = Array.prototype.indexOf.call(tabs, this), n = tabs.length;
      if (e.key === "ArrowRight") { e.preventDefault(); stop(); pick(tabs[(k + 1) % n], true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); stop(); pick(tabs[(k + n - 1) % n], true); }
    });
  }
})();

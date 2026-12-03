// Tell the failsafe in <head> that this script started (see index.html).
window.__inviteReady = true;

(() => {
  "use strict";

  const EVENT = {
    title: "Housewarming (புதுமனை புகுவிழா) — Ramesh Babu & Umarani's family",
    // 14 Dec 2026, 4:30–6:00 a.m. IST (UTC+05:30)
    start: new Date("2026-12-14T04:30:00+05:30"),
    end: new Date("2026-12-14T06:00:00+05:30"),
    location: "No. 115, Rajaji Street, Vallalar Nagar, Koodanagaram Road, Thazhaiyatham, Gudiyatham Taluk, Vellore District",
    maps: "https://maps.app.goo.gl/XZ4f8HVEmtfvbVoC8?g_st=aw",
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.prototype.slice.call(root.querySelectorAll(sel));
  const html = document.documentElement;

  // Each feature runs on its own: if one breaks on an unusual browser, the rest keep working.
  const safe = (name, fn) => {
    try { fn(); } catch (err) { if (window.console) console.warn("[invitation] " + name + " failed:", err); }
  };

  /* ---------- Show the card even if something goes wrong ---------- */
  function showCard() {
    document.body.classList.add("is-open");
    document.body.classList.remove("is-locked");
    $$(".reveal").forEach((el) => el.classList.add("in"));
  }

  /* ---------- Welcome screen (set up first, so the Open button always works) ---------- */
  safe("welcome", () => {
    const reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

    function burstPetals() {
      if (reduceMotion || !Element.prototype.animate) return;
      const wrap = $("#petals");
      for (let i = 0; i < 36; i++) {
        const p = document.createElement("span");
        p.className = "petal burst";
        p.style.setProperty("--s", 9 + Math.random() * 10 + "px");
        wrap.appendChild(p);
        const angle = Math.random() * Math.PI * 2;
        const dist = 120 + Math.random() * Math.min(innerWidth, 520) * 0.6;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - 60;
        const anim = p.animate([
          { transform: "translate(-50%,-50%) scale(.4) rotate(0deg)", opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 260}px)) scale(.9) rotate(${Math.random() * 540}deg)`, opacity: 0 },
        ], { duration: 1800 + Math.random() * 900, easing: "cubic-bezier(.2,.7,.3,1)" });
        anim.onfinish = () => p.remove();
      }
    }

    $("#open-btn").addEventListener("click", () => {
      showCard();                       // always first, so nothing below can block it
      try { window.scrollTo(0, 0); } catch (_) { /* ignore */ }
      safe("petal burst", burstPetals);
    });
  });
  if (!$("#open-btn")) showCard();      // welcome screen missing for some reason → just show the card

  /* ---------- Language ---------- */
  const TOASTS = {
    ta: { copied: "இணைப்பு நகலெடுக்கப்பட்டது", cal: "நாள்காட்டி கோப்பு பதிவிறக்கப்பட்டது" },
    en: { copied: "Link copied", cal: "Calendar file downloaded" },
  };

  function setLang(lang, persist) {
    if (lang !== "ta" && lang !== "en") lang = "ta";
    html.setAttribute("data-lang", lang);
    html.lang = lang;
    $$("[data-set-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === lang)));
    if (persist) {
      try { localStorage.setItem("invite-lang", lang); } catch (_) { /* private mode / blocked storage */ }
    }
    try { if (history.replaceState) history.replaceState(null, "", lang === "en" ? "#en" : "#ta"); } catch (_) { /* ignore */ }
  }

  function initialLang() {
    const hash = location.hash.replace("#", "");
    if (hash === "ta" || hash === "en") return hash;
    try {
      const saved = localStorage.getItem("invite-lang");
      if (saved) return saved;
    } catch (_) { /* ignore */ }
    return "ta"; // family & guests are mostly Tamil readers
  }

  safe("language", () => {
    $$("[data-set-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.getAttribute("data-set-lang"), true)));
    setLang(initialLang(), false);
  });

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(key) {
    if (!toastEl) return;
    const lang = html.getAttribute("data-lang") === "en" ? "en" : "ta";
    toastEl.textContent = TOASTS[lang][key];
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  /* ---------- Countdown ---------- */
  safe("countdown", () => {
    const cd = { box: $("#countdown"), done: $("#countdown-done"), d: $("#cd-d"), h: $("#cd-h"), m: $("#cd-m"), s: $("#cd-s") };
    const pad = (n) => (n < 10 ? "0" : "") + n;

    function tick() {
      const now = Date.now();
      const diff = EVENT.start - now;
      if (diff <= 0) {
        cd.box.hidden = true;
        cd.done.hidden = now < EVENT.end;
        return false;
      }
      const s = Math.floor(diff / 1000);
      cd.d.textContent = pad(Math.floor(s / 86400));
      cd.h.textContent = pad(Math.floor((s % 86400) / 3600));
      cd.m.textContent = pad(Math.floor((s % 3600) / 60));
      cd.s.textContent = pad(s % 60);
      cd.box.hidden = false;
      return true;
    }
    if (tick()) {
      const timer = setInterval(() => { if (!tick()) clearInterval(timer); }, 1000);
    }
  });

  /* ---------- Calendar (.ics) ---------- */
  safe("calendar", () => {
    const icsDate = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const icsEscape = (s) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");

    $("#btn-calendar").addEventListener("click", () => {
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Housewarming Invitation//EN",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        "UID:housewarming-20261214@invitation",
        "DTSTAMP:" + icsDate(new Date()),
        "DTSTART:" + icsDate(EVENT.start),
        "DTEND:" + icsDate(EVENT.end),
        "SUMMARY:" + icsEscape(EVENT.title),
        "LOCATION:" + icsEscape(EVENT.location),
        "DESCRIPTION:" + icsEscape("Map: " + EVENT.maps),
        "BEGIN:VALARM",
        "TRIGGER:-PT12H",
        "ACTION:DISPLAY",
        "DESCRIPTION:Housewarming tomorrow morning",
        "END:VALARM",
        "END:VEVENT",
        "END:VCALENDAR",
      ].join("\r\n");

      const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "housewarming-invitation.ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("cal");
    });
  });

  /* ---------- Share ---------- */
  safe("share", () => {
    $("#btn-share").addEventListener("click", async () => {
      const url = location.href.split("#")[0];
      const text = html.getAttribute("data-lang") === "en"
        ? "You're invited to our housewarming — 14 December 2026. Please join us!"
        : "புதுமனை புகுவிழா அழைப்பிதழ் — 14-12-2026. அனைவரும் வருக!";
      try {
        if (navigator.share) {
          await navigator.share({ title: document.title, text, url });
          return;
        }
        await navigator.clipboard.writeText(url);
        toast("copied");
      } catch (err) {
        if (err && err.name === "AbortError") return; // user closed the share sheet
        window.open("https://wa.me/?text=" + encodeURIComponent(text + " " + url), "_blank", "noopener");
      }
    });
  });

  /* ---------- Reveal on scroll ---------- */
  safe("reveal", () => {
    const reveals = $$(".reveal");
    if (!("IntersectionObserver" in window)) { reveals.forEach((el) => el.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    reveals.forEach((el, i) => { el.style.transitionDelay = Math.min(i, 3) * 80 + "ms"; io.observe(el); });
  });
  // If scroll-reveal never fires for some reason, don't leave content invisible.
  setTimeout(() => {
    if (document.body.classList.contains("is-open")) {
      $$(".reveal").forEach((el) => { if (!el.classList.contains("in") && el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); });
    }
  }, 4000);

  /* ---------- Falling petals ---------- */
  safe("petals", () => {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wrap = $("#petals");
    const count = innerWidth < 600 ? 7 : 14;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "petal";
      p.style.left = Math.random() * 100 + "%";
      p.style.setProperty("--s", 8 + Math.random() * 9 + "px");
      p.style.setProperty("--d", 12 + Math.random() * 12 + "s");
      p.style.setProperty("--delay", -Math.random() * 20 + "s");
      p.style.setProperty("--x", (Math.random() * 120 - 60) + "px");
      wrap.appendChild(p);
    }
  });
})();

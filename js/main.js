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
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const html = document.documentElement;

  /* ---------- Language ---------- */
  const TOASTS = {
    ta: { copied: "இணைப்பு நகலெடுக்கப்பட்டது", cal: "நாள்காட்டி கோப்பு பதிவிறக்கப்பட்டது" },
    en: { copied: "Link copied", cal: "Calendar file downloaded" },
  };

  function setLang(lang, persist = true) {
    if (lang !== "ta" && lang !== "en") lang = "ta";
    html.dataset.lang = lang;
    html.lang = lang;
    $$("[data-set-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setLang === lang)));
    if (persist) {
      try { localStorage.setItem("invite-lang", lang); } catch (_) { /* private mode */ }
    }
    if (history.replaceState) history.replaceState(null, "", lang === "en" ? "#en" : "#ta");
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

  $$("[data-set-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.setLang)));
  setLang(initialLang(), false);

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(key) {
    toastEl.textContent = TOASTS[html.dataset.lang][key];
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  /* ---------- Countdown ---------- */
  const cd = { box: $("#countdown"), done: $("#countdown-done"), d: $("#cd-d"), h: $("#cd-h"), m: $("#cd-m"), s: $("#cd-s") };
  const pad = (n) => String(n).padStart(2, "0");

  function tick() {
    const now = Date.now();
    const diff = EVENT.start - now;
    if (diff <= 0) {
      cd.box.hidden = true;
      cd.done.hidden = now < EVENT.end ? true : false;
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

  /* ---------- Calendar (.ics) ---------- */
  const icsDate = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const icsEscape = (s) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");

  $("#btn-calendar").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Housewarming Invitation//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:housewarming-20261214@invitation`,
      `DTSTAMP:${icsDate(new Date())}`,
      `DTSTART:${icsDate(EVENT.start)}`,
      `DTEND:${icsDate(EVENT.end)}`,
      `SUMMARY:${icsEscape(EVENT.title)}`,
      `LOCATION:${icsEscape(EVENT.location)}`,
      `DESCRIPTION:${icsEscape("Map: " + EVENT.maps)}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT12H",
      "ACTION:DISPLAY",
      "DESCRIPTION:Housewarming tomorrow morning",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "housewarming-invitation.ics" });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("cal");
  });

  /* ---------- Share ---------- */
  $("#btn-share").addEventListener("click", async () => {
    const url = location.href.split("#")[0];
    const text = html.dataset.lang === "ta"
      ? "புதுமனை புகுவிழா அழைப்பிதழ் — 14-12-2026. அனைவரும் வருக!"
      : "You're invited to our housewarming — 14 December 2026. Please join us!";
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

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    reveals.forEach((el, i) => { el.style.transitionDelay = `${Math.min(i, 3) * 80}ms`; io.observe(el); });
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Welcome screen ---------- */
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function burstPetals() {
    const wrap = $("#petals");
    for (let i = 0; i < 36; i++) {
      const p = document.createElement("span");
      p.className = "petal burst";
      const s = 9 + Math.random() * 10;
      p.style.setProperty("--s", s + "px");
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

  function openInvitation() {
    document.body.classList.add("is-open");
    document.body.classList.remove("is-locked");
    window.scrollTo(0, 0);
    if (!reduceMotion) burstPetals();
  }
  $("#open-btn").addEventListener("click", openInvitation);

  /* ---------- Falling petals ---------- */
  if (!reduceMotion) {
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
  }
})();

(function () {
  const cfg = window.INVITE;
  if (!cfg) return;

  const state = {
    lang: "en",
    open: false,
    attending: "",
    lit: new Set(),
    audio: { ctx: null, nodes: [], el: null, on: false },
  };

  const $ = (sel) => document.querySelector(sel);
  const guestTo = new URLSearchParams(location.search).get("to");

  function t(value) {
    if (value == null) return "";
    if (typeof value === "object" && ("en" in value || "hi" in value)) {
      return state.lang === "hi" ? value.hi || value.en || "" : value.en || value.hi || "";
    }
    return String(value);
  }

  function lookup(path) {
    return path.split(".").reduce((obj, key) => (obj == null ? obj : obj[key]), cfg);
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));
  }

  function personName(who, withLast) {
    const person = cfg.couple[who];
    if (state.lang === "hi" && person.hindi) {
      return withLast && person.lastHindi ? `${person.hindi} ${person.lastHindi}` : person.hindi;
    }
    return withLast && person.last ? `${person.first} ${person.last}` : person.first;
  }

  function applyTheme() {
    const theme = cfg.theme || {};
    const root = document.documentElement;
    const map = {
      cream: "--cream",
      ink: "--ink",
      inkSoft: "--ink-soft",
      sage: "--sage",
      sageDeep: "--sage-deep",
      gold: "--gold",
      goldDeep: "--gold-deep",
      blush: "--blush",
      blushDeep: "--blush-deep",
      ground: "--ground",
    };
    Object.entries(map).forEach(([key, cssVar]) => {
      if (theme[key]) root.style.setProperty(cssVar, theme[key]);
    });
    if (theme.ground) {
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = theme.ground;
    }
  }

  function applyBinds() {
    document.querySelectorAll("[data-cfg]").forEach((el) => {
      el.textContent = t(lookup(el.dataset.cfg));
    });
    document.querySelectorAll("[data-person]").forEach((el) => {
      el.textContent = personName(el.dataset.person, false);
    });
  }

  function paintFamilies() {
    ["groom", "bride"].forEach((side) => {
      const family = cfg.families[side];
      const node = document.getElementById(side + "Family");
      if (!family || !node) return;
      const parents = state.lang === "hi" && family.parentsHindi ? family.parentsHindi : family.parents;
      const home = t(family.home);
      node.innerHTML = `
        <p class="role">${esc(t(family.role))}</p>
        <h3>${esc(personName(side, true))}</h3>
        <p>${esc(parents || "")}</p>
        ${home ? `<p class="fine">${esc(home)}</p>` : ""}
      `;
    });
  }

  function mapsLink(query) {
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
  }

  function icsStamp(iso) {
    const date = new Date(iso);
    const pad = (n) => String(n).padStart(2, "0");
    return (
      date.getUTCFullYear() +
      pad(date.getUTCMonth() + 1) +
      pad(date.getUTCDate()) +
      "T" +
      pad(date.getUTCHours()) +
      pad(date.getUTCMinutes()) +
      pad(date.getUTCSeconds()) +
      "Z"
    );
  }

  function downloadIcs({ title, start, end, location, description }) {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Wedding Invitation//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:" + icsStamp(start) + "-" + title.replace(/\W/g, "") + "@invitation",
      "DTSTAMP:" + icsStamp(new Date().toISOString()),
      "DTSTART:" + icsStamp(start),
      "DTEND:" + icsStamp(end),
      "SUMMARY:" + title,
      "LOCATION:" + (location || ""),
      "DESCRIPTION:" + (description || "").replace(/\n/g, "\\n"),
      "END:VEVENT",
      "END:VCALENDAR",
    ];
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = title.replace(/\s+/g, "-") + ".ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
  }

  function eventById(id) {
    return cfg.events.find((event) => event.id === id);
  }

  function venueQuery(event) {
    if (event && event.mapQuery) return event.mapQuery;
    return cfg.venue.mapQuery || `${cfg.venue.name}, ${cfg.venue.address}`;
  }

  function renderEvents() {
    const root = document.getElementById("events");
    const checks = document.getElementById("eventChecks");
    const locale = state.lang === "hi" ? "hi-IN" : "en-GB";
    const first = checks.childElementCount === 0;
    const selected = new Set(
      [...checks.querySelectorAll("input:checked")].map((input) => input.value)
    );

    root.innerHTML = cfg.events.map((event) => {
      const start = new Date(event.start);
      const day = new Intl.DateTimeFormat(locale, { day: "numeric", timeZone: "Asia/Kolkata" }).format(start);
      const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "Asia/Kolkata" }).format(start);
      const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "Asia/Kolkata" }).format(start);
      const mon = `${weekday}, ${month}`;
      return `
        <article class="event" style="--accent:${esc(event.accent || "#c6a15b")}">
          <div>
            <span class="event-day">${esc(day)}</span>
            <span class="event-mon">${esc(mon)}</span>
          </div>
          <div>
            <h3>${esc(t(event.name))}</h3>
            <p class="event-time">${esc(t(event.time))}</p>
            <p class="event-note">${esc(t(event.note))}</p>
            ${event.dress ? `<p class="dress">${esc(t(event.dress))}</p>` : ""}
            <div class="event-actions">
              <a href="${esc(mapsLink(venueQuery(event)))}" target="_blank" rel="noopener">${esc(t(cfg.copy.openMaps))}</a>
              <button type="button" data-ics="${esc(event.id)}">${esc(t(cfg.copy.addCalendar))}</button>
            </div>
          </div>
        </article>`;
    }).join("");

    checks.innerHTML = cfg.events.map((event) => {
      const on = first ? true : selected.has(event.id);
      return `<label><input type="checkbox" value="${esc(event.id)}" ${on ? "checked" : ""}> ${esc(t(event.name))}</label>`;
    }).join("");
    syncEventsField();
  }

  function renderDiyas() {
    const root = document.getElementById("diyas");
    if (root.childElementCount === cfg.vows.length) {
      [...root.children].forEach((button, index) => {
        button.querySelector(".diya-label").textContent = t(cfg.vows[index]);
      });
      return;
    }
    root.innerHTML = cfg.vows.map((vow, index) => `
      <button type="button" class="diya" data-diya="${index}" aria-pressed="false">
        <span class="flame" aria-hidden="true"></span>
        <span class="lamp" aria-hidden="true"></span>
        <span class="diya-label">${esc(t(vow))}</span>
      </button>
    `).join("");
  }

  function renderChoices() {
    const guests = document.getElementById("guests");
    const meal = document.getElementById("meal");
    const guestValue = guests.value || "1";
    const mealValue = meal.value || (cfg.meals[0] && cfg.meals[0].value);
    const max = cfg.rsvp.maxGuests || 6;
    const guestWord = state.lang === "hi" ? "अतिथि" : "guests";
    const oneGuest = state.lang === "hi" ? "अतिथि" : "guest";
    guests.innerHTML = Array.from({ length: max }, (_, i) => {
      const n = String(i + 1);
      const word = n === "1" ? oneGuest : guestWord;
      return `<option value="${n}">${n} ${word}</option>`;
    }).join("");
    guests.value = guestValue;
    meal.innerHTML = cfg.meals.map((item) => `<option value="${esc(item.value)}">${esc(t(item))}</option>`).join("");
    if (mealValue) meal.value = mealValue;
  }

  function paintDear() {
    const line = document.getElementById("dearLine");
    if (!guestTo) {
      line.hidden = true;
      return;
    }
    const prefix = state.lang === "hi" ? "प्रिय" : "Dear";
    line.hidden = false;
    line.textContent = `${prefix} ${guestTo}`;
  }

  function paintMeta() {
    const groom = personName("groom", true);
    const bride = personName("bride", true);
    document.title = cfg.meta.title || `${groom} & ${bride}`;
    const desc = document.querySelector('meta[name="description"]') || document.createElement("meta");
    desc.name = "description";
    desc.content = cfg.meta.description || "";
    if (!desc.parentNode) document.head.appendChild(desc);
    document.querySelector('meta[name="robots"]').content = cfg.meta.robots || "noindex, nofollow";
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:description"]').content = desc.content;
    document.documentElement.lang = state.lang === "hi" ? "hi" : "en";
    document.body.classList.toggle("lang-hi", state.lang === "hi");
    $("#langBtn").textContent = state.lang === "hi" ? "En" : "हिं";
    $("#langBtn").setAttribute("aria-label", state.lang === "hi" ? "English" : "हिन्दी");
    const groomInitial = (cfg.couple.groom.first || " ").trim().charAt(0);
    const brideInitial = (cfg.couple.bride.first || " ").trim().charAt(0);
    $("#sealLetters").textContent = `${groomInitial} · ${brideInitial}`;
    $("#venueName").textContent = cfg.venue.name;
    $("#venueAddress").textContent = cfg.venue.address;
    $("#venueMap").href = mapsLink(venueQuery());
  }

  function showSections() {
    const flags = cfg.sections || {};
    $("#families").hidden = flags.families === false;
    $("#countdownSection").hidden = flags.countdown === false;
    $("#eventsSection").hidden = flags.events === false || !cfg.events.length;
    $("#vowsSection").hidden = flags.vows === false || !cfg.vows.length;
    $("#venueSection").hidden = flags.venue === false;
    $("#rsvpSection").hidden = flags.rsvp === false;
    const wa = (cfg.rsvp.whatsapp || "").replace(/\D/g, "");
    $("#waBtn").hidden = !wa;
  }

  function paint() {
    applyBinds();
    paintFamilies();
    paintDear();
    paintMeta();
    renderEvents();
    renderDiyas();
    renderChoices();
    showSections();
    updateCountdown();
    const thanks = $("#rsvpThanks");
    if (thanks && !thanks.hidden && state.attending) {
      $("#thanksText").textContent = state.attending === "yes" ? t(cfg.rsvp.thankYou) : t(cfg.rsvp.declined);
    }
  }

  function updateCountdown() {
    const target = new Date(cfg.wedding.iso).getTime();
    const diff = target - Date.now();
    const sub = $("#countdownSub");
    if (Number.isNaN(target)) return;
    if (diff <= 0) {
      ["days", "hours", "minutes", "seconds"].forEach((unit) => {
        const node = document.getElementById("t-" + unit);
        if (node) node.textContent = "0";
      });
      if (sub) sub.textContent = t(cfg.copy.today);
      return;
    }
    const total = Math.floor(diff / 1000);
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    const values = { days, hours, minutes, seconds };
    Object.entries(values).forEach(([unit, value]) => {
      const node = document.getElementById("t-" + unit);
      if (node) node.textContent = String(value);
    });
    if (sub && sub.textContent !== t(cfg.copy.countdownSub)) sub.textContent = t(cfg.copy.countdownSub);
  }

  function buildTicks() {
    const units = ["days", "hours", "minutes", "seconds"];
    $("#ticks").innerHTML = units.map((unit) => `
      <div class="tick"><strong id="t-${unit}">–</strong><span>${esc(t(cfg.copy[unit]))}</span></div>
    `).join("");
  }

  function refreshTickLabels() {
    ["days", "hours", "minutes", "seconds"].forEach((unit) => {
      const strong = document.getElementById("t-" + unit);
      if (strong && strong.nextElementSibling) strong.nextElementSibling.textContent = t(cfg.copy[unit]);
    });
  }

  function openInvite() {
    if (state.open) return;
    state.open = true;
    const card = $("#card3d");
    card.classList.add("is-breaking");
    ringBell();
    window.setTimeout(() => card.classList.add("is-open"), 180);
    const heading = $(".pocket h1");
    heading.tabIndex = -1;
    window.setTimeout(() => heading.focus(), 900);
  }

  function ensureCtx() {
    if (!state.audio.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      state.audio.ctx = new Ctx();
    }
    return state.audio.ctx;
  }

  function ringBell() {
    const ctx = ensureCtx();
    if (!ctx) return;
    ctx.resume();
    const now = ctx.currentTime;
    [1, 2.02, 2.76, 3.9].forEach((ratio, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 528 * ratio;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.18 / (index + 1), now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.5);
    });
  }

  function stopDrone() {
    state.audio.nodes.forEach((node) => {
      try { node.stop(); } catch (err) { /* already stopped */ }
      try { node.disconnect(); } catch (err) { /* already disconnected */ }
    });
    state.audio.nodes = [];
  }

  function startDrone() {
    const ctx = ensureCtx();
    if (!ctx) return;
    ctx.resume();
    stopDrone();
    const master = ctx.createGain();
    master.gain.value = 0.04;
    master.connect(ctx.destination);
    state.audio.nodes.push(master);
    [196, 293.66, 392].forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      osc.type = index === 2 ? "triangle" : "sawtooth";
      osc.frequency.value = freq;
      filter.type = "lowpass";
      filter.frequency.value = 720;
      gain.gain.value = index === 0 ? 0.65 : 0.22;
      lfo.frequency.value = 4.4 + index * 0.35;
      lfoGain.gain.value = 2;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      osc.start();
      lfo.start();
      state.audio.nodes.push(osc, lfo);
    });
    state.audio.on = true;
  }

  function startMusic() {
    state.audio.on = true;
    if (cfg.audio && cfg.audio.src) {
      if (!state.audio.el) {
        const el = new Audio(cfg.audio.src);
        el.loop = true;
        el.volume = cfg.audio.volume == null ? 0.45 : cfg.audio.volume;
        el.addEventListener("error", () => {
          state.audio.el = null;
          startDrone();
          $("#musicBtn").setAttribute("aria-pressed", "true");
        });
        state.audio.el = el;
      }
      state.audio.el.play().then(() => {
        state.audio.on = true;
      }).catch(() => startDrone());
      return;
    }
    startDrone();
  }

  function stopMusic() {
    if (state.audio.el) state.audio.el.pause();
    stopDrone();
    state.audio.on = false;
  }

  function toggleMusic() {
    if (state.audio.on) stopMusic();
    else startMusic();
    $("#musicBtn").setAttribute("aria-pressed", state.audio.on ? "true" : "false");
  }

  function syncEventsField() {
    const ids = [...document.querySelectorAll("#eventChecks input:checked")].map((input) => input.value);
    const names = ids.map((id) => eventById(id)).filter(Boolean).map((event) => t(event.name));
    $("#eventsField").value = names.join(", ");
  }

  function setAttending(value) {
    state.attending = value;
    $("#attendingField").value = value === "yes" ? "Joyfully accept" : "Regretfully decline";
    $("#acceptBtn").setAttribute("aria-pressed", value === "yes" ? "true" : "false");
    $("#declineBtn").setAttribute("aria-pressed", value === "no" ? "true" : "false");
    $("#yesFields").hidden = value === "no";
    $("#formError").textContent = "";
  }

  function messageBody() {
    const names = [...document.querySelectorAll("#eventChecks input:checked")].map((input) => t(eventById(input.value).name));
    const answer = state.attending === "yes"
      ? (state.lang === "hi" ? "आना है" : "gladly attend")
      : (state.lang === "hi" ? "नहीं आ पाएँगे" : "be unable to attend");
    return (cfg.rsvp.messageTemplate || "{name}").replace(/\{(\w+)\}/g, (_, key) => ({
      name: $("#guestName").value.trim(),
      guests: $("#guests").value,
      answer,
      groom: personName("groom", false),
      bride: personName("bride", false),
      events: names.join(", "),
      note: $("#guestNote").value.trim(),
    }[key] || ""));
  }

  function whatsappUrl() {
    const number = (cfg.rsvp.whatsapp || "").replace(/\D/g, "");
    if (!number) return "";
    return `https://wa.me/${number}?text=${encodeURIComponent(messageBody())}`;
  }

  async function submitForm(event) {
    event.preventDefault();
    const error = $("#formError");
    if (!state.attending) {
      error.textContent = t(cfg.form.needChoice);
      return;
    }
    if (!$("#guestName").value.trim()) return;
    syncEventsField();
    const form = event.currentTarget;
    const body = new URLSearchParams(new FormData(form));
    let delivered = false;
    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });
      delivered = response.ok;
    } catch (err) {
      delivered = false;
    }
    const onNetlify = /\.netlify\.app$/.test(location.hostname) || location.hostname.endsWith(".netlify.app");
    if (!delivered && onNetlify) {
      error.textContent = t(cfg.form.error);
      return;
    }
    form.hidden = true;
    $("#rsvpThanks").hidden = false;
    $("#thanksText").textContent = state.attending === "yes" ? t(cfg.rsvp.thankYou) : t(cfg.rsvp.declined);
    $("#thanksNote").textContent = "";
  }

  function spawnPetals() {
    const root = document.getElementById("petals");
    const count = (cfg.cover && cfg.cover.petals) || 0;
    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement("i");
      petal.className = "petal";
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.animationDuration = `${10 + Math.random() * 9}s`;
      petal.style.animationDelay = `${-Math.random() * 14}s`;
      petal.style.opacity = String(0.28 + Math.random() * 0.45);
      petal.style.width = `${8 + Math.random() * 8}px`;
      root.appendChild(petal);
    }
  }

  function bind() {
    $("#flap").addEventListener("click", openInvite);
    $("#enterBtn").addEventListener("click", () => {
      document.getElementById("main").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("#langBtn").addEventListener("click", () => {
      state.lang = state.lang === "en" ? "hi" : "en";
      paint();
      refreshTickLabels();
    });
    $("#bellBtn").addEventListener("click", ringBell);
    $("#musicBtn").addEventListener("click", toggleMusic);
    $("#events").addEventListener("click", (event) => {
      const button = event.target.closest("[data-ics]");
      if (!button) return;
      const item = eventById(button.dataset.ics);
      downloadIcs({
        title: `${t(item.name)} · ${personName("groom", false)} & ${personName("bride", false)}`,
        start: item.start,
        end: item.end,
        location: `${cfg.venue.name}, ${cfg.venue.address}`,
        description: t(item.note),
      });
    });
    $("#venueCal").addEventListener("click", () => {
      downloadIcs({
        title: `${personName("groom", false)} & ${personName("bride", false)}`,
        start: cfg.wedding.iso,
        end: cfg.wedding.endIso || cfg.wedding.iso,
        location: `${cfg.venue.name}, ${cfg.venue.address}`,
        description: t(cfg.wedding.muhurat),
      });
    });
    $("#diyas").addEventListener("click", (event) => {
      const button = event.target.closest("[data-diya]");
      if (!button) return;
      const on = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) state.lit.add(button.dataset.diya);
      else state.lit.delete(button.dataset.diya);
      const blessing = $("#vowBlessing");
      const complete = state.lit.size === cfg.vows.length;
      blessing.hidden = !complete;
      blessing.textContent = complete ? t(cfg.copy.vowsDone) : "";
    });
    $("#acceptBtn").addEventListener("click", () => setAttending("yes"));
    $("#declineBtn").addEventListener("click", () => setAttending("no"));
    $("#eventChecks").addEventListener("change", syncEventsField);
    $("#rsvpForm").addEventListener("submit", submitForm);
    $("#waBtn").addEventListener("click", () => {
      if (!state.attending) {
        $("#formError").textContent = t(cfg.form.needChoice);
        return;
      }
      if (!$("#guestName").value.trim()) {
        $("#guestName").reportValidity();
        return;
      }
      const url = whatsappUrl();
      if (url) window.open(url, "_blank", "noopener");
    });
  }

  applyTheme();
  spawnPetals();
  buildTicks();
  paint();
  bind();
  window.setInterval(updateCountdown, 1000);
})();

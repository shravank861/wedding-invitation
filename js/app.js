(function () {
  const cfg = window.INVITE;
  if (!cfg) return;

  const state = {
    lang: "en",
    open: false,
    attending: "",
    lit: new Set(),
    timelineLocked: false,
    ritualIdleTimer: 0,
    ritualAutoToken: 0,
    ritualAutoScrolling: false,
    ritualLastInput: 0,
    audio: { ctx: null, nodes: [], el: null, on: false },
  };
  const RITUAL_IDLE_MS = 30000;
  const PARCHMENT_PEEK = 0.26;
  const PULL_DRAG_PX = 78;
  const PULL_FINISH_DRAG = 0.82;
  const PULL_FINISH_RELEASE = 0.46;
  const PULL_SNAP_OPEN = 0.32;
  const PULL_DRAG_CURVE = 0.68;
  const PULL_TAP_MAX_PX = 14;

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
    if (!person) return "";
    if (state.lang === "hi" && person.hindi) {
      return withLast && person.lastHindi ? `${person.hindi} ${person.lastHindi}` : person.hindi;
    }
    return withLast && person.last ? `${person.first} ${person.last}` : person.first;
  }

  function nameOnOneLine(text) {
    return String(text || "").replace(/ /g, "\u00a0");
  }

  function parentsLineHtml(text) {
    const raw = String(text || "").trim();
    if (!raw) return "";
    const parts = raw.split(/\s*(?:&|एवं)\s*/).filter((part) => part.trim());
    const join = state.lang === "hi" ? " एवं " : " & ";
    if (parts.length <= 1) {
      return `<span class="name-phrase">${esc(nameOnOneLine(raw))}</span>`;
    }
    return parts
      .map((part) => `<span class="name-phrase">${esc(nameOnOneLine(part.trim()))}</span>`)
      .join(`<span class="name-join">${esc(join)}</span>`);
  }

  function coupleOrder() {
    const order = (cfg.couple && cfg.couple.order) || "groom-first";
    return order === "bride-first" ? ["bride", "groom"] : ["groom", "bride"];
  }

  function coupleNames(withLast, joiner) {
    const [first, second] = coupleOrder();
    const sep = joiner == null ? (state.lang === "hi" ? " एवं " : " & ") : joiner;
    return `${personName(first, withLast)}${sep}${personName(second, withLast)}`;
  }

  function activeEvents() {
    return (cfg.events || []).filter((event) => event && event.enabled !== false);
  }

  function paintCoupleOrder() {
    const order = coupleOrder();
    document.querySelectorAll(".names, .envelope-names").forEach((root) => {
      const people = [...root.querySelectorAll("[data-person]")];
      const and = root.querySelector("em");
      if (people.length < 2 || !and) return;
      const byWho = Object.fromEntries(people.map((el) => [el.dataset.person, el]));
      if (!byWho[order[0]] || !byWho[order[1]]) return;
      root.replaceChildren(byWho[order[0]], and, byWho[order[1]]);
    });

    const families = document.getElementById("families");
    if (!families) return;
    const eyebrow = families.querySelector(".eyebrow");
    const and = families.querySelector(".with");
    const first = document.getElementById(order[0] + "Family");
    const second = document.getElementById(order[1] + "Family");
    if (eyebrow && and && first && second) eyebrow.after(first, and, second);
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
      const next = nameOnOneLine(personName(el.dataset.person, false));
      el.dataset.nameText = next;
      if (el.classList.contains("is-written") || el.querySelector(".ch")) {
        writeTextLine(el, { instant: true, text: next });
      } else {
        el.textContent = next;
      }
    });
    paintSlokas();
  }

  function paintSlokas() {
    const texts = [t(lookup("copy.slokaLine1")), t(lookup("copy.slokaLine2"))];
    document.querySelectorAll("#letterSloka, #pageSloka, #envelopeSloka").forEach((root) => {
      const lines = [...root.querySelectorAll(".sloka-line")];
      const changed = lines.some((line, i) => (line.dataset.slokaText || "") !== (texts[i] || ""));
      lines.forEach((line, i) => {
        line.dataset.slokaText = texts[i] || "";
      });
      if (root.classList.contains("is-writing")) return;
      if (root.classList.contains("is-written")) {
        if (changed) writeSloka(root, { instant: true });
        return;
      }
      lines.forEach((line) => {
        line.textContent = line.dataset.slokaText || "";
      });
    });
  }

  function paintFamilies() {
    coupleOrder().forEach((side) => {
      const family = cfg.families[side];
      const node = document.getElementById(side + "Family");
      if (!family || !node) return;
      const parents = state.lang === "hi" && family.parentsHindi ? family.parentsHindi : family.parents;
      const home = t(family.home);
      const honorific = t(family.honorific);
      const essence = t(family.essence);
      const fullName = nameOnOneLine(personName(side, true));
      node.innerHTML = `
        <h3>${honorific ? `<small class="honorific">${esc(honorific)}</small>` : ""}<span class="person-name" data-name-text="${esc(fullName)}">${esc(fullName)}</span></h3>
        ${essence ? `<p class="essence">${esc(essence)}</p>` : ""}
        <p class="lineage">
          ${t(family.role) ? `<span class="role">${esc(t(family.role))}</span>` : ""}
          ${parents ? `<span class="parents">${parentsLineHtml(parents)}</span>` : ""}
        </p>
        ${home ? `<p class="fine">${esc(home)}</p>` : ""}
      `;
    });
    paintCoupleOrder();
  }

  function mapsLink(query) {
    return "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(query) + "&travelmode=driving";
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
    return activeEvents().find((event) => event.id === id);
  }

  function venueFor(event) {
    const own = event && event.venue;
    if (!own && event && event.mapAddress) return { ...cfg.venue, mapUrl: "", mapAddress: event.mapAddress };
    return own || cfg.venue;
  }

  function venueMapLink(venue) {
    if (venue.mapUrl) return venue.mapUrl;
    const address = venue.mapAddress || [t(venue.name), t(venue.address)].filter(Boolean).join(", ");
    return mapsLink(address);
  }

  function venueLabel(venue) {
    return [t(venue.name), t(venue.address)].filter(Boolean).join(", ");
  }

  function timeZone() {
    return (cfg.venue && cfg.venue.timeZone) || "Asia/Kolkata";
  }

  function eventDayGroups(events) {
    const groups = [];
    events.forEach((event, index) => {
      const dayKey = event.start.slice(0, 10);
      const last = groups[groups.length - 1];
      if (last && last.dayKey === dayKey) last.items.push({ event, index });
      else groups.push({ dayKey, items: [{ event, index }] });
    });
    return groups;
  }

  function renderEventArticle(event, index, compact) {
    const place = venueFor(event);
    const ownPlace = event.venue ? t(event.venue.name) || t(event.venue.address) : "";
    const compactClass = compact ? " event--compact" : "";
    return `
      <article class="event${compactClass}" style="--accent:${esc(event.accent || "#c45b7a")};--i:${index}">
        <span class="event-node" aria-hidden="true"><i></i></span>
        <div class="event-arch">
          <img class="event-art" src="${esc(event.art || "images/ganesha.webp")}" alt="" loading="lazy">
        </div>
        <h3 data-name-text="${esc(nameOnOneLine(t(event.name)))}">${esc(nameOnOneLine(t(event.name)))}</h3>
        <p class="event-time">${esc(t(event.time))}</p>
        <p class="event-note">${esc(t(event.note))}</p>
        ${ownPlace ? `<p class="event-place">${esc(ownPlace)}</p>` : ""}
        ${!compact && event.dress ? `<p class="dress"><span>${esc(t(cfg.copy.attire))}</span> ${esc(t(event.dress))}</p>` : ""}
        ${event.id === "wedding" ? `<div class="event-actions">
          <a href="${esc(venueMapLink(place))}" target="_blank" rel="noopener"><svg class="btn-icon" aria-hidden="true"><use href="#i-pin"/></svg><span>${esc(t(cfg.copy.openMaps))}</span></a>
          <i class="event-sep" aria-hidden="true">✦</i>
          <button type="button" data-ics="${esc(event.id)}"><svg class="btn-icon" aria-hidden="true"><use href="#i-cal"/></svg><span>${esc(t(cfg.copy.addCalendar))}</span></button>
        </div>` : ""}
      </article>`;
  }

  function renderEvents() {
    const root = document.getElementById("events");
    const locale = state.lang === "hi" ? "hi-IN" : "en-GB";
    const events = activeEvents();
    const zone = timeZone();

    root.innerHTML = eventDayGroups(events).map((group) => {
      const start = new Date(group.items[0].event.start);
      const date = new Intl.DateTimeFormat(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: zone,
      }).format(start);
      const peekDate = new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        timeZone: zone,
      }).format(start);
      const stacked = group.items.length > 1;
      const dayClass = `event-day event-day--scroll${stacked ? " event-day--stacked" : ""}`;
      return `
        <section class="${dayClass}" style="--pull:${PARCHMENT_PEEK}">
          <div class="parchment-tie">
            <p class="parchment-peek-label">${esc(peekDate)}</p>
            <div class="parchment-visual">
              <div class="parchment-roll-wrap">
                <div class="parchment-roll-cap">
                  <picture>
                    <source type="image/webp" srcset="images/parchment-roll-cutout.webp" />
                    <img
                      class="parchment-roll-img"
                      src="images/parchment-roll-cutout.png"
                      width="1096"
                      height="405"
                      alt=""
                      decoding="async"
                    />
                  </picture>
                </div>
                <button type="button" class="parchment-pull" aria-label="${esc(t(cfg.copy.parchmentPullAria))}">
                  <span class="parchment-pull-hit" aria-hidden="true"></span>
                  <span class="parchment-pull-stem" aria-hidden="true"></span>
                  <span class="parchment-pull-cord" aria-hidden="true"></span>
                  <span class="parchment-pull-tassel" aria-hidden="true"></span>
                </button>
              </div>
            </div>
            <p class="parchment-hint">${esc(t(cfg.copy.parchmentHint))}</p>
          </div>
          <p class="event-date parchment-date">${esc(date)}</p>
          <div class="event-day__row">
            ${group.items.map(({ event, index }) => renderEventArticle(event, index, stacked)).join("")}
          </div>
        </section>`;
    }).join("");

    watchEvents();
  }

  function renderDiyas() {
    const root = document.getElementById("diyas");
    if (root.childElementCount === cfg.vows.length && root.querySelector(".diya-img")) {
      [...root.children].forEach((button, index) => {
        const pressed = state.lit.has(String(index)) || state.lit.has(index);
        button.setAttribute("aria-pressed", pressed ? "true" : "false");
        button.querySelector(".diya-label").textContent = t(cfg.vows[index]);
      });
      return;
    }
    root.innerHTML = cfg.vows.map((vow, index) => {
      const pressed = state.lit.has(String(index)) || state.lit.has(index);
      return `
      <button type="button" class="diya" data-diya="${index}" aria-pressed="${pressed ? "true" : "false"}" style="--i:${index}">
        <span class="diya-aura" aria-hidden="true"></span>
        <span class="diya-flames" aria-hidden="true">
          <span class="flame flame-core"></span>
          <span class="flame flame-outer"></span>
        </span>
        <img class="diya-img" src="images/diya.webp" alt="" width="220" height="182" draggable="false">
        <span class="diya-label">${esc(t(vow))}</span>
      </button>`;
    }).join("");
  }

  function currentGuest() {
    const named = (guestTo || (cfg.guest && cfg.guest.name) || "").trim();
    return named || (state.lang === "hi" ? "आप" : "You");
  }

  function paintDear() {
    const el = document.getElementById("guestOnEnvelope");
    const name = currentGuest();
    if (el) {
      el.textContent = name;
      el.classList.toggle("is-long", name.length > 16);
    }
    const field = document.getElementById("guestName");
    if (field) field.value = name;
    const reply = document.getElementById("replyAs");
    const personal = (guestTo || "").trim();
    if (reply) {
      reply.hidden = !personal;
      reply.textContent = personal ? t(cfg.copy.replyAs).replace("{name}", name) : "";
    }
  }

  function renderGallery() {
    const root = document.getElementById("gallery");
    if (!root) return;
    const items = cfg.gallery && cfg.gallery.length ? cfg.gallery : cfg.placeholders || [];
    root.innerHTML = items.map((item) => `
      <figure class="shot">
        <img src="${esc(item.src)}" alt="${esc(t(item.alt || item.caption || ""))}">
        <figcaption>${esc(t(item.caption || ""))}</figcaption>
      </figure>
    `).join("");
  }

  function paintMeta() {
    document.title = cfg.meta.title || coupleNames(true, " & ");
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
    $("#venueName").textContent = nameOnOneLine(t(cfg.venue.name));
    $("#venueAddress").textContent = t(cfg.venue.address);
    const venueImg = document.querySelector(".venue-art img");
    if (venueImg) venueImg.alt = t(cfg.copy.venueScene);
    $("#venueMap").href = venueMapLink(cfg.venue);
  }

  function showSections() {
    const flags = cfg.sections || {};
    $("#families").hidden = flags.families === false;
    const gallery = document.getElementById("gallerySection");
    if (gallery) gallery.hidden = flags.gallery === false;
    $("#eventsSection").hidden = flags.events === false || !activeEvents().length;
    $("#vowsSection").hidden = flags.vows === false || !cfg.vows.length;
    $("#venueSection").hidden = flags.venue === false;
    $("#rsvpSection").hidden = flags.rsvp === false;
    const wa = (cfg.rsvp.whatsapp || "").replace(/\D/g, "");
    $("#waBtn").hidden = !wa;
  }

  function paintCornerSwastiks() {
    const mark =
      '<span class="corner-swastik corner-swastik--tl" aria-hidden="true"><svg class="sym"><use href="#swastik"/></svg></span>' +
      '<span class="corner-swastik corner-swastik--tr" aria-hidden="true"><svg class="sym"><use href="#swastik"/></svg></span>';
    document.querySelectorAll("main .panel").forEach((panel) => {
      if (panel.querySelector(".corner-swastik")) return;
      panel.insertAdjacentHTML("afterbegin", mark);
    });
    const letter = document.querySelector(".letter-inner");
    if (letter && !letter.querySelector(".corner-swastik")) {
      letter.insertAdjacentHTML("afterbegin", mark);
    }
  }

  function paint() {
    applyBinds();
    paintFamilies();
    paintDear();
    paintMeta();
    renderEvents();
    renderDiyas();
    renderGallery();
    showSections();
    paintCornerSwastiks();
    updateCountdown();
    paintSubmit();
    watchReveal();
    watchFamiliesPage();
    const scratch = document.getElementById("scratch");
    if (scratch) scratch.setAttribute("aria-label", t(cfg.copy.scratchAria));
    const thanks = $("#rsvpThanks");
    if (thanks && !thanks.hidden && state.attending) {
      $("#thanksText").textContent = state.attending === "yes" ? t(cfg.rsvp.thankYou) : t(cfg.rsvp.declined);
    }
  }

  function updateCountdown() {
    const line = document.getElementById("countline");
    const grid = document.getElementById("countGrid");
    const today = document.getElementById("countToday");
    if (!line || (cfg.sections && cfg.sections.countdown === false)) return;
    const target = new Date(cfg.wedding.iso).getTime();
    const diff = target - Date.now();
    if (Number.isNaN(target)) return;

    if (diff <= 0) {
      if (grid) grid.hidden = true;
      if (today) {
        today.hidden = false;
        today.textContent = t(cfg.copy.today);
      }
      line.classList.add("is-today");
      return;
    }

    const total = Math.floor(diff / 1000);
    const parts = {
      days: Math.floor(total / 86400),
      hours: Math.floor((total % 86400) / 3600),
      minutes: Math.floor((total % 3600) / 60),
      seconds: total % 60,
    };
    if (grid) grid.hidden = false;
    if (today) today.hidden = true;
    line.classList.remove("is-today");
    Object.entries(parts).forEach(([key, value]) => {
      const node = line.querySelector(`[data-count="${key}"]`);
      if (!node) return;
      const next = key === "days" ? String(value) : String(value).padStart(2, "0");
      if (node.textContent !== next) {
        node.textContent = next;
        node.classList.remove("is-tick");
        void node.offsetWidth;
        node.classList.add("is-tick");
      }
    });
  }

  function sealPage() {
    document.documentElement.classList.add("is-sealed");
    document.body.classList.add("is-sealed");
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }

  function unsealPage() {
    document.documentElement.classList.remove("is-sealed");
    document.body.classList.remove("is-sealed");
    watchReveal();
    watchFamiliesPage();
    watchVenuePage();
  }

  async function playFamiliesPage(root) {
    if (!root || root.dataset.familiesPlayed === "1") return;
    root.dataset.familiesPlayed = "1";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.add("is-in", "is-choreo", "is-staging");
    if (!reduce) await waitMs(420);
    await writeSloka(document.getElementById("pageSloka"), {
      delay: reduce ? 0 : 100,
      perGlyph: 40,
      instant: reduce,
    });
    if (!reduce) await waitMs(160);
    await writeCoupleNames(root, { delay: reduce ? 0 : 60, perGlyph: 58, instant: reduce });
    root.classList.add("is-page-ready");
    if (!reduce) await waitMs(380);
    const scratchLede = root.querySelector(".scratch-block .lede");
    if (scratchLede) {
      const text = scratchLede.dataset.nameText || scratchLede.textContent || "";
      scratchLede.dataset.nameText = text;
      await writeTextLine(scratchLede, {
        text,
        instant: reduce,
        delay: reduce ? 0 : 60,
        perGlyph: 42,
      });
    }
    root.classList.add("is-scratch-ready");
    if (!reduce) {
      window.setTimeout(() => ringBell(), 180);
    }
  }

  function segmentText(text) {
    const value = String(text || "");
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      try {
        return [...new Intl.Segmenter("hi", { granularity: "grapheme" }).segment(value)].map((part) => part.segment);
      } catch (_) { /* fall through */ }
    }
    return Array.from(value);
  }

  function writeTextLine(el, options = {}) {
    if (!el) return Promise.resolve();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const source = options.text != null ? String(options.text) : (el.dataset.nameText || el.dataset.slokaText || el.textContent || "");
    if (options.text != null) el.dataset.nameText = source;
    const parts = segmentText(source);
    el.textContent = "";
    parts.forEach((glyph) => {
      const ch = document.createElement("span");
      ch.className = "ch";
      ch.textContent = glyph === " " ? " " : glyph;
      el.appendChild(ch);
    });

    if (reduce || options.instant) {
      el.classList.remove("is-writing");
      el.classList.add("is-written", "is-static");
      el.querySelectorAll(".ch").forEach((ch) => ch.classList.add("is-in"));
      return Promise.resolve();
    }

    el.classList.remove("is-written", "is-static");
    el.classList.add("is-writing");
    const startDelay = options.delay || 0;
    const perGlyph = options.perGlyph || 56;

    return new Promise((resolve) => {
      window.setTimeout(async () => {
        const glyphs = [...el.querySelectorAll(".ch")];
        for (let g = 0; g < glyphs.length; g += 1) {
          glyphs[g].classList.add("is-in");
          await waitMs(perGlyph);
        }
        el.classList.remove("is-writing");
        el.classList.add("is-written");
        resolve();
      }, startDelay);
    });
  }

  function writeSloka(root, options = {}) {
    if (!root) return Promise.resolve();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lines = [...root.querySelectorAll(".sloka-line")];
    if (!lines.length) return Promise.resolve();

    lines.forEach((line) => {
      const source = line.dataset.slokaText || line.textContent || "";
      line.dataset.slokaText = source;
      const parts = segmentText(source);
      line.textContent = "";
      parts.forEach((glyph) => {
        const ch = document.createElement("span");
        ch.className = "ch";
        ch.textContent = glyph === " " ? " " : glyph;
        line.appendChild(ch);
      });
    });

    if (reduce || options.instant) {
      root.classList.remove("is-writing");
      root.classList.add("is-written");
      lines.forEach((line) => {
        line.classList.add("is-static");
        line.querySelectorAll(".ch").forEach((ch) => ch.classList.add("is-in"));
      });
      return Promise.resolve();
    }

    root.classList.remove("is-written");
    root.classList.add("is-writing");
    const startDelay = options.delay || 0;
    const perGlyph = options.perGlyph || 48;

    return new Promise((resolve) => {
      window.setTimeout(async () => {
        for (let i = 0; i < lines.length; i += 1) {
          const line = lines[i];
          lines.forEach((node) => node.classList.toggle("is-active", node === line));
          const glyphs = [...line.querySelectorAll(".ch")];
          for (let g = 0; g < glyphs.length; g += 1) {
            glyphs[g].classList.add("is-in");
            await waitMs(perGlyph);
          }
          line.classList.remove("is-active");
          await waitMs(220);
        }
        root.classList.remove("is-writing");
        root.classList.add("is-written");
        resolve();
      }, startDelay);
    });
  }

  async function writeCoupleNames(root, options = {}) {
    if (!root) return;
    const names = [...root.querySelectorAll("[data-person], .person-name")];
    if (!names.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const and = root.querySelector("em, .with");
    root.classList.add("is-writing-names");
    if (and) and.classList.remove("is-in");

    for (let i = 0; i < names.length; i += 1) {
      const el = names[i];
      const text = nameOnOneLine(el.dataset.nameText || el.textContent || "");
      el.dataset.nameText = text;
      await writeTextLine(el, {
        text,
        instant: reduce || options.instant,
        delay: i === 0 ? (options.delay || 0) : 0,
        perGlyph: options.perGlyph || 58,
      });
      if (i === 0 && and && !reduce && !options.instant) {
        and.classList.add("is-in");
        await waitMs(280);
      } else if (i === 0 && and) {
        and.classList.add("is-in");
      }
    }
    root.classList.remove("is-writing-names");
    root.classList.add("is-names-written");
  }

  function openInvite() {
    if (state.open) return;
    state.open = true;
    const card = $("#envelope");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stage = card.closest(".envelope-stage");
    if (stage) {
      stage.style.setProperty("--tx", "0deg");
      stage.style.setProperty("--ty", "0deg");
    }
    card.classList.add("is-breaking");
    ringBell();
    /* Start shehnai here — same gesture as opening, so browsers allow playback. */
    startMusic();
    const musicBtn = $("#musicBtn");
    if (musicBtn) musicBtn.setAttribute("aria-pressed", "true");
    const steps = reduce
      ? [["is-open", 0], ["is-out", 0], ["is-read", 0]]
      : [["is-open", 380], ["is-out", 1200], ["is-read", 2500]];
    if (!reduce) {
      window.setTimeout(burstCelebration, 160);
      window.setTimeout(() => celebrateLetter(), 3180);
      window.setTimeout(() => ringBell(), 3350);
    }
    steps.forEach(([name, delay]) => window.setTimeout(() => card.classList.add(name), delay));
    /* Write Ganesh sloka, then animate the couple names. */
    window.setTimeout(() => {
      const letterNames = document.querySelector(".letter .names");
      writeSloka(document.getElementById("letterSloka"), { delay: reduce ? 0 : 120, perGlyph: 42 })
        .then(() => writeCoupleNames(letterNames, { delay: reduce ? 0 : 180, perGlyph: 62 }))
        .then(() => {
          if (letterNames) {
            letterNames.tabIndex = -1;
            letterNames.focus({ preventScroll: true });
          }
        });
    }, reduce ? 40 : 2580);
    window.setTimeout(unsealPage, reduce ? 80 : 3600);
  }

  function returnToEnvelope() {
    document.getElementById("cover").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function initTilt() {
    const stage = document.querySelector(".envelope-stage");
    if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    function tilt(x, y) {
      if (state.open) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        stage.style.setProperty("--tx", `${(x * 9).toFixed(2)}deg`);
        stage.style.setProperty("--ty", `${(-y * 7).toFixed(2)}deg`);
        stage.style.setProperty("--shine", `${Math.round(50 + x * 60)}%`);
      });
    }
    stage.addEventListener("pointermove", (event) => {
      const rect = stage.getBoundingClientRect();
      tilt((event.clientX - rect.left) / rect.width - 0.5, (event.clientY - rect.top) / rect.height - 0.5);
    });
    stage.addEventListener("pointerleave", () => tilt(0, 0));
    window.addEventListener("deviceorientation", (event) => {
      if (event.gamma == null || event.beta == null) return;
      const x = Math.max(-1, Math.min(1, event.gamma / 30)) * 0.5;
      const y = Math.max(-1, Math.min(1, (event.beta - 45) / 30)) * 0.5;
      tilt(x, y);
    });
  }

  function settleEventCard(card) {
    if (!card || card.classList.contains("is-settled")) return;
    window.setTimeout(() => card.classList.add("is-settled"), 1400);
  }

  function revealEventCard(card, options = {}) {
    if (!card) return;
    const { instant = false } = options;
    card.classList.remove("is-linked");
    if (instant && card.classList.contains("is-in")) {
      settleEventCard(card);
      return;
    }
    card.classList.remove("is-settled");
    /* Retrigger fall-in if the card was already revealed once. */
    if (card.classList.contains("is-in")) {
      card.classList.remove("is-in");
      void card.offsetWidth;
    }
    card.classList.add("is-in");
    settleEventCard(card);
  }

  function linkEventCard(card) {
    if (!card) return;
    card.classList.add("is-linked");
  }

  function setTimelineProgress(value) {
    const root = document.getElementById("events");
    if (!root) return;
    root.style.setProperty("--progress", Math.max(0, Math.min(1, value)).toFixed(3));
  }

  function progressToCard(cards, index) {
    const root = document.getElementById("events");
    const card = cards[index];
    if (!root || !card) return 0;
    const y = card.offsetTop + 22;
    return Math.max(0.04, Math.min(1, y / Math.max(1, root.offsetHeight)));
  }

  function animateTimelineTo(target, ms) {
    const root = document.getElementById("events");
    if (!root) return Promise.resolve();
    const start = parseFloat(getComputedStyle(root).getPropertyValue("--progress")) || 0;
    const t0 = performance.now();
    root.classList.add("is-drawing");
    return new Promise((resolve) => {
      function frame(now) {
        const t = Math.min(1, (now - t0) / ms);
        const eased = 1 - Math.pow(1 - t, 3);
        setTimelineProgress(start + (target - start) * eased);
        if (t < 1) requestAnimationFrame(frame);
        else {
          root.classList.remove("is-drawing");
          resolve();
        }
      }
      requestAnimationFrame(frame);
    });
  }

  function waitMs(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function ritualCards() {
    return [...document.querySelectorAll("#events .event")];
  }

  function allRitualsLinked() {
    const cards = ritualCards();
    return cards.length > 0 && cards.every((card) => card.classList.contains("is-linked"));
  }

  let ritualCardChain = Promise.resolve();

  async function revealEventCopy(card) {
    if (!card || card.classList.contains("is-copy-in")) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    card.classList.add("is-copy-in");
    const title = card.querySelector("h3");
    if (title) {
      const text = nameOnOneLine(title.dataset.nameText || title.textContent || "");
      title.dataset.nameText = text;
      await writeTextLine(title, {
        text,
        instant: reduce,
        delay: reduce ? 0 : 80,
        perGlyph: 52,
      });
    }
  }

  async function playRitualDay(day) {
    if (!day || day.dataset.ritualQueued === "1") return;
    const cards = [...day.querySelectorAll(".event")];
    if (!cards.length || cards.every((card) => card.classList.contains("is-linked"))) return;
    day.dataset.ritualQueued = "1";
    const stacked = day.classList.contains("event-day--stacked");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    state.timelineLocked = true;

    if (stacked && !reduce) {
      revealEventCard(cards[0]);
      await waitMs(200);
      revealEventCard(cards[1]);
      await waitMs(1500);
      await revealEventCopy(cards[0]);
      await revealEventCopy(cards[1]);
    } else {
      for (let i = 0; i < cards.length; i += 1) {
        const card = cards[i];
        if (card.classList.contains("is-linked")) continue;
        revealEventCard(card);
        if (!reduce) await waitMs(1680);
        await revealEventCopy(card);
        if (!reduce) await waitMs(160);
      }
    }

    const allCards = ritualCards();
    const lastCard = cards[cards.length - 1];
    const index = allCards.indexOf(lastCard);
    if (index >= 0) await animateTimelineTo(progressToCard(allCards, index), reduce ? 0 : 920);
    cards.forEach((card) => linkEventCard(card));
    day.classList.remove("is-scroll-sealed");
    day.classList.add("is-day-linked");
    syncParchmentReady();
    if (!reduce) ringBell();
    if (allRitualsLinked()) state.timelineLocked = false;
  }

  function armScrollDay(day) {
    if (!day?.classList.contains("event-day--scroll")) return;
    if (day.classList.contains("is-day-linked") || day.classList.contains("is-thread-open")) return;
    day.classList.add("is-scroll-sealed");
    const pull = parseFloat(day.style.getPropertyValue("--pull"));
    if (!Number.isFinite(pull) || pull < PARCHMENT_PEEK) {
      day.style.setProperty("--pull", String(PARCHMENT_PEEK));
    }
  }

  function syncParchmentReady() {
    const days = [...document.querySelectorAll("#events .event-day--scroll")];
    const eventsRoot = document.getElementById("events");
    days.forEach((day) => {
      day.classList.remove("is-parchment-ready", "is-parchment-waiting");
      if (
        day.classList.contains("is-scroll-sealed")
        && !day.classList.contains("is-day-linked")
        && !day.classList.contains("is-thread-open")
        && day.dataset.ritualQueued !== "1"
      ) {
        day.classList.add("is-parchment-ready", "is-parchment-waiting");
      }
    });
    if (eventsRoot) {
      eventsRoot.classList.toggle("is-scroll-gallery", days.some((day) => day.classList.contains("is-scroll-sealed")));
    }
  }

  function showParchmentGallery() {
    [...document.querySelectorAll("#events .event-day--scroll")].forEach(armScrollDay);
    syncParchmentReady();
  }

  function queueRitualDay(day) {
    if (!day || day.dataset.ritualQueued === "1") return;
    ritualCardChain = ritualCardChain.then(() => playRitualDay(day)).catch(() => {});
  }

  function watchEvents() {
    const days = [...document.querySelectorAll("#events .event-day")];
    const cards = ritualCards();
    if (!days.length || !cards.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      days.forEach((day) => {
        day.style.setProperty("--pull", "1");
        day.classList.add("is-thread-open");
        queueRitualDay(day);
      });
      setTimelineProgress(1);
      state.timelineLocked = false;
      return;
    }
    if (!("IntersectionObserver" in window)) {
      showParchmentGallery();
      bindParchmentPull();
      return;
    }
    setTimelineProgress(0);
    state.timelineLocked = true;
    const section = document.getElementById("eventsSection");
    if (section) {
      let primed = false;
      const galleryObs = new IntersectionObserver((entries) => {
        if (!entries[0]?.isIntersecting || primed) return;
        primed = true;
        showParchmentGallery();
        galleryObs.disconnect();
      }, { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });
      galleryObs.observe(section);
    }
    bindParchmentPull();
  }

  function bindParchmentPull() {
    const root = document.getElementById("events");
    if (!root || root.dataset.threadBound === "1") return;
    root.dataset.threadBound = "1";
    const pullState = { active: null };

    function setPull(day, value) {
      const pull = Math.max(PARCHMENT_PEEK, Math.min(1, value));
      day.style.setProperty("--pull", pull.toFixed(3));
      day.classList.toggle("is-thread-pulling", pull > PARCHMENT_PEEK + 0.03);
      return pull;
    }

    function pullFromDrag(startPull, deltaY) {
      const raw = startPull + deltaY / PULL_DRAG_PX;
      const span = 1 - PARCHMENT_PEEK;
      if (span <= 0) return raw;
      const t = Math.max(0, Math.min(1, (raw - PARCHMENT_PEEK) / span));
      const eased = PARCHMENT_PEEK + t ** PULL_DRAG_CURVE * span;
      return eased;
    }

    function animatePullTo(day, target, duration = 460) {
      const from = parseFloat(day.style.getPropertyValue("--pull")) || PARCHMENT_PEEK;
      const t0 = performance.now();
      return new Promise((resolve) => {
        function frame(now) {
          const t = Math.min(1, (now - t0) / duration);
          const eased = 1 - (1 - t) ** 2.35;
          setPull(day, from + (target - from) * eased);
          if (t < 1) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
    }

    function finishParchmentPull(day) {
      if (!day || day.dataset.ritualQueued === "1") return;
      setPull(day, 1);
      day.classList.remove("is-parchment-ready", "is-parchment-waiting", "is-scroll-sealed", "is-thread-pulling");
      day.classList.add("is-thread-open");
      [...day.querySelectorAll(".event")].forEach((card) => revealEventCard(card, { instant: true }));
      pullState.active = null;
      queueRitualDay(day);
    }

    root.addEventListener("pointerdown", (event) => {
      const handle = event.target.closest(".parchment-pull");
      if (!handle) return;
      const day = handle.closest(".event-day--scroll.is-scroll-sealed.is-parchment-ready");
      if (!day) return;
      event.preventDefault();
      const startPull = parseFloat(day.style.getPropertyValue("--pull")) || PARCHMENT_PEEK;
      const now = performance.now();
      pullState.active = {
        day,
        startY: event.clientY,
        startX: event.clientX,
        startPull,
        startT: now,
        lastY: event.clientY,
        lastT: now,
        moved: false,
        handle,
      };
      handle.classList.add("is-pulling");
      handle.setPointerCapture(event.pointerId);
    });

    root.addEventListener("pointermove", (event) => {
      if (!pullState.active) return;
      const { day, startY, startPull, startX } = pullState.active;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.hypot(dx, dy) > 6) pullState.active.moved = true;
      pullState.active.lastY = event.clientY;
      pullState.active.lastT = performance.now();
      const pull = setPull(day, pullFromDrag(startPull, dy));
      if (pull >= PULL_FINISH_DRAG) finishParchmentPull(day);
    });

    async function endPull(event) {
      if (!pullState.active) return;
      const { day, handle, startY, startPull, startX, startT, lastY, lastT, moved } = pullState.active;
      handle.classList.remove("is-pulling");
      if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
      const dy = event.clientY - startY;
      const pull = setPull(day, pullFromDrag(startPull, dy));
      const dt = Math.max(16, lastT - startT);
      const flick = (lastY - startY) / dt;
      pullState.active = null;

      const tapOpen = !moved && Math.hypot(event.clientX - startX, dy) <= PULL_TAP_MAX_PX;
      if (tapOpen) {
        await animatePullTo(day, 1, 380);
        finishParchmentPull(day);
        return;
      }

      if (pull >= PULL_FINISH_RELEASE || (flick > 0.55 && pull >= PARCHMENT_PEEK + 0.06)) {
        finishParchmentPull(day);
        return;
      }
      if (pull >= PULL_SNAP_OPEN) {
        await animatePullTo(day, 1, 340);
        finishParchmentPull(day);
        return;
      }

      day.classList.add("is-thread-rebound");
      await animatePullTo(day, PARCHMENT_PEEK, 420);
      day.classList.remove("is-thread-rebound", "is-thread-pulling");
    }

    root.addEventListener("pointerup", endPull);
    root.addEventListener("pointercancel", endPull);
  }

  function noteRitualUserInput() {
    state.ritualLastInput = performance.now();
    if (state.ritualAutoScrolling) {
      state.ritualAutoToken += 1;
      state.ritualAutoScrolling = false;
    }
    armRitualIdle();
  }

  function armRitualIdle() {
    window.clearTimeout(state.ritualIdleTimer);
    const section = document.getElementById("eventsSection");
    if (!section || section.hidden || allRitualsLinked()) return;
    state.ritualIdleTimer = window.setTimeout(() => {
      tryRitualIdleAutoScroll();
    }, RITUAL_IDLE_MS);
  }

  async function tryRitualIdleAutoScroll() {
    const section = document.getElementById("eventsSection");
    if (!section || section.hidden || allRitualsLinked()) return;
    if (performance.now() - state.ritualLastInput < RITUAL_IDLE_MS - 40) {
      armRitualIdle();
      return;
    }
    const rect = section.getBoundingClientRect();
    const near = rect.top < window.innerHeight * 0.92 && rect.bottom > window.innerHeight * 0.08;
    if (!near) {
      armRitualIdle();
      return;
    }

    const token = (state.ritualAutoToken += 1);
    state.ritualAutoScrolling = true;

    while (state.ritualAutoScrolling && token === state.ritualAutoToken) {
      const next = ritualCards().find((card) => !card.classList.contains("is-in"));
      if (!next) break;
      next.scrollIntoView({ behavior: "smooth", block: "center" });
      await waitMs(2200);
      if (token !== state.ritualAutoToken) return;
    }

    state.ritualAutoScrolling = false;
    armRitualIdle();
  }

  function watchRitualIdle() {
    const section = document.getElementById("eventsSection");
    if (!section || section.hidden) return;

    state.ritualLastInput = performance.now();
    /* Ignore window scroll — programmatic auto-scroll would cancel itself. */
    const onInput = (event) => {
      if (event.type === "wheel" && Math.abs(event.deltaY) < 2 && Math.abs(event.deltaX) < 2) return;
      noteRitualUserInput();
    };
    window.addEventListener("wheel", onInput, { passive: true });
    window.addEventListener("touchmove", onInput, { passive: true });
    window.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Spacebar", "Home", "End"].includes(event.key)) return;
      noteRitualUserInput();
    });

    if (!("IntersectionObserver" in window)) {
      armRitualIdle();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      state.ritualLastInput = performance.now();
      armRitualIdle();
    }, { threshold: 0.12 });
    observer.observe(section);
  }

  function initTimeline() {
    const root = document.getElementById("events");
    if (!root) return;
    let frame = 0;
    function update() {
      frame = 0;
      if (state.timelineLocked) return;
      const rect = root.getBoundingClientRect();
      const seen = window.innerHeight * 0.75 - rect.top;
      const progress = Math.max(0, Math.min(1, seen / Math.max(1, rect.height)));
      root.style.setProperty("--progress", progress.toFixed(3));
    }
    window.addEventListener("scroll", () => {
      if (!frame) frame = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function initScratch() {
    const wrap = document.getElementById("scratch");
    const canvas = document.getElementById("scratchCanvas");
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    let drawing = false;
    const sparks = [
      [0.22, 0.28], [0.42, 0.18], [0.58, 0.22], [0.74, 0.3], [0.36, 0.42],
      [0.52, 0.38], [0.66, 0.44], [0.28, 0.52], [0.48, 0.56], [0.72, 0.58],
      [0.4, 0.68], [0.56, 0.72],
    ];

    function paintFoil() {
      if (wrap.classList.contains("is-clear")) return;
      const rect = wrap.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, rect.width * ratio);
      canvas.height = Math.max(1, rect.height * ratio);
      const w = canvas.width;
      const h = canvas.height;
      const gradient = ctx.createLinearGradient(0, 0, w, h);
      gradient.addColorStop(0, "#f4efe4");
      gradient.addColorStop(0.18, "#e8d5a0");
      gradient.addColorStop(0.38, "#d4a8b8");
      gradient.addColorStop(0.55, "#c9a24e");
      gradient.addColorStop(0.72, "#a8783c");
      gradient.addColorStop(0.88, "#8a4a58");
      gradient.addColorStop(1, "#6e1230");
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
      /* Dense lottery-foil grain so it reads as scratchable */
      ctx.strokeStyle = "rgba(255, 252, 240, 0.62)";
      ctx.lineWidth = 1.5 * ratio;
      for (let i = -h; i < w; i += 5 * ratio) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + h, h);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(169, 120, 60, 0.38)";
      ctx.lineWidth = 1 * ratio;
      for (let i = -h; i < w; i += 11 * ratio) {
        ctx.beginPath();
        ctx.moveTo(i + 4 * ratio, 0);
        ctx.lineTo(i + h + 4 * ratio, h);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 0.7 * ratio;
      for (let i = -w; i < h; i += 9 * ratio) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i + w * 0.35);
        ctx.stroke();
      }
      sparks.forEach(([px, py], index) => {
        ctx.fillStyle = index % 3 === 0 ? "rgba(255,252,240,0.85)" : "rgba(240,210,140,0.6)";
        ctx.beginPath();
        ctx.arc(px * w, py * h, (1.6 + (index % 2)) * ratio, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function point(event) {
      const rect = canvas.getBoundingClientRect();
      const source = event.touches ? event.touches[0] : event;
      return {
        x: (source.clientX - rect.left) * (canvas.width / rect.width),
        y: (source.clientY - rect.top) * (canvas.height / rect.height),
      };
    }

    function erase(event) {
      const spot = point(event);
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, 32 * (window.devicePixelRatio || 1), 0, Math.PI * 2);
      ctx.fill();
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const step = Math.max(4, Math.floor(6 * (window.devicePixelRatio || 1)));
      const padX = Math.floor(canvas.width * 0.14);
      const padY = Math.floor(canvas.height * 0.12);
      let clear = 0;
      let samples = 0;
      for (let y = padY; y < canvas.height - padY; y += step) {
        for (let x = padX; x < canvas.width - padX; x += step) {
          const alpha = data[(y * canvas.width + x) * 4 + 3];
          samples += 1;
          if (alpha < 32) clear += 1;
        }
      }
      if (samples && clear / samples > 0.18) revealDate();
    }

    function revealDate() {
      if (wrap.classList.contains("is-clear")) return;
      drawing = false;
      wrap.classList.remove("is-active");
      wrap.classList.add("is-clear");
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      wrap.querySelectorAll(".scratch-finger, .scratch-cue, .scratch-gleam").forEach((node) => {
        node.hidden = true;
        node.style.animation = "none";
        node.style.opacity = "0";
        node.style.visibility = "hidden";
      });
      const panel = document.getElementById("revealed");
      if (panel) panel.classList.add("is-shown");
      const countline = document.getElementById("countline");
      if (countline) {
        countline.hidden = false;
        countline.classList.add("is-shown");
      }
      ringBell();
      sparkleHeart(wrap);
      window.setTimeout(() => sparkleHeart(wrap, 1.15), 280);
      window.setTimeout(() => ringBell(), 420);
      updateCountdown();
    }

    function endStroke() {
      drawing = false;
      if (!wrap.classList.contains("is-clear")) wrap.classList.remove("is-active");
    }

    paintFoil();
    window.addEventListener("resize", paintFoil);
    canvas.addEventListener("pointerdown", (event) => {
      if (wrap.classList.contains("is-clear")) return;
      wrap.classList.add("is-active");
      drawing = true;
      canvas.setPointerCapture(event.pointerId);
      erase(event);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (drawing) erase(event);
    });
    canvas.addEventListener("pointerup", endStroke);
    canvas.addEventListener("pointercancel", endStroke);
    canvas.addEventListener("pointerleave", endStroke);
  }

  function armVenueTitleMotion(title, reduce) {
    if (!title || reduce) return;
    [...title.querySelectorAll(".ch")].forEach((ch, index) => {
      ch.style.setProperty("--glyph-i", String(index));
    });
    title.classList.add("is-venue-title-alive");
  }

  async function playVenuePage(root) {
    if (!root || root.dataset.venuePlayed === "1") return;
    root.dataset.venuePlayed = "1";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.add("is-venue-choreo");
    const mark = root.querySelector(".section-mark");
    if (mark) mark.classList.add("is-in");
    if (!reduce) await waitMs(200);
    const title = root.querySelector("h2");
    if (title) {
      const text = title.textContent || t(cfg.copy.venueTitle);
      await writeTextLine(title, {
        text,
        instant: reduce,
        delay: reduce ? 0 : 60,
        perGlyph: 46,
      });
      armVenueTitleMotion(title, reduce);
    }
    if (!reduce) await waitMs(160);
    root.classList.add("is-venue-copy");
    const nameEl = document.getElementById("venueName");
    if (nameEl && nameEl.textContent.trim()) {
      await writeTextLine(nameEl, {
        text: nameOnOneLine(nameEl.textContent),
        instant: reduce,
        delay: reduce ? 0 : 40,
        perGlyph: 36,
      });
    }
    if (!reduce) await waitMs(100);
    const addrEl = document.getElementById("venueAddress");
    if (addrEl && addrEl.textContent.trim()) {
      await writeTextLine(addrEl, {
        text: addrEl.textContent,
        instant: reduce,
        delay: 0,
        perGlyph: 32,
      });
    }
    root.classList.add("is-venue-ready");
  }

  function watchVenuePage() {
    const root = document.getElementById("venueSection");
    if (!root || root.hidden) return;
    if (root.dataset.venuePlayed === "1") return;
    if (root.dataset.venueWatching === "1") return;
    root.dataset.venueWatching = "1";
    if (!("IntersectionObserver" in window)) {
      playVenuePage(root);
      return;
    }
    const rect = root.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > window.innerHeight * 0.06) {
      playVenuePage(root);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.1);
      if (!visible) return;
      observer.disconnect();
      playVenuePage(root);
    }, { threshold: [0.1, 0.22, 0.4], rootMargin: "0px 0px 12% 0px" });
    observer.observe(root);
  }

  function watchReveal() {
    const nodes = [...document.querySelectorAll(".panel, .shot, .havan, .elephants, .venue-art")]
      .filter((node) => node.id !== "families");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-in"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.05, rootMargin: "0px 0px 25% 0px" });
    nodes.forEach((node) => observer.observe(node));
  }

  function watchFamiliesPage() {
    const families = document.getElementById("families");
    if (!families || families.hidden || families.dataset.familiesPlayed === "1") return;
    if (families.dataset.familiesWatching === "1") return;
    families.dataset.familiesWatching = "1";
    if (!("IntersectionObserver" in window)) {
      playFamiliesPage(families);
      return;
    }
    /* Wait until this page is clearly on screen — don't burn the choreography off-screen. */
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.28);
      if (!visible) return;
      observer.disconnect();
      playFamiliesPage(families);
    }, { threshold: [0.28, 0.4, 0.55] });
    observer.observe(families);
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
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);

    /* Bright wedding manjira — loud, simple, hard to miss */
    function clang(freq, at, level) {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc2.type = "sine";
      osc.frequency.value = freq;
      osc2.frequency.value = freq * 2.76;
      const g2 = ctx.createGain();
      g2.gain.value = 0.45;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(level, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
      osc.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(master);
      osc.start(at);
      osc2.start(at);
      osc.stop(at + 1.5);
      osc2.stop(at + 1.5);
    }

    clang(1046.5, now, 0.35);
    clang(1318.5, now + 0.12, 0.28);
    clang(1568, now + 0.24, 0.24);
    clang(2093, now + 0.4, 0.18);
    clang(1174.7, now + 0.7, 0.22);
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
    if (cfg.audio && cfg.audio.src) {
      const src = new URL(cfg.audio.src, location.href).href;
      if (!state.audio.el || state.audio.el.src !== src) {
        if (state.audio.el) {
          state.audio.el.pause();
          state.audio.el = null;
        }
        const el = new Audio(src);
        el.loop = true;
        el.preload = "auto";
        el.volume = cfg.audio.volume == null ? 0.45 : cfg.audio.volume;
        el.addEventListener("error", () => {
          state.audio.el = null;
          startDrone();
          const btn = $("#musicBtn");
          if (btn) btn.setAttribute("aria-pressed", "true");
        });
        state.audio.el = el;
      }
      return state.audio.el.play().then(() => {
        state.audio.on = true;
        const btn = $("#musicBtn");
        if (btn) btn.setAttribute("aria-pressed", "true");
      }).catch(() => {
        startDrone();
        const btn = $("#musicBtn");
        if (btn) btn.setAttribute("aria-pressed", state.audio.on ? "true" : "false");
      });
    }
    startDrone();
    const btn = $("#musicBtn");
    if (btn) btn.setAttribute("aria-pressed", "true");
  }

  function stopMusic() {
    if (state.audio.el) {
      state.audio.el.pause();
      try { state.audio.el.currentTime = 0; } catch (err) { /* ignore */ }
    }
    stopDrone();
    state.audio.on = false;
    const btn = $("#musicBtn");
    if (btn) btn.setAttribute("aria-pressed", "false");
  }

  function toggleMusic() {
    if (state.audio.on) stopMusic();
    else startMusic();
  }

  function paintSubmit() {
    const button = document.querySelector("#rsvpForm button[type='submit']");
    if (!button) return;
    const key = state.attending === "yes" ? "submitYes" : state.attending === "no" ? "submitNo" : "submit";
    button.textContent = t(cfg.form[key] || cfg.form.submit);
  }

  function setAttending(value) {
    state.attending = value;
    $("#attendingField").value = value === "yes" ? "Will gladly attend" : "Unable to attend, sends blessings";
    $("#acceptBtn").setAttribute("aria-pressed", value === "yes" ? "true" : "false");
    $("#declineBtn").setAttribute("aria-pressed", value === "no" ? "true" : "false");
    $("#formError").textContent = "";
    paintSubmit();
  }

  function messageBody() {
    const answer = t(state.attending === "yes" ? cfg.rsvp.acceptedAnswer : cfg.rsvp.declinedAnswer);
    return (t(cfg.rsvp.messageTemplate) || "{name}").replace(/\{(\w+)\}/g, (_, key) => ({
      name: $("#guestName").value.trim(),
      answer,
      couple: coupleNames(false),
      groom: personName("groom", false),
      bride: personName("bride", false),
      note: $("#guestNote").value.trim(),
    }[key] || ""));
  }

  function whatsappUrl() {
    const number = (cfg.rsvp.whatsapp || "").replace(/\D/g, "");
    if (!number) return "";
    return `https://wa.me/${number}?text=${encodeURIComponent(messageBody())}`;
  }

  function showRsvpThanks(note) {
    const form = $("#rsvpForm");
    if (form) form.hidden = true;
    $("#rsvpThanks").hidden = false;
    $("#thanksText").textContent = state.attending === "yes" ? t(cfg.rsvp.thankYou) : t(cfg.rsvp.declined);
    $("#thanksNote").textContent = note || "";
  }

  function googleFormConfig() {
    const gf = cfg.rsvp && cfg.rsvp.googleForm;
    if (!gf || !gf.action || !/^https:\/\/docs\.google\.com\/forms\//.test(gf.action)) return null;
    const entries = gf.entries || {};
    if (!entries.name || !entries.attending) return null;
    return gf;
  }

  async function submitToGoogleForm() {
    const gf = googleFormConfig();
    if (!gf) return false;
    const params = new URLSearchParams();
    params.set(gf.entries.name, $("#guestName").value.trim());
    params.set(gf.entries.attending, $("#attendingField").value || state.attending);
    if (gf.entries.message) params.set(gf.entries.message, $("#guestNote").value.trim());
    /* no-cors: Google accepts the POST; response is opaque so we treat send as success. */
    await fetch(gf.action, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });
    return true;
  }

  async function submitToNetlify(form) {
    const params = new URLSearchParams(new FormData(form));
    try {
      const response = await fetch(form.getAttribute("action") || "/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString(),
      });
      return response.ok || (response.status >= 300 && response.status < 400);
    } catch (err) {
      return false;
    }
  }

  async function submitForm(event) {
    event.preventDefault();
    const error = $("#formError");
    error.textContent = "";
    if (!state.attending) {
      error.textContent = t(cfg.form.needChoice);
      return;
    }
    if (!$("#guestName").value.trim()) return;

    const form = event.currentTarget;

    if (googleFormConfig()) {
      try {
        await submitToGoogleForm();
        showRsvpThanks("");
        return;
      } catch (err) {
        /* fall through to Netlify / WhatsApp */
      }
    }

    if (await submitToNetlify(form)) {
      showRsvpThanks("");
      return;
    }

    const wa = whatsappUrl();
    if (wa) {
      showRsvpThanks(t(cfg.form.whatsappFallback || ""));
      window.open(wa, "_blank", "noopener");
      return;
    }

    const onNetlify = /(^|\.)netlify\.app$/.test(location.hostname);
    if (onNetlify) {
      error.textContent = t(cfg.form.error);
      return;
    }
    showRsvpThanks("");
  }

  function burstCelebration() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seal = document.getElementById("sealBtn");
    if (!seal) return;
    const rect = seal.getBoundingClientRect();
    burstFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
  }

  function celebrateLetter() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letter = document.getElementById("letter");
    if (!letter) return;
    const rect = letter.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.38;
    burstFromPoint(cx, cy, 18);
    launchFirework(cx - rect.width * 0.28, rect.bottom - 20, -150 - Math.random() * 40);
    window.setTimeout(() => launchFirework(cx + rect.width * 0.26, rect.bottom - 12, -170 - Math.random() * 50), 180);
    window.setTimeout(() => launchFirework(cx, rect.bottom - 8, -200 - Math.random() * 30, 22), 360);
  }

  function launchFirework(x, y, rise, sparks = 16) {
    const rocket = document.createElement("i");
    rocket.className = "fw-rocket";
    rocket.style.left = `${x}px`;
    rocket.style.top = `${y}px`;
    rocket.style.setProperty("--tx", `${(Math.random() - 0.5) * 36}px`);
    rocket.style.setProperty("--ty", `${rise}px`);
    document.body.appendChild(rocket);
    window.setTimeout(() => rocket.remove(), 900);

    const boomX = x + (Math.random() - 0.5) * 36;
    const boomY = y + rise;
    window.setTimeout(() => {
      const hues = ["fw-gold", "fw-rose", "fw-maroon"];
      for (let i = 0; i < sparks; i += 1) {
        const bit = document.createElement("i");
        bit.className = `fw-spark ${hues[i % hues.length]}`;
        const angle = (Math.PI * 2 * i) / sparks + (Math.random() - 0.5) * 0.25;
        const dist = 28 + Math.random() * 72;
        bit.style.left = `${boomX}px`;
        bit.style.top = `${boomY}px`;
        bit.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
        bit.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
        bit.style.width = `${4 + Math.random() * 4}px`;
        bit.style.height = bit.style.width;
        bit.style.animationDelay = `${Math.random() * 0.08}s`;
        document.body.appendChild(bit);
        window.setTimeout(() => bit.remove(), 1200);
      }
    }, 780);
  }

  function burstFromPoint(cx, cy, count) {
    for (let i = 0; i < count; i += 1) {
      const spark = i % 5 === 0;
      const marigold = !spark && i % 3 === 0;
      const bit = document.createElement("i");
      bit.className = spark ? "burst-spark" : marigold ? "petal petal--marigold is-burst" : "petal is-burst";
      bit.style.left = `${cx}px`;
      bit.style.top = `${cy}px`;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = 50 + Math.random() * 130;
      bit.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      bit.style.setProperty("--ty", `${Math.sin(angle) * dist - 40}px`);
      if (spark) {
        bit.style.width = `${6 + Math.random() * 5}px`;
        bit.style.height = bit.style.width;
      }
      document.body.appendChild(bit);
      requestAnimationFrame(() => bit.classList.add("is-burst"));
      window.setTimeout(() => bit.remove(), 1400);
    }
  }

  function sparkleHeart(wrap, scale = 1) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.42;
    const count = Math.round(52 * scale);
    for (let i = 0; i < count; i += 1) {
      const spark = i % 4 === 0;
      const marigold = !spark && i % 3 === 0;
      const bit = document.createElement("i");
      bit.className = spark ? "burst-spark" : marigold ? "petal petal--marigold is-burst" : "petal is-burst";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = (48 + Math.random() * 140) * scale;
      bit.style.left = `${cx}px`;
      bit.style.top = `${cy}px`;
      bit.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      bit.style.setProperty("--ty", `${Math.sin(angle) * dist - 24}px`);
      if (spark) {
        bit.style.width = `${7 + Math.random() * 6}px`;
        bit.style.height = bit.style.width;
      }
      document.body.appendChild(bit);
      requestAnimationFrame(() => bit.classList.add("is-burst"));
      window.setTimeout(() => bit.remove(), 1600);
    }
  }

  function spawnPetals() {
    const root = document.getElementById("petals");
    const count = (cfg.cover && cfg.cover.petals) || 0;
    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement("i");
      petal.className = i % 4 === 0 ? "petal petal--marigold" : "petal";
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
    $("#sealBtn").addEventListener("click", openInvite);
    $("#enterBtn").addEventListener("click", () => {
      const already = state.open;
      if (!already) openInvite();
      window.setTimeout(() => {
        document.getElementById("main").scrollIntoView({ behavior: "smooth", block: "start" });
      }, already ? 80 : 3400);
    });
    const reopen = document.getElementById("reopenBtn");
    if (reopen) reopen.addEventListener("click", returnToEnvelope);
    const cue = document.querySelector(".scroll-cue");
    if (cue) {
      cue.addEventListener("click", (event) => {
        event.preventDefault();
        if (!state.open) openInvite();
      });
    }
    $("#langBtn").addEventListener("click", () => {
      state.lang = state.lang === "en" ? "hi" : "en";
      paint();
    });
    $("#bellBtn").addEventListener("click", ringBell);
    $("#musicBtn").addEventListener("click", toggleMusic);
    window.addEventListener("keydown", (event) => {
      if (!document.body.classList.contains("is-sealed")) return;
      const block = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Spacebar"];
      if (block.includes(event.key)) event.preventDefault();
    }, { passive: false });
    window.addEventListener("wheel", (event) => {
      if (document.body.classList.contains("is-sealed")) event.preventDefault();
    }, { passive: false });
    window.addEventListener("touchmove", (event) => {
      if (!document.body.classList.contains("is-sealed")) return;
      if (event.target.closest(".envelope, .seal, .dock")) return;
      event.preventDefault();
    }, { passive: false });
    $("#events").addEventListener("click", (event) => {
      const button = event.target.closest("[data-ics]");
      if (!button) return;
      const item = eventById(button.dataset.ics);
      downloadIcs({
        title: `${t(item.name)} · ${coupleNames(false, " & ")}`,
        start: item.start,
        end: item.end,
        location: venueLabel(venueFor(item)),
        description: t(item.note),
      });
    });
    $("#venueCal").addEventListener("click", () => {
      downloadIcs({
        title: coupleNames(false, " & "),
        start: cfg.wedding.iso,
        end: cfg.wedding.endIso || cfg.wedding.iso,
        location: venueLabel(cfg.venue),
        description: t(cfg.wedding.muhurat),
      });
    });
    $("#diyas").addEventListener("click", (event) => {
      const button = event.target.closest("[data-diya]");
      if (!button) return;
      const on = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) {
        state.lit.add(button.dataset.diya);
        button.classList.add("just-lit");
        window.setTimeout(() => button.classList.remove("just-lit"), 800);
        ringBell();
      }
      else state.lit.delete(button.dataset.diya);
      const blessing = $("#vowBlessing");
      const complete = state.lit.size === cfg.vows.length;
      blessing.hidden = !complete;
      blessing.textContent = complete ? t(cfg.copy.vowsDone) : "";
    });
    $("#acceptBtn").addEventListener("click", () => setAttending("yes"));
    $("#declineBtn").addEventListener("click", () => setAttending("no"));
    $("#rsvpForm").addEventListener("submit", submitForm);
    $("#waBtn").addEventListener("click", () => {
      if (!state.attending) {
        $("#formError").textContent = t(cfg.form.needChoice);
        return;
      }
      const url = whatsappUrl();
      if (url) window.open(url, "_blank", "noopener");
    });
  }

  applyTheme();
  sealPage();
  spawnPetals();
  paint();
  bind();
  initScratch();
  initTilt();
  initTimeline();
  watchReveal();
  watchFamiliesPage();
  watchRitualIdle();
  window.setInterval(updateCountdown, 1000);
})();

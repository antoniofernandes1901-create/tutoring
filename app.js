(() => {
  "use strict";
  const C = window.SITE_CONFIG;
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);

  /* ---------- tiny DOM helper ---------- */
  function h(tag, attrs = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
    return el;
  }

  /* ---------- time-zone maths (no libraries) ---------- */
  const partsCache = new Map();
  function fmtParts(tz) {
    if (!partsCache.has(tz)) {
      partsCache.set(tz, new Intl.DateTimeFormat("en-GB", {
        timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", weekday: "short",
      }));
    }
    return partsCache.get(tz);
  }
  function getParts(ms, tz) {
    const o = {};
    for (const p of fmtParts(tz).formatToParts(ms)) o[p.type] = p.value;
    return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour, mi: +o.minute, wd: o.weekday };
  }
  function offsetMs(ms, tz) {
    const p = getParts(ms, tz);
    return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi) - Math.floor(ms / 60000) * 60000;
  }
  /** Wall-clock time in `tz` -> UTC milliseconds. */
  function zonedToUtc(y, m, d, hh, mm, tz) {
    const guess = Date.UTC(y, m - 1, d, hh, mm);
    let t = guess - offsetMs(guess, tz);
    t = guess - offsetMs(t, tz); // second pass settles DST edges
    return t;
  }
  const hm = (s) => s.split(":").map(Number);
  const pad = (n) => String(n).padStart(2, "0");
  function timeStr(ms, tz) { const p = getParts(ms, tz); return `${pad(p.h)}:${pad(p.mi)}`; }
  function validTz(tz) { try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; } }
  function offsetLabel(tz) {
    try {
      const p = new Intl.DateTimeFormat("en-GB", { timeZone: tz, timeZoneName: "shortOffset" }).formatToParts(Date.now());
      return (p.find((x) => x.type === "timeZoneName") || {}).value || "";
    } catch { return ""; }
  }

  /* ---------- state ---------- */
  const country = C.countries[(params.get("c") || "").toLowerCase()] || null;
  const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London";
  const state = {
    tz: [params.get("tz"), country && country.tz, detectedTz, "Europe/London"].find((z) => z && validTz(z)),
    currency: null,
    currencyPinned: false,
    rates: { ...C.fallbackRates },
    liveRates: false,
    type: params.get("type") || "intro",
    course: params.get("course") || null,
  };
  const zoneLabel = new Map();
  C.timeZoneGroups.forEach((g) => g.zones.forEach(([id, name]) => zoneLabel.set(id, name)));
  const tzName = (tz) => zoneLabel.get(tz) || tz.split("/").pop().replace(/_/g, " ");

  function currencyForTz(tz) {
    const hit = Object.values(C.countries).find((c) => c.tz === tz);
    return hit ? hit.currency : "GBP";
  }
  const paramCur = (params.get("cur") || "").toUpperCase();
  if (paramCur && C.fallbackRates[paramCur]) { state.currency = paramCur; state.currencyPinned = true; }
  else state.currency = country ? country.currency : currencyForTz(state.tz);

  /* ---------- money ---------- */
  const gbp = (v) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP",
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 }).format(v);
  function local(vGbp) {
    if (state.currency === "GBP") return "";
    const rate = state.rates[state.currency];
    if (!rate) return "";
    let v = vGbp * rate, digits = 0;
    if (v < 20) digits = 1;
    else if (v >= 1000) { const mag = 10 ** (Math.floor(Math.log10(v)) - 2); v = Math.round(v / mag) * mag; }
    const s = new Intl.NumberFormat("en-GB", { style: "currency", currency: state.currency, currencyDisplay: "code",
      minimumFractionDigits: 0, maximumFractionDigits: digits }).format(v);
    return "≈ " + s.replace(/ /g, " ");
  }
  const blockPrice = (per, b) => Math.round(per * b.lessons * (1 - b.discount) * 100) / 100;

  async function loadRates() {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const r = await fetch("https://open.er-api.com/v6/latest/GBP", { signal: ctrl.signal });
      clearTimeout(timer);
      const j = await r.json();
      if (j && j.result === "success" && j.rates) {
        for (const k of Object.keys(state.rates)) if (j.rates[k]) state.rates[k] = j.rates[k];
        state.liveRates = true;
        renderMoney();
      }
    } catch { /* keep fallback rates */ }
  }

  /* ---------- selects ---------- */
  function buildTzSelect() {
    const sel = $("#tz-select");
    sel.replaceChildren();
    const known = new Set(zoneLabel.keys());
    if (!known.has(state.tz)) {
      sel.append(h("optgroup", { label: "Your time zone" },
        h("option", { value: state.tz }, `${tzName(state.tz)} (${offsetLabel(state.tz)})`)));
    }
    for (const g of C.timeZoneGroups) {
      sel.append(h("optgroup", { label: g.region },
        g.zones.map(([id, name]) => h("option", { value: id }, `${name} (${offsetLabel(id)})`))));
    }
    if (Intl.supportedValuesOf) {
      const all = Intl.supportedValuesOf("timeZone").filter((z) => !known.has(z) && z !== state.tz);
      sel.append(h("optgroup", { label: "All time zones" }, all.map((z) => h("option", { value: z }, z.replace(/_/g, " ")))));
    }
    sel.value = state.tz;
    sel.onchange = () => {
      state.tz = sel.value;
      if (!state.currencyPinned) { state.currency = currencyForTz(state.tz); $("#cur-select").value = state.currency; }
      renderAllTz(); renderMoney();
    };
  }
  function buildCurSelect() {
    const sel = $("#cur-select");
    let names;
    try { names = new Intl.DisplayNames(["en"], { type: "currency" }); } catch { names = null; }
    const codes = Object.keys(C.fallbackRates).sort((a, b) => (a === "GBP" ? -1 : b === "GBP" ? 1 : a.localeCompare(b)));
    sel.replaceChildren(...codes.map((c) => h("option", { value: c }, c === "GBP" ? "GBP only" : `${c}${names ? " · " + names.of(c) : ""}`)));
    sel.value = state.currency;
    sel.onchange = () => { state.currency = sel.value; state.currencyPinned = true; renderMoney(); };
  }

  /* ---------- hero ---------- */
  function renderHero() {
    if (country && country.tz !== "Europe/London") $("#hero-eyebrow").textContent = `Online tutoring for students in ${country.name}`;
    const now = Date.now();
    const uk = timeStr(now, "Europe/London");
    const here = timeStr(now, state.tz);
    $("#hero-clock").textContent = state.tz === "Europe/London" || here === uk
      ? `It's ${uk} in the UK right now.`
      : `It's ${here} in ${tzName(state.tz)} right now (${uk} in the UK).`;
  }

  /* ---------- weekly times ---------- */
  const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const FULLDAY = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };

  function teachingIntervals() {
    const A = C.availability, src = A.timeZone;
    const today = getParts(Date.now(), src);
    const out = [];
    for (let off = -2; off <= 9; off++) {
      const dt = new Date(Date.UTC(today.y, today.m - 1, today.d + off));
      const y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, d = dt.getUTCDate();
      const wd = dt.getUTCDay(); // 0 Sun .. 6 Sat
      const win = wd === 0 || wd === 6 ? A.weekends : A.weekdays;
      if (!win) continue;
      const [fh, fm] = hm(win.from), [th, tm] = hm(win.to);
      out.push([zonedToUtc(y, m, d, fh, fm, src), zonedToUtc(y, m, d, th, tm, src)]);
    }
    return out;
  }
  function fitOf(startMs, endMs, tz) {
    let good = 0, total = 0;
    for (let t = startMs; t < endMs; t += 15 * 60000) {
      const hr = getParts(t, tz).h; total++;
      if (hr >= 7 && hr < 22) good++;
    }
    if (good === total) return ["fit-good", "Good time"];
    if (good === 0) return ["fit-late", "Night time"];
    return ["fit-part", "Partly late"];
  }
  function renderTimes() {
    const tz = state.tz, iv = teachingIntervals();
    const today = getParts(Date.now(), tz);
    const byWd = {};
    for (let off = 0; off < 7; off++) {
      const dt = new Date(Date.UTC(today.y, today.m - 1, today.d + off));
      const y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, d = dt.getUTCDate();
      const n = new Date(Date.UTC(y, m - 1, d + 1));
      const s = zonedToUtc(y, m, d, 0, 0, tz);
      const e = zonedToUtc(n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate(), 0, 0, tz);
      const wd = getParts(s + 3600000, tz).wd;
      // Each teaching session is listed, unsplit, on the local day it starts.
      const ranges = iv.filter(([a]) => a >= s && a < e).map(([a, b]) => [a, b, b > e]);
      ranges.sort((p, q) => p[0] - q[0]);
      byWd[wd] = ranges;
    }
    const box = $("#times-table");
    box.replaceChildren(...WEEK.map((wd) => {
      const ranges = byWd[wd] || [];
      return h("div", { class: "day", role: "row" },
        h("h4", { role: "columnheader" }, FULLDAY[wd]),
        ranges.length === 0 ? h("div", { class: "uk" }, "No lessons start") :
          ranges.map(([a, b, nextDay]) => {
            const [cls, label] = fitOf(a, b, tz);
            const ukA = timeStr(a, "Europe/London"), ukB = timeStr(b, "Europe/London");
            return h("div", { role: "cell", style: "margin-bottom:.5em" },
              h("div", { class: "local" }, `${timeStr(a, tz)}–${timeStr(b, tz)}`,
                nextDay ? h("span", { class: "nextday" }, "ends next day") : null),
              tz === "Europe/London" ? null : h("div", { class: "uk" }, `UK ${getParts(a, "Europe/London").wd} ${ukA}–${ukB}`),
              h("span", { class: `fit ${cls}` }, label));
          }));
    }));
    $("#times-zone-name").textContent = tzName(tz);
    const A = C.availability;
    $("#times-lead").textContent =
      `Lessons run on weekdays ${A.weekdays.from}–${A.weekdays.to} and weekends ${A.weekends.from}–${A.weekends.to} UK time. ` +
      (tz === "Europe/London" ? "" : `Below, those hours are converted into ${tzName(tz)} time (${offsetLabel(tz)}).`);
  }

  /* ---------- courses + prices ---------- */
  const COURSE_COLOURS = ["var(--s1)", "var(--s4)", "var(--s2)", "var(--s5)", "var(--s3)"];
  function renderCourses() {
    $("#course-grid").replaceChildren(...C.courses.map((c, i) =>
      h("article", { class: "course", style: `--c:${COURSE_COLOURS[i % 5]}` },
        h("span", { class: "lvl" }, c.level === "gcse" ? "GCSE" : "A LEVEL"),
        h("h3", {}, c.name), h("p", { class: "board" }, c.board), h("p", { class: "detail" }, c.detail))));
  }
  function priceRow(what, amount, save) {
    const loc = local(amount);
    return h("div", { class: "price-row" },
      h("span", { class: "what" }, what, save ? h("span", { class: "save" }, save) : null),
      h("span", { class: "amt" }, h("span", { class: "gbp" }, gbp(amount)), loc ? h("span", { class: "loc" }, loc) : null));
  }
  function renderPrices() {
    const card = (title, sub, per) => h("div", { class: "price-card" },
      h("h3", {}, title), h("p", { class: "sub" }, sub),
      priceRow("Single lesson (60 min)", per),
      C.blocks.map((b) => priceRow(`Block of ${b.lessons}`, blockPrice(per, b), `save ${Math.round(b.discount * 100)}%`)));
    $("#price-grid").replaceChildren(
      h("div", { class: "price-card free" },
        h("h3", {}, "Intro call"), h("p", { class: "sub" }, "15 minutes · no obligation"),
        h("div", { class: "big" }, "Free"),
        h("p", {}, "Talk through your course, your goals and the best way to prepare."),
        h("a", { class: "btn btn-gold", href: "#book", "data-pick": "intro" }, "Book intro call")),
      card("GCSE", "Maths · Chemistry", C.prices.gcse),
      card("A level", "Maths · Further Maths · Chemistry", C.prices.alevel));
    $("#fx-note").textContent = state.currency === "GBP" ? "" :
      `Amounts in ${state.currency} are estimates ${state.liveRates ? "at today's exchange rate" : "at an approximate exchange rate"}.`;
    wirePickLinks();
  }

  /* ---------- booking ---------- */
  const TYPES = () => [
    { id: "intro", t: "Free intro call", d: "15 minutes · no obligation", p: "Free" },
    { id: "single", t: "Single lesson", d: "60 minutes", p: `GCSE ${gbp(C.prices.gcse)} · A level ${gbp(C.prices.alevel)}` },
    ...C.blocks.map((b) => ({ id: `block${b.lessons}`, block: b, t: `Block of ${b.lessons} lessons`,
      d: `60 minutes each · save ${Math.round(b.discount * 100)}%`,
      p: `GCSE ${gbp(blockPrice(C.prices.gcse, b))} · A level ${gbp(blockPrice(C.prices.alevel, b))}` })),
  ];
  function choice(id, group, selected, kids, onPick) {
    return h("button", { type: "button", class: "choice", role: "radio", "aria-checked": String(selected), "data-id": id,
      onclick: () => onPick(id) }, kids);
  }
  function renderBooking() {
    const types = TYPES();
    if (!types.some((t) => t.id === state.type)) state.type = "intro";
    if (state.course && !C.courses.some((c) => c.id === state.course) && state.course !== "unsure") state.course = null;
    if (state.type !== "intro" && state.course === "unsure") state.course = null;

    $("#type-choices").replaceChildren(...types.map((t) => choice(t.id, "type", t.id === state.type,
      [h("span", { class: "t" }, t.t), h("span", { class: "d" }, t.d), h("span", { class: "p" }, t.p)],
      (id) => { state.type = id; renderBooking(); })));

    const courseOpts = [...C.courses.map((c) => ({ id: c.id, t: c.name, d: c.board }))];
    if (state.type === "intro") courseOpts.push({ id: "unsure", t: "Not sure yet", d: "We'll discuss it on the call" });
    $("#course-choices").replaceChildren(...courseOpts.map((c) => choice(c.id, "course", c.id === state.course,
      [h("span", { class: "t" }, c.t), h("span", { class: "d" }, c.d)],
      (id) => { state.course = id; renderBooking(); })));

    const type = types.find((t) => t.id === state.type);
    const course = C.courses.find((c) => c.id === state.course);
    const summary = $("#summary");
    let notes = "";
    if (!state.course) {
      summary.replaceChildren(h("span", {}, "Choose a course above to see available times."));
    } else if (state.type === "intro") {
      summary.replaceChildren(h("b", {}, "Free 15-minute intro call"), course ? ` · ${course.name} (${course.board})` : " · course to be discussed");
      notes = `Intro call. Course: ${course ? course.name : "not sure yet"}.`;
    } else {
      const per = C.prices[course.level];
      const amount = type.block ? blockPrice(per, type.block) : per;
      const loc = local(amount);
      summary.replaceChildren(
        h("b", {}, `${type.t} · ${course.name}`), ` (${course.board}): `,
        h("b", {}, gbp(amount)), loc ? ` (${loc})` : "",
        type.block ? `, invoiced in GBP when you book your first lesson. Book lesson 1 of ${type.block.lessons} below.` : ", invoiced in GBP after the lesson.");
      notes = `${type.t}. Course: ${course.name}. Price: ${gbp(amount)}.`;
    }
    renderCalendar(state.course ? (state.type === "intro" ? C.calEvents.intro : C.calEvents.lesson) : null, notes);
  }

  /* ---------- Cal.com embed ---------- */
  const calConfigured = () => C.calUsername && !/YOUR-CAL-USERNAME/i.test(C.calUsername);
  let calKey = null, calLoaded = false, calCount = 0;
  function loadCal() {
    if (calLoaded) return;
    calLoaded = true;
    /* Official Cal.com embed loader */
    (function (C_, A, L) { const p = function (a, ar) { a.q.push(ar); }; const d = C_.document;
      C_.Cal = C_.Cal || function () { const cal = C_.Cal; const ar = arguments;
        if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; }
        if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || [];
          if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); }
          else p(cal, ar); return; }
        p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
    window.Cal("init", { origin: "https://cal.com" });
    window.Cal("ui", { styles: { branding: { brandColor: C.brandColor } }, hideEventTypeDetails: false, layout: "month_view" });
  }
  function renderCalendar(eventSlug, notes) {
    const area = $("#cal-area");
    const key = `${eventSlug}|${notes}|${state.tz}`;
    if (key === calKey) return;
    calKey = key;
    if (!eventSlug) { area.replaceChildren(); area.style.display = "none"; return; }
    area.style.display = "";
    if (!calConfigured()) {
      const subject = `Booking request: ${notes.replace(/\.$/, "")}`;
      const body = `Hi Antonio,\n\n${notes}\nMy time zone: ${tzName(state.tz)} (${state.tz}).\n\nTimes that suit me:\n- \n- \n\nStudent name:\nYear / exam date:\n\nThanks!`;
      area.replaceChildren(h("div", { class: "cal-placeholder" },
        h("h3", {}, "Request a time by email"),
        h("p", {}, `Send your preferred times (in ${tzName(state.tz)} time) and you'll get a reply confirming your slot.`),
        h("a", { class: "btn", href: `mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` }, "Email to book")));
      return;
    }
    loadCal();
    const id = `cal-inline-${++calCount}`;
    area.replaceChildren(h("div", { id, style: "width:100%;min-height:560px;overflow:auto" }));
    window.Cal("inline", { elementOrSelector: `#${id}`, calLink: `${C.calUsername}/${eventSlug}`,
      config: { layout: "month_view", theme: "light", notes } });
  }

  /* ---------- wiring ---------- */
  function wirePickLinks() {
    document.querySelectorAll("[data-pick]").forEach((a) => {
      a.onclick = () => { state.type = a.getAttribute("data-pick"); renderBooking(); };
    });
  }
  function renderMoney() { renderPrices(); renderBooking(); }
  function renderAllTz() { renderHero(); renderTimes(); renderBooking(); }

  $("#c-email").textContent = C.email; $("#c-email").href = `mailto:${C.email}`;
  $("#c-phone").textContent = C.phone; $("#c-phone").href = `tel:${C.phone.replace(/\s/g, "")}`;
  const plat = C.platforms.join(" or ");
  $("#platforms").textContent = plat;
  document.querySelectorAll(".platforms-inline").forEach((e) => (e.textContent = plat));

  buildTzSelect(); buildCurSelect();
  renderCourses(); renderPrices(); renderAllTz();
  setInterval(renderHero, 30000);
  loadRates();
})();

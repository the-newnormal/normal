(() => {
  const root = document.documentElement;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const stripIds = (node) => {
    node.removeAttribute("id");
    $$("[id]", node).forEach((n) => n.removeAttribute("id"));
    return node;
  };

  /* ───────────── the 3D house ───────────── */
  const story = $("#story");
  story?.closest(".blueprint")?.classList.add("is-story");
  const house = $("#house");
  if (house) {
    const scene = $("#scene");

    // stack copies of the walls to give them height
    const top = $(".wall-layer.is-top", scene);
    const LAYERS = 13;
    for (let i = 0; i < LAYERS; i++) {
      const layer = stripIds(top.cloneNode(true));
      layer.classList.remove("is-top");
      layer.style.setProperty("--i", i);
      scene.insertBefore(layer, top);
    }
    top.style.setProperty("--i", LAYERS);

    const anchors = $$(".anchor", scene);
    const pins = new Map($$(".pin", house).map((p) => [p.dataset.room, p]));
    const people = $$(".person", scene);

    // the people: a black dot for a head (like the knob in the n), a white body
    const BODY = "M3,37.5 C3,27 5.5,21 11,21 C16.5,21 19,27 19,37.5 Z";
    const FIG = `<svg class="person__fig" viewBox="0 0 22 38" aria-hidden="true">
      <path class="person__body" d="${BODY}"/>
      <path class="person__shade" d="M11,21 C16.5,21 19,27 19,37.5 L14.5,37.5 C14.5,29 13.5,24 11,21 Z"/>
      <path class="person__line" d="${BODY}"/>
      <circle class="person__head" cx="11" cy="13.5" r="6.5"/>
    </svg>`;
    people.forEach((p) => { p.innerHTML = FIG; });

    function layout() {
      const W = house.clientWidth;
      const H = house.clientHeight;
      if (!W || !H) return;
      // measure the tilted floor at scale 1, then fit it to the box, leaving room above it for the walls and pins
      scene.style.setProperty("--s", 1);
      scene.style.setProperty("--dy", "0px");
      const r = scene.getBoundingClientRect();
      const s = Math.min((W - 16) / r.width, (H - 34) / (r.height + 40));
      scene.style.setProperty("--s", s.toFixed(4));
      // and sit it in the middle of whatever height is left over
      const spare = Math.max(0, H - 34 - (r.height + 40) * s);
      const hr = house.getBoundingClientRect();
      const sr = scene.getBoundingClientRect();
      scene.style.setProperty("--dy", `${(hr.bottom - 14 - spare / 2 - sr.bottom).toFixed(1)}px`);
      anchors.forEach((a) => {
        const pin = pins.get(a.dataset.room);
        if (!pin) return;
        const ar = a.getBoundingClientRect();
        pin.style.setProperty("--px", `${ar.left - hr.left}px`);
        pin.style.setProperty("--py", `${ar.top - hr.top}px`);
      });
      house.classList.add("is-ready");
    }

    let raf;
    new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(layout);
    }).observe(house);
    document.fonts?.ready.then(layout);
  }

  /* ───────────── our blueprint: a story, a room at a time ───────────── */
  // Scrolling (or "next room") walks through the steps in the order they're written in index.html:
  // each one swaps the title and text beside the drawing and lights up its room.
  if (story && house) {
    const steps = $$(".step", story);
    const track = $("#story-track");
    const down = $(".story__down", story);
    const up = $(".story__up", story);
    const count = $(".story__count", story);
    const navH = () => $("#nav")?.offsetHeight || 0;
    const behavior = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

    // number the rooms in story order, on their steps and their pins; the front door comes after the last
    const inStory = new Set();
    let n = 0;
    steps.forEach((s) => {
      const room = s.dataset.room;
      if (!room) return;
      inStory.add(room);
      n++;
      const badge = $(".kicker .badge", s);
      if (badge) badge.textContent = n;
      const pin = $(`.pin[data-room="${room}"] .badge`, house);
      if (pin) pin.textContent = n;
    });
    $$('.pin[data-room="door"] .badge, #door-n').forEach((b) => { b.textContent = n + 1; });
    // a room the story leaves out has no pin
    $$(".pin", house).forEach((p) => { if (p.dataset.room !== "door" && !inStory.has(p.dataset.room)) p.hidden = true; });

    const stepPx = () => Math.round(innerHeight * 0.7);
    const size = () => { track.style.height = `${(steps.length - 1) * stepPx() + Math.round(innerHeight * 0.25)}px`; };
    // the scroll position where the drawing settles in place
    const start = () => story.getBoundingClientRect().top + scrollY - navH();

    let current = -1;
    function go(i) {
      if (i === current) return;
      current = i;
      const room = steps[i].dataset.room || "";
      steps.forEach((s, k) => s.classList.toggle("is-on", k === i));
      $$(".pin, .spot", house).forEach((el) => el.classList.toggle("is-active", el.dataset.room === room));
      house.dataset.room = room;
      up.disabled = i === 0;
      down.textContent = i === 0 ? "walk through ↓" : i === steps.length - 1 ? "come in ↓" : "next room ↓";
      count.textContent = room ? `${$(".kicker .badge", steps[i])?.textContent} of ${n}` : "";
    }
    const onScroll = () => {
      const y = scrollY - start();
      go(Math.max(0, Math.min(steps.length - 1, Math.floor(y / stepPx() + 0.4))));
    };
    const to = (i) => {
      if (i >= steps.length) return $("#come-in")?.scrollIntoView({ behavior: behavior() });
      scrollTo({ top: start() + Math.max(0, i) * stepPx(), behavior: behavior() });
    };
    down.addEventListener("click", () => to(current + 1));
    up.addEventListener("click", () => to(current - 1));
    // tabbing to a link in a step brings that step forward
    steps.forEach((s, i) => s.addEventListener("focusin", () => { if (current !== i) to(i); }));
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", () => { size(); onScroll(); });
    size();
    onScroll();
  }

  /* ───────────── nav gets a line once you scroll ───────────── */
  const nav = $("#nav");
  if (nav) {
    const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ───────────── the door ───────────── */
  $$(".door").forEach((door) => {
    door.addEventListener("click", () => {
      const open = door.getAttribute("aria-pressed") !== "true";
      door.setAttribute("aria-pressed", String(open));
      door.setAttribute("aria-label", open ? "Close the door" : "Open the door");
    });
  });

  /* ───────────── events (from events.js) ───────────── */
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const safeUrl = (u) => typeof u === "string" && /^(https?:\/\/|assets\/|\.\/)/.test(u);
  const toDate = (s) => {
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y, m - 1, d);
  };

  function eventCard(e, isPast) {
    const d = toDate(e.date);
    const card = el("article", `event${isPast ? " event--past" : ""}${safeUrl(e.image) ? " event--photo" : ""}`);
    if (safeUrl(e.image)) {
      const img = el("img", "event__img");
      img.src = e.image;
      img.alt = "";
      img.loading = "lazy";
      card.append(img);
    }
    const row = safeUrl(e.image) ? el("div", "event__row") : card;
    const date = el("div", "event__date", String(d.getDate()));
    date.append(el("small", "", d.toLocaleDateString("en-SG", { month: "short" })));
    const body = el("div");
    body.append(el("h4", "", e.title));
    const meta = [d.toLocaleDateString("en-SG", { weekday: "short", day: "numeric", month: "short", year: "numeric" }), e.time, e.place].filter(Boolean).join(" · ");
    body.append(el("p", "event__meta", meta));
    if (e.blurb) body.append(el("p", "", e.blurb));
    const href = isPast ? e.recap : e.link;
    if (safeUrl(href)) {
      const a = el("a", "link", isPast ? "See the recap →" : "Sign up →");
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener";
      const p = el("p");
      p.append(a);
      body.append(p);
    }
    row.append(date, body);
    if (row !== card) card.append(row);
    return card;
  }

  function renderEvents() {
    const list = (window.NORMAL_EVENTS || []).filter((e) => e && e.title && /^\d{4}-\d{2}-\d{2}$/.test(e.date));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcoming = list.filter((e) => toDate(e.date) >= today).sort((a, b) => toDate(a.date) - toDate(b.date));
    const past = list.filter((e) => toDate(e.date) < today).sort((a, b) => toDate(b.date) - toDate(a.date));
    const fillBox = (box, items, isPast, empty) => {
      if (!box) return;
      box.replaceChildren(...(items.length ? items.map((e) => eventCard(e, isPast)) : [el("p", "events__empty", empty)]));
    };

    fillBox($("#events-upcoming"), upcoming, false, "Nothing coming up just yet. The next gathering lands here first.");
    fillBox($("#events-past"), past, true, "Past gatherings will be collected here.");
  }
  renderEvents();

  /* ───────────── our IPs (from events.js) ───────────── */
  // a page in this site ("backyard.html") or a full web address; never javascript:/data: links
  const pageLink = (u) => typeof u === "string" && u.trim() !== "" && !/^\s*(javascript|data|vbscript):/i.test(u);

  function renderIPs() {
    const box = $("#ips");
    if (!box) return;
    const ips = (window.NORMAL_IPS || []).filter((ip) => ip && ip.name);
    if (!ips.length) {
      $("#ips-section")?.setAttribute("hidden", "");
      return;
    }
    box.replaceChildren(...ips.map((ip) => {
      const linked = pageLink(ip.link);
      const theme = /^[a-z-]+$/.test(ip.theme || "") ? ` ip--${ip.theme}` : "";
      const card = el(linked ? "a" : "article", (linked ? "ip" : "ip ip--soon") + theme);
      if (linked) {
        card.href = ip.link.trim();
        if (/^https?:\/\//.test(card.getAttribute("href"))) {
          card.target = "_blank";
          card.rel = "noopener";
        }
      }
      if (safeUrl(ip.image)) {
        const img = el("img", "ip__img");
        img.src = ip.image;
        img.alt = "";
        img.loading = "lazy";
        card.append(img);
      }
      if (ip.kicker) card.append(el("p", "ip__kicker", ip.kicker));
      card.append(el("h3", "ip__name", ip.name));
      if (ip.blurb) {
        // a year at the end ("… 2027") gets its own colour in some themes
        const blurb = el("p", "ip__blurb");
        const m = ip.blurb.match(/^(.*?)(\d{4})$/);
        if (m) blurb.append(m[1], el("span", "ip__year", m[2]));
        else blurb.textContent = ip.blurb;
        card.append(blurb);
      }
      let cta = "page coming soon";
      if (linked) {
        cta = "visit →";
        try {
          const u = new URL(card.href);
          if (u.origin !== location.origin) cta = `visit ${u.hostname.replace(/^www\./, "")} ↗`;
        } catch (_) { /* keep "visit →" */ }
      }
      card.append(el("p", "ip__cta", cta));
      return card;
    }));
  }
  renderIPs();

  /* ───────────── fade things in as they scroll into view ───────────── */
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("reveal-ready");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    $$(".reveal").forEach((n) => io.observe(n));
  }

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();

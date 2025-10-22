/* ===================== Helpers & basics ===================== */
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const KM = (v) => new Intl.NumberFormat("bs-BA").format(v) + " KM";
const slug = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/* Year footer */
(document.getElementById("year") || {}).textContent = new Date().getFullYear();

/* ===================== Off-canvas meni (top-sheet na mobu) ===================== */
const menuBtn = $("#menuToggle");
const navLinks = $("#navLinks");
const backdrop = $("#backdrop");

function openMenu() {
  navLinks.classList.add("open");
  menuBtn?.setAttribute("aria-expanded", "true");
  document.body.classList.add("no-scroll", "menu-open");
  backdrop?.classList.add("show");
}
function closeMenu() {
  navLinks.classList.remove("open");
  menuBtn?.setAttribute("aria-expanded", "false");
  document.body.classList.remove("no-scroll", "menu-open");
  backdrop?.classList.remove("show");
}
menuBtn?.addEventListener("click", () =>
  navLinks.classList.contains("open") ? closeMenu() : openMenu()
);
navLinks?.addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (a) closeMenu();
});
backdrop?.addEventListener("click", closeMenu);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 980) closeMenu();
});

/* Hide header na scroll (ako meni nije otvoren) */
(function hideOnScroll() {
  const header = document.querySelector(".nav-hero");
  let lastY = window.scrollY || 0;
  const DELTA = 8;
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY || 0;
      if (Math.abs(y - lastY) < DELTA) return;
      const down = y > lastY;
      if (!navLinks.classList.contains("open")) {
        if (down && y > 80) header.classList.add("hide");
        else header.classList.remove("hide");
      }
      lastY = y;
    },
    { passive: true }
  );
})();

/* ===================== Aktivna navigacija + smooth scroll ===================== */
const ids = ["home", "katalog", "faq", "linkovi"];
const linkMap = new Map(
  ids.map((id) => [id, navLinks?.querySelector(`a[href="#${id}"]`)])
);
navLinks?.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  const id = a.getAttribute("href").slice(1);
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", "#" + id);
  }
});
const activeIO = new IntersectionObserver(
  (ents) => {
    ents.forEach((ent) => {
      if (ent.isIntersecting) {
        navLinks
          ?.querySelectorAll("a")
          .forEach((a) => a.classList.remove("active"));
        const a = linkMap.get(ent.target.id);
        if (a) a.classList.add("active");
      }
    });
  },
  { rootMargin: "-45% 0px -45% 0px", threshold: 0.01 }
);
ids.forEach((id) => {
  const el = document.getElementById(id);
  if (el) activeIO.observe(el);
});

/* ===================== Reveal animacije ===================== */
const revealIO = new IntersectionObserver(
  (ents) => {
    ents.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        revealIO.unobserve(e.target);
      }
    });
  },
  { threshold: 0.06, rootMargin: "0px 0px -10% 0px" }
);
$$(".reveal").forEach((el) => revealIO.observe(el));

/* ===================== SVG sat ===================== */
(function buildTicks() {
  const g = document.getElementById("ticks");
  if (!g) return;
  const NS = "http://www.w3.org/2000/svg";
  for (let i = 0; i < 60; i++) {
    const grp = document.createElementNS(NS, "g");
    grp.setAttribute("transform", `rotate(${i * 6}) translate(0,-192)`);
    const r = document.createElementNS(NS, "rect");
    const major = i % 5 === 0;
    r.setAttribute("x", -(major ? 2.2 : 1.2));
    r.setAttribute("y", 0);
    r.setAttribute("width", major ? 4.4 : 2.4);
    r.setAttribute("height", major ? 18 : 9);
    r.setAttribute("fill", major ? "#D6B35A" : "#EAD596");
    grp.appendChild(r);
    g.appendChild(grp);
  }
})();
(function clock() {
  const tz = "Europe/Sarajevo";
  const hG = document.getElementById("hand-hour");
  const mG = document.getElementById("hand-min");
  const sG = document.getElementById("hand-sec");
  const dateText = document.getElementById("date-text");
  const dayText = document.getElementById("day-text");
  if (!hG || !mG || !sG) return;

  const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  function getParts() {
    const d = new Date();
    const f = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).formatToParts(d);
    const get = (t) => +f.find((x) => x.type === t).value;
    return {
      h: get("hour"),
      m: get("minute"),
      s: get("second"),
      dd: get("day"),
    };
  }
  let lastSec = -1;

  function update() {
    const t = getParts();
    const sAng = (t.s | 0) * 6;
    const mAng = (t.m + t.s / 60) * 6;
    const hAng = ((t.h % 12) + t.m / 60 + t.s / 3600) * 30;

    sG.setAttribute("transform", `translate(280 280) rotate(${sAng})`);
    mG.setAttribute("transform", `translate(280 280) rotate(${mAng})`);
    hG.setAttribute("transform", `translate(280 280) rotate(${hAng})`);

    if (t.s !== lastSec) {
      lastSec = t.s;
      if (dateText) dateText.textContent = String(t.dd).padStart(2, "0");
      if (dayText) {
        const wd = new Date()
          .toLocaleDateString("en-US", { timeZone: tz, weekday: "short" })
          .toUpperCase();
        dayText.textContent = wd;
      }
    }
    const ms = Date.now() % 1000;
    setTimeout(update, 1000 - ms + 1);
  }
  update();
})();

/* ===================== Data i UI state ===================== */
let PRODUCTS = [];
let PRICES = [];
let MIN_PRICE = 0,
  MAX_PRICE = 0;
let slugMap = new Map();
const wishSet = new Set(JSON.parse(localStorage.getItem("wishlist") || "[]"));
let state = {
  gender: "",
  brand: "",
  sort: "date_desc",
  page: 1,
  perPage: 12,
  q: "",
  min: 0,
  max: 0,
};
let isLoadMore = false; // da znamo da li append-amo ili full render

const displayName = (p) => [p.brand, p.title].filter(Boolean).join(" ");
const productSlug = (p) => slug(displayName(p));
function imageArray(p) {
  if (Array.isArray(p.images)) return p.images.filter(Boolean);
  if (typeof p.images === "string")
    return p.images
      .split(/[,|]/)
      .map((s) => s.trim())
      .filter(Boolean);
  return [];
}
const cover = (p) => {
  const arr = imageArray(p);
  return arr.length ? arr[0] : p.img || "";
};

function getTime(p) {
  // probaj najcesca polja za datum; fallback na index (noviji unosi cesce dolaze kasnije)
  const v =
    p.publishedAt ||
    p.postedAt ||
    p.createdAt ||
    p.addedAt ||
    p.date ||
    p.datetime;
  const t = v ? Date.parse(v) : NaN;
  return Number.isFinite(t) ? t : typeof p._idx === "number" ? p._idx : 0;
}

function setupData(data) {
  PRODUCTS = Array.isArray(data) ? data : [];
  PRODUCTS.forEach((p, i) => {
    p._idx = i;
  });
  PRICES = PRODUCTS.map((p) => Number(p.priceBAM) || 0);
  MIN_PRICE = PRICES.length ? Math.min(...PRICES) : 0;
  MAX_PRICE = PRICES.length ? Math.max(...PRICES) : 0;
  slugMap = new Map(PRODUCTS.map((p) => [productSlug(p), p._idx]));
  state.min = MIN_PRICE;
  state.max = MAX_PRICE;
  boot();
}

/* ===================== Render helpers ===================== */
function heartBtn(active) {
  return `<button class="heart" aria-pressed="${active}" title="Sačuvaj u želje"><i class="bi bi-heart${
    active ? "-fill" : ""
  }"></i></button>`;
}
function card(p) {
  const name = displayName(p);
  const s = productSlug(p);
  const wished = wishSet.has(p._idx);
  const fb =
    "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=900&q=80";
  const imgSrc = cover(p) || fb;
  return `
      <article class="card reveal" role="listitem" data-idx="${
        p._idx
      }" data-slug="${s}" tabindex="0" aria-label="Detalji ${name}">
        ${heartBtn(wished)}
        <div class="thumb">
          <img loading="lazy" decoding="async"
              sizes="(min-width:1100px) 25vw, (min-width:700px) 32vw, 48vw"
              src="${imgSrc}" alt="${name}" referrerpolicy="no-referrer"
              onerror="this.onerror=null; this.src='${fb}';">
        </div>
        <div class="meta">
          <h3 class="title">${name}</h3>
          <div class="price">${KM(p.priceBAM)}</div>
          <a href="#watch-${s}" class="more"><i class="bi bi-box-arrow-up-right"></i> Detaljnije</a>
        </div>
      </article>`;
}
function popularCard(p) {
  const name = displayName(p);
  const s = productSlug(p);
  const fb =
    "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=900&q=80";
  const imgSrc = cover(p) || fb;
  return `
      <article class="card pop" role="listitem" data-idx="${
        p._idx
      }" data-slug="${s}" tabindex="0" aria-label="Detalji ${name}">
        <div class="thumb">
          <img loading="lazy" decoding="async" src="${imgSrc}" alt="${name}" referrerpolicy="no-referrer"
              onerror="this.onerror=null; this.src='${fb}';">
        </div>
        <div class="meta">
          <h3 class="title">${name}</h3>
          ${p.priceBAM ? `<div class="price">${KM(p.priceBAM)}</div>` : ""}
        </div>
      </article>`;
}
function renderGrid(items, { append = false } = {}) {
  const grid = $("#grid");
  if (!append) grid.innerHTML = "";

  const frag = document.createDocumentFragment();
  for (const p of items) {
    const wrap = document.createElement("div");
    wrap.innerHTML = card(p);
    frag.appendChild(wrap.firstElementChild);
  }
  grid.appendChild(frag);

  grid
    .querySelectorAll(".reveal:not(.in)")
    .forEach((el) => revealIO.observe(el));
}

/* ===================== GENERICKI INFINITE SCROLLER ===================== */
/**
 * @param {HTMLElement} wrap - element koji skrola (overflow-x)
 * @param {HTMLElement} track - child unutar wrapa koji sadrzi iteme
 * @param {Object} opts - { autoplay:boolean, pxPerSec:number, pauseAfter:number }
 */
function makeInfiniteScroller(wrap, track, opts) {
  const cfg = Object.assign(
    { autoplay: false, pxPerSec: 18, pauseAfter: 2200 },
    opts || {}
  );
  if (!wrap || !track) return { destroy() {}, recalc() {} };

  // Iskljuci eventualnu CSS animaciju na tracku (koristimo JS kontrolu).
  track.style.animation = "none";

  // Dupliraj sadrzaj radi “seamless” loop-a
  const initialHTML = track.innerHTML.trim();
  track.innerHTML = initialHTML + initialHTML;

  let half = 0; // sirina jedne "polovine" (originalni set)
  let interacting = false; // da li korisnik interaktuje
  let idleTimer = null;

  function recalcHalf() {
    half = track.scrollWidth / 2;
  }
  function clamp() {
    if (wrap.scrollLeft >= half) wrap.scrollLeft -= half;
    else if (wrap.scrollLeft < 0) wrap.scrollLeft += half;
  }
  function pause() {
    interacting = true;
  }
  function resumeDelayed() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      interacting = false;
    }, cfg.pauseAfter);
  }

  // Drag-to-scroll (desktop + mob)
  let isDown = false,
    startX = 0,
    startLeft = 0;
  const start = (x) => {
    isDown = true;
    startX = x;
    startLeft = wrap.scrollLeft;
    pause();
    track.classList.add("dragging");
  };
  const move = (x) => {
    if (!isDown) return;
    wrap.scrollLeft = startLeft - (x - startX);
    clamp();
  };
  const end = () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove("dragging");
    resumeDelayed();
  };

  track.addEventListener("mousedown", (e) => start(e.pageX));
  window.addEventListener("mousemove", (e) => move(e.pageX));
  window.addEventListener("mouseup", end);
  track.addEventListener("touchstart", (e) => start(e.touches[0].pageX), {
    passive: true,
  });
  track.addEventListener("touchmove", (e) => move(e.touches[0].pageX), {
    passive: true,
  });
  track.addEventListener("touchend", end);

  // wheel/hover/keys pauziraju autoplay
  ["wheel", "mouseenter", "keydown", "pointerdown"].forEach((evt) => {
    wrap.addEventListener(evt, pause, { passive: true });
  });
  ["mouseleave", "pointerup"].forEach((evt) => {
    wrap.addEventListener(evt, resumeDelayed, { passive: true });
  });

  // Clamp i na normalni scroll
  wrap.addEventListener(
    "scroll",
    () => {
      clamp();
      pause();
      resumeDelayed();
    },
    { passive: true }
  );

  // Recalc na resize i kad se slike ucitaju
  const ro = new ResizeObserver(recalcHalf);
  ro.observe(track);
  window.addEventListener("load", recalcHalf);
  window.addEventListener("resize", recalcHalf);

  // Postavi start (1px da izbjegnemo “tvrdi” pocetak)
  requestAnimationFrame(() => {
    recalcHalf();
    if (half > 0 && wrap.scrollLeft === 0) wrap.scrollLeft = 1;
  });

  // Autoplay (glatko, bez trzaja)
  let rafId = 0,
    prevTs = 0;
  function tick(ts) {
    rafId = requestAnimationFrame(tick);
    if (!cfg.autoplay || interacting || half <= 0) {
      prevTs = ts;
      return;
    }
    if (!prevTs) {
      prevTs = ts;
      return;
    }
    const dt = (ts - prevTs) / 1000; // s
    prevTs = ts;
    const dx = cfg.pxPerSec * dt;
    wrap.scrollLeft += dx;
    clamp();
  }
  rafId = requestAnimationFrame(tick);

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      // (eventovi nisu skinuti jer je ovo jednokratna inicijalizacija stranice)
    },
    recalc: recalcHalf,
  };
}

/* ===================== AUTO SCROLLER (za “Najpopularnije”) ===================== */

function makePingPongScroller(wrap, track, opts) {
  const cfg = Object.assign({ pxPerSec: 14, pauseAfter: 2400 }, opts || {});
  if (!wrap || !track) return { destroy() {} };

  // ako je sadrzaj preuzak — dupliciraj dok ne postane skrolabilan
  let safety = 0;
  while (track.scrollWidth <= wrap.clientWidth && safety < 2) {
    track.innerHTML += track.innerHTML; // dupliraj jednom/dvaput max
    safety++;
  }

  let max = 0,
    dir = 1,
    interacting = false,
    idleTimer = null;

  function recalc() {
    max = Math.max(0, track.scrollWidth - wrap.clientWidth);
    if (wrap.scrollLeft > max) wrap.scrollLeft = max;
  }
  const ro = new ResizeObserver(recalc);
  ro.observe(track);
  ro.observe(wrap);
  window.addEventListener("load", recalc);
  window.addEventListener("resize", recalc);

  function pause() {
    interacting = true;
  }
  function resumeDelayed() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      interacting = false;
    }, cfg.pauseAfter);
  }

  ["wheel", "mouseenter", "keydown", "pointerdown", "touchstart"].forEach(
    (evt) => {
      wrap.addEventListener(evt, pause, { passive: true });
    }
  );
  ["mouseleave", "pointerup", "touchend"].forEach((evt) => {
    wrap.addEventListener(evt, resumeDelayed, { passive: true });
  });
  wrap.addEventListener(
    "scroll",
    () => {
      pause();
      resumeDelayed();
    },
    { passive: true }
  );

  let rafId = 0,
    prevTs = 0;
  function tick(ts) {
    rafId = requestAnimationFrame(tick);
    if (interacting || max <= 0) {
      prevTs = ts;
      return;
    }
    if (!prevTs) {
      prevTs = ts;
      return;
    }
    const dt = (ts - prevTs) / 1000;
    prevTs = ts;
    let x = wrap.scrollLeft + cfg.pxPerSec * dt * dir;
    if (x <= 0) {
      x = 0;
      dir = 1;
    }
    if (x >= max) {
      x = max;
      dir = -1;
    }
    wrap.scrollLeft = x;
  }
  rafId = requestAnimationFrame(tick);
  return {
    destroy() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    },
  };
}

/* ===================== KUCNI SATOVI ===================== */
function renderHomeClocks() {
  const wrap = document.getElementById("kucni-satovi");
  if (!wrap) return;

  const track = wrap.querySelector(".hc-track");
  const prev = wrap.querySelector(".hc-prev");
  const next = wrap.querySelector(".hc-next");

  const home = PRODUCTS.filter((p) => p.type === "home").sort(
    (a, b) => Number(b.priceBAM || 0) - Number(a.priceBAM || 0)
  );

  if (!home.length) {
    wrap.style.display = "none";
    return;
  } else {
    wrap.style.display = "";
  }

  const fb =
    "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=900&q=80";
  const tpl = (p) => {
    const imgSrc = cover(p) || fb;
    const name = displayName(p) || p.title || "Kućni sat";
    const price = p.priceBAM != null && p.priceBAM !== "" ? KM(p.priceBAM) : "";
    const s = productSlug(p);
    return `
          <article class="hc-card" role="listitem" tabindex="0" aria-label="${name}"
             data-idx="${p._idx}" data-slug="${s}">

            <div class="thumb">
              <img loading="lazy" decoding="async" src="${imgSrc}" alt="${name}"
                   onerror="this.onerror=null; this.src='${fb}'">
            </div>
            <div class="meta">
              <h3 class="title">${name}</h3>
              ${price ? `<div class="price">${price}</div>` : ``}
              <a href="#watch-${s}" class="more"><i class="bi bi-box-arrow-up-right"></i> Detaljnije</a>
            </div>
          </article>`;
  };
  track.innerHTML = home.map(tpl).join(""); // SAMO JEDAN SET — bez dupliranja

  // strelice: korak ≈ širina jedne kartice + gap
  const getStep = () => {
    const card = track.querySelector(".hc-card");
    if (!card) return 220;
    const rect = card.getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(track).gap || "12");
    return Math.round(rect.width + gap);
  };
  const scrollByStep = (dir) => {
    track.scrollBy({ left: dir * getStep(), behavior: "smooth" });
  };
  prev?.addEventListener("click", () => scrollByStep(-1));
  next?.addEventListener("click", () => scrollByStep(1));

  //rucni swipe
}

/* ===================== Pager, Schema, Filtriranje ===================== */
function renderPager(total) {
  const shown = Math.min(total, state.perPage * state.page);
  if (shown >= total) {
    $("#pager").innerHTML = "";
    return;
  }
  $(
    "#pager"
  ).innerHTML = `<button id="loadMore" type="button" class="btn"><i class="bi bi-plus-circle"></i> Učitaj još (${shown}/${total})</button>`;
  $("#loadMore").onclick = () => {
    state.page++;
    apply();
  };
}
function renderSchema(list) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: list.map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: location.href.split("#")[0] + `#watch-${productSlug(p)}`,
      item: {
        "@type": "Product",
        name: displayName(p),
        brand: p.brand,
        description: p.desc || `${p.brand} ručni sat`,
        image: cover(p),
        offers: {
          "@type": "Offer",
          priceCurrency: "BAM",
          price: String(p.priceBAM),
          availability: "https://schema.org/InStoreOnly",
        },
      },
    })),
  };
  (document.getElementById("schema") || {}).textContent = JSON.stringify(data);
}

function inPrice(p) {
  return Number(p.priceBAM) >= state.min && Number(p.priceBAM) <= state.max;
}
function matchesQuery(p) {
  if (!state.q) return true;
  const q = state.q.toLowerCase();
  return [displayName(p), p.desc, p.movement, p.strap].some((x) =>
    String(x || "")
      .toLowerCase()
      .includes(q)
  );
}

function apply() {
  // ne prikazuj kucne satove u “Svi satovi”
  let list = PRODUCTS.filter((p) => p.type !== "home");

  if (state.gender) {
    list = list.filter(
      (p) =>
        p.gender === state.gender ||
        (state.gender === "Muški" && p.gender === "Unisex") ||
        (state.gender === "Ženski" && p.gender === "Unisex")
    );
  }
  if (state.brand) list = list.filter((p) => p.brand === state.brand);
  list = list.filter(inPrice).filter(matchesQuery);

  if (state.sort === "name_asc")
    list.sort((a, b) => displayName(a).localeCompare(displayName(b), "bs"));
  if (state.sort === "price_asc")
    list.sort((a, b) => Number(a.priceBAM) - Number(b.priceBAM));
  if (state.sort === "price_desc")
    list.sort((a, b) => Number(b.priceBAM) - Number(a.priceBAM));

  $("#count").textContent = list.length;
  const paged = list.slice(0, state.perPage * state.page);
  renderGrid(paged, { append: false });
  renderPager(list.length);
  renderSchema(list);
  saveToURL();
}

/* ===================== Modal (galerija + share) ===================== */
const modal = (function () {
  const el = document.createElement("div");
  el.className = "modal";
  el.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-label="Detalji artikla">
        <button class="close-x" type="button" title="Zatvori">✕</button>

        <div class="modal-img">
          <img alt="" referrerpolicy="no-referrer">
          <button class="nav prev" type="button" aria-label="Prethodna slika">‹</button>
          <button class="nav next" type="button" aria-label="Sljedeca slika">›</button>
          <div class="dots"></div>
        </div>
        <div class="modal-body">
          <h3></h3>
          <ul class="detail-list"></ul>
          <div style="margin-top:6px"><strong>Cijena:</strong> <span id="mPrice"></span></div>
          <p id="mDesc" style="margin-top:8px"></p>
          <div class="modal-actions">
            <button id="mShare" type="button" class="btn"><i class="bi bi-share"></i> Podijeli</button>
          </div>
        </div>
      </div>`;
  document.body.appendChild(el);

  const img = el.querySelector(".modal-img img");
  const title = el.querySelector(".modal-body h3");
  const details = el.querySelector(".detail-list");
  const mPrice = el.querySelector("#mPrice");
  const mDesc = el.querySelector("#mDesc");
  const btnPrev = el.querySelector(".modal-img .prev");
  const btnNext = el.querySelector(".modal-img .next");
  const dots = el.querySelector(".modal-img .dots");
  const shareBtn = el.querySelector("#mShare");

  let gall = [],
    idx = 0,
    currentProduct = null;

  function show(i) {
    if (!gall.length) return;
    idx = (i + gall.length) % gall.length;
    img.src = gall[idx];
    dots.innerHTML = gall
      .map(
        (_, k) =>
          `<span data-i="${k}" style="width:8px;height:8px;border-radius:999px;border:1px solid var(--line);background:${
            k === idx ? "#111" : "#fff"
          };display:inline-block"></span>`
      )
      .join("");
    const multi = gall.length > 1;
    btnPrev.style.display = btnNext.style.display = multi ? "block" : "none";
  }

  function open(p) {
    currentProduct = p;
    const name = displayName(p);
    const arr = imageArray(p);
    gall = (arr.length ? arr : p.img ? [p.img] : []).filter(Boolean);
    img.onerror = () => {
      img.onerror = null;
      img.src =
        "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=1200&q=85";
    };
    title.textContent = name;

    const isHome = p.type === "home";

    const dims =
      p.dimensions ||
      (p.width && p.height
        ? `${p.width}×${p.height}${p.dimUnit || " cm"}`
        : "");
    const power = p.power || p.powerType || p.movement || "";
    const style = p.style || p.faceStyle || "";
    const silent = p.silent || p.sweep || p.quiet ? "Tihi rad (sweep)" : "";

    const rows = isHome
      ? [
          ["Brend", p.brand],
          ["Model", p.title],
          ["Materijal", p.material || p.case || p.body],
          ["Dimenzije", dims],
          ["Napajanje", power],
          ["Stil cifera", style],
          ["Buka", silent],
        ]
      : [
          ["Brend", p.brand],
          ["Model", p.title],
          ["Spol", p.gender],
          ["Mehanizam", p.movement],
          ["Narukvica", p.strap],
          [
            "Vodootpornost",
            p.waterResistanceATM ? p.waterResistanceATM + " ATM" : "",
          ],
        ];

    const cleaned = rows.filter(([_, v]) => v && String(v).trim() !== "");
    details.innerHTML = cleaned
      .map(
        ([k, v]) =>
          `<li><span class="detail-key">${k}</span><span>${v}</span></li>`
      )
      .join("");

    mPrice.textContent = KM(p.priceBAM);
    mDesc.textContent = p.desc ? String(p.desc) : "";

    show(0);
    el.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function close() {
    el.classList.remove("open");
    document.body.style.overflow = "";
  }

  btnPrev.addEventListener("click", () => show(idx - 1));
  btnNext.addEventListener("click", () => show(idx + 1));
  dots.addEventListener("click", (e) => {
    const d = e.target.closest("[data-i]");
    if (d) show(+d.dataset.i);
  });

  // swipe (mob)
  let sx = 0;
  img.addEventListener(
    "touchstart",
    (e) => {
      sx = e.touches[0].clientX;
    },
    { passive: true }
  );
  img.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) {
        show(idx + (dx < 0 ? 1 : -1));
      }
    },
    { passive: true }
  );

  // Web Share API + fallback
  shareBtn.addEventListener("click", async () => {
    const url =
      location.href.split("#")[0] +
      (currentProduct ? `#watch-${slug(displayName(currentProduct))}` : "");
    const text = currentProduct ? displayName(currentProduct) : "Zlatna Kap";
    try {
      if (navigator.share) {
        await navigator.share({ title: text, text: `Pogledaj: ${text}`, url });
      } else {
        await navigator.clipboard.writeText(url);
        shareBtn.innerHTML = '<i class="bi bi-check2"></i> Kopirano';
        setTimeout(
          () => (shareBtn.innerHTML = '<i class="bi bi-share"></i> Podijeli'),
          1500
        );
        alert("Link kopiran u međuspremnik.");
      }
    } catch {}
  });

  el.addEventListener("click", (e) => {
    if (e.target === el || e.target.classList.contains("close-x")) {
      close();
      clearHash();
    }
  });
  window.addEventListener("keydown", (e) => {
    if (!el.classList.contains("open")) return;
    if (e.key === "Escape") {
      close();
      clearHash();
    }
    if (e.key === "ArrowRight") show(idx + 1);
    if (e.key === "ArrowLeft") show(idx - 1);
  });

  return { open, close, el };
})();

function openByIndex(idx) {
  const p = PRODUCTS.find((x) => x._idx === idx);
  if (p) modal.open(p);
}
function setHash(s) {
  history.replaceState(null, "", `#watch-${s}`);
}
function clearHash() {
  if (location.hash.startsWith("#watch-"))
    history.replaceState(null, "", location.pathname + location.search);
}

/* ===================== Klikovi (wishlist + modal) ===================== */

/* Tap/swipe guard – da se modal ne otvara kad korisnik swipe-a (radi i na iOS/Android) */
let tapGuard = { downX: 0, downY: 0, moved: false, lastMoveTs: 0 };

function startTapGuard(x, y) {
  tapGuard.downX = x || 0;
  tapGuard.downY = y || 0;
  tapGuard.moved = false;
  tapGuard.lastMoveTs = 0;
}
function moveTapGuard(x, y) {
  const dx = Math.abs((x || 0) - tapGuard.downX);
  const dy = Math.abs((y || 0) - tapGuard.downY);
  // prag malo veci radi prirodnog “flick” gesta
  if (dx > 10 || dy > 10) {
    tapGuard.moved = true;
    tapGuard.lastMoveTs = performance.now();
  }
}

// GLOBALNO — hvatamo i pointer i touch evente (za stariji iOS)
document.addEventListener(
  "pointerdown",
  (e) => startTapGuard(e.clientX, e.clientY),
  { passive: true }
);
document.addEventListener(
  "pointermove",
  (e) => moveTapGuard(e.clientX, e.clientY),
  { passive: true }
);
document.addEventListener(
  "touchstart",
  (e) => {
    const t = e.touches[0];
    startTapGuard(t?.clientX, t?.clientY);
  },
  { passive: true }
);
document.addEventListener(
  "touchmove",
  (e) => {
    const t = e.touches[0];
    moveTapGuard(t?.clientX, t?.clientY);
  },
  { passive: true }
);

document.addEventListener(
  "pointerup",
  (e) => {
    const sinceMove = performance.now() - (tapGuard.lastMoveTs || 0);
    if (tapGuard.moved && sinceMove < 350) return;

    // wishlist srce (ostaje isto)
    const heart = e.target.closest(".heart");
    if (heart) {
      const cardEl = heart.closest(".card");
      const idx = +cardEl.dataset.idx;
      if (wishSet.has(idx)) {
        wishSet.delete(idx);
      } else {
        wishSet.add(idx);
      }
      localStorage.setItem("wishlist", JSON.stringify([...wishSet]));
      heart.setAttribute("aria-pressed", String(wishSet.has(idx)));
      const icon = heart.querySelector("i");
      icon.className =
        "bi " + (wishSet.has(idx) ? "bi-heart-fill" : "bi-heart");
      e.stopPropagation();
      return;
    }

    // Otvori modal klikom na cijelu karticu (grid, kucni, popularni)
    const card =
      e.target.closest(".card:not(.pop)") || // “Svi satovi”
      e.target.closest(".hc-card") || // Kucni satovi
      e.target.closest(".card.pop"); // Najpopularniji

    if (card) {
      const idx = parseInt(card.dataset.idx, 10);
      const s = card.dataset.slug;
      setHash(s);
      openByIndex(idx);
      return;
    }

    //pusti swipe/scroll
  },
  { passive: false }
);

// Enter tipk 
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;

  // GRID: Enter na cijeloj kartici
  const gridCard = e.target.closest(".card:not(.pop)");
  if (gridCard) {
    const idx = +gridCard.dataset.idx;
    const s = gridCard.dataset.slug;
    setHash(s);
    openByIndex(idx);
    return;
  }

  // KUCNI: Enter na cijeloj kartici
  const homeCard = e.target.closest(".hc-card");
  if (homeCard) {
    const idx = +homeCard.dataset.idx;
    const s = homeCard.dataset.slug;
    setHash(s);
    openByIndex(idx);
    return;
  }

  // POPULARNI: Enter na cijeloj kartici
  const popularCardEl = e.target.closest(".card.pop");
  if (popularCardEl) {
    const idx = +popularCardEl.dataset.idx;
    const s = popularCardEl.dataset.slug;
    setHash(s);
    openByIndex(idx);
    return;
  }
});

/* Kucni satovi: otvori modal na klik “Detaljnije” */
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".hc-card .more");
  if (!btn) return;
  const card = btn.closest(".hc-card");
  const idx = +card.dataset.idx;
  const s = card.dataset.slug;
  setHash(s);
  openByIndex(idx);
});

window.addEventListener("hashchange", () => {
  const m = location.hash.match(/^#watch-(.+)$/);
  if (m) {
    const idx = slugMap.get(m[1]);
    if (typeof idx === "number") openByIndex(idx);
  } else {
    modal.close();
  }
});

/* ===================== URL state ===================== */
function saveToURL() {
  const params = new URLSearchParams();
  if (state.gender) params.set("gender", state.gender);
  if (state.brand) params.set("brand", state.brand);
  if (state.q) params.set("q", state.q);
  if (state.min !== MIN_PRICE) params.set("min", state.min);
  if (state.max !== MAX_PRICE) params.set("max", state.max);
  if (state.sort !== "name_asc") params.set("sort", state.sort);
  history.replaceState(
    null,
    "",
    location.pathname +
      (params.toString() ? "?" + params.toString() : "") +
      location.hash
  );
}
function loadFromURL() {
  const u = new URL(location.href);
  const params = u.searchParams;
  state.gender = params.get("gender") || "";
  state.brand = params.get("brand") || "";
  state.q = params.get("q") || "";
  state.min = +(params.get("min") || MIN_PRICE);
  state.max = +(params.get("max") || MAX_PRICE);
  state.sort = params.get("sort") || state.sort;

  $("#genderSelect").value = state.gender;
  $("#brandSelect").value = state.brand;
  $("#q").value = state.q;
  $("#minRange").value = state.min;
  $("#maxRange").value = state.max;
  $("#minVal").textContent = state.min;
  $("#maxVal").textContent = state.max;

  const btn = $("#priceSortBtn");
  const dir =
    state.sort === "price_desc"
      ? "desc"
      : state.sort === "price_asc"
      ? "asc"
      : "asc";
  btn.dataset.dir = dir;
  btn.innerHTML = `<i class="bi bi-arrow-down-up"></i> Cijena ${
    dir === "asc" ? "↑" : "↓"
  }`;
}

/* ===================== Wire UI ===================== */
function wire() {
  $("#toggleFilters").addEventListener("click", () => {
    const panel = $("#filtersPanel");
    const expanded =
      $("#toggleFilters").getAttribute("aria-expanded") === "true";
    if (expanded) panel.setAttribute("hidden", "");
    else panel.removeAttribute("hidden");
    $("#toggleFilters").setAttribute("aria-expanded", String(!expanded));
  });

  $("#priceSortBtn").addEventListener("click", () => {
    const btn = $("#priceSortBtn");
    const newDir = btn.dataset.dir === "asc" ? "desc" : "asc";
    btn.dataset.dir = newDir;
    btn.innerHTML = `<i class="bi bi-arrow-down-up"></i> Cijena ${
      newDir === "asc" ? "↑" : "↓"
    }`;
    state.sort = newDir === "asc" ? "price_asc" : "price_desc";
    state.page = 1;
    apply();
  });

  $("#genderSelect").addEventListener("change", (e) => {
    state.gender = e.target.value;
    state.page = 1;
    apply();
  });
  $("#brandSelect").addEventListener("change", (e) => {
    state.brand = e.target.value;
    state.page = 1;
    apply();
  });
  $("#perPage").addEventListener("change", (e) => {
    state.perPage = parseInt(e.target.value, 10);
    state.page = 1;
    apply();
  });
  $("#q").addEventListener("input", (e) => {
    state.q = e.target.value.trim();
    state.page = 1;
    apply();
  });

  $("#minRange").addEventListener("input", (e) => {
    const v = +e.target.value;
    state.min = Math.min(v, state.max);
    $("#minVal").textContent = state.min;
    state.page = 1;
    apply();
  });
  $("#maxRange").addEventListener("input", (e) => {
    const v = +e.target.value;
    state.max = Math.max(v, state.min);
    $("#maxVal").textContent = state.max;
    state.page = 1;
    apply();
  });

  $("#clearFilters").addEventListener("click", () => {
    state.gender = "";
    state.brand = "";
    state.page = 1;
    state.perPage = 12;
    state.q = "";
    state.min = MIN_PRICE;
    state.max = MAX_PRICE;
    state.sort = "name_asc";
    $("#genderSelect").value = "";
    $("#brandSelect").value = "";
    $("#perPage").value = "12";
    $("#q").value = "";
    $("#minRange").value = MIN_PRICE;
    $("#maxRange").value = MAX_PRICE;
    $("#minVal").textContent = MIN_PRICE;
    $("#maxVal").textContent = MAX_PRICE;
    const btn = $("#priceSortBtn");
    btn.dataset.dir = "asc";
    btn.innerHTML = `<i class="bi bi-arrow-down-up"></i> Cijena ↑`;
    apply();
  });
}

/* ===================== Boot ===================== */
function populateBrandSelect() {
  $("#brandSelect").innerHTML =
    `<option value="">Svi brendovi</option>` +
    [...new Set(PRODUCTS.map((p) => p.brand))]
      .sort()
      .map((b) => `<option>${b}</option>`)
      .join("");
  $("#minRange").min = MIN_PRICE;
  $("#minRange").max = MAX_PRICE;
  $("#minRange").value = MIN_PRICE;
  $("#maxRange").min = MIN_PRICE;
  $("#maxRange").max = MAX_PRICE;
  $("#maxRange").value = MAX_PRICE;
  $("#minVal").textContent = MIN_PRICE;
  $("#maxVal").textContent = MAX_PRICE;
}

function boot() {
  populateBrandSelect();
  loadFromURL();
  apply();
  initAdHero();

  renderHomeClocks();
  wire();
  // otvori modal direktno ako je hash prisutan
  const m = location.hash.match(/^#watch-(.+)$/);
  if (m) {
    const idx = slugMap.get(m[1]);
    if (typeof idx === "number") openByIndex(idx);
  }
}

/* ===================== Fetch podataka ===================== */
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("grid");
  if (grid)
    grid.innerHTML =
      '<div style="padding:12px;color:#666">Učitavam proizvode…</div>';
  fetch("/api/products.php?v=2025-09-25", { cache: "no-store" })
    .then((r) => r.json())
    .then((j) => {
      const arr = Array.isArray(j)
        ? j
        : j?.data || j?.items || j?.products || [];
      setupData(arr);
    })
    .catch(() => setupData([]));
});

/* ===================== REKLAME ===================== */
function mapAdsPayload(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === "string")
        return { src: item, href: "", alt: "Reklama" };
      return {
        src: item.src || item.url || "",
        href: item.href || item.link || "",
        alt: item.alt || "Reklama",
      };
    })
    .filter((x) => x.src);
}

function preload(src) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = img.onerror = () => res();
    img.src = src;
  });
}

async function initAdHero() {
  const wrap = document.getElementById("reklame");
  if (!wrap) return;
  const track = wrap.querySelector(".ad-track");
  const dots = wrap.querySelector(".ad-dots");
  const prevB = wrap.querySelector(".ad-prev");
  const nextB = wrap.querySelector(".ad-next");

  // 1) fetch sa API-ja
  let ads = [];
  try {
    const r = await fetch("/api/ads.php?v=" + Date.now(), {
      cache: "no-store",
    });
    const j = await r.json();
    ads = Array.isArray(j)
      ? j
          .map((x) => ({
            src: x.src || x.url || "",
            href: x.href || x.link || "",
            alt: x.alt || "Reklama",
          }))
          .filter((a) => a.src)
      : [];
  } catch (e) {
    ads = [];
  }

  // Ako nema reklama — sakrij sekciju i izađi (nema defaultnih slika)
  if (!ads.length) {
    wrap.style.display = "none";
    return;
  } else {
    wrap.style.display = "";
  }

  // 2) render
  track.innerHTML = ads
    .map(
      (a, i) => `
      <a class="ad-slide${i === 0 ? " is-active" : ""}" ${
        a.href ? `href="${a.href}" target="_blank" rel="noopener"` : ""
      } aria-label="${a.alt || "Reklama"}">
        <img src="${a.src}" alt="${
        a.alt || "Reklama"
      }" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
      </a>
    `
    )
    .join("");

  dots.innerHTML = ads
    .map(
      (_, i) =>
        `<button type="button" role="tab" aria-selected="${
          i === 0 ? "true" : "false"
        }" aria-label="Slika ${i + 1}"></button>`
    )
    .join("");

  const slides = Array.from(track.querySelectorAll(".ad-slide"));
  const dotBtns = Array.from(dots.querySelectorAll("button"));

  // 3) pre-load
  for (const a of ads) {
    const img = new Image();
    img.src = a.src;
  }

  // 4) rotacija
  let idx = 0,
    timer = 0,
    paused = false;
  const DURATION = 5000;

  function show(n) {
    idx = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === idx));
    dotBtns.forEach((b, k) =>
      b.setAttribute("aria-selected", k === idx ? "true" : "false")
    );
  }
  function next() {
    show(idx + 1);
  }
  function prev() {
    show(idx - 1);
  }
  function play() {
    stop();
    timer = window.setInterval(() => {
      if (!paused) next();
    }, DURATION);
  }
  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = 0;
    }
  }

  dots.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const i = dotBtns.indexOf(b);
    if (i >= 0) {
      show(i);
      play();
    }
  });
  prevB?.addEventListener("click", () => {
    prev();
    play();
  });
  nextB?.addEventListener("click", () => {
    next();
    play();
  });

  wrap.addEventListener("mouseenter", () => {
    paused = true;
  });
  wrap.addEventListener("mouseleave", () => {
    paused = false;
  });
  wrap.addEventListener("focusin", () => {
    paused = true;
  });
  wrap.addEventListener("focusout", () => {
    paused = false;
  });

  let sx = 0;
  wrap.addEventListener(
    "touchstart",
    (e) => {
      sx = e.touches[0].clientX;
    },
    { passive: true }
  );
  wrap.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) {
        (dx < 0 ? next : prev)();
        play();
      }
    },
    { passive: true }
  );

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      next();
      play();
    }
    if (e.key === "ArrowLeft") {
      prev();
      play();
    }
  });

  show(0);
  play();
}

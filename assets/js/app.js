/* Portfolio: reads assets/content/*.js and draws the page. Edit content there, not here. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const TEXT = {
    ar: { work: "الأعمال", about: "عني", contact: "تواصل", skip: "انتقل للأعمال", open: "افتح المشروع", close: "إغلاق", back: "الصورة السابقة", fwd: "الصورة التالية", prev: "المشروع السابق", next: "المشروع التالي",
      picks: "مختارة", arch: "عمارة", film: "فيديو", ads: "إعلانات", photos: "صور", video: "فيديو", cut: "حرّك خط القطع بين الرسم والصورة", other: "English", otherShort: "EN" },
    en: { work: "Work", about: "About", contact: "Contact", skip: "Skip to work", open: "Open project", close: "Close", back: "Previous picture", fwd: "Next picture", prev: "Previous project", next: "Next project",
      picks: "Selected", arch: "Architecture", film: "Film", ads: "Ad design", photos: "photos", video: "Video", cut: "Move the section line between drawing and picture", other: "العربية", otherShort: "ع" },
  };
  let lang = "ar";
  try { lang = localStorage.getItem("lang") || "ar"; } catch (_) {}
  if (!TEXT[lang]) lang = "ar";
  const t = (k) => TEXT[lang][k];
  const L = (v) => (v && typeof v === "object" ? v[lang] ?? v.ar ?? v.en ?? "" : v ?? "");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  /* ---------- content ---------- */
  const P = window.PROFILE, SIZES = window.SIZES || {};
  const FILE = /\.(mp4|webm|mov|m4v)(\?.*)?$/i, HOSTED = /youtu\.?be|vimeo\.com|drive\.google\.com/i;
  const projects = [];
  for (const [world, W] of [["marketing", window.MARKETING], ["architecture", window.ARCHITECTURE]]) {
    const path = (f) => (/^(https?:|\/|assets\/)/.test(f) ? f : `assets/media/${world}/${f}`);
    for (const p of W.projects) {
      if (p.hidden) continue;
      const media = (p.media || []).map((m) => (typeof m === "string" ? { file: m } : m)).filter((m) => m.file).map((m) => {
        const isVideo = FILE.test(m.file) || HOSTED.test(m.file);
        const poster = m.poster || (FILE.test(m.file) ? m.file.replace(FILE, ".jpg") : isVideo ? "" : m.file);
        return { caption: m.caption, src: path(m.file), isVideo, hosted: HOSTED.test(m.file), poster: poster && path(poster) };
      });
      if (!media.length) { console.warn(`[portfolio] "${p.id}" has no media`); continue; }
      if (projects.some((x) => x.id === p.id)) console.warn(`[portfolio] duplicate id "${p.id}"`);
      if (!W.categories[p.category]) console.warn(`[portfolio] "${p.id}": unknown category "${p.category}"`);
      projects.push({ ...p, world, media, kind: W.categories[p.category] || p.category, cover: p.cover ? path(p.cover) : media[0].poster });
    }
  }
  const ratio = (src) => SIZES[src.replace("assets/media/", "")];
  // architecture and film lead; the rest follow in file order
  const picks = projects.filter((p) => p.featured);
  const mixed = [];
  { const a = picks.filter((p) => p.world === "architecture"), m = picks.filter((p) => p.world === "marketing");
    while (a.length || m.length) { if (a.length) mixed.push(a.shift()); if (m.length) mixed.push(m.shift()); } }
  const hasVideo = (p) => p.media.some((m) => m.isVideo);
  const SETS = {
    picks: mixed,
    arch: projects.filter((p) => p.world === "architecture"),
    film: projects.filter(hasVideo),
    ads: projects.filter((p) => p.world === "marketing" && !hasVideo(p)),
  };
  let set = "picks";

  /* ---------- work ---------- */
  const sheet = $("#sheet");
  const arrive = new IntersectionObserver((list) => {
    let n = 0;
    for (const e of list) if (e.isIntersecting) { e.target.style.setProperty("--d", n++ * 0.09 + "s"); e.target.classList.add("is-in"); arrive.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px" });
  sheet.classList.add("will-print");

  function kindOf(p) {
    const n = p.media.length;
    return L(p.kind) + (n > 1 && !p.media[0].isVideo ? `، ${n} ${t("photos")}` : p.media[0].isVideo ? `، ${t("video")}` : "");
  }
  function drawSheet() {
    sheet.innerHTML = SETS[set].map((p) => {
      const film = p.media[0].isVideo && !p.media[0].hosted ? p.media[0].src : "";
      const kind = lang === "en" ? kindOf(p).replace("،", ",") : kindOf(p);
      return `<button type="button" class="tile" data-id="${esc(p.id)}" style="--r:${ratio(p.cover) || 1.5}">
        <span class="tile__pic"><span class="tile__in">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy" decoding="async">` : ""}${film ? `<video muted loop playsinline preload="none" data-src="${esc(film)}"></video>` : ""}</span></span>
        <span class="tile__name">${esc(L(p.title))}</span><span class="tile__kind">${esc(kind)}</span></button>`;
    }).join("");
    for (const tile of $$(".tile", sheet)) {
      arrive.observe(tile);
      const pic = $("img", tile), v = $("video", tile);
      if (pic && !ratio(pic.getAttribute("src"))) pic.addEventListener("load", () => tile.style.setProperty("--r", (pic.naturalWidth / pic.naturalHeight).toFixed(3)), { once: true });
      if (v && canHover && !still) {
        tile.addEventListener("pointerenter", () => { if (!v.src) v.src = v.dataset.src; v.play().then(() => tile.classList.add("is-playing")).catch(() => {}); });
        tile.addEventListener("pointerleave", () => { v.pause(); tile.classList.remove("is-playing"); });
      }
    }
    $("#filters").innerHTML = Object.keys(SETS).map((k) => `<button type="button" data-set="${k}" aria-pressed="${k === set}">${t(k)}<sup>${SETS[k].length}</sup></button>`).join("");
  }
  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.dataset.set === set) return;
    set = b.dataset.set;
    drawSheet();
    $(`[data-set=${set}]`).focus({ preventScroll: true });
  });
  sheet.addEventListener("click", (e) => { const b = e.target.closest(".tile"); if (b) go(b.dataset.id); });

  /* ---------- viewer ---------- */
  const viewer = $("#viewer"), reel = $("#vReel");
  let current = null, list = [], pushed = false;
  const find = (id) => projects.find((p) => p.id === id);
  const address = (p) => `#/${p.world}/${p.id}`;

  function embed(src) {
    let m;
    if ((m = src.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/))) return `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&playsinline=1`;
    if ((m = src.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return `https://player.vimeo.com/video/${m[1]}`;
    if ((m = src.match(/\/d\/([\w-]+)|[?&]id=([\w-]+)/))) return `https://drive.google.com/file/d/${m[1] || m[2]}/preview`;
    return src;
  }
  function fill(p) {
    current = p;
    list = SETS[set].includes(p) ? SETS[set] : SETS[p.world === "architecture" ? "arch" : hasVideo(p) ? "film" : "ads"];
    const start = set === "film" ? Math.max(0, p.media.findIndex((m) => m.isVideo)) : 0;
    reel.innerHTML = p.media.map((m) => `<div class="slide">${
      m.hosted ? `<iframe src="${esc(embed(m.src))}" title="${esc(L(p.title))}" allow="fullscreen; autoplay; encrypted-media" allowfullscreen loading="lazy"></iframe>`
      : m.isVideo ? `<video src="${esc(m.src)}" poster="${esc(m.poster)}" controls loop playsinline preload="none"></video>`
      : `<img src="${esc(m.src)}" alt="${esc(L(m.caption) || L(p.title))}" decoding="async">`}</div>`).join("");
    $("#vTitle").textContent = L(p.title);
    $("#vDesc").textContent = L(p.description);
    $(".viewer__info").scrollTop = 0;
    const i = list.indexOf(p);
    $("#vPrev").disabled = i < 1;
    $("#vNext").disabled = i > list.length - 2;
    shown = -1;
    reel.scrollTo({ left: slideX(start), behavior: "instant" });
    settle(start);
  }
  let shown = -1;
  const slideX = (i) => (document.dir === "rtl" ? -1 : 1) * i * reel.clientWidth;
  function settle(i) {
    if (i === shown || !current) return;
    shown = i;
    const n = current.media.length;
    $("#vCount").textContent = `${i + 1} / ${n}`;
    $("#vPics").hidden = n < 2;
    $("#vBack").disabled = i === 0;
    $("#vFwd").disabled = i === n - 1;
    $("#vCaption").textContent = L(current.media[i].caption);
    $$("video", reel).forEach((v) => v.pause());
    const v = $("video", reel.children[i]);
    if (v) v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  }
  reel.addEventListener("scroll", () => { const i = Math.round(Math.abs(reel.scrollLeft) / reel.clientWidth); if (current?.media[i]) settle(i); }, { passive: true });
  addEventListener("resize", () => viewer.open && reel.scrollTo({ left: slideX(shown), behavior: "instant" }));

  // the thumbnail grows into the viewer where the browser supports it
  function morph(change, from, to) {
    if (!document.startViewTransition || still) return change();
    if (from) from.style.viewTransitionName = "shot";
    const vt = document.startViewTransition(() => { if (from) from.style.viewTransitionName = ""; change(); const el = to?.(); if (el) el.style.viewTransitionName = "shot"; });
    vt.ready.catch(() => {});
    vt.finished.catch(() => {}).finally(() => { const el = to?.(); if (el) el.style.viewTransitionName = ""; });
  }
  const shot = () => reel.children[Math.max(0, shown)]?.firstElementChild;
  const thumb = () => current && $(`.tile[data-id="${CSS.escape(current.id)}"] .tile__pic`);
  function go(id) {
    const p = find(id);
    if (!p) return;
    if (viewer.open) { history.replaceState(history.state, "", address(p)); return fill(p); }
    history.pushState({ viewer: 1 }, "", address(p)); pushed = true;
    show(p);
  }
  function show(p) {
    const from = $(`.tile[data-id="${CSS.escape(p.id)}"] .tile__pic`);
    morph(() => { viewer.showModal(); fill(p); }, from, shot);
  }
  function hide() {
    if (!viewer.open) return;
    const back = thumb();
    morph(() => { viewer.close(); reel.innerHTML = ""; }, shot(), () => back);
    back?.closest(".tile")?.focus({ preventScroll: true });
  }
  function leave() { if (pushed) history.back(); else { history.replaceState(null, "", "#/"); hide(); } }
  $("#vClose").addEventListener("click", leave);
  viewer.addEventListener("cancel", (e) => { e.preventDefault(); leave(); });
  const step = (d) => { const p = list[list.indexOf(current) + d]; if (p) go(p.id); };
  $("#vPrev").addEventListener("click", () => step(-1));
  $("#vNext").addEventListener("click", () => step(1));
  const turn = (d) => reel.scrollTo({ left: slideX(Math.max(0, Math.min(current.media.length - 1, shown + d))), behavior: still ? "instant" : "smooth" });
  $("#vBack").addEventListener("click", () => turn(-1));
  $("#vFwd").addEventListener("click", () => turn(1));
  viewer.addEventListener("keydown", (e) => {
    if (!/^Arrow(Left|Right)$/.test(e.key) || e.target.closest("video")) return;
    e.preventDefault();
    const d = (e.key === "ArrowRight") === (document.dir === "ltr") ? 1 : -1;
    turn(d);
  });

  /* ---------- addresses: #/architecture, #/marketing, #/world/project ---------- */
  function route() {
    const [, world, id] = location.hash.match(/^#\/(marketing|architecture)(?:\/([\w-]+))?/) || [];
    const p = id && find(id);
    if (p) { if (!viewer.open) show(p); else if (p !== current) fill(p); return; }
    pushed = false;
    hide();
    if (world && !id) {
      set = world === "architecture" ? "arch" : "film";
      drawSheet();
      $("#work").scrollIntoView();
    }
  }
  addEventListener("popstate", route);
  $(".top__name").addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: 0 }); });

  /* ---------- page text ---------- */
  const stage = window.createStage({ stage: $("#stage"), img: $("#stageImg"), canvas: $("#stageCanvas"), range: $("#cutRange"), scenes: P.hero, rtl: lang === "ar" });
  function drawScenes() {
    const i = Math.max(0, stage.index);
    $("#scenes").innerHTML = P.hero.map((s, k) => `<button type="button" data-k="${k}" aria-pressed="${k === i}">${esc(L(s.label))}</button>`).join("");
    const p = find(P.hero[i].project);
    $("#sceneOpen").hidden = !p;
    if (p) $("#sceneOpen").href = address(p);
    $("#stageImg").alt = L(P.hero[i].label);
  }
  $("#scenes").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    stage.show(+b.dataset.k); drawScenes();
    $(`#scenes [data-k="${b.dataset.k}"]`).focus({ preventScroll: true });
  });
  $("#sceneOpen").addEventListener("click", (e) => { e.preventDefault(); go(P.hero[stage.index].project); });

  function drawText() {
    document.documentElement.lang = lang;
    document.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = `${L(P.name)} | ${L(P.role)}`;
    $$("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
    $$("[data-p]").forEach((el) => (el.textContent = L(P[el.dataset.p])));
    $("#lang").textContent = t("otherShort");
    $("#lang").setAttribute("aria-label", t("other"));
    $("#vBack").setAttribute("aria-label", t("back"));
    $("#vFwd").setAttribute("aria-label", t("fwd"));
    $("#cutRange").setAttribute("aria-label", t("cut"));
    $("#facts").innerHTML = P.facts.map((f) => `<div><dt>${esc(L(f.title))}</dt><dd>${esc(L(f.text))}</dd></div>`).join("");
    $("#contactTitle").textContent = L(P.contact.title);
    $("#contactNote").textContent = L(P.contact.note);
    $("#links").innerHTML = Object.entries(P.social).filter(([, u]) => u).map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener" dir="ltr">${esc(n)}</a>`).join("");
    drawSheet();
    drawScenes();
  }
  $("#lang").addEventListener("click", () => {
    lang = lang === "ar" ? "en" : "ar";
    try { localStorage.setItem("lang", lang); } catch (_) {}
    drawText();
    stage.setDirection(lang === "ar");
  });

  drawText();
  stage.show(0); drawScenes();
  route();
})();

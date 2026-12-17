/* emogj — onlinewebone.com · Nico Raider (Webmaster NSO) */
(() => {
  "use strict";

  // ---- Configurazione --------------------------------------------------
  const PER_PAGE = 36; // 6 x 6
  const REFRESH_MS = 5000;              // solo in modalità server Node
  const GITHUB_REPO = "zunzenzan/emogj-site"; // per i link CDN
  const CDN = `https://cdn.jsdelivr.net/gh/${GITHUB_REPO}@main/emogj/`;
  const RAW = `https://raw.githubusercontent.com/${GITHUB_REPO}/main/emogj/`;

  // ---- Stato -----------------------------------------------------------
  let all = [], view = [], page = 1, query = "", type = "all";
  let signature = "", liveServer = false, modalIndex = -1;

  const $ = (id) => document.getElementById(id);
  const grid = $("galleryGrid"), empty = $("emptyState"), modal = $("modal");

  // ---- Utilità ---------------------------------------------------------
  const ext = (f) => f.split(".").pop().toLowerCase();
  const pretty = (n) => n.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  const absUrl = (e) => CDN + encodeURIComponent(e.file);
  const rawUrl = (e) => RAW + encodeURIComponent(e.file);
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2000);
  }

  async function copy(text, okMsg = "Link copiato! ✨") {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = Object.assign(document.createElement("textarea"), { value: text });
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.append(ta); ta.select();
      document.execCommand("copy"); ta.remove();
    }
    toast(okMsg);
  }

  // Download vero: scarica il file come blob, così funziona anche con link cross-origin (CDN/GitHub)
  async function download(e) {
    toast("Download in corso…");
    try {
      const res = await fetch(e.url);
      if (!res.ok) throw new Error(res.status);
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement("a"), { href, download: e.file });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 4000);
      toast("Scaricata! ⬇");
    } catch {
      window.open(e.url, "_blank"); // fallback
    }
  }

  // ---- Dati ------------------------------------------------------------
  // 1) prova il server Node (/api/emoji), 2) altrimenti emoji.json (GitHub Pages / statico)
  async function load() {
    let data, upd;
    try {
      const r = await fetch("api/emoji", { cache: "no-store" });
      if (!r.ok || !(r.headers.get("content-type") || "").includes("json")) throw 0;
      data = await r.json(); liveServer = true;
    } catch {
      const r = await fetch("emoji.json", { cache: "no-store" });
      const j = await r.json(); liveServer = false;
      data = Array.isArray(j) ? j : j.emoji; upd = j.updatedAt;
      data = data.map((e) => ({ ...e, url: e.url || "emogj/" + encodeURIComponent(e.file) }));
    }
    const sig = data.map((e) => e.file + e.addedAt).join("|");
    if (sig === signature) return;
    signature = sig;
    all = data.map((e) => ({ ...e, label: pretty(e.name), ext: ext(e.file) }));
    $("countBadge").textContent = `${all.length} emoji`;
    const last = upd || Math.max(...all.map((e) => e.addedAt || 0));
    if (last > 0) $("lastUpdate").textContent = new Date(last).toLocaleDateString("it-IT",
      { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    apply(false);
  }

  // ---- Filtri ----------------------------------------------------------
  function apply(resetPage = true) {
    const q = query.toLowerCase();
    view = all.filter((e) => {
      if (type === "gif" && e.ext !== "gif") return false;
      if (type === "static" && e.ext === "gif") return false;
      return !q || e.label.toLowerCase().includes(q);
    });
    if (resetPage) page = 1;
    page = Math.min(page, Math.max(1, Math.ceil(view.length / PER_PAGE)));
    render();
  }

  // ---- Render ----------------------------------------------------------
  function render() {
    $("resultCount").textContent = view.length;
    empty.hidden = view.length > 0;
    const start = (page - 1) * PER_PAGE;
    const slice = view.slice(start, start + PER_PAGE);

    grid.innerHTML = slice.map((e, i) => `
      <article class="sticker" style="animation-delay:${Math.min(i, 14) * 0.02}s" data-i="${start + i}">
        <button class="sticker-media" data-act="open" aria-label="Anteprima ${esc(e.label)}">
          <img src="${esc(e.url)}" alt="${esc(e.label)}" loading="lazy" decoding="async">
          <span class="tag">${e.ext}</span>
        </button>
        <p class="sticker-name" title="${esc(e.label)}">${esc(e.label)}</p>
        <div class="sticker-actions">
          <button class="btn btn-download" data-act="dl" title="Scarica">⬇ Scarica</button>
          <button class="btn btn-copy" data-act="copy" title="Copia link">🔗</button>
        </div>
      </article>`).join("");

    paginate();
  }

  function paginate() {
    const pages = Math.ceil(view.length / PER_PAGE);
    const nums = [];
    for (let p = 1; p <= pages; p++) {
      if (p === 1 || p === pages || Math.abs(p - page) <= 2) nums.push(p);
      else if (nums[nums.length - 1] !== "…") nums.push("…");
    }
    const html = pages <= 1 ? "" :
      `<button class="page-btn" data-p="${page - 1}" ${page === 1 ? "disabled" : ""} aria-label="Precedente">‹</button>` +
      nums.map((n) => n === "…" ? `<span class="page-dots">…</span>` :
        `<button class="page-btn ${n === page ? "active" : ""}" data-p="${n}">${n}</button>`).join("") +
      `<button class="page-btn" data-p="${page + 1}" ${page === pages ? "disabled" : ""} aria-label="Successiva">›</button>`;
    $("paginationTop").innerHTML = $("paginationBottom").innerHTML = html;
  }

  function goTo(p) {
    page = p; render();
    $("gallerySection").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---- Modale ----------------------------------------------------------
  function openModal(i) {
    if (!view.length) return;
    modalIndex = (i + view.length) % view.length;
    const e = view[modalIndex];
    $("modalImg").src = e.url;
    $("modalImg").alt = e.label;
    $("modalTitle").textContent = e.label;
    $("modalMeta").textContent = `${e.file} · ${e.ext.toUpperCase()}${e.size ? " · " + (e.size / 1024).toFixed(0) + " KB" : ""}`;
    $("modalUrl").value = absUrl(e);
    $("modalRaw").value = rawUrl(e);
    $("modalCode").textContent = `<img src="${absUrl(e)}" alt="${e.label}" width="64" height="64">`;
    if (!modal.open) modal.showModal();
    history.replaceState(null, "", "#" + encodeURIComponent(e.file));
  }
  function closeModal() { modal.close(); }
  modal.addEventListener("close", () => history.replaceState(null, "", location.pathname + location.search));

  // ---- Eventi ----------------------------------------------------------
  grid.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-act]");
    if (!btn) return;
    const i = +btn.closest(".sticker").dataset.i;
    const e = view[i];
    if (btn.dataset.act === "open") openModal(i);
    if (btn.dataset.act === "dl") download(e);
    if (btn.dataset.act === "copy") copy(absUrl(e));
  });

  document.addEventListener("click", (ev) => {
    const p = ev.target.closest(".page-btn");
    if (p && !p.disabled) goTo(+p.dataset.p);
  });

  let debounce;
  $("search").addEventListener("input", (ev) => {
    clearTimeout(debounce);
    debounce = setTimeout(() => { query = ev.target.value.trim(); apply(); }, 120);
  });

  document.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
    if (c.dataset.type === "random") return openModal(Math.floor(Math.random() * view.length));
    document.querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x === c));
    type = c.dataset.type; apply();
  }));

  $("modalClose").onclick = closeModal;
  $("modalPrev").onclick = () => openModal(modalIndex - 1);
  $("modalNext").onclick = () => openModal(modalIndex + 1);
  $("modalDownload").onclick = () => download(view[modalIndex]);
  $("modalCopy").onclick = () => copy($("modalUrl").value);
  $("modalCopyHtml").onclick = () => copy($("modalCode").textContent, "Codice HTML copiato! ✅");
  document.querySelectorAll(".cdn-field input").forEach((i) => i.onfocus = () => i.select());
  document.querySelectorAll("[data-copy]").forEach((b) => b.onclick = (ev) => { ev.preventDefault(); copy($(b.dataset.copy).value); });
  modal.addEventListener("click", (ev) => { if (ev.target === modal) closeModal(); });

  document.addEventListener("keydown", (ev) => {
    if (modal.open) {
      if (ev.key === "ArrowLeft") openModal(modalIndex - 1);
      if (ev.key === "ArrowRight") openModal(modalIndex + 1);
      if (ev.key.toLowerCase() === "d") download(view[modalIndex]);
      return;
    }
    if (ev.key === "/" && document.activeElement !== $("search")) {
      ev.preventDefault(); $("search").focus();
    }
  });

  // ---- Avvio -----------------------------------------------------------
  $("year").textContent = new Date().getFullYear();
  load().then(() => {
    // apre direttamente un'emoji se il link contiene #nomefile
    const h = decodeURIComponent(location.hash.slice(1));
    if (h) { const i = view.findIndex((e) => e.file === h); if (i >= 0) openModal(i); }
    if (liveServer) setInterval(load, REFRESH_MS);
  }).catch((err) => {
    console.error("Impossibile caricare le emoji", err);
    empty.hidden = false;
    empty.querySelector("h2").textContent = "Errore nel caricamento";
  });
})();

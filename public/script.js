const grid = document.getElementById("galleryGrid");
const emptyState = document.getElementById("emptyState");
const toast = document.getElementById("toast");
const paginationTop = document.getElementById("paginationTop");
const paginationBottom = document.getElementById("paginationBottom");

const ITEMS_PER_PAGE = 75; // griglia 5 colonne x 15 righe

let allEmoji = [];
let lastSnapshot = "";
let currentPage = 1;

document.getElementById("year").textContent = new Date().getFullYear();

function showToast(message){
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 2200);
}

function renderPagination(totalPages){
  const build = (container) => {
    container.innerHTML = "";
    if (totalPages <= 1) return;

    const makeBtn = (label, page, opts = {}) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "page-btn" + (opts.active ? " active" : "");
      btn.textContent = label;
      btn.disabled = !!opts.disabled;
      btn.addEventListener("click", () => goToPage(page));
      return btn;
    };

    container.appendChild(makeBtn("‹", currentPage - 1, { disabled: currentPage === 1 }));
    for (let p = 1; p <= totalPages; p++){
      container.appendChild(makeBtn(String(p), p, { active: p === currentPage }));
    }
    container.appendChild(makeBtn("›", currentPage + 1, { disabled: currentPage === totalPages }));
  };

  build(paginationTop);
  build(paginationBottom);
}

function goToPage(page){
  const totalPages = Math.max(1, Math.ceil(allEmoji.length / ITEMS_PER_PAGE));
  currentPage = Math.min(Math.max(1, page), totalPages);
  renderCurrentPage();
  document.getElementById("gallerySection").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderCurrentPage(){
  const totalPages = Math.max(1, Math.ceil(allEmoji.length / ITEMS_PER_PAGE));
  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageItems = allEmoji.slice(start, start + ITEMS_PER_PAGE);
  render(pageItems);
  renderPagination(totalPages);
}

function render(list){
  grid.innerHTML = "";

  if (allEmoji.length === 0){
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  list.forEach((item, i) => {
    const card = document.createElement("article");
    card.className = "sticker";
    card.style.animationDelay = `${Math.min(i, 12) * 0.02}s`;

    const fullUrl = window.location.origin + item.url;

    card.innerHTML = `
      <div class="sticker-media">
        <img src="${item.url}" alt="${item.name}" loading="lazy" />
      </div>
      <div class="sticker-actions">
        <button class="btn btn-copy" type="button" data-url="${fullUrl}">
          📋 Copia
        </button>
        <a class="btn btn-download" href="${item.url}" download="${item.file}">
          ⬇️ Scarica
        </a>
      </div>
    `;

    grid.appendChild(card);
  });

  grid.querySelectorAll(".btn-copy").forEach((btn) => {
    btn.addEventListener("click", () => {
      const url = btn.dataset.url;
      copyToClipboard(url);
    });
  });
}

// Copia il testo negli appunti, con un fallback che funziona anche
// su siti http:// senza certificato SSL (dove l'API moderna è bloccata)
function copyToClipboard(text){
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text)
      .then(() => showToast("Link copiato negli appunti! 📋"))
      .catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text){
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  try {
    const ok = document.execCommand("copy");
    showToast(ok ? "Link copiato negli appunti! 📋" : "Non sono riuscito a copiare il link 😕");
  } catch (e) {
    showToast("Non sono riuscito a copiare il link 😕");
  }
  document.body.removeChild(textarea);
}

async function fetchEmoji(){
  try {
    const res = await fetch("/api/emoji");
    const data = await res.json();

    const snapshot = JSON.stringify(data.map((d) => d.file + d.addedAt));
    if (snapshot === lastSnapshot) return; // niente di nuovo, non ridisegnare

    lastSnapshot = snapshot;
    allEmoji = data;

    const totalPages = Math.max(1, Math.ceil(allEmoji.length / ITEMS_PER_PAGE));
    if (currentPage > totalPages) currentPage = totalPages;

    renderCurrentPage();
  } catch (e) {
    console.error("Impossibile caricare le emoji", e);
  }
}

fetchEmoji();
setInterval(fetchEmoji, 3000); // controlla la cartella /emogj ogni 3 secondi
console.log(
    "%c═══════════════════════════════════════\n%c  onlinewebone.com  %cProfessional Chat Solution\n%c  Developed by Nico Raider - Webmaster\n%c═══════════════════════════════════════",
    "color: #e74c3c; font-size: 14px;",
    "color: #e74c3c; font-size: 22px; font-weight: bold;",
    "color: #555; font-size: 13px; font-style: italic;",
    "color: #888; font-size: 12px;",
    "color: #e74c3c; font-size: 14px;"
);

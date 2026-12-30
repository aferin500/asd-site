let allPrograms = [];
let activeFilter = { type: "all", value: "all" };
let searchQuery = "";

const gridHealth = document.getElementById("grid-health");
const gridTech = document.getElementById("grid-tech");
const sectionHealth = document.getElementById("section-health");
const sectionTech = document.getElementById("section-tech");
const modalOverlay = document.getElementById("modal-overlay");
const modalBody = document.getElementById("modal-body");
const modalClose = document.getElementById("modal-close");
const toast = document.getElementById("toast");
const headerStatusText = document.getElementById("header-status-text");
const programSearch = document.getElementById("program-search");

async function init() {
  try {
    const res = await fetch("programs.json?v=" + Date.now());
    allPrograms = await res.json();
    updateStatusBar();
    renderCatalog();
  } catch (err) {
    console.error("Ошибка загрузки programs.json:", err);
    gridHealth.innerHTML = "<p>Не удалось загрузить programs.json. Запустите сайт через GitHub Pages или локальный сервер.</p>";
  }
}

function updateStatusBar() {
  if (!headerStatusText) return;
  const readyCount = allPrograms.filter(
    p => !Array.isArray(p.tags) || !p.tags.includes("soon")
  ).length;
  headerStatusText.textContent = `● ${readyCount} программ(ы) готовы  |  Все файлы проверены SHA-256`;
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 2200);
}

function copyText(text) {
  navigator.clipboard.writeText(text).then(() => {
    showToast("SHA-256 скопирован в буфер обмена");
  });
}

function matchFilter(p) {
  let filterOk = true;
  if (activeFilter.type === "platform") {
    filterOk = Array.isArray(p.platforms) && p.platforms.includes(activeFilter.value);
  } else if (activeFilter.type === "category") {
    filterOk = p.category === activeFilter.value;
  } else if (activeFilter.type === "tag") {
    filterOk = Array.isArray(p.tags) && p.tags.includes(activeFilter.value);
  }
  if (!filterOk) return false;

  if (!searchQuery) return true;
  const q = searchQuery.toLowerCase();
  const haystack = [
    p.name,
    p.subtitle,
    p.short_desc,
    p.full_desc,
    ...(Array.isArray(p.features) ? p.features : [])
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(q);
}

function createCard(p) {
  const badges = p.platforms.map(pl => `<span class="badge">${pl}</span>`).join("");
  const imgHtml = p.image
    ? `<img src="${p.image}" alt="${p.name}" onerror="this.outerHTML='<div class=\'thumb-placeholder\'>NO IMAGE<br>${p.name}</div>'" />`
    : `<div class="thumb-placeholder">PREVIEW<br>${p.name}</div>`;

  const card = document.createElement("article");
  card.className = "program-card";
  card.innerHTML = `
    <span class="corner tl"></span><span class="corner tr"></span>
    <span class="corner bl"></span><span class="corner br"></span>
    <div class="card-top">
      <div>
        <div class="card-title-row">
          <h3 class="card-title">${p.name}</h3>
          <span class="card-price">${p.price}</span>
        </div>
        <div class="card-subtitle">${p.subtitle}</div>
        <div class="platform-badges">${badges}<span class="badge">${p.version}</span></div>
        <p class="card-desc">${p.short_desc}</p>
      </div>
      <div class="card-thumb" title="Нажмите для подробностей">${imgHtml}</div>
    </div>
    <div class="sha-row">
      <span><strong>SHA-256:</strong> ${p.sha256}</span>
      <button class="sha-copy" type="button">COPY</button>
    </div>
    <div class="card-actions">
      <a class="btn btn-buy" href="${p.telegram_url}" target="_blank" rel="noopener noreferrer">[КУПИТЬ В TELEGRAM]</a>
      <button class="btn btn-details" type="button">[ПОДРОБНЕЕ]</button>
    </div>
  `;

  card.querySelector(".sha-copy").addEventListener("click", () => copyText(p.sha256));
  card.querySelector(".btn-details").addEventListener("click", () => openModal(p));
  card.querySelector(".card-thumb").addEventListener("click", () => openModal(p));
  return card;
}

function renderCatalog() {
  gridHealth.innerHTML = "";
  gridTech.innerHTML = "";

  const filtered = allPrograms.filter(matchFilter);
  const healthItems = filtered.filter(p => p.category === "health");
  const techItems = filtered.filter(p => p.category === "tech");

  sectionHealth.classList.toggle("hidden", healthItems.length === 0);
  sectionTech.classList.toggle("hidden", techItems.length === 0);

  healthItems.forEach(p => gridHealth.appendChild(createCard(p)));
  techItems.forEach(p => gridTech.appendChild(createCard(p)));
}

function openModal(p) {
  const videoBlock = p.youtube_id
    ? `<div class="modal-video">
         <iframe src="https://www.youtube.com/embed/${p.youtube_id}?rel=0"
           title="${p.name} demo"
           allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
           allowfullscreen></iframe>
       </div>`
    : `<div class="code-box" style="margin:14px 0;">Демо-видео скоро появится. Чтобы добавить ролик, впишите YouTube ID в поле <strong>youtube_id</strong> в файле <strong>programs.json</strong>.</div>`;

  const featuresList = (p.features || []).map(f => `<li>${f}</li>`).join("");

  modalBody.innerHTML = `
    <h2 class="card-title" style="font-size:22px; margin-bottom:4px;">${p.name} <span class="card-price" style="margin-left:10px;">${p.price}</span></h2>
    <p class="card-subtitle">${p.subtitle}</p>
    <div class="platform-badges">
      ${p.platforms.map(pl => `<span class="badge">${pl}</span>`).join("")}
      <span class="badge">${p.version}</span>
    </div>
    ${videoBlock}
    <p style="font-size:13px; color:#d7eff5; margin-bottom:10px;">${p.full_desc}</p>
    ${featuresList ? `<ul class="modal-features">${featuresList}</ul>` : ""}
    <div class="sha-row" style="margin-bottom:14px;">
      <span><strong>SHA-256:</strong> ${p.sha256}</span>
      <button class="sha-copy" id="modal-copy-sha" type="button">COPY</button>
    </div>
    <div class="card-actions">
      <a class="btn btn-buy" href="${p.telegram_url}" target="_blank" rel="noopener noreferrer">[КУПИТЬ В TELEGRAM]</a>
    </div>
  `;

  modalBody.querySelector("#modal-copy-sha").addEventListener("click", () => copyText(p.sha256));
  modalOverlay.classList.remove("hidden");
}

function closeModal() {
  modalOverlay.classList.add("hidden");
  modalBody.innerHTML = "";
}

modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", e => {
  if (e.target === modalOverlay) closeModal();
});

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    if (btn.dataset.empty === "true") return;
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = {
      type: btn.dataset.filterType,
      value: btn.dataset.filterValue
    };
    renderCatalog();
  });
});

if (programSearch) {
  const onSearchInput = () => {
    searchQuery = programSearch.value.trim();
    renderCatalog();
  };
  programSearch.addEventListener("input", onSearchInput);
  programSearch.addEventListener("search", onSearchInput);
}

const ideaBtn = document.getElementById("idea-btn");
const ideaModalOverlay = document.getElementById("idea-modal-overlay");
const ideaModalClose = document.getElementById("idea-modal-close");
const ideaTextarea = document.getElementById("idea-textarea");
const ideaCounter = document.getElementById("idea-counter");
const ideaSendBtn = document.getElementById("idea-send-btn");

function openIdeaModal() {
  if (!ideaModalOverlay) return;
  ideaModalOverlay.classList.remove("hidden");
  if (ideaTextarea) ideaTextarea.focus();
}

function closeIdeaModal() {
  if (!ideaModalOverlay) return;
  ideaModalOverlay.classList.add("hidden");
}

function updateIdeaCounter() {
  if (!ideaTextarea || !ideaCounter) return;
  ideaCounter.textContent = `${ideaTextarea.value.length} / 2000`;
}

if (ideaBtn) {
  ideaBtn.addEventListener("click", openIdeaModal);
}
if (ideaModalClose) {
  ideaModalClose.addEventListener("click", closeIdeaModal);
}
if (ideaModalOverlay) {
  ideaModalOverlay.addEventListener("click", e => {
    if (e.target === ideaModalOverlay) closeIdeaModal();
  });
}
if (ideaTextarea) {
  ideaTextarea.addEventListener("input", updateIdeaCounter);
}
if (ideaSendBtn && ideaTextarea) {
  ideaSendBtn.addEventListener("click", () => {
    const text = ideaTextarea.value.trim();
    if (!text) {
      showToast("Введите текст идеи перед отправкой");
      ideaTextarea.focus();
      return;
    }

    // При желании здесь можно заменить открытие t.me на отправку через fetch()
    // к безопасному серверному прокси (например, Cloudflare Worker или Formspree),
    // чтобы не хранить и не раскрывать токен Telegram-бота во фронтенде:
    // await fetch("https://your-worker.example.workers.dev/idea", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({ text })
    // });

    const url = "https://t.me/ASD_SUPPORT?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener,noreferrer");

    ideaTextarea.value = "";
    updateIdeaCounter();
    closeIdeaModal();
    showToast("Открыт чат Telegram с вашей идеей");
  });
}

const themeSwitcher = document.getElementById("theme-switcher");
const themeBtn = document.getElementById("theme-btn");
const themeMenu = document.getElementById("theme-menu");
const themeOptions = document.querySelectorAll(".theme-option");

function applyTheme(theme) {
  const validTheme = ["cyan", "pink", "gold", "beige"].includes(theme) ? theme : "cyan";
  if (validTheme === "cyan") {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.setAttribute("data-theme", validTheme);
  }
  themeOptions.forEach(opt => {
    opt.classList.toggle("active", opt.dataset.themeValue === validTheme);
  });
  localStorage.setItem("asd-theme", validTheme);
}

function closeThemeMenu() {
  themeMenu.classList.add("hidden");
  themeBtn.setAttribute("aria-expanded", "false");
}

themeBtn.addEventListener("click", e => {
  e.stopPropagation();
  const isOpen = !themeMenu.classList.contains("hidden");
  themeMenu.classList.toggle("hidden", isOpen);
  themeBtn.setAttribute("aria-expanded", String(!isOpen));
});

themeOptions.forEach(opt => {
  opt.addEventListener("click", () => {
    applyTheme(opt.dataset.themeValue);
    closeThemeMenu();
  });
});

document.addEventListener("click", e => {
  if (!themeSwitcher.contains(e.target)) {
    closeThemeMenu();
  }
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closeThemeMenu();
    closeIdeaModal();
    closeModal();
  }
});

const heroPlayer = document.getElementById("hero-player");
const heroPlayerBtn = document.getElementById("hero-player-btn");

if (heroPlayer && heroPlayerBtn) {
  const syncHeroPlayerWidth = () => {
    if (window.innerWidth <= 900) {
      heroPlayer.style.width = "";
      return;
    }
    const h = heroPlayer.clientHeight;
    if (h > 0) {
      heroPlayer.style.width = Math.round((h * 16) / 9) + "px";
    }
  };

  if ("ResizeObserver" in window) {
    new ResizeObserver(syncHeroPlayerWidth).observe(heroPlayer);
  }
  window.addEventListener("resize", syncHeroPlayerWidth);
  syncHeroPlayerWidth();

  heroPlayerBtn.addEventListener("click", () => {
    const videoId = heroPlayer.dataset.youtubeId;
    if (!videoId) return;
    heroPlayer.innerHTML = `<iframe src="https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0" title="YouTube video player" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  });
}

applyTheme(localStorage.getItem("asd-theme") || "cyan");
init();

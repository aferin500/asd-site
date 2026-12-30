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
const videoModalOverlay = document.getElementById("video-modal-overlay");
const videoModalBody = document.getElementById("video-modal-body");
const videoModalClose = document.getElementById("video-modal-close");
const backToTopBtn = document.getElementById("back-to-top");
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

const SVG_WINDOWS = `<svg viewBox="0 0 24 24" fill="currentColor" aria-label="Windows" role="img"><path d="M3 5.5L10.5 4.4v6.9H3V5.5zm8.6-1.3L21 2.8v8.5h-9.4V4.2zM3 12.6h7.5v7L3 18.5v-5.9zm8.6 0H21v8.6l-9.4-1.4v-7.2z"/></svg>`;
const SVG_ANDROID = `<svg viewBox="0 0 24 24" fill="currentColor" aria-label="Android" role="img"><path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85-.29-.15-.65-.06-.83.22l-1.88 3.24a11.43 11.43 0 0 0-8.94 0L5.65 5.67c-.19-.29-.55-.38-.84-.22-.3.16-.42.54-.26.85L6.4 9.48C3.3 11.25 1.28 14.44 1 18h22c-.28-3.56-2.3-6.75-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z"/></svg>`;
const SVG_CHECK = `<svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.2l3.1 3.1 6.5-6.6"/></svg>`;

function createCard(p) {
  const platforms = Array.isArray(p.platforms) ? p.platforms : [];
  const platformIcons = [
    platforms.includes("android") ? SVG_ANDROID : "",
    platforms.includes("windows") ? SVG_WINDOWS : ""
  ].join("");

  const tagBadges = [
    platforms.includes("android") ? `<span class="tag-pill tag-android">ANDROID</span>` : "",
    platforms.includes("windows") ? `<span class="tag-pill tag-windows">WINDOWS</span>` : "",
    `<span class="tag-pill tag-offline">100% OFFLINE</span>`
  ].join("");

  const imgHtml = p.image
    ? `<img src="${p.image}" alt="${p.name}" onerror="this.outerHTML='<div class=\\'thumb-placeholder\\'>PREVIEW<br>${p.name}</div>'" />`
    : `<div class="thumb-placeholder">PREVIEW<br>${p.name}</div>`;

  const featureItems = (p.short_features || p.features || [])
    .slice(0, 4)
    .map(f => `<li><span class="feature-check">${SVG_CHECK}</span><span>${f}</span></li>`)
    .join("");

  const sizeText = p.size || "—";
  const updatedText = p.updated || "2026";

  const card = document.createElement("article");
  card.className = "program-card";
  card.innerHTML = `
    <div class="program-card-inner">
      <svg class="card-svg-frame" viewBox="0 0 400 580" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="hudGrad-${p.id}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.7" />
            <stop offset="50%" stop-color="#6366f1" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#a855f7" stop-opacity="0.75" />
          </linearGradient>
        </defs>
        <polygon points="16,1 384,1 399,16 399,564 384,579 16,579 1,564 1,16"
          fill="none" stroke="url(#hudGrad-${p.id})" stroke-width="1.2" vector-effect="non-scaling-stroke" />
      </svg>
      <span class="card-hatch card-hatch-top" aria-hidden="true"></span>
      <span class="card-hatch card-hatch-bottom" aria-hidden="true"></span>
      <span class="card-hatch card-hatch-left" aria-hidden="true"></span>
      <span class="card-hatch card-hatch-right" aria-hidden="true"></span>

      <div class="card-hud-header">
        <div class="card-name-capsule">
          <h3 class="card-title">${p.name}</h3>
          <span class="card-version">${p.version}</span>
        </div>
        <div class="card-platform-icons">${platformIcons}</div>
        <div class="card-price-box">${p.price}</div>
      </div>

      <div class="card-preview-frame">
        <div class="card-preview" role="button" tabindex="0" aria-label="Смотреть демо ${p.name}">
          ${imgHtml}
          <div class="card-play-overlay">
            <span class="card-play-circle" aria-hidden="true">&#9654;</span>
            <span class="card-play-text">СМОТРЕТЬ ДЕМО</span>
          </div>
        </div>
      </div>

      <div class="card-tags-row">${tagBadges}</div>

      <ul class="card-features-list">${featureItems}</ul>

      <div class="card-meta-line">РАЗМЕР: ${sizeText} &nbsp;|&nbsp; ОБНОВЛЕНО: ${updatedText}</div>

      <div class="sha-row">
        <div class="sha-hash-text" title="${p.sha256}">
          <strong>SHA-256:</strong>
          <span class="sha-hash-val">${p.sha256}</span>
        </div>
        <button class="sha-copy" type="button">COPY</button>
      </div>

      <div class="card-actions">
        <a class="btn btn-buy" href="${p.telegram_url}" target="_blank" rel="noopener noreferrer">[КУПИТЬ В TELEGRAM]</a>
        <button class="btn btn-details" type="button">&laquo;&nbsp;&nbsp;[ИНФО]&nbsp;&nbsp;&raquo;</button>
      </div>
    </div>
  `;

  const previewEl = card.querySelector(".card-preview");
  previewEl.addEventListener("click", () => openVideoModal(p));
  previewEl.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openVideoModal(p);
    }
  });
  card.querySelector(".sha-copy").addEventListener("click", () => copyText(p.sha256));
  card.querySelector(".btn-details").addEventListener("click", () => openModal(p));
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

function openVideoModal(p) {
  if (!videoModalOverlay || !videoModalBody) return;
  if (p.youtube_id) {
    videoModalBody.innerHTML = `<iframe src="https://www.youtube.com/embed/${p.youtube_id}?autoplay=1&rel=0" title="${p.name} demo" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  } else {
    videoModalBody.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;padding:24px;text-align:center;color:var(--cyan);font-size:14px;">Демо-видео для <strong>&nbsp;${p.name}&nbsp;</strong> скоро появится. Добавьте YouTube ID в поле <strong>&nbsp;youtube_id&nbsp;</strong> в programs.json.</div>`;
  }
  videoModalOverlay.classList.remove("hidden");
}

function closeVideoModal() {
  if (!videoModalOverlay || !videoModalBody) return;
  videoModalOverlay.classList.add("hidden");
  videoModalBody.innerHTML = "";
}

if (videoModalClose) {
  videoModalClose.addEventListener("click", closeVideoModal);
}
if (videoModalOverlay) {
  videoModalOverlay.addEventListener("click", e => {
    if (e.target === videoModalOverlay) closeVideoModal();
  });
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
    closeVideoModal();
    closeModal();
  }
});

if (backToTopBtn) {
  const toggleBackToTop = () => {
    backToTopBtn.classList.toggle("visible", window.scrollY > 300);
  };
  window.addEventListener("scroll", toggleBackToTop, { passive: true });
  toggleBackToTop();
  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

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

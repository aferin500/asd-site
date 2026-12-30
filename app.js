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
    <svg class="card-outer-svg" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true">
      <polygon points="20,2 380,2 398,20 398,580 380,598 20,598 2,580 2,20"
        fill="rgba(5, 11, 20, 0.94)" stroke="url(#hudGradMain)" stroke-width="2"
        vector-effect="non-scaling-stroke" filter="url(#hudNeonGlow)" />
      <polygon points="24,8 376,8 392,24 392,576 376,592 24,592 8,576 8,24"
        fill="none" stroke="url(#hudGradMain)" stroke-width="1" stroke-opacity="0.55"
        vector-effect="non-scaling-stroke" />
      <!-- Top & bottom diagonal hatches (////) -->
      <path d="M235,3 L242,3 L237,10 L230,10 Z M247,3 L254,3 L249,10 L242,10 Z M259,3 L266,3 L261,10 L254,10 Z M271,3 L278,3 L273,10 L266,10 Z M283,3 L290,3 L285,10 L278,10 Z"
        fill="#a855f7" opacity="0.85" />
      <path d="M110,590 L117,590 L112,597 L105,597 Z M122,590 L129,590 L124,597 L117,597 Z M134,590 L141,590 L136,597 L129,597 Z M146,590 L153,590 L148,597 L141,597 Z M158,590 L165,590 L160,597 L153,597 Z"
        fill="#00e5ff" opacity="0.85" />
      <!-- Side accent notches -->
      <path d="M3,90 L7,96 L7,150 L3,156 Z M3,440 L7,446 L7,500 L3,506 Z" fill="#00e5ff" opacity="0.45" />
      <path d="M397,90 L393,96 L393,150 L397,156 Z M397,440 L393,446 L393,500 L397,506 Z" fill="#a855f7" opacity="0.45" />
    </svg>

    <div class="program-card-inner">
      <div class="card-hud-header">
        <div class="card-header-main">
          <svg class="header-svg-bg" viewBox="0 0 260 44" preserveAspectRatio="none" aria-hidden="true">
            <polygon points="8,2 258,2 246,40 2,40 2,8"
              fill="url(#hudGradCyanFill)" stroke="#00e5ff" stroke-opacity="0.75" stroke-width="1.4"
              vector-effect="non-scaling-stroke" />
            <line x1="178" y1="2" x2="166" y2="40" stroke="#00e5ff" stroke-opacity="0.55" stroke-width="1.3" vector-effect="non-scaling-stroke" />
            <path d="M52,41 L57,41 L54,44 L49,44 Z M61,41 L66,41 L63,44 L58,44 Z M70,41 L75,41 L72,44 L67,44 Z M79,41 L84,41 L81,44 L76,44 Z"
              fill="#00e5ff" opacity="0.7" />
          </svg>
          <div class="card-name-capsule">
            <h3 class="card-title">${p.name}</h3>
            <span class="card-version">${p.version}</span>
          </div>
          <div class="card-platform-icons">${platformIcons}</div>
        </div>
        <div class="card-price-box">
          <svg class="header-svg-bg" viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true">
            <polygon points="12,2 94,2 98,8 98,34 92,40 2,40"
              fill="url(#hudGradGoldFill)" stroke="#ffcc33" stroke-width="1.5"
              vector-effect="non-scaling-stroke" />
          </svg>
          <span class="card-price-text">${p.price}</span>
        </div>
      </div>

      <div class="card-preview-frame">
        <svg class="preview-svg-frame" viewBox="0 0 360 202" preserveAspectRatio="none" aria-hidden="true">
          <polygon points="12,2 348,2 358,12 358,190 348,200 12,200 2,190 2,12"
            fill="none" stroke="url(#hudGradPreview)" stroke-width="1.8"
            vector-effect="non-scaling-stroke" filter="url(#hudNeonGlow)" />
          <polyline points="2,34 2,12 12,2 42,2" fill="none" stroke="#a855f7" stroke-width="2.5" vector-effect="non-scaling-stroke" />
          <polyline points="318,200 348,200 358,190 358,168" fill="none" stroke="#00e5ff" stroke-width="2.5" vector-effect="non-scaling-stroke" />
        </svg>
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
        <svg class="sha-svg-frame" viewBox="0 0 360 62" preserveAspectRatio="none" aria-hidden="true">
          <polygon points="10,2 350,2 358,10 358,52 350,60 10,60 2,52 2,10"
            fill="rgba(2, 8, 16, 0.9)" stroke="#00e5ff" stroke-opacity="0.7" stroke-width="1.5"
            vector-effect="non-scaling-stroke" filter="url(#hudNeonGlow)" />
        </svg>
        <div class="sha-hash-text" title="${p.sha256}">
          <strong>SHA-256:</strong>
          <span class="sha-hash-val">${p.sha256}</span>
        </div>
        <button class="sha-copy" type="button">COPY</button>
      </div>

      <div class="card-actions">
        <a class="btn btn-buy" href="${p.telegram_url}" target="_blank" rel="noopener noreferrer">
          <svg class="btn-svg-bg" viewBox="0 0 220 48" preserveAspectRatio="none" aria-hidden="true">
            <polygon points="12,2 218,2 208,46 2,46"
              fill="url(#hudGradGoldFill)" stroke="#ffcc33" stroke-width="1.6"
              vector-effect="non-scaling-stroke" />
            <path d="M138,2 L144,2 L140,7 L134,7 Z M148,2 L154,2 L150,7 L144,7 Z M158,2 L164,2 L160,7 L154,7 Z M168,2 L174,2 L170,7 L164,7 Z"
              fill="#ffcc33" opacity="0.85" />
            <path d="M46,41 L52,41 L48,46 L42,46 Z M56,41 L62,41 L58,46 L52,46 Z M66,41 L72,41 L68,46 L62,46 Z M76,41 L82,41 L78,46 L72,46 Z"
              fill="#ffcc33" opacity="0.85" />
          </svg>
          <span class="btn-label">[КУПИТЬ В TELEGRAM]</span>
        </a>
        <button class="btn btn-details" type="button">
          <svg class="btn-svg-bg" viewBox="0 0 150 48" preserveAspectRatio="none" aria-hidden="true">
            <polygon points="12,2 138,2 148,24 138,46 12,46 2,24"
              fill="url(#hudGradCyanFill)" stroke="#00e5ff" stroke-width="1.5"
              vector-effect="non-scaling-stroke" />
            <polyline points="16,16 9,24 16,32" fill="none" stroke="#00e5ff" stroke-width="1.8" vector-effect="non-scaling-stroke" />
            <polyline points="23,16 16,24 23,32" fill="none" stroke="#00e5ff" stroke-width="1.8" vector-effect="non-scaling-stroke" />
            <polyline points="134,16 141,24 134,32" fill="none" stroke="#00e5ff" stroke-width="1.8" vector-effect="non-scaling-stroke" />
            <polyline points="127,16 134,24 127,32" fill="none" stroke="#00e5ff" stroke-width="1.8" vector-effect="non-scaling-stroke" />
          </svg>
          <span class="btn-label">[ИНФО]</span>
        </button>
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

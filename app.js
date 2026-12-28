let allPrograms = [];
let activeFilter = { type: "all", value: "all" };

const gridHealth = document.getElementById("grid-health");
const gridTech = document.getElementById("grid-tech");
const sectionHealth = document.getElementById("section-health");
const sectionTech = document.getElementById("section-tech");
const modalOverlay = document.getElementById("modal-overlay");
const modalBody = document.getElementById("modal-body");
const modalClose = document.getElementById("modal-close");
const toast = document.getElementById("toast");

async function init() {
  try {
    const res = await fetch("programs.json?v=" + Date.now());
    allPrograms = await res.json();
    renderCatalog();
  } catch (err) {
    console.error("Ошибка загрузки programs.json:", err);
    gridHealth.innerHTML = "<p>Не удалось загрузить programs.json. Запустите сайт через GitHub Pages или локальный сервер.</p>";
  }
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
  if (activeFilter.type === "all") return true;
  if (activeFilter.type === "platform") return p.platforms.includes(activeFilter.value);
  if (activeFilter.type === "category") return p.category === activeFilter.value;
  return true;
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

document.querySelectorAll("[data-quick-filter]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-quick-filter]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const val = btn.dataset.quickFilter;
    if (val === "all") {
      activeFilter = { type: "all", value: "all" };
    } else {
      activeFilter = { type: "category", value: val };
    }
    renderCatalog();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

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

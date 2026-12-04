const themeDetails = {
  avari: {
    name: "AvariGate",
    subRu: "Кибер-сфера частиц & глубокий космос",
    subEn: "Cosmic Particle Sphere & Deep Space",
    descRu: "Классическое оформление AvariGate: тёмная космическая палитра, неоновые бирюзовые акценты и анимированная центральная сфера состояния с визуализацией активности трафика.",
    descEn: "Signature AvariGate aesthetic: deep cosmic slate backdrop, luminous cyan-teal particle accents, and an animated central status orb reacting to active bandwidth.",
    logo: "./assets/icons/icon.png",
    screenshotRu: "./assets/screenshots/desktop-connected.png",
    screenshotEn: "./assets/screenshots/desktop-connected-en.png",
    swatches: ["#021a1a", "#06b6d4", "#14b8a6", "#0f172a"]
  },
  dragons: {
    name: "DragonGate",
    subRu: "Императорский нефрит & золотой дракон",
    subEn: "Imperial Jade & Ancient Golden Dragon",
    descRu: "Восточная кибер-эстетика: глубокий изумрудный нефрит, акценты имперского золота и китайский золотой дракон, кольцом охватывающий центральную сферу подключения.",
    descEn: "Oriental cyber-fantasy theme: deep emerald jade tones, imperial gold borders, and an ornate golden dragon coiled around the central status sphere.",
    logo: "./assets/logos/dragons-logo.svg",
    screenshotRu: "./assets/screenshots/desktop-dragons.png",
    screenshotEn: "./assets/screenshots/desktop-dragons-en.png",
    swatches: ["#061c14", "#10b981", "#f59e0b", "#064e3b"]
  },
  eyevpn: {
    name: "EyeVPN",
    subRu: "Интерактивный аниме-глаз & тёплый янтарь",
    subEn: "Interactive Anime Eye & Warm Amber",
    descRu: "Стиль с анимированным живым компаньоном: тёплая янтарно-багряная палитра и интерактивный аниме-глаз, реагирующий на состояние туннеля и движение курсора.",
    descEn: "Character theme with an interactive living companion: warm crimson-amber palette and an anime eye that reacts to tunnel status and mouse movements.",
    logo: "./assets/logos/otfront-logo.png",
    screenshotRu: "./assets/screenshots/desktop-eyevpn.png",
    screenshotEn: "./assets/screenshots/desktop-eyevpn-en.png",
    swatches: ["#1f1406", "#f59e0b", "#ef4444", "#78350f"]
  },
  pirates: {
    name: "CorsairGate",
    subRu: "Пиратский штурвал & латунь",
    subEn: "Pirate Helm & Weathered Brass",
    descRu: "Морская тема: латунный штурвал, глубокий океанский фон и тёплые золотые акценты. Тема реализована в клиенте; честный скриншот будет добавлен после релизной съёмки.",
    descEn: "Nautical theme: a brass ship's helm, deep ocean backdrop, and warm golden accents. The theme ships in the client; an honest capture will be added after the release snapshot.",
    logo: "./assets/logos/pirates-logo.svg",
    screenshotRu: null,
    screenshotEn: null,
    swatches: ["#1c1306", "#f59e0b", "#d97706", "#0b1a24"]
  },
  kawaii: {
    name: "KawaiiGate",
    subRu: "Пастельный маскот & мягкий неон",
    subEn: "Pastel Mascot & Soft Neon",
    descRu: "Пастельная тема: розово-лавандовая палитра и милый маскот-компаньон. Тема реализована в клиенте; честный скриншот будет добавлен после релизной съёмки.",
    descEn: "Pastel theme: a pink-lavender palette with a cute companion mascot. The theme ships in the client; an honest capture will be added after the release snapshot.",
    logo: "./assets/logos/kawaii-logo.svg",
    screenshotRu: null,
    screenshotEn: null,
    swatches: ["#1a0f1d", "#f472b6", "#c084fc", "#fbcfe8"]
  }
};

function updateThemeDisplay(themeId, state, i18n) {
  const t = themeDetails[themeId];
  if (!t) return;

  document.documentElement.setAttribute("data-theme", themeId);

  const themeName = document.getElementById("theme-name");
  const themeSub = document.getElementById("theme-sub");
  const themeDesc = document.getElementById("theme-desc");
  const themeLogo = document.getElementById("theme-logo");
  const themeScreenshot = document.getElementById("theme-screenshot");
  const themeSwatches = document.getElementById("theme-swatches");
  const placeholderView = document.getElementById("theme-placeholder-view");
  const placeholderLogo = document.getElementById("placeholder-logo");

  if (themeName) themeName.textContent = t.name;
  if (themeSub) themeSub.textContent = state.currentLang === "en" ? t.subEn : t.subRu;
  if (themeDesc) themeDesc.textContent = state.currentLang === "en" ? t.descEn : t.descRu;
  if (themeLogo) themeLogo.src = t.logo;

  const shot = (state.currentLang === "en" && t.screenshotEn) ? t.screenshotEn : t.screenshotRu;

  // Honesty policy: never substitute a mockup for a real screenshot.
  if (shot) {
    if (themeScreenshot) {
      themeScreenshot.src = shot;
      themeScreenshot.style.display = "block";
      themeScreenshot.alt = t.name + (state.currentLang === "en" ? " theme screenshot" : " — скриншот темы");
    }
    if (placeholderView) placeholderView.style.display = "none";
  } else {
    if (themeScreenshot) {
      themeScreenshot.style.display = "none";
      themeScreenshot.alt = "";
    }
    if (placeholderView) placeholderView.style.display = "flex";
    if (placeholderLogo) {
      placeholderLogo.src = t.logo;
      placeholderLogo.alt = t.name + " logo";
    }
    // Re-apply localized placeholder text (data-i18n already handled on language switch).
    if (i18n[state.currentLang]) {
      const dict = i18n[state.currentLang];
      document.querySelectorAll("#theme-placeholder-view [data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (dict[key]) el.innerHTML = dict[key];
      });
    }
  }

  if (themeSwatches) {
    themeSwatches.innerHTML = "";
    t.swatches.forEach((color) => {
      const span = document.createElement("span");
      span.className = "swatch";
      span.style.backgroundColor = color;
      span.title = color;
      themeSwatches.appendChild(span);
    });
  }
}

export { updateThemeDisplay };

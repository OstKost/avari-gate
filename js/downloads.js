import { i18n } from "./i18n.js";

function updateVersionElements(state) {
  const navCtaBtn = document.getElementById("nav-cta-btn");
  if (navCtaBtn) {
    navCtaBtn.textContent = state.currentLang === "en" ? `Download ${state.currentVersion}` : `Скачать ${state.currentVersion}`;
  }

  const mobileDrawerCta = document.getElementById("mobile-drawer-cta");
  if (mobileDrawerCta) {
    mobileDrawerCta.textContent = state.currentLang === "en" ? `Download ${state.currentVersion}` : `Скачать ${state.currentVersion}`;
  }

  const bottomCtaDownload = document.getElementById("bottom-cta-download");
  if (bottomCtaDownload) {
    bottomCtaDownload.textContent = state.currentLang === "en" ? `Download ${state.currentVersion}` : `Скачать ${state.currentVersion}`;
  }

  const shaTitle = document.getElementById("sha256-title");
  if (shaTitle) {
    shaTitle.textContent = state.currentLang === "en"
      ? `SHA-256 Checksums (Release ${state.checksumVersion}):`
      : `Контрольные суммы SHA-256 (Релиз ${state.checksumVersion}):`;
  }

  const shaScope = document.getElementById("sha256-scope");
  if (shaScope) {
    shaScope.textContent = state.currentLang === "en"
      ? `These checksums apply to ${state.checksumVersion}.`
      : `Хэши относятся к релизу ${state.checksumVersion}.`;
  }

  // Update Android button label based on asset availability
  const btnAndroidLabel = document.getElementById("btn-download-android-label");
  if (btnAndroidLabel) {
    if (state.hasAndroidDirectAsset) {
      btnAndroidLabel.textContent = state.currentLang === "en" ? "Download .APK (AvariGate)" : "Скачать .APK (AvariGate)";
    } else {
      btnAndroidLabel.textContent = state.currentLang === "en" ? "View Android Release" : "Смотреть релиз Android";
    }
  }

  // Update Hero CTA according to detected user platform
  applyPlatformToUI(state);
}


const GITHUB_API_LATEST = "https://api.github.com/repos/OstKost/avari-gate/releases/latest";

function formatBytes(bytes) {
  if (bytes === 0) return "0 Б";
  const k = 1024;
  const sizes = ["Б", "КБ", "МБ", "ГБ"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

async function fetchLatestRelease(state) {
  try {
    const response = await fetch(GITHUB_API_LATEST, {
      headers: { Accept: "application/vnd.github.v3+json" }
    });
    if (!response.ok) return;

    const data = await response.json();
    if (data.tag_name) {
      state.currentVersion = data.tag_name;
      updateVersionElements(state);
    }

    const assets = data.assets || [];

    // macOS DMG (AvariGate only)
    const macAsset = assets.find((a) => a.name.includes("AvariGate") && a.name.endsWith(".dmg"));
    if (macAsset) {
      const btnMac = document.getElementById("btn-download-macos");
      const nameMac = document.getElementById("file-macos-name");
      const sizeMac = document.getElementById("file-macos-size");
      if (btnMac) btnMac.href = macAsset.browser_download_url;
      if (nameMac) nameMac.textContent = macAsset.name;
      if (sizeMac) sizeMac.textContent = formatBytes(macAsset.size);
    }

    // Android APK (Check if dedicated AvariGate APK exists)
    const androidAsset = assets.find((a) => a.name.includes("AvariGate") && a.name.endsWith(".apk"));
    const btnAndroid = document.getElementById("btn-download-android");
    const nameAndroid = document.getElementById("file-android-name");
    const sizeAndroid = document.getElementById("file-android-size");

    if (androidAsset) {
      state.hasAndroidDirectAsset = true;
      if (btnAndroid) btnAndroid.href = androidAsset.browser_download_url;
      if (nameAndroid) nameAndroid.textContent = androidAsset.name;
      if (sizeAndroid) sizeAndroid.textContent = formatBytes(androidAsset.size);
    } else {
      state.hasAndroidDirectAsset = false;
      if (btnAndroid) btnAndroid.href = data.html_url || "https://github.com/OstKost/avari-gate/releases/latest";
      if (nameAndroid) {
        nameAndroid.textContent = state.currentLang === "en" ? "Release in GitHub Releases" : "Сборка в GitHub Releases";
      }
    }
    updateVersionElements(state);

    // Retain links to the last known package when a release omits that format.
    const linuxAssets = [
      ["ubuntu", "-linux-ubuntu-24.04-amd64.deb"],
      ["debian", "-linux-debian-13-amd64.deb"],
      ["arch", "-linux-arch-x86_64.pkg.tar.zst"],
    ];
    for (const [platform, suffix] of linuxAssets) {
      const asset = assets.find((a) => a.name.startsWith("AvariGate") && a.name.endsWith(suffix));
      if (!asset) continue;
      const button = document.getElementById(`btn-download-${platform}`);
      if (button) button.href = asset.browser_download_url;
      const name = document.getElementById(`file-${platform}-name`);
      if (name) name.textContent = asset.name;
    }

    const checksums = assets.find((a) => a.name === "SHA256SUMS");
    const checksumsLink = document.getElementById("btn-download-checksums");
    if (checksums && checksumsLink && data.tag_name) {
      state.checksumVersion = data.tag_name;
      checksumsLink.href = checksums.browser_download_url;
      updateVersionElements(state);
    }

    // Windows Setup EXE (AvariGate x64)
    const winAsset = assets.find((a) => a.name.includes("AvariGate") && a.name.endsWith(".exe"));
    if (winAsset) {
      const btnWin = document.getElementById("btn-download-windows");
      const nameWin = document.getElementById("file-windows-name");
      const sizeWin = document.getElementById("file-windows-size");
      if (btnWin) btnWin.href = winAsset.browser_download_url;
      if (nameWin) nameWin.textContent = winAsset.name;
      if (sizeWin) sizeWin.textContent = formatBytes(winAsset.size);
    }

    applyPlatformToUI(state);
  } catch (err) {
    console.warn("GitHub Release API unavailable, using verified fallback release assets.", err);
  }
}

// ==========================================================================
// 8. Client Platform Detection & Download Highlight
// ==========================================================================


const PLATFORM_ICONS = {
  windows: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.551H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.949-1.949"/></svg>',
  macos: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.92-2.85-.9.04-1.99.6-2.63 1.35-.57.65-1.07 1.72-.94 2.74 1.01.08 2.03-.49 2.65-1.24z"/></svg>',
  android: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.551 0 .9993.4482.9993.9993.0001.5511-.4483.9997-.9993.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993 0 .5511-.4482.9997-.9993.9997m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1521-.5676.416.416 0 00-.5676.1521l-2.0223 3.503C15.5896 8.3585 13.8566 8 12 8s-3.5896.3585-5.1368.9507L4.8409 5.4477a.416.416 0 00-.5676-.1521.416.416 0 00-.1521.5676l1.9973 3.4592C2.6889 11.1867.3432 14.6589 0 18.761h24c-.3432-4.1021-2.6889-7.5743-6.1185-9.4396"/></svg>',
  linux: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>',
  default: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" class="download-icon"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>'
};

function detectUserPlatform(state) {
  const userAgent = navigator.userAgent || "";
  const platform = navigator.platform || "";
  const uaData = navigator.userAgentData;

  let detected = null;

  // 1. Client Hints API (Chromium-based: Chrome, Edge, Brave, etc.)
  if (uaData && uaData.platform) {
    const p = uaData.platform.toLowerCase();
    if (p.includes("win")) detected = "windows";
    else if (p.includes("mac")) detected = "macos";
    else if (p.includes("android")) detected = "android";
    else if (p.includes("linux")) detected = "linux";
  }

  // 2. UserAgent / Platform fallback
  if (!detected) {
    if (/Android/i.test(userAgent)) {
      detected = "android";
    } else if (/iPhone|iPad|iPod/i.test(userAgent) || (platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
      detected = null; // iOS currently planned, falls back to generic "Скачать"
    } else if (/Win|Windows/i.test(platform) || /Windows/i.test(userAgent)) {
      detected = "windows";
    } else if (/Mac|Macintosh/i.test(platform) || /Macintosh/i.test(userAgent)) {
      detected = "macos";
    } else if (/Linux/i.test(platform) || /Linux/i.test(userAgent)) {
      detected = "linux";
    }
  }

  state.userDetectedPlatform = detected;
  applyPlatformToUI(state);
}

function applyPlatformToUI(state) {
  const isEn = state.currentLang === "en";

  // Reset any previous platform badges from cards
  document.querySelectorAll(".download-card").forEach((card) => {
    card.classList.remove("user-platform");
    const badge = card.querySelector(".platform-detected-pill");
    if (badge) badge.remove();
  });

  const heroBtn = document.getElementById("hero-download-btn");
  const heroLabel = document.getElementById("hero-download-label");
  const heroIcon = document.getElementById("hero-download-icon");
  const heroSecondaryBtn = document.getElementById("hero-secondary-btn");
  const heroSecondaryLabel = document.getElementById("hero-secondary-label");
  const heroSubnoteText = document.getElementById("hero-subnote-text");

  if (state.userDetectedPlatform === "windows") {
    const cardWin = document.getElementById("card-windows");
    if (cardWin) {
      cardWin.classList.add("user-platform");
      addPlatformBadge(cardWin, state);
    }
    const btnWin = document.getElementById("btn-download-windows");
    if (heroBtn) {
      heroBtn.href = (btnWin && btnWin.href) || `https://github.com/OstKost/avari-gate/releases/download/${state.currentVersion}/AvariGate_${state.currentVersion.replace(/^v/, "")}_x64-setup.exe`;
    }
    if (heroLabel) {
      heroLabel.textContent = isEn ? "Download for Windows" : "Скачать для Windows";
    }
    if (heroIcon) {
      heroIcon.innerHTML = PLATFORM_ICONS.windows;
    }
    if (heroSecondaryBtn) {
      heroSecondaryBtn.href = "#downloads";
    }
    if (heroSecondaryLabel) {
      heroSecondaryLabel.textContent = isEn ? "All Platforms" : "Все платформы";
    }
    if (heroSubnoteText) {
      heroSubnoteText.innerHTML = isEn
        ? 'Windows 10 / 11 (64-bit) • <a href="#card-windows">Checksums & details ↓</a>'
        : 'Windows 10 / 11 (64-bit) • <a href="#card-windows">Параметры и SHA-256 ↓</a>';
    }
  } else if (state.userDetectedPlatform === "macos") {
    const cardMac = document.getElementById("card-macos");
    if (cardMac) {
      cardMac.classList.add("user-platform");
      addPlatformBadge(cardMac, state);
    }
    const btnMac = document.getElementById("btn-download-macos");
    if (heroBtn) {
      heroBtn.href = (btnMac && btnMac.href) || `https://github.com/OstKost/avari-gate/releases/download/${state.currentVersion}/AvariGate_${state.currentVersion.replace(/^v/, "")}_aarch64.dmg`;
    }
    if (heroLabel) {
      heroLabel.textContent = isEn ? "Download for macOS" : "Скачать для macOS";
    }
    if (heroIcon) {
      heroIcon.innerHTML = PLATFORM_ICONS.macos;
    }
    if (heroSecondaryBtn) {
      heroSecondaryBtn.href = "#downloads";
    }
    if (heroSecondaryLabel) {
      heroSecondaryLabel.textContent = isEn ? "All Platforms" : "Все платформы";
    }
    if (heroSubnoteText) {
      heroSubnoteText.innerHTML = isEn
        ? 'macOS 12+ (Apple Silicon) • <a href="#card-macos">Checksums & details ↓</a>'
        : 'macOS 12+ (Apple Silicon) • <a href="#card-macos">Параметры и SHA-256 ↓</a>';
    }
  } else if (state.userDetectedPlatform === "android") {
    const cardAndroid = document.getElementById("card-android");
    if (cardAndroid) {
      cardAndroid.classList.add("user-platform");
      addPlatformBadge(cardAndroid, state);
    }
    const btnAndroid = document.getElementById("btn-download-android");
    if (heroBtn) {
      heroBtn.href = (btnAndroid && btnAndroid.href) || `https://github.com/OstKost/avari-gate/releases/download/${state.currentVersion}/AvariGate-${state.currentVersion.replace(/^v/, "")}-android.apk`;
    }
    if (heroLabel) {
      heroLabel.textContent = isEn ? "Download for Android" : "Скачать для Android";
    }
    if (heroIcon) {
      heroIcon.innerHTML = PLATFORM_ICONS.android;
    }
    if (heroSecondaryBtn) {
      heroSecondaryBtn.href = "#downloads";
    }
    if (heroSecondaryLabel) {
      heroSecondaryLabel.textContent = isEn ? "All Platforms" : "Все платформы";
    }
    if (heroSubnoteText) {
      heroSubnoteText.innerHTML = isEn
        ? 'Android 8.0+ (ARM64 / x86_64) • <a href="#card-android">Checksums & details ↓</a>'
        : 'Android 8.0+ (ARM64 / x86_64) • <a href="#card-android">Параметры и SHA-256 ↓</a>';
    }
  } else if (state.userDetectedPlatform === "linux") {
    const cardLinux = document.getElementById("card-linux");
    if (cardLinux) {
      cardLinux.classList.add("user-platform");
      addPlatformBadge(cardLinux, state);
    }
    if (heroBtn) {
      heroBtn.href = "#card-linux";
    }
    if (heroLabel) {
      heroLabel.textContent = isEn ? "Download for Linux" : "Скачать для Linux";
    }
    if (heroIcon) {
      heroIcon.innerHTML = PLATFORM_ICONS.linux;
    }
    if (heroSecondaryBtn) {
      heroSecondaryBtn.href = "#downloads";
    }
    if (heroSecondaryLabel) {
      heroSecondaryLabel.textContent = isEn ? "All Platforms" : "Все платформы";
    }
    if (heroSubnoteText) {
      heroSubnoteText.innerHTML = isEn
        ? 'Ubuntu, Debian & Arch • <a href="#card-linux">Packages & repositories ↓</a>'
        : 'Ubuntu, Debian и Arch • <a href="#card-linux">Пакеты и репозитории ↓</a>';
    }
  } else {
    // If detection failed / unknown / iOS: user requested "если не получилось - просто Скачать"
    if (heroBtn) {
      heroBtn.href = "#downloads";
    }
    if (heroLabel) {
      heroLabel.textContent = isEn ? "Download" : "Скачать";
    }
    if (heroIcon) {
      heroIcon.innerHTML = PLATFORM_ICONS.default;
    }
    if (heroSecondaryBtn) {
      heroSecondaryBtn.href = "https://github.com/OstKost/avari-gate/releases/latest";
    }
    if (heroSecondaryLabel) {
      heroSecondaryLabel.textContent = "GitHub Releases";
    }
    if (heroSubnoteText) {
      heroSubnoteText.innerHTML = isEn
        ? 'Available for Windows, macOS, Android, and Linux • <a href="#downloads">Choose platform ↓</a>'
        : 'Доступно для Windows, macOS, Android и Linux • <a href="#downloads">Выбрать платформу ↓</a>';
    }
  }
}

function addPlatformBadge(cardElement, state) {
  const existingBadge = cardElement.querySelector(".platform-detected-pill");
  if (existingBadge) return;

  const pill = document.createElement("span");
  pill.className = "platform-detected-pill";
  pill.style.cssText = "position:absolute; top:-10px; right:16px; background:var(--accent); color:#030712; font-size:11px; font-weight:800; padding:3px 10px; border-radius:9999px; box-shadow:0 0 10px var(--accent-glow);";
  pill.dataset.i18n = "common.yourPlatform";
  pill.textContent = (i18n[state.currentLang] && i18n[state.currentLang]["common.yourPlatform"]) || "★ Ваша система";
  cardElement.appendChild(pill);
}


export { updateVersionElements, fetchLatestRelease, detectUserPlatform };

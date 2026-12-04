import { i18n } from "./i18n.js";
import { initHeroSphere } from "./hero-sphere.js";
import { updateVersionElements, fetchLatestRelease, detectUserPlatform } from "./downloads.js";
import { updateThemeDisplay } from "./themes.js";
import { initScreenshotGallery } from "./gallery.js";
import { state } from "./state.js";

try {
  const savedLang = localStorage.getItem("avarigate_lang");
  if (savedLang === "ru" || savedLang === "en") {
    state.currentLang = savedLang;
  } else {
    const navLang = navigator.language || navigator.userLanguage || "ru";
    if (navLang.startsWith("en")) {
      state.currentLang = "en";
    }
  }
} catch (e) {}


let refreshScreenshotGallery;

function setLanguage(lang) {
  if (!i18n[lang]) return;
  state.currentLang = lang;

  try {
    localStorage.setItem("avarigate_lang", lang);
  } catch (e) {}

  document.documentElement.setAttribute("lang", lang);

  // Update all elements with data-i18n
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (i18n[lang] && i18n[lang][key]) {
      el.innerHTML = i18n[lang][key];
    }
  });

  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria-label");
    if (i18n[lang] && i18n[lang][key]) el.setAttribute("aria-label", i18n[lang][key]);
  });

  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");
    if (i18n[lang] && i18n[lang][key]) el.setAttribute("title", i18n[lang][key]);
  });

  document.querySelectorAll("[data-i18n-content]").forEach((el) => {
    const key = el.getAttribute("data-i18n-content");
    if (i18n[lang] && i18n[lang][key]) el.setAttribute("content", i18n[lang][key]);
  });

  // Update language indicator toggle buttons
  const langCurrent = document.getElementById("lang-current");
  const langOther = document.getElementById("lang-other");
  if (langCurrent && langOther) {
    if (lang === "ru") {
      langCurrent.textContent = "RU";
      langCurrent.classList.add("active-lang");
      langOther.textContent = "EN";
      langOther.classList.remove("active-lang");
    } else {
      langCurrent.textContent = "RU";
      langCurrent.classList.remove("active-lang");
      langOther.textContent = "EN";
      langOther.classList.add("active-lang");
    }
  }

  // Apply dynamic version labels (preserves fetched version across switches)
  updateVersionElements(state);

  refreshScreenshotGallery?.();

  // Update theme showcase screenshot
  const activeThemeBtn = document.querySelector(".theme-btn.active");
  if (activeThemeBtn) {
    const themeId = activeThemeBtn.getAttribute("data-theme-id");
    updateThemeDisplay(themeId, state, i18n);
  }

  // Keep the changelog toggle label consistent with its expanded state
  const olderToggle = document.getElementById("toggle-older-releases");
  const olderToggleText = document.getElementById("toggle-older-text");
  if (olderToggle && olderToggleText) {
    const expanded = olderToggle.getAttribute("aria-expanded") === "true";
    const key = expanded ? "changelog.hideOlder" : "changelog.showOlder";
    if (i18n[lang] && i18n[lang][key]) olderToggleText.textContent = i18n[lang][key];
  }
}

function copyToClipboard(text, buttonEl, successText) {
  if (!navigator.clipboard) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      showSuccess();
    } catch (e) {
      console.error("ExecCommand copy failed", e);
    }
    document.body.removeChild(textArea);
    return;
  }

  navigator.clipboard.writeText(text).then(showSuccess).catch((err) => {
    console.error("Clipboard copy failed: ", err);
  });

  function showSuccess() {
    const originalHtml = buttonEl.innerHTML;
    buttonEl.innerHTML = `✓ ${successText}`;
    setTimeout(() => {
      buttonEl.innerHTML = originalHtml;
    }, 2200);
  }
}

// ==========================================================================
// 10. Initialization & Event Listeners
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  // Apply initial language & version labels
  setLanguage(state.currentLang);

  // Animated connection sphere above the hero headline
  initHeroSphere();

  // Platform detection
  detectUserPlatform(state);

  // Async release fetch
  fetchLatestRelease(state);

  // Language switcher button
  const langToggle = document.getElementById("lang-toggle");
  if (langToggle) {
    langToggle.addEventListener("click", () => {
      const nextLang = state.currentLang === "ru" ? "en" : "ru";
      setLanguage(nextLang);
    });
  }

  // Mobile drawer toggle & accessibility
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("open");
      mobileBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      mobileDrawer.setAttribute("aria-hidden", isOpen ? "false" : "true");
    });

    mobileDrawer.querySelectorAll(".mobile-link, a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("open");
        mobileBtn.setAttribute("aria-expanded", "false");
        mobileDrawer.setAttribute("aria-hidden", "true");
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileDrawer.classList.contains("open")) {
        mobileDrawer.classList.remove("open");
        mobileBtn.setAttribute("aria-expanded", "false");
        mobileDrawer.setAttribute("aria-hidden", "true");
        mobileBtn.focus();
      }
    });
  }

  // Sticky Navbar scroll state
  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 40) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }, { passive: true });

  // Theme selector buttons
  const themeBtns = Array.from(document.querySelectorAll(".theme-btn"));
  themeBtns.forEach((btn, index) => {
    btn.setAttribute("tabindex", btn.classList.contains("active") ? "0" : "-1");
    btn.addEventListener("click", () => {
      themeBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
        b.setAttribute("tabindex", "-1");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      btn.setAttribute("tabindex", "0");
      const themeId = btn.getAttribute("data-theme-id");
      updateThemeDisplay(themeId, state, i18n);
    });
    btn.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      let next = index;
      if (e.key === "ArrowRight") next = (index + 1) % themeBtns.length;
      if (e.key === "ArrowLeft") next = (index - 1 + themeBtns.length) % themeBtns.length;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = themeBtns.length - 1;
      themeBtns[next].focus();
      themeBtns[next].click();
    });
  });

  // Initialize the desktop screenshot gallery
  refreshScreenshotGallery = initScreenshotGallery(state, i18n);

  // FAQ Accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const questionBtn = item.querySelector(".faq-question");
    if (questionBtn) {
      questionBtn.addEventListener("click", () => {
        const isOpen = item.classList.contains("open");
        faqItems.forEach((i) => {
          i.classList.remove("open");
          const btn = i.querySelector(".faq-question");
          if (btn) btn.setAttribute("aria-expanded", "false");
        });

        if (!isOpen) {
          item.classList.add("open");
          questionBtn.setAttribute("aria-expanded", "true");
        }
      });
    }
  });

  // Changelog: latest release open, older releases collapsed behind a button
  const olderToggle = document.getElementById("toggle-older-releases");
  const olderList = document.getElementById("older-releases-list");
  const olderToggleText = document.getElementById("toggle-older-text");

  function applyChangelogState(expanded) {
    if (!olderToggle || !olderList) return;
    olderList.classList.toggle("collapsed", !expanded);
    olderList.setAttribute("aria-hidden", expanded ? "false" : "true");
    olderToggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    if (olderToggleText && i18n[state.currentLang]) {
      const key = expanded ? "changelog.hideOlder" : "changelog.showOlder";
      if (i18n[state.currentLang][key]) olderToggleText.textContent = i18n[state.currentLang][key];
    }
  }

  if (olderToggle && olderList) {
    // Respect the current state (collapsed by default in markup).
    applyChangelogState(olderToggle.getAttribute("aria-expanded") === "true");
    olderToggle.addEventListener("click", () => {
      const expanded = olderToggle.getAttribute("aria-expanded") !== "true";
      applyChangelogState(expanded);
    });
  }

  // Generic data-copy-target buttons
  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.getAttribute("data-copy-target"));
      if (!target) return;
      const successMsg = state.currentLang === "en" ? "Copied!" : "Скопировано!";
      copyToClipboard(target.textContent, btn, successMsg);
    });
  });

  // SHA-256 Copy Button
  const copyShaBtn = document.getElementById("copy-sha-btn");
  const shaContent = document.getElementById("sha256-content");
  if (copyShaBtn && shaContent) {
    copyShaBtn.addEventListener("click", () => {
      const hashes = shaContent.textContent;
      const successMsg = state.currentLang === "en" ? "Copied!" : "Скопировано!";
      copyToClipboard(hashes, copyShaBtn, successMsg);
    });
  }
});

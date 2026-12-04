const screenshots = [
  { file: "desktop-connected", label: "hero.tabConnected", caption: "hero.captionConnected" },
  { file: "desktop-profiles", label: "hero.tabProfiles", caption: "hero.captionProfiles" },
  { file: "desktop-split-tunneling", label: "hero.tabSplit", caption: "hero.captionSplit" },
];

export function initScreenshotGallery(state, i18n) {
  const root = document.querySelector(".hero-visual .device-frame");
  if (!root) return;

  root.classList.add("screenshot-gallery");
  root.innerHTML = `
    <button class="gallery-stage" type="button">
      <img class="gallery-main" alt="">
      <span class="gallery-zoom">↗</span>
    </button>
    <div class="gallery-description">
      <div><strong></strong><p></p></div>
      <div class="gallery-controls">
        <button data-step="-1" aria-label="Previous / Назад">←</button>
        <span></span>
        <button data-step="1" aria-label="Next / Вперёд">→</button>
      </div>
    </div>
    <div class="gallery-thumbnails" role="tablist"></div>
  `;

  const dialog = document.createElement("dialog");
  dialog.className = "screenshot-dialog";
  dialog.innerHTML = '<button class="gallery-close" aria-label="Close / Закрыть">×</button><img alt=""><p></p>';
  document.body.append(dialog);

  const stage = root.querySelector(".gallery-stage");
  const image = root.querySelector(".gallery-main");
  const thumbnails = root.querySelector(".gallery-thumbnails");
  const title = root.querySelector(".gallery-description strong");
  const caption = root.querySelector(".gallery-description p");
  const counter = root.querySelector(".gallery-controls span");
  const dialogImage = dialog.querySelector("img");
  const dialogCaption = dialog.querySelector("p");
  const last = screenshots.length - 1;
  let index = 0;
  let loadId = 0;
  let startX = 0;

  function screenshotSource(entry) {
    const suffix = state.currentLang === "en" ? "-en" : "";
    return `./assets/screenshots/${entry.file}${suffix}.png`;
  }

  function select(next) {
    index = (next + screenshots.length) % screenshots.length;
    render();
  }

  function render() {
    const dictionary = i18n[state.currentLang];
    const entry = screenshots[index];
    const src = screenshotSource(entry);
    const currentLoad = ++loadId;
    const loader = new Image();
    image.classList.add("gallery-loading");
    loader.onload = () => {
      if (currentLoad !== loadId) return;
      image.src = src;
      image.alt = dictionary[entry.label];
      image.classList.remove("gallery-loading");
    };
    loader.onerror = () => {
      if (currentLoad === loadId) image.classList.remove("gallery-loading");
    };
    loader.src = src;

    title.textContent = dictionary[entry.label];
    caption.textContent = dictionary[entry.caption];
    counter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(screenshots.length).padStart(2, "0")}`;
    thumbnails.replaceChildren();
    screenshots.forEach((screenshot, position) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gallery-thumb";
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(position === index));
      button.tabIndex = position === index ? 0 : -1;
      const thumbnail = document.createElement("img");
      thumbnail.src = screenshotSource(screenshot);
      thumbnail.alt = "";
      thumbnail.loading = "lazy";
      const label = document.createElement("span");
      label.textContent = dictionary[screenshot.label];
      button.append(thumbnail, label);
      button.onclick = () => select(position);
      button.onkeydown = (event) => {
        const destinations = { ArrowRight: position + 1, ArrowLeft: position - 1, Home: 0, End: last };
        if (!Object.hasOwn(destinations, event.key)) return;
        event.preventDefault();
        select(destinations[event.key]);
        thumbnails.children[index].focus();
      };
      thumbnails.append(button);
    });
  }

  root.querySelectorAll("[data-step]").forEach((button) => {
    button.onclick = () => select(index + Number(button.dataset.step));
  });
  stage.onclick = () => {
    const entry = screenshots[index];
    const dictionary = i18n[state.currentLang];
    dialogImage.src = screenshotSource(entry);
    dialogImage.alt = dictionary[entry.label];
    dialogCaption.textContent = dictionary[entry.caption];
    dialog.showModal();
  };
  dialog.querySelector("button").onclick = () => dialog.close();
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  stage.addEventListener("touchstart", (event) => {
    startX = event.changedTouches[0].clientX;
  }, { passive: true });
  stage.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0].clientX - startX;
    if (Math.abs(distance) > 50) select(index + (distance < 0 ? 1 : -1));
  }, { passive: true });

  render();
  return render;
}

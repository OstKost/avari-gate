// ==========================================================================
// 4b. Hero Connection Sphere
//
// Состояние connected записано из настоящего desktop-рендерера
// (desktop/ui/src/sphere.ts) в зацикленное видео с кроссфейдом на стыке.
// Исходный код рендерера в публичный лендинг не попадает. Reduced motion
// оставляет статичный постер, а вне экрана видео ставится на паузу.
// ==========================================================================

const HERO_SPHERE_STATE = "connected";

function initHeroSphere() {
  const video = document.getElementById("hero-sphere-video");
  if (!video) return;

  const ripples = document.getElementById("hero-sphere-ripples");

  // Кольца-волны, как в desktop UI, расходятся только у подключённого
  // профиля; при reduced motion CSS отключает их анимацию.
  if (ripples && HERO_SPHERE_STATE === "connected") {
    ripples.classList.add("is-active");
  }

  const motionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  const play = () => {
    const started = video.play();
    if (started && typeof started.catch === "function") {
      // Автовоспроизведение может быть запрещено — остаётся постер.
      started.catch(() => {});
    }
  };

  const applyMotionPreference = () => {
    if (motionQuery && motionQuery.matches) {
      video.pause();
    } else {
      play();
    }
  };

  applyMotionPreference();

  if (motionQuery) {
    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", applyMotionPreference);
    } else if (typeof motionQuery.addListener === "function") {
      motionQuery.addListener(applyMotionPreference);
    }
  }

  // Не жжём кадры, когда герой-блок ушёл за пределы экрана.
  const wrap = video.parentElement;
  if (wrap && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !(motionQuery && motionQuery.matches)) {
            play();
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0 }
    );
    observer.observe(wrap);
  }

  // Освобождаем декодер, если страница выгружается.
  window.addEventListener(
    "pagehide",
    () => {
      video.pause();
    },
    { once: true }
  );
}

export { initHeroSphere };

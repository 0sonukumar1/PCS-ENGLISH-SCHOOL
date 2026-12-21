const AUTO_PLAY_MS = 3000;
const TRANSITION_CSS = "transform 0.5s ease-in-out";

const sliderEl = document.getElementById("slider");
const slidesEl = document.getElementById("slides");
const realSlides = [...slidesEl.children];
const totalSlides = realSlides.length;
const dotsEl = document.getElementById("dots");

const firstClone = realSlides[0].cloneNode(true);
const lastClone = realSlides[totalSlides - 1].cloneNode(true);
slidesEl.appendChild(firstClone);
slidesEl.insertBefore(lastClone, realSlides[0]);

let trackIndex = 1;
let timerId = null;

let isTouching = false;
let startX = 0;
let deltaX = 0;

for (let i = 0; i < totalSlides; i++) {
  const dot = document.createElement("button");
  dot.className = "dot" + (i === 0 ? " active" : "");
  dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
  dot.addEventListener("click", () => {
    moveToTrack(i + 1);
    restartAutoPlay();
  });
  dotsEl.appendChild(dot);
}

function updateDots() {
  let realIndex = trackIndex - 1;
  if (realIndex < 0) realIndex = totalSlides - 1;
  if (realIndex >= totalSlides) realIndex = 0;

  [...dotsEl.children].forEach((dot, idx) => {
    dot.classList.toggle("active", idx === realIndex);
  });
}

function setTranslate(animate = true, extraPx = 0) {
  slidesEl.style.transition = animate ? TRANSITION_CSS : "none";
  const basePercent = -trackIndex * 100;
  slidesEl.style.transform =
    extraPx !== 0
      ? `translateX(calc(${basePercent}% + ${extraPx}px))`
      : `translateX(${basePercent}%)`;
  updateDots();
}

function moveToTrack(nextTrackIndex) {
  if (trackIndex === 0) {
    trackIndex = totalSlides;
    setTranslate(false);
    void slidesEl.offsetWidth;
  } else if (trackIndex === totalSlides + 1) {
    trackIndex = 1;
    setTranslate(false);
    void slidesEl.offsetWidth;
  }

  trackIndex = nextTrackIndex;
  setTranslate(true);
}

slidesEl.addEventListener("transitionend", () => {
  if (trackIndex === totalSlides + 1) {
    trackIndex = 1;
    setTranslate(false);
  } else if (trackIndex === 0) {
    trackIndex = totalSlides;
    setTranslate(false);
  }
});

function startAutoPlay() {
  stopAutoPlay();
  timerId = setInterval(() => moveToTrack(trackIndex + 1), AUTO_PLAY_MS);
}

function stopAutoPlay() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function restartAutoPlay() {
  startAutoPlay();
}

document.getElementById("prevBtn").addEventListener("click", () => {
  moveToTrack(trackIndex - 1);
  restartAutoPlay();
});

document.getElementById("nextBtn").addEventListener("click", () => {
  moveToTrack(trackIndex + 1);
  restartAutoPlay();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") {
    moveToTrack(trackIndex - 1);
    restartAutoPlay();
  }
  if (e.key === "ArrowRight") {
    moveToTrack(trackIndex + 1);
    restartAutoPlay();
  }
});

slidesEl.addEventListener(
  "touchstart",
  (e) => {
    if (e.touches.length !== 1) return;
    stopAutoPlay();
    isTouching = true;
    startX = e.touches[0].clientX;
    deltaX = 0;

    if (trackIndex === 0) {
      trackIndex = totalSlides;
      setTranslate(false);
    } else if (trackIndex === totalSlides + 1) {
      trackIndex = 1;
      setTranslate(false);
    }
  },
  { passive: true },
);

slidesEl.addEventListener(
  "touchmove",
  (e) => {
    if (!isTouching) return;
    deltaX = e.touches[0].clientX - startX;
    setTranslate(false, deltaX);
  },
  { passive: true },
);

slidesEl.addEventListener("touchend", () => {
  if (!isTouching) return;
  isTouching = false;

  const threshold = sliderEl.clientWidth * 0.18;
  if (deltaX < -threshold) {
    moveToTrack(trackIndex + 1);
  } else if (deltaX > threshold) {
    moveToTrack(trackIndex - 1);
  } else {
    setTranslate(true);
  }

  deltaX = 0;
  restartAutoPlay();
});

sliderEl.addEventListener("mouseenter", stopAutoPlay);
sliderEl.addEventListener("mouseleave", startAutoPlay);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopAutoPlay();
  else startAutoPlay();
});

[...slidesEl.querySelectorAll("img")].forEach((img) => {
  if (typeof img.decode === "function") {
    img.decode().catch(() => {});
  }
});

setTranslate(false);
startAutoPlay();

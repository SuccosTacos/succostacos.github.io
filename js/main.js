//currently doesnt work
console.log("main.js loaded");

document.querySelectorAll("[data-audio-player]").forEach((player) => {
  const audio = player.querySelector("audio");
  const toggle = player.querySelector(".audio-player__toggle");
  const seek = player.querySelector(".audio-player__seek");
  const timeLabel = player.querySelector(".audio-player__time");

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${String(secs).padStart(2, "0")}`;
  };

  toggle.addEventListener("click", () => {
    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
    }
  });

  audio.addEventListener("play", () => {
    toggle.textContent = "Pause";
    toggle.setAttribute("aria-label", "Pause sound mark");
  });

  audio.addEventListener("pause", () => {
    toggle.textContent = "Play";
    toggle.setAttribute("aria-label", "Play sound mark");
  });

  audio.addEventListener("loadedmetadata", () => {
    timeLabel.textContent = `0:00 / ${formatTime(audio.duration)}`;
  });

  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    seek.value = (audio.currentTime / audio.duration) * 100;
    timeLabel.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
  });

  seek.addEventListener("input", () => {
    if (!audio.duration) return;
    audio.currentTime = (Number(seek.value) / 100) * audio.duration;
  });
});

document.querySelectorAll("[data-sound]").forEach((btn) => {
  const audio = new Audio(btn.dataset.sound);
  audio.preload = "none";
  btn.addEventListener("click", () => {
    console.log("clicked", btn.dataset.sound);
    audio.currentTime = 0;
    audio
      .play()
      .then(() => console.log("playing"))
      .catch((e) => console.error("play failed", e));
  });
});

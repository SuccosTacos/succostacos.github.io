// Mobiles Menü: Ohne JavaScript bleibt die Navigation einfach sichtbar.
(() => {
  const toggle = document.querySelector(".nav-toggle");
  const list = document.querySelector(".nav-list");
  if (!toggle || !list) return;

  document.documentElement.classList.add("nav-js");

  const setOpen = (open) => toggle.setAttribute("aria-expanded", String(open));

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  // Esc schließt das Menü und gibt den Fokus an den Button zurück
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
})();

const click = new Audio("assets/audio/klick.mp3");
click.volume = 0.3;

document.querySelectorAll("button, .btn").forEach((el) => {
  el.addEventListener("click", () => {
    if (el !== toggle) {
      click.currentTime = 0;
      click.play();
    }
  });
  const form = $("#contact-form");
  if (form)
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      say("Message received (mock). Nothing was sent or stored.");
      form.reset();
    });
});

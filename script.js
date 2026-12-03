// Personalizá la invitación desde este único objeto.
const EVENT_CONFIG = {
  name: "Maylen",
  age: 15,
  date: "2026-12-26T21:00:00-03:00",
  shortDate: "26 · 12 · 2026",
  longDate: "Lunes 26 de diciembre · 21:00 horas",
  venue: "Salón La Arboleda",
  address: "Quincho El Paraiso",
  mapUrl: "https://maps.app.goo.gl/SspXFj6pALw7UQi17",
  rsvpDeadline: "30 de septiembre",
  whatsapp: "5493804493946",
};

const $ = (selector) => document.querySelector(selector);

function applyConfig() {
  document.title = `Mis ${EVENT_CONFIG.age} — ${EVENT_CONFIG.name}`;
  $("#heroAge").textContent = EVENT_CONFIG.age;
  $("#heroName").textContent = EVENT_CONFIG.name;
  $("#signature").textContent = EVENT_CONFIG.name;
  $("#footerName").textContent = EVENT_CONFIG.name;
  $("#heroDate").textContent = EVENT_CONFIG.shortDate;
  $("#detailDate").innerHTML = EVENT_CONFIG.longDate.replace(" · ", "<br>");
  $("#venueName").textContent = EVENT_CONFIG.venue;
  $("#venueAddress").textContent = EVENT_CONFIG.address;
  $("#mapLink").href = EVENT_CONFIG.mapUrl;
  $("#rsvpDeadline").textContent = EVENT_CONFIG.rsvpDeadline;
}

function updateCountdown() {
  const distance = new Date(EVENT_CONFIG.date).getTime() - Date.now();
  if (distance <= 0) {
    $(".timer").hidden = true;
    $("#countdownDone").hidden = false;
    return;
  }
  const day = 86400000;
  $("#days").textContent = String(Math.floor(distance / day)).padStart(3, "0");
  $("#hours").textContent = String(
    Math.floor((distance % day) / 3600000),
  ).padStart(2, "0");
  $("#minutes").textContent = String(
    Math.floor((distance % 3600000) / 60000),
  ).padStart(2, "0");
  $("#seconds").textContent = String(
    Math.floor((distance % 60000) / 1000),
  ).padStart(2, "0");
}

function downloadCalendarEvent() {
  const start = new Date(EVENT_CONFIG.date);
  const end = new Date(start.getTime() + 6 * 60 * 60 * 1000);
  const format = (date) =>
    date
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const content = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "BEGIN:VEVENT",
    `DTSTART:${format(start)}`,
    `DTEND:${format(end)}`,
    `SUMMARY:Los ${EVENT_CONFIG.age} de ${EVENT_CONFIG.name}`,
    `LOCATION:${EVENT_CONFIG.venue}, ${EVENT_CONFIG.address}`,
    "DESCRIPTION:¡Te esperamos para celebrar juntos!",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([content], { type: "text/calendar" }),
  );
  link.download = `mis-${EVENT_CONFIG.age}-${EVENT_CONFIG.name.toLowerCase()}.ics`;
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("Fecha agregada. Revisá tus descargas.");
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function setupRsvp() {
  $("#rsvpForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = [
      `¡Hola! Soy ${data.get("guestName")}.`,
      `Confirmación: ${data.get("attendance")}.`,
      data.get("song") ? `Canción sugerida: ${data.get("song")}.` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const url = `https://wa.me/${EVENT_CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener");
    showToast("¡Gracias! Abrimos WhatsApp para completar el envío.");
  });
}

function setupInteractions() {
  $("#calendarButton").addEventListener("click", downloadCalendarEvent);

  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
    { threshold: 0.12 },
  );
  document
    .querySelectorAll(".reveal")
    .forEach((element) => observer.observe(element));

  document
    .querySelectorAll(".details__grid .reveal")
    .forEach((element, index) => {
      element.style.setProperty("--reveal-delay", `${index * 120}ms`);
    });

  window.addEventListener(
    "scroll",
    () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      $("#scrollProgress").style.width =
        `${max ? (window.scrollY / max) * 100 : 0}%`;
    },
    { passive: true },
  );
}

function setupLightEffects() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hero = $(".hero");
  const halo = document.createElement("span");
  const sparkles = document.createElement("span");
  halo.className = "pointer-halo";
  sparkles.className = "pointer-sparkles";
  halo.setAttribute("aria-hidden", "true");
  sparkles.setAttribute("aria-hidden", "true");
  hero.append(halo, sparkles);

  function placeEffect(effect, event) {
    const bounds = hero.getBoundingClientRect();
    effect.style.left = `${event.clientX - bounds.left}px`;
    effect.style.top = `${event.clientY - bounds.top}px`;
  }

  let frame = 0;
  function hideHalo() {
    cancelAnimationFrame(frame);
    halo.classList.remove("is-lit");
  }

  hero.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse" || reducedMotion.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        placeEffect(halo, event);
        halo.classList.add("is-lit");
      });
    },
    { passive: true },
  );
  hero.addEventListener("pointerleave", hideHalo);

  let burst;
  hero.addEventListener(
    "pointerdown",
    (event) => {
      if (reducedMotion.matches || event.button !== 0 || !sparkles.animate)
        return;
      placeEffect(sparkles, event);
      burst?.cancel();
      burst = sparkles.animate(
        [
          { opacity: 0.85, transform: "scale(.25) rotate(-15deg)" },
          { opacity: 0, transform: "scale(1.3) rotate(16deg)" },
        ],
        { duration: 850, easing: "ease-out" },
      );
    },
    { passive: true },
  );

  reducedMotion.addEventListener("change", () => {
    hideHalo();
    burst?.cancel();
  });
}

applyConfig();
updateCountdown();
window.setInterval(updateCountdown, 1000);
setupRsvp();
setupInteractions();
setupLightEffects();

document
  .querySelectorAll(".hero, main > .section, footer")
  .forEach((section) => {
    const garden = document.createElement("div");
    garden.className = "animated-garden";
    garden.setAttribute("aria-hidden", "true");
    section.prepend(garden);
  });

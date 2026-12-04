// Personalizá la invitación desde este único objeto.
const EVENT_CONFIG = {
  name: "Mailen",
  age: 15,
  date: "2026-12-26T21:00:00-03:00",
  timeZone: "America/Argentina/La_Rioja",
  venue: "Quincho El Paraiso",
  address: "",
  mapUrl: "https://maps.app.goo.gl/SspXFj6pALw7UQi17",
  rsvpDeadline: "30 de septiembre",
  whatsapp: "5493804493946",
};

const byId = (id) => document.getElementById(id);
const start = new Date(EVENT_CONFIG.date);

function applyConfig() {
  const { name, age, date, timeZone, venue, address, mapUrl, rsvpDeadline } =
    EVENT_CONFIG;
  const format = (options) =>
    new Intl.DateTimeFormat("es-AR", { timeZone, ...options }).format(start);
  const shortDate = format({
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).replaceAll("/", " · ");
  const longDate = format({ weekday: "long", day: "numeric", month: "long" });

  document.title = `Mis ${age} — ${name}`;
  byId("heroAge").textContent = age;
  for (const id of ["heroName", "signature", "footerName"]) {
    byId(id).textContent = name;
  }
  for (const id of ["heroDate", "footerDate"]) {
    const dateLabel = byId(id);
    dateLabel.textContent = shortDate;
    dateLabel.dateTime = date.slice(0, 10);
  }
  byId("detailDate").textContent = longDate[0].toLocaleUpperCase("es-AR") + longDate.slice(1);
  byId("detailTime").textContent = `${format({ timeStyle: "short", hourCycle: "h23" })} horas`;
  byId("venueName").textContent = venue;
  const venueAddress = byId("venueAddress");
  venueAddress.textContent = address;
  venueAddress.hidden = !address;
  byId("mapLink").href = mapUrl;
  byId("rsvpDeadline").textContent = rsvpDeadline;
}

function setupCountdown() {
  const days = byId("days");
  const hours = byId("hours");
  const minutes = byId("minutes");
  const seconds = byId("seconds");
  const interval = window.setInterval(updateCountdown, 1000);
  updateCountdown();

  function updateCountdown() {
    const remaining = Math.ceil((start.getTime() - Date.now()) / 1000);
    if (remaining <= 0) {
      window.clearInterval(interval);
      byId("timer").hidden = true;
      byId("countdownDone").hidden = false;
      return;
    }

    days.textContent = String(Math.floor(remaining / 86400)).padStart(3, "0");
    hours.textContent = String(Math.floor(remaining / 3600) % 24).padStart(2, "0");
    minutes.textContent = String(Math.floor(remaining / 60) % 60).padStart(2, "0");
    seconds.textContent = String(remaining % 60).padStart(2, "0");
  }
}

function downloadCalendarEvent() {
  const end = new Date(start.getTime() + 6 * 60 * 60 * 1000);
  const location = [EVENT_CONFIG.venue, EVENT_CONFIG.address].filter(Boolean).join(", ");
  const icsDate = (date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const escapeText = (value) =>
    value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/[;,]/g, "\\$&");
  const content = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Invitacion Web//Evento//ES",
    "BEGIN:VEVENT",
    `UID:${start.getTime()}-mis-${EVENT_CONFIG.age}@invitacionweb`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${escapeText(`Los ${EVENT_CONFIG.age} de ${EVENT_CONFIG.name}`)}`,
    `LOCATION:${escapeText(location)}`,
    "DESCRIPTION:¡Te esperamos para celebrar juntos!",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  const url = URL.createObjectURL(new Blob([content], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `mis-${EVENT_CONFIG.age}-${EVENT_CONFIG.name.toLowerCase()}.ics`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Archivo de calendario descargado.");
}

let toastTimeout;
function showToast(message) {
  const toast = byId("toast");
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function sendRsvp(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const name = data.get("guestName").trim();
  const song = data.get("song").trim();
  if (!name) {
    byId("guestName").focus();
    showToast("Escribí tu nombre para continuar.");
    return;
  }
  const message = [
    `¡Hola! Soy ${name}.`,
    `Confirmación: ${data.get("attendance")}.`,
  ];
  if (song) message.push(`Canción sugerida: ${song}.`);
  const url = `https://wa.me/${EVENT_CONFIG.whatsapp}?text=${encodeURIComponent(message.join("\n"))}`;
  window.open(url, "_blank", "noopener");
  showToast("Completá el envío en WhatsApp.");
}

function setupTextMotion() {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, intersectionRatio, boundingClientRect, rootBounds } of entries) {
      const { classList } = target;
      if (!isIntersecting) {
        classList.remove("text-arrived", "text-arrived--from-top");
        continue;
      }
      if (intersectionRatio < 0.2) continue;

      if (target.matches(".quote")) {
        classList.add("text-arrived-sparkles");
        observer.unobserve(target);
        continue;
      }

      if (classList.contains("text-arrived")) continue;
      const viewportMiddle = rootBounds ? (rootBounds.top + rootBounds.bottom) / 2 : window.innerHeight / 2;
      const textMiddle = (boundingClientRect.top + boundingClientRect.bottom) / 2;
      classList.toggle("text-arrived--from-top", textMiddle < viewportMiddle);
      classList.add("text-arrived");
    }
  }, { threshold: [0, 0.2] });

  document.querySelectorAll(
    "main h2, .detail h3, .detail__copy p, .letter__paper p, .quote, .quote blockquote, .rsvp__intro p, footer p",
  )
    .forEach((element) => observer.observe(element));
}

function setupTouchSparkles() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "touch" || reducedMotion.matches) return;

    const sparkle = document.createElement("span");
    sparkle.className = "touch-sparkle";
    sparkle.setAttribute("aria-hidden", "true");
    sparkle.style.left = `${event.clientX}px`;
    sparkle.style.top = `${event.clientY}px`;
    document.body.append(sparkle);
    window.setTimeout(() => sparkle.remove(), 700);
  }, { passive: true });
}

function setupBackgroundMusic() {
  const audio = byId("backgroundMusic");
  const button = byId("musicToggle");
  const action = byId("musicAction");

  function updateButton() {
    const playing = !audio.paused && !audio.ended && !audio.error;
    button.setAttribute("aria-pressed", String(playing));
    button.setAttribute("aria-label", playing ? "Pausar música de fondo" : "Reproducir música de fondo");
    action.textContent = playing ? "Pausar música" : "Reproducir música";
  }

  for (const event of ["play", "pause", "ended", "error"]) {
    audio.addEventListener(event, updateButton);
  }

  button.addEventListener("click", async () => {
    if (!audio.paused) {
      audio.pause();
      return;
    }

    try {
      await audio.play();
    } catch (error) {
      if (error.name !== "AbortError") showToast("No pudimos reproducir la música.");
      updateButton();
    }
  });
}

applyConfig();
setupCountdown();
setupTextMotion();
setupTouchSparkles();
setupBackgroundMusic();
byId("calendarButton").addEventListener("click", downloadCalendarEvent);
byId("rsvpForm").addEventListener("submit", sendRsvp);

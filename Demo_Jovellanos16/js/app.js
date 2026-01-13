// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (!id || id === "#") return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });

    // Close mobile panel if open
    const mp = document.getElementById("mobilePanel");
    const burger = document.getElementById("burger");
    if (mp && burger && !mp.hidden) {
      mp.hidden = true;
      burger.setAttribute("aria-expanded", "false");
    }
  });
});

// Mobile menu toggle
const burger = document.getElementById("burger");
const mobilePanel = document.getElementById("mobilePanel");
if (burger && mobilePanel) {
  burger.addEventListener("click", () => {
    const open = mobilePanel.hidden === false;
    mobilePanel.hidden = open;
    burger.setAttribute("aria-expanded", String(!open));
  });
}

// Back to top
const toTop = document.getElementById("toTop");
if (toTop) {
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Opening hours check (Europe/Madrid)
function getMadridNow() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(now);

  const hh = parseInt(parts.find(p => p.type === "hour").value, 10);
  const mm = parseInt(parts.find(p => p.type === "minute").value, 10);
  return { hh, mm, minutes: hh * 60 + mm };
}

function isOpen(minutes) {
  // 13:00–16:00 and 20:00–23:00
  const lunchStart = 13 * 60, lunchEnd = 16 * 60;
  const dinnerStart = 20 * 60, dinnerEnd = 23 * 60;
  return (minutes >= lunchStart && minutes < lunchEnd) || (minutes >= dinnerStart && minutes < dinnerEnd);
}

function updateStatus() {
  const { minutes } = getMadridNow();
  const open = isOpen(minutes);
  const dot = document.getElementById("statusDot");
  const text = document.getElementById("statusText");
  if (!dot || !text) return;

  if (open) {
    dot.classList.add("open");
    text.textContent = "Abierto ahora";
  } else {
    dot.classList.remove("open");
    text.textContent = "Cerrado (ver horario)";
  }
}
updateStatus();
setInterval(updateStatus, 60 * 1000);

// Modal + Booking form -> WhatsApp message
const form = document.getElementById("bookingForm");
const modal = document.getElementById("modal");
const closeModal = document.getElementById("closeModal");
const openWhatsApp = document.getElementById("openWhatsApp");
const modalText = document.getElementById("modalText");

function showModal(msg, waUrl) {
  if (!modal || !modalText || !openWhatsApp) return;
  modalText.textContent = msg;
  openWhatsApp.href = waUrl;
  modal.classList.add("show");
}

function hideModal() {
  if (!modal) return;
  modal.classList.remove("show");
}

if (closeModal) closeModal.addEventListener("click", hideModal);
if (modal) {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) hideModal();
  });
}

// Date min = today (Madrid)
(function setMinDate(){
  const input = document.getElementById("date");
  if(!input) return;
  const now = new Date();
  const ymd = new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Madrid" }).format(now); // YYYY-MM-DD
  input.min = ymd;
  input.value = ymd;
})();

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = (data.get("name") || "").toString().trim();
    const phone = (data.get("phone") || "").toString().trim();
    const date = (data.get("date") || "").toString().trim();
    const time = (data.get("time") || "").toString().trim();
    const people = (data.get("people") || "").toString().trim();
    const area = (data.get("area") || "").toString().trim();
    const notes = (data.get("notes") || "").toString().trim();

    const lines = [
      "Hola Jovellanos 16 👋",
      "Quiero reservar mesa:",
      `• Nombre: ${name}`,
      `• Teléfono: ${phone}`,
      `• Día: ${date}`,
      `• Hora: ${time}`,
      `• Personas: ${people}`,
      `• Preferencia: ${area}`,
      notes ? `• Notas: ${notes}` : ""
    ].filter(Boolean);

    const text = encodeURIComponent(lines.join("\n"));
    const waUrl = `https://wa.me/34634127125?text=${text}`;

    showModal("Perfecto. Pulsa “Abrir WhatsApp” para enviar la reserva.", waUrl);
  });
}

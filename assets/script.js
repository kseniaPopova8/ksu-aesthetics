// Переключение языка
const languages = ["uk", "ru", "en"];
let language = "uk";
try {
  language = localStorage.getItem("ksu-static-language") || "uk";
} catch (error) {}
if (!languages.includes(language)) language = "uk";

function translate(key) {
  return translations[key]?.[languages.indexOf(language)] || key;
}

function applyLanguage() {
  document.documentElement.lang = language;
  document.title = "KSU Aesthetics — " + translate(document.body.dataset.title);
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = translate(element.dataset.i18n);
  });
  document.querySelectorAll("[data-placeholder]").forEach((element) => {
    element.placeholder = translate(element.dataset.placeholder);
  });
  document.querySelectorAll("[data-alt]").forEach((element) => {
    element.alt = translate(element.dataset.alt);
  });
  document.querySelectorAll("[data-aria]").forEach((element) => {
    element.setAttribute("aria-label", translate(element.dataset.aria));
  });
}

const languageSelect = document.getElementById("language");
languageSelect.value = language;
languageSelect.addEventListener("change", () => {
  language = languageSelect.value;
  try {
    localStorage.setItem("ksu-static-language", language);
  } catch (error) {}
  applyLanguage();
  document.dispatchEvent(new Event("languageChanged"));
});
applyLanguage();

const menu = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");
function closeMenu() {
  navigation.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
  menu.textContent = "☰";
}
menu.addEventListener("click", () => {
  const opened = navigation.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(opened));
  menu.textContent = opened ? "✕" : "☰";
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const filters = document.getElementById("filters");
if (filters) {
  const cards = document.querySelectorAll("[data-service]");
  const search = document.getElementById("service-search");
  let category = new URLSearchParams(location.search).get("category") || "all";
  if (
    ![...filters.children].some(
      (button) => button.dataset.category === category,
    )
  )
    category = "all";

  function filterServices() {
    let visible = 0;
    const query = search.value.trim().toLowerCase();
    cards.forEach((card) => {
      const matches =
        (category === "all" || card.dataset.group === category) &&
        translate(card.dataset.service + "_name")
          .toLowerCase()
          .includes(query);
      card.hidden = !matches;
      if (matches) visible++;
    });
    filters.querySelectorAll("button").forEach((button) => {
      button.classList.toggle("active", button.dataset.category === category);
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.category === category),
      );
    });
    document.getElementById("no-services").hidden = visible !== 0;
  }
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    category = button.dataset.category;
    filterServices();
  });
  search.addEventListener("input", filterServices);
  document.addEventListener("languageChanged", filterServices);
  filterServices();
}

const lightbox = document.getElementById("lightbox");
if (lightbox) {
  const photos = [...document.querySelectorAll("[data-photo]")];
  let activePhoto = 0;
  let previousFocus;
  function showPhoto(index) {
    activePhoto = (index + photos.length) % photos.length;
    document.getElementById("gallery-photo").src =
      photos[activePhoto].querySelector("img").src;
  }
  function closeGallery() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    previousFocus?.focus();
  }
  photos.forEach((button, index) => {
    button.addEventListener("click", () => {
      previousFocus = button;
      showPhoto(index);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      document.getElementById("close-gallery").focus();
    });
  });
  document
    .getElementById("close-gallery")
    .addEventListener("click", closeGallery);
  document
    .getElementById("prev-photo")
    .addEventListener("click", () => showPhoto(activePhoto - 1));
  document
    .getElementById("next-photo")
    .addEventListener("click", () => showPhoto(activePhoto + 1));
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeGallery();
  });
  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeGallery();
    if (event.key === "ArrowLeft") showPhoto(activePhoto - 1);
    if (event.key === "ArrowRight") showPhoto(activePhoto + 1);
  });
}

const slots = ["10:00", "11:30", "13:00", "14:30", "16:00", "17:30"];
const bookingKey = "ksu-static-appointments";
function getAppointments() {
  try {
    const saved = JSON.parse(localStorage.getItem(bookingKey));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}
function saveAppointments(appointments) {
  try {
    localStorage.setItem(bookingKey, JSON.stringify(appointments));
    return true;
  } catch (error) {
    return false;
  }
}
function todayKyiv() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Kyiv",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const getPart = (type) => parts.find((part) => part.type === type).value;
  return getPart("year") + "-" + getPart("month") + "-" + getPart("day");
}
function dayAfter(date, number) {
  const result = new Date(date + "T12:00:00Z");
  result.setUTCDate(result.getUTCDate() + number);
  return result.toISOString().slice(0, 10);
}
function openDay(date) {
  return new Date(date + "T12:00:00Z").getUTCDay() !== 0;
}
function formatDate(
  date,
  options = { day: "numeric", month: "long", year: "numeric" },
) {
  return new Date(date + "T12:00:00Z").toLocaleDateString(language, {
    ...options,
    timeZone: "UTC",
  });
}
function isAvailable(doctor, date, time, editingId) {
  if (!doctor || !date || !slots.includes(time) || !openDay(date)) return false;
  const today = todayKyiv();
  const currentTime = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Kyiv",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
  if (date < today || (date === today && time <= currentTime)) return false;
  return !getAppointments().some(
    (appointment) =>
      appointment.id !== editingId &&
      appointment.status !== "cancelled" &&
      appointment.doctor === doctor &&
      appointment.date === date &&
      appointment.time === time,
  );
}
function getService(id) {
  return services.find((service) => service.id === id);
}
function getDoctor(id) {
  return doctors.find((doctor) => doctor.id === id);
}

const bookingForm = document.getElementById("booking-form");
if (bookingForm) {
  const params = new URLSearchParams(location.search);
  const edit = getAppointments().find(
    (appointment) =>
      appointment.id === params.get("edit") &&
      appointment.status !== "cancelled",
  );
  const serviceSelect = document.getElementById("service-select");
  const doctorSelect = document.getElementById("doctor-select");
  const dateGrid = document.getElementById("date-grid");
  const timeGrid = document.getElementById("time-grid");
  const error = document.getElementById("booking-error");
  const nameInput = document.getElementById("client-name");
  const phoneInput = document.getElementById("client-phone");
  const emailInput = document.getElementById("client-email");
  const days = Array.from({ length: 30 }, (_, i) =>
    dayAfter(todayKyiv(), i),
  ).filter(openDay);
  let selectedService = edit?.service || params.get("service") || "";
  let selectedDoctor = edit?.doctor || params.get("doctor") || "";
  if (!getService(selectedService) && getDoctor(selectedDoctor)) {
    selectedService = services.find((s) =>
      getDoctor(selectedDoctor).groups.includes(s.group),
    ).id;
  }
  let selectedDate = days.includes(edit?.date) ? edit.date : "";
  let selectedTime = selectedDate ? edit.time : "";
  let dayPage = Math.max(0, Math.floor(days.indexOf(selectedDate) / 7));
  let savedBooking = null;

  function fillOptions() {
    serviceSelect.replaceChildren(new Option(translate("choose"), ""));
    services.forEach((service) =>
      serviceSelect.add(
        new Option(
          translate(service.id + "_name") + " · $" + service.price,
          service.id,
        ),
      ),
    );
    serviceSelect.value = selectedService;
    const service = getService(selectedService);
    const availableDoctors = doctors.filter(
      (doctor) => service && doctor.groups.includes(service.group),
    );
    doctorSelect.replaceChildren(new Option(translate("choose"), ""));
    availableDoctors.forEach((doctor) =>
      doctorSelect.add(new Option(translate(doctor.id + "_name"), doctor.id)),
    );
    if (!availableDoctors.some((doctor) => doctor.id === selectedDoctor))
      selectedDoctor = "";
    doctorSelect.value = selectedDoctor;
    doctorSelect.disabled = !service;
  }

  function updateSummary() {
    const service = getService(selectedService);
    const doctor = getDoctor(selectedDoctor);
    document.getElementById("summary-service").textContent = service
      ? translate(service.id + "_name")
      : "—";
    document.getElementById("summary-doctor").textContent = doctor
      ? translate(doctor.id + "_name")
      : "—";
    document.getElementById("summary-date").textContent = selectedDate
      ? formatDate(selectedDate)
      : "—";
    document.getElementById("summary-time").textContent = selectedTime || "—";
    document.getElementById("summary-price").textContent = service
      ? translate("from") + " $" + service.price
      : "—";
    document.getElementById("summary-photo").hidden = !service;
    if (service)
      document.getElementById("summary-image").src =
        "assets/images/" + service.image + ".jpg";
  }

  function renderTimes() {
    timeGrid.replaceChildren();
    slots.forEach((time) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = time;
      button.disabled = !isAvailable(
        selectedDoctor,
        selectedDate,
        time,
        edit?.id,
      );
      button.classList.toggle(
        "selected",
        selectedTime === time && !button.disabled,
      );
      button.setAttribute(
        "aria-pressed",
        String(selectedTime === time && !button.disabled),
      );
      button.addEventListener("click", () => {
        selectedTime = time;
        error.textContent = "";
        renderTimes();
        updateSummary();
      });
      timeGrid.append(button);
    });
  }

  function renderDates() {
    dateGrid.replaceChildren();
    const visibleDays = days.slice(dayPage * 7, dayPage * 7 + 7);
    document.getElementById("date-range").textContent =
      formatDate(visibleDays[0], { day: "numeric", month: "short" }) +
      " — " +
      formatDate(visibleDays[visibleDays.length - 1], {
        day: "numeric",
        month: "short",
      });
    visibleDays.forEach((date) => {
      const button = document.createElement("button");
      button.type = "button";
      button.disabled = !selectedDoctor;
      button.setAttribute("aria-label", formatDate(date));
      button.setAttribute("aria-pressed", String(selectedDate === date));
      button.classList.toggle("selected", selectedDate === date);
      const weekday = document.createElement("small");
      weekday.textContent = formatDate(date, { weekday: "short" });
      const number = document.createElement("strong");
      number.textContent = date.slice(-2);
      const month = document.createElement("small");
      month.textContent = formatDate(date, { month: "short" });
      button.append(weekday, number, month);
      button.addEventListener("click", () => {
        selectedDate = date;
        selectedTime = "";
        error.textContent = "";
        renderDates();
        renderTimes();
        updateSummary();
      });
      dateGrid.append(button);
    });
    document.getElementById("prev-days").disabled = dayPage === 0;
    document.getElementById("next-days").disabled =
      (dayPage + 1) * 7 >= days.length;
  }

  function refreshBooking() {
    fillOptions();
    renderDates();
    renderTimes();
    updateSummary();
    error.textContent = "";
  }
  serviceSelect.addEventListener("change", () => {
    selectedService = serviceSelect.value;
    selectedDoctor = "";
    selectedDate = "";
    selectedTime = "";
    refreshBooking();
  });
  doctorSelect.addEventListener("change", () => {
    selectedDoctor = doctorSelect.value;
    selectedDate = "";
    selectedTime = "";
    refreshBooking();
  });
  document.getElementById("prev-days").addEventListener("click", () => {
    if (dayPage > 0) dayPage--;
    renderDates();
  });
  document.getElementById("next-days").addEventListener("click", () => {
    if ((dayPage + 1) * 7 < days.length) dayPage++;
    renderDates();
  });
  function renderSuccess() {
    if (!savedBooking) return;
    document.getElementById("success-title").textContent = translate(
      edit ? "rescheduled" : "success",
    );
    const info = document.getElementById("success-info");
    info.replaceChildren();
    [
      translate(savedBooking.service + "_name"),
      translate(savedBooking.doctor + "_name"),
      formatDate(savedBooking.date) + " · " + savedBooking.time,
    ].forEach((value) => {
      const span = document.createElement("span");
      span.textContent = value;
      info.append(span);
    });
  }
  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (
      !getService(selectedService) ||
      !getDoctor(selectedDoctor) ||
      !selectedDate ||
      !selectedTime ||
      !nameInput.value.trim()
    ) {
      error.textContent = translate("invalid");
      return;
    }
    if (!isAvailable(selectedDoctor, selectedDate, selectedTime, edit?.id)) {
      error.textContent = translate("taken");
      renderTimes();
      return;
    }
    const appointment = {
      id: edit?.id || globalThis.crypto?.randomUUID?.() || String(Date.now()),
      service: selectedService,
      doctor: selectedDoctor,
      date: selectedDate,
      time: selectedTime,
      name: nameInput.value.trim(),
      phone: phoneInput.value,
      email: emailInput.value,
      status: "confirmed",
    };
    let appointments = getAppointments();
    if (edit)
      appointments = appointments.map((item) =>
        item.id === edit.id ? appointment : item,
      );
    else appointments.push(appointment);
    if (!saveAppointments(appointments)) {
      error.textContent = translate("saveError");
      return;
    }
    savedBooking = appointment;
    document.getElementById("booking-layout").hidden = true;
    document.getElementById("booking-success").hidden = false;
    renderSuccess();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  if (edit) {
    nameInput.value = edit.name;
    phoneInput.value = edit.phone;
    emailInput.value = edit.email;
  }
  document.addEventListener("languageChanged", () => {
    refreshBooking();
    renderSuccess();
  });
  refreshBooking();
}

const appointmentList = document.getElementById("appointments");
if (appointmentList) {
  function renderAppointments() {
    const appointments = getAppointments().filter(
      (item) => getService(item.service) && getDoctor(item.doctor),
    );
    appointmentList.replaceChildren();
    if (!appointments.length) {
      const empty = document.createElement("div");
      empty.className = "empty";
      const title = document.createElement("h2");
      title.textContent = translate("noVisits");
      const link = document.createElement("a");
      link.className = "button";
      link.href = "booking.html";
      link.textContent = translate("book");
      empty.append(title, link);
      appointmentList.append(empty);
      return;
    }
    appointments.sort((a, b) =>
      (b.date + b.time).localeCompare(a.date + a.time),
    );
    appointments.forEach((appointment) => {
      const card = document.createElement("article");
      card.className = "appointment";
      const photo = document.createElement("div");
      photo.className = "appointment-photo";
      const img = document.createElement("img");
      img.src =
        "assets/images/" + getService(appointment.service).image + ".jpg";
      img.alt = translate("photoNote");
      photo.append(img);
      const info = document.createElement("div");
      const status = document.createElement("span");
      status.className =
        "status " +
        (appointment.status === "cancelled" ? "cancelled" : "confirmed");
      status.textContent = translate(
        appointment.status === "cancelled" ? "cancelled" : "confirmed",
      );
      const title = document.createElement("h2");
      title.textContent = translate(appointment.service + "_name");
      const doctor = document.createElement("p");
      doctor.textContent = translate(appointment.doctor + "_name");
      const date = document.createElement("p");
      date.textContent =
        formatDate(appointment.date) + " · " + appointment.time;
      info.append(status, title, doctor, date);
      card.append(photo, info);
      if (appointment.status !== "cancelled") {
        const actions = document.createElement("div");
        actions.className = "appointment-actions";
        const move = document.createElement("a");
        move.className = "button outline";
        move.href = "booking.html?edit=" + encodeURIComponent(appointment.id);
        move.textContent = translate("reschedule");
        const cancel = document.createElement("button");
        cancel.className = "text-link";
        cancel.textContent = translate("cancel");
        cancel.addEventListener("click", () => {
          if (!window.confirm(translate("cancelQ"))) return;
          const updated = getAppointments().map((item) =>
            item.id === appointment.id
              ? { ...item, status: "cancelled" }
              : item,
          );
          if (saveAppointments(updated)) renderAppointments();
          else alert(translate("saveError"));
        });
        actions.append(move, cancel);
        card.append(actions);
      }
      appointmentList.append(card);
    });
  }
  document.addEventListener("languageChanged", renderAppointments);
  renderAppointments();
}

if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("reveal");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08 },
  );
  document
    .querySelectorAll(".section, .editorial-section, .booking-cta")
    .forEach((section) => {
      if (section.getBoundingClientRect().top > innerHeight) {
        section.classList.add("reveal");
        observer.observe(section);
      }
    });
}

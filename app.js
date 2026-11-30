const ROOMS_DATA = [
  {
    id: "room-a1",
    name: "Αίθουσα Α1 - Ομαδικής Μελέτης",
    floor: "1ος Όροφος",
    capacity: 6,
    equipment: "Πίνακας, Οθόνη 55\", Πρίζες",
    available: true,
    alt: "Σχηματική κάτοψη της αίθουσας Α1 με ένα μεγάλο τραπέζι έξι θέσεων και οθόνη",
    image: "data:image/svg+xml;utf8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="150" viewBox="0 0 400 150">' +
      '<rect width="400" height="150" fill="#dbeafe"/>' +
      '<rect x="110" y="45" width="180" height="60" rx="8" fill="#1e3a8a"/>' +
      '<text x="200" y="80" font-family="sans-serif" font-size="16" fill="#ffffff" text-anchor="middle">Αίθουσα Α1 (6 θέσεις)</text>' +
      '</svg>'
    )
  },
  {
    id: "room-b2",
    name: "Αίθουσα Β2 - Ήσυχο Αναγνωστήριο",
    floor: "2ος Όροφος",
    capacity: 4,
    equipment: "Ατομικά φωτιστικά, Πρίζες",
    available: true,
    alt: "Σχηματική κάτοψη της αίθουσας Β2 με τέσσερις θέσεις εργασίας",
    image: "data:image/svg+xml;utf8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="150" viewBox="0 0 400 150">' +
      '<rect width="400" height="150" fill="#e0e7ff"/>' +
      '<rect x="120" y="45" width="160" height="60" rx="8" fill="#312e81"/>' +
      '<text x="200" y="80" font-family="sans-serif" font-size="16" fill="#ffffff" text-anchor="middle">Αίθουσα Β2 (4 θέσεις)</text>' +
      '</svg>'
    )
  },
  {
    id: "room-c3",
    name: "Αίθουσα Γ3 - Πολυμέσων",
    floor: "2ος Όροφος",
    capacity: 8,
    equipment: "Προτζέκτορας, Υπολογιστής, Πίνακας",
    available: false,
    alt: "Σχηματική κάτοψη της αίθουσας Γ3 οκτώ θέσεων με προτζέκτορα",
    image: "data:image/svg+xml;utf8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="150" viewBox="0 0 400 150">' +
      '<rect width="400" height="150" fill="#f1f5f9"/>' +
      '<rect x="100" y="45" width="200" height="60" rx="8" fill="#475569"/>' +
      '<text x="200" y="80" font-family="sans-serif" font-size="16" fill="#ffffff" text-anchor="middle">Αίθουσα Γ3 (8 θέσεις)</text>' +
      '</svg>'
    )
  },
  {
    id: "room-d4",
    name: "Αίθουσα Δ4 - Ατομικός Θάλαμος",
    floor: "Ισόγειο",
    capacity: 2,
    equipment: "Ηχομόνωση, Πρίζες",
    available: true,
    alt: "Σχηματική κάτοψη του θαλάμου Δ4 δύο θέσεων",
    image: "data:image/svg+xml;utf8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="150" viewBox="0 0 400 150">' +
      '<rect width="400" height="150" fill="#dcfce7"/>' +
      '<rect x="130" y="45" width="140" height="60" rx="8" fill="#14532d"/>' +
      '<text x="200" y="80" font-family="sans-serif" font-size="16" fill="#ffffff" text-anchor="middle">Θάλαμος Δ4 (2 θέσεις)</text>' +
      '</svg>'
    )
  }
];

const INITIAL_BOOKINGS = [
  {
    id: "bk-101",
    roomId: "room-a1",
    roomName: "Αίθουσα Α1 - Ομαδικής Μελέτης",
    date: "2026-11-24",
    slot: "11:00 - 13:00",
    studentName: "Μαρία Παπαδοπούλου",
    studentId: "2023045",
    peopleCount: 4
  }
];

function getBookings() {
  const saved = sessionStorage.getItem("library_bookings");
  if (!saved) {
    sessionStorage.setItem("library_bookings", JSON.stringify(INITIAL_BOOKINGS));
    return [...INITIAL_BOOKINGS];
  }
  return JSON.parse(saved);
}

function saveBookings(bookings) {
  sessionStorage.setItem("library_bookings", JSON.stringify(bookings));
}

/* Αρχική Σελίδα (index.html) */
function initRoomsPage() {
  const roomsContainer = document.getElementById("rooms-list");
  const filterSelect = document.getElementById("filter-status");
  const statusText = document.getElementById("filter-results-status");
  if (!roomsContainer || !filterSelect) return;

  function renderRooms(filter) {
    const filtered = filter === "available"
      ? ROOMS_DATA.filter((r) => r.available)
      : ROOMS_DATA;

    roomsContainer.innerHTML = "";

    if (statusText) {
      statusText.textContent = filtered.length === 1
        ? "Εμφανίζεται 1 αίθουσα μελέτης."
        : `Εμφανίζονται ${filtered.length} αίθουσες μελέτης.`;
    }

    if (filtered.length === 0) {
      roomsContainer.innerHTML = "<p>Δεν βρέθηκαν αίθουσες με τα επιλεγμένα κριτήρια.</p>";
      return;
    }

    filtered.forEach((room) => {
      const card = document.createElement("article");
      card.className = "room-card";

      const badgeClass = room.available ? "badge-available" : "badge-busy";
      const badgeText = room.available ? "Διαθέσιμη τώρα" : "Κατειλημμένη τώρα";
      const buttonText = room.available ? "Κράτηση αίθουσας" : "Κράτηση για επόμενη ώρα";
      const linkAriaLabel = `${buttonText}: ${room.name}`;

      card.innerHTML = `
        <img src="${room.image}" alt="${room.alt}" class="room-img">
        <div class="room-body">
          <div class="room-header">
            <h2 class="room-title">${room.name}</h2>
            <span class="badge ${badgeClass}">${badgeText}</span>
          </div>
          <ul class="room-meta">
            <li><strong>Όροφος:</strong> ${room.floor}</li>
            <li><strong>Χωρητικότητα:</strong> Έως ${room.capacity} άτομα</li>
            <li><strong>Εξοπλισμός:</strong> ${room.equipment}</li>
          </ul>
          <a href="kratisi.html?room=${encodeURIComponent(room.id)}" class="btn btn-primary" aria-label="${linkAriaLabel}">
            ${buttonText}
          </a>
        </div>
      `;
      roomsContainer.appendChild(card);
    });
  }

  filterSelect.addEventListener("change", (e) => {
    renderRooms(e.target.value);
  });

  renderRooms("all");
}

/* Σελίδα Κράτησης (kratisi.html) */
function initBookingPage() {
  const form = document.getElementById("booking-form");
  const roomSelect = document.getElementById("room-select");
  const dateInput = document.getElementById("booking-date");
  const bookingsList = document.getElementById("bookings-list");
  const feedbackBox = document.getElementById("form-feedback");

  if (!form || !roomSelect) return;

  // Συμπλήρωση επιλογών αιθουσών
  ROOMS_DATA.forEach((room) => {
    const opt = document.createElement("option");
    opt.value = room.id;
    opt.textContent = `${room.name} (Έως ${room.capacity} άτομα)`;
    roomSelect.appendChild(opt);
  });

  // Προεπιλογή αίθουσας από URL (?room=...)
  const params = new URLSearchParams(window.location.search);
  const preselectedRoom = params.get("room");
  if (preselectedRoom && ROOMS_DATA.some((r) => r.id === preselectedRoom)) {
    roomSelect.value = preselectedRoom;
  }

  // Προεπιλογή σημερινής ημερομηνίας
  const today = new Date().toISOString().split("T")[0];
  dateInput.min = today;
  dateInput.value = today;

  function setFieldError(inputEl, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (message) {
      inputEl.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      inputEl.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }
  }

  function renderBookings() {
    const bookings = getBookings();
    bookingsList.innerHTML = "";

    if (bookings.length === 0) {
      bookingsList.innerHTML = "<p>Δεν υπάρχουν ενεργές κρατήσεις.</p>";
      return;
    }

    bookings.forEach((bk) => {
      const item = document.createElement("div");
      item.className = "booking-item";
      item.innerHTML = `
        <div>
          <strong>${bk.roomName}</strong><br>
          <span>Ημερομηνία: ${bk.date} | Ώρα: ${bk.slot} | Άτομα: ${bk.peopleCount}</span><br>
          <span>Φοιτητής/τρια: ${bk.studentName} (ΑΜ: ${bk.studentId})</span>
        </div>
        <button type="button" class="btn btn-secondary" data-id="${bk.id}" aria-label="Ακύρωση κράτησης για ${bk.roomName} στις ${bk.date}">
          Ακύρωση
        </button>
      `;
      bookingsList.appendChild(item);
    });

    bookingsList.querySelectorAll("button[data-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const updated = getBookings().filter((b) => b.id !== id);
        saveBookings(updated);
        renderBookings();
        feedbackBox.hidden = false;
        feedbackBox.className = "feedback-box feedback-success";
        feedbackBox.textContent = "Η κράτηση ακυρώθηκε επιτυχώς.";
      });
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let isValid = true;
    let firstInvalid = null;

    const slotInput = document.getElementById("booking-slot");
    const nameInput = document.getElementById("student-name");
    const idInput = document.getElementById("student-id");
    const peopleInput = document.getElementById("people-count");
    const emailInput = document.getElementById("student-email");

    const selectedRoom = ROOMS_DATA.find((r) => r.id === roomSelect.value);

    if (!selectedRoom) {
      setFieldError(roomSelect, "error-room", "Παρακαλώ επιλέξτε αίθουσα μελέτης.");
      isValid = false;
      firstInvalid = firstInvalid || roomSelect;
    } else {
      setFieldError(roomSelect, "error-room", "");
    }

    if (!dateInput.value) {
      setFieldError(dateInput, "error-date", "Παρακαλώ επιλέξτε ημερομηνία.");
      isValid = false;
      firstInvalid = firstInvalid || dateInput;
    } else {
      setFieldError(dateInput, "error-date", "");
    }

    if (!slotInput.value) {
      setFieldError(slotInput, "error-slot", "Παρακαλώ επιλέξτε χρονοθυρίδα.");
      isValid = false;
      firstInvalid = firstInvalid || slotInput;
    } else {
      setFieldError(slotInput, "error-slot", "");
    }

    if (nameInput.value.trim().length < 3) {
      setFieldError(nameInput, "error-name", "Εισάγετε έγκυρο ονοματεπώνυμο (τουλάχιστον 3 χαρακτήρες).");
      isValid = false;
      firstInvalid = firstInvalid || nameInput;
    } else {
      setFieldError(nameInput, "error-name", "");
    }

    if (!/^\d{5,10}$/.test(idInput.value.trim())) {
      setFieldError(idInput, "error-id", "Εισάγετε έγκυρο ΑΜ (5 έως 10 ψηφία).");
      isValid = false;
      firstInvalid = firstInvalid || idInput;
    } else {
      setFieldError(idInput, "error-id", "");
    }

    const people = parseInt(peopleInput.value, 10);
    const maxCap = selectedRoom ? selectedRoom.capacity : 10;
    if (isNaN(people) || people < 1 || people > maxCap) {
      setFieldError(peopleInput, "error-people", `Ο αριθμός ατόμων πρέπει να είναι από 1 έως ${maxCap}.`);
      isValid = false;
      firstInvalid = firstInvalid || peopleInput;
    } else {
      setFieldError(peopleInput, "error-people", "");
    }

    if (!emailInput.value.includes("@") || !emailInput.value.includes(".")) {
      setFieldError(emailInput, "error-email", "Εισάγετε έγκυρο ιδρυματικό email.");
      isValid = false;
      firstInvalid = firstInvalid || emailInput;
    } else {
      setFieldError(emailInput, "error-email", "");
    }

    if (!isValid) {
      feedbackBox.hidden = false;
      feedbackBox.className = "feedback-box feedback-error";
      feedbackBox.textContent = "Υπάρχουν σφάλματα στη φόρμα. Ελέγξτε τα επισημασμένα πεδία.";
      firstInvalid.focus();
      return;
    }

    const bookings = getBookings();
    bookings.push({
      id: "bk-" + Date.now(),
      roomId: selectedRoom.id,
      roomName: selectedRoom.name,
      date: dateInput.value,
      slot: slotInput.value,
      studentName: nameInput.value.trim(),
      studentId: idInput.value.trim(),
      peopleCount: people
    });
    saveBookings(bookings);
    renderBookings();

    feedbackBox.hidden = false;
    feedbackBox.className = "feedback-box feedback-success";
    feedbackBox.textContent = `Η κράτηση για την ${selectedRoom.name} καταχωρίστηκε επιτυχώς!`;
    feedbackBox.focus();

    form.reset();
    dateInput.value = today;
  });

  renderBookings();
}

document.addEventListener("DOMContentLoaded", () => {
  initRoomsPage();
  initBookingPage();
});

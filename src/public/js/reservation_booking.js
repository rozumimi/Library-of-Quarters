const apiUrl = '.';  // Adjust if your API is hosted elsewhere

function getRoomIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("room_Id");
}

async function loadBookedDates() {
  const roomId = getRoomIdFromUrl();
  if (!roomId) return;

  try {
    const response = await fetch(`reservation/dates?room_id=${roomId}`);
    const bookedDates = await response.json();

    flatpickr("#date", {
      dateFormat: "Y-m-d",
      minDate: "today",
      disable: bookedDates,
      onReady: (selectedDates, dateStr, instance) => instance.redraw()
    });
  } catch (err) {
    console.error("Failed to load booked dates:", err);
  }
}

function handleReservationSubmit(e) {
  e.preventDefault();

  const roomId = getRoomIdFromUrl();
  const date = document.getElementById("date").value;
  const start = document.getElementById("start").value;
  const end = document.getElementById("end").value;

  alert(`Reserved Room ${roomId} on ${date} from ${start} to ${end}`);
}

window.addEventListener("DOMContentLoaded", loadBookedDates);

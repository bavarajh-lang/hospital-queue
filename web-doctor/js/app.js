// Protect the prototype page until fake authentication is completed.
if (sessionStorage.getItem("authenticated") !== "true" || sessionStorage.getItem("role") !== "assistant") {
  window.location.replace("login.html");
}

const logoutButton = document.getElementById("logoutButton");
if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("authenticated");
    sessionStorage.removeItem("role");
    window.location.replace("login.html");
  });
}

// Sample patient data for the front-end prototype.
const patients = [
  { id: 1, name: "Patient A", status: "In consultation", predictedStart: "09:40 to 10:05" },
  { id: 2, name: "Patient B", status: "Checked in", predictedStart: "10:05 to 10:30" },
  { id: 3, name: "Patient C", status: "Checked in", predictedStart: "10:30 to 10:55" },
  { id: 4, name: "Patient D", status: "Booked not arrived", predictedStart: "10:55 to 11:20" },
  { id: 5, name: "Patient E", status: "Booked not arrived", predictedStart: "11:20 to 11:45" }
];

const queueElement = document.getElementById("patientQueue");
let activeFilter = "all";
let undoTimer = null;
let undoPatient = null;
let undoPreviousStatus = null;

// Map display statuses to CSS classes.
function getStatusClass(status) {
  const classes = {
    "In consultation": "status-consultation",
    "Checked in": "status-checkedin",
    "Booked not arrived": "status-booked",
    "Done": "status-done",
    "No-show": "status-noshow"
  };

  return classes[status] || "status-checkedin";
}

// Render the queue and add action buttons that match the current status.
function renderQueue() {
  queueElement.innerHTML = "";

  const filteredPatients = patients.filter((patient) => {
    if (activeFilter === "waiting") {
      return patient.status === "Checked in";
    }
    if (activeFilter === "done") {
      return patient.status === "Done";
    }
    return true;
  });

  filteredPatients.forEach((patient) => {
    const row = document.createElement("article");
    row.className = "patient-row";

    const actions = getPatientActions(patient);
    row.innerHTML = `
      <div class="patient-name">${patient.name}</div>
      <div class="status-column">
        <span class="status-chip ${getStatusClass(patient.status)}">${patient.status}</span>
      </div>
      <div class="predicted-start">${patient.predictedStart}</div>
      <div class="patient-actions">${actions}</div>
    `;

    queueElement.appendChild(row);
  });

  if (filteredPatients.length === 0) {
    const emptyTitle = activeFilter === "done" ? "No completed patients" : "No waiting patients";
    queueElement.innerHTML = `
      <div class="empty-state">
        <p class="empty-title">${emptyTitle}</p>
        <p class="empty-copy">There are no patients in this view.</p>
      </div>
    `;
  }

  document.getElementById("patientTotal").textContent =
    `${filteredPatients.length} ${filteredPatients.length === 1 ? "patient" : "patients"}`;
  updateSummary();
}

// Return status-specific controls for each patient.
function getPatientActions(patient) {
  if (patient.status === "In consultation") {
    return `
      <button class="action-btn primary" type="button" data-action="complete" data-id="${patient.id}">Complete</button>
      <button class="action-btn secondary" type="button" data-action="no-show" data-id="${patient.id}">No-show</button>
    `;
  }

  if (patient.status === "Checked in") {
    return `
      <button class="action-btn primary" type="button" data-action="start" data-id="${patient.id}">Start</button>
      <button class="action-btn secondary" type="button" data-action="no-show" data-id="${patient.id}">No-show</button>
    `;
  }

  if (patient.status === "Booked not arrived") {
    return `
      <button class="action-btn primary" type="button" data-action="check-in" data-id="${patient.id}">Check in</button>
      <button class="action-btn secondary" type="button" data-action="no-show" data-id="${patient.id}">No-show</button>
    `;
  }

  return "";
}

// Count visible queue states for the summary cards.
function updateSummary() {
  document.getElementById("waitingCount").textContent =
    patients.filter((patient) => patient.status === "Checked in").length;
  document.getElementById("consultationCount").textContent =
    patients.filter((patient) => patient.status === "In consultation").length;
  document.getElementById("doneCount").textContent =
    patients.filter((patient) => patient.status === "Done").length;
  document.getElementById("noShowCount").textContent =
    patients.filter((patient) => patient.status === "No-show").length;
}

// Update a patient's status when an action button is clicked.
queueElement.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const patient = patients.find((item) => item.id === Number(button.dataset.id));
  if (!patient) return;

  const actionStatus = {
    start: "In consultation",
    complete: "Done",
    "check-in": "Checked in",
    "no-show": "No-show"
  };

  if (button.dataset.action === "no-show") {
    const confirmed = window.confirm(`Mark ${patient.name} as no-show?`);
    if (!confirmed) return;

    undoPreviousStatus = patient.status;
    undoPatient = patient;
    patient.status = actionStatus["no-show"];
    showUndoToast(patient.name);
    renderQueue();
    return;
  }

  patient.status = actionStatus[button.dataset.action];
  renderQueue();
});

// Filter tabs switch the visible queue and update selected tab accessibility.
document.querySelectorAll(".filter-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    activeFilter = tab.dataset.filter;
    document.querySelectorAll(".filter-tab").forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-selected", String(selected));
    });
    renderQueue();
  });
});

// Show a temporary toast that can restore the previous patient status.
function showUndoToast(patientName) {
  const toast = document.getElementById("undoToast");
  document.getElementById("undoMessage").textContent = `${patientName} marked as no-show.`;
  toast.hidden = false;

  window.clearTimeout(undoTimer);
  undoTimer = window.setTimeout(hideUndoToast, 5000);
}

function hideUndoToast() {
  document.getElementById("undoToast").hidden = true;
  undoPatient = null;
  undoPreviousStatus = null;
  undoTimer = null;
}

document.getElementById("undoButton").addEventListener("click", () => {
  if (!undoPatient || !undoPreviousStatus) return;
  undoPatient.status = undoPreviousStatus;
  window.clearTimeout(undoTimer);
  hideUndoToast();
  renderQueue();
});

// Session control interactions.
const doctorArrivedBtn = document.getElementById("doctorArrivedBtn");
const breakBtn = document.getElementById("breakBtn");
const resumeBtn = document.getElementById("resumeBtn");
const endBtn = document.getElementById("endBtn");

doctorArrivedBtn.addEventListener("click", () => {
  doctorArrivedBtn.classList.toggle("active");
});

breakBtn.addEventListener("click", () => {
  breakBtn.disabled = true;
  resumeBtn.disabled = false;
  breakBtn.textContent = "On break";
});

resumeBtn.addEventListener("click", () => {
  resumeBtn.disabled = true;
  breakBtn.disabled = false;
  breakBtn.textContent = "Start break";
});

endBtn.addEventListener("click", () => {
  endBtn.disabled = true;
  endBtn.textContent = "Session ended";
});

renderQueue();

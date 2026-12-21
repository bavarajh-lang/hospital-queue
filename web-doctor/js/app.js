// Sample patient data for the front-end prototype.
const patients = [
  { id: 1, name: "Patient A", status: "In consultation" },
  { id: 2, name: "Patient B", status: "Checked in" },
  { id: 3, name: "Patient C", status: "Checked in" },
  { id: 4, name: "Patient D", status: "Booked not arrived" },
  { id: 5, name: "Patient E", status: "Booked not arrived" }
];

const queueElement = document.getElementById("patientQueue");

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

  patients.forEach((patient) => {
    const row = document.createElement("article");
    row.className = "patient-row";

    const actions = getPatientActions(patient);
    row.innerHTML = `
      <div class="patient-name">${patient.name}</div>
      <span class="status-chip ${getStatusClass(patient.status)}">${patient.status}</span>
      <div class="patient-actions">${actions}</div>
    `;

    queueElement.appendChild(row);
  });

  document.getElementById("patientTotal").textContent =
    `${patients.length} ${patients.length === 1 ? "patient" : "patients"}`;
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

  patient.status = actionStatus[button.dataset.action];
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

// Protect the prototype page until fake authentication is completed.
if (sessionStorage.getItem("authenticated") !== "true" || sessionStorage.getItem("role") !== "admin") {
  window.location.replace("login.html");
}

// Hard-coded sample data for the prototype.
const data = {
  sessions: [
    { id: 1, department: "General Medicine", doctor: "Dr. Asha Rao", day: "Monday", start: "09:00", end: "13:00", slot: 20, capacity: 12, status: "Open" },
    { id: 2, department: "Cardiology", doctor: "Dr. Arun Mehta", day: "Tuesday", start: "10:00", end: "14:00", slot: 30, capacity: 8, status: "Draft" },
    { id: 3, department: "Pediatrics", doctor: "Dr. Lina Shah", day: "Wednesday", start: "08:30", end: "12:30", slot: 15, capacity: 16, status: "Open" }
  ],
  hospitals: [
    { id: 1, name: "Demo data - Central Hospital", city: "Mumbai" },
    { id: 2, name: "Demo data - Greenview Clinic", city: "Pune" },
    { id: 3, name: "Demo data - Sunrise Medical", city: "Bangalore" }
  ],
  departments: [
    { id: 1, name: "General Medicine", hospital: "Demo data - Central Hospital" },
    { id: 2, name: "Cardiology", hospital: "Demo data - Central Hospital" },
    { id: 3, name: "Pediatrics", hospital: "Demo data - Greenview Clinic" }
  ],
  doctors: [
    { id: 1, name: "Dr. Asha Rao", department: "General Medicine", email: "asha.rao@example.com" },
    { id: 2, name: "Dr. Arun Mehta", department: "Cardiology", email: "arun.mehta@example.com" },
    { id: 3, name: "Dr. Lina Shah", department: "Pediatrics", email: "lina.shah@example.com" }
  ],
  users: [
    { id: 1, name: "Riya Nair", role: "Clinic Admin", email: "riya.nair@example.com", hospital: "Demo data - Central Hospital", doctor: "" },
    { id: 2, name: "Kabir Singh", role: "Receptionist", email: "kabir.singh@example.com", hospital: "Demo data - Greenview Clinic", doctor: "" },
    { id: 3, name: "Meera Das", role: "Assistant", email: "meera.das@example.com", hospital: "Demo data - Central Hospital", doctor: "Dr. Asha Rao" }
  ]
};

const logoutButton = document.getElementById("logoutButton");
if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("authenticated");
    sessionStorage.removeItem("role");
    window.location.replace("login.html");
  });
}
document.querySelectorAll(".mobileLogoutButton").forEach((button) => {
  button.addEventListener("click", () => {
    sessionStorage.removeItem("authenticated");
    sessionStorage.removeItem("role");
    window.location.replace("login.html");
  });
});

const sectionContent = document.getElementById("sectionContent");
const modalElement = document.getElementById("adminModal");
const modal = new bootstrap.Modal(modalElement);
const modalForm = document.getElementById("adminForm");
let currentSection = "sessions";
let editingId = null;
let modalSubmitHandler = null;

// Switch sections from the sidebar.
document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    currentSection = item.dataset.section;
    document.querySelectorAll(".nav-item").forEach((nav) => nav.classList.remove("active"));
    item.classList.add("active");
    closeMobileSidebar();
    renderSection();
  });
});

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderSection() {
  if (currentSection === "sessions") renderSessions();
  if (currentSection === "hospitals") renderListSection("hospitals", "Hospitals");
  if (currentSection === "departments") renderListSection("departments", "Departments");
  if (currentSection === "doctors") renderListSection("doctors", "Doctors");
  if (currentSection === "users") renderUsers();
  if (currentSection === "reports") renderReports();
}

function renderSessions() {
  sectionContent.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Sessions</h1>
        <p class="page-subtitle">Manage clinic schedules and capacity.</p>
      </div>
      <button class="primary-btn" type="button" id="addSessionBtn">Add session</button>
    </div>
    <section class="card-panel" aria-label="Clinic sessions">
      <div class="toolbar">
        <input class="search-box" id="sessionsSearch" type="search" placeholder="Search sessions" aria-label="Search sessions">
      </div>
      ${data.sessions.length ? `
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr><th>Department</th><th>Doctor</th><th>Day</th><th>Time</th><th>Slot</th><th>Capacity</th><th>Status</th><th></th></tr>
            </thead>
            <tbody id="sessionRows"></tbody>
          </table>
        </div>` : `<div class="empty-state"><p class="empty-title">No sessions</p><p class="empty-copy">Add the first clinic session.</p></div>`}
    </section>
  `;

  document.getElementById("addSessionBtn").addEventListener("click", () => openSessionModal());
  document.getElementById("sessionsSearch").addEventListener("input", (event) => renderSessionRows(event.target.value));
  renderSessionRows("");
}

function renderSessionRows(search = "") {
  const rows = document.getElementById("sessionRows");
  if (!rows) return;
  const term = search.trim().toLowerCase();
  const sessions = data.sessions.filter((session) =>
    Object.values(session).some((value) => String(value).toLowerCase().includes(term))
  );
  if (!sessions.length) {
    rows.innerHTML = `<tr><td colspan="8"><div class="empty-state"><p class="empty-title">No results</p><p class="empty-copy">Try a different search or add a session.</p></div></td></tr>`;
    return;
  }
  rows.innerHTML = sessions.map((session) => `
    <tr>
      <td>${escapeHtml(session.department)}</td>
      <td>${escapeHtml(session.doctor)}</td>
      <td>${escapeHtml(session.day)}</td>
      <td>${escapeHtml(session.start)} - ${escapeHtml(session.end)}</td>
      <td>${escapeHtml(session.slot)} min</td>
      <td>${escapeHtml(session.capacity)}</td>
      <td><span class="status-chip ${session.status === "Open" ? "status-open" : "status-draft"}">${escapeHtml(session.status)}</span></td>
      <td>
        <div class="row-actions">
          <button class="secondary-btn" type="button" data-session-edit="${session.id}">Edit</button>
          <button class="danger-btn" type="button" data-session-delete="${session.id}">Delete</button>
        </div>
      </td>
    </tr>
  `).join("");

  rows.querySelectorAll("[data-session-edit]").forEach((button) => {
    button.addEventListener("click", () => openSessionModal(
      data.sessions.find((session) => session.id === Number(button.dataset.sessionEdit))
    ));
  });
  rows.querySelectorAll("[data-session-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.sessionDelete);
      const session = data.sessions.find((item) => item.id === id);
      if (confirm(`Delete ${session.department} session?`)) {
        data.sessions = data.sessions.filter((item) => item.id !== id);
        renderSessionRows();
        if (!data.sessions.length) renderSessions();
        showToast("Session deleted.");
      }
    });
  });
}

function openSessionModal(session = null) {
  editingId = session ? session.id : null;
  document.getElementById("adminModalTitle").textContent = session ? "Edit session" : "Add session";
  document.getElementById("modalFields").innerHTML = `
    ${field("department", "Department", "text", session?.department)}
    ${field("doctor", "Doctor", "text", session?.doctor)}
    ${field("day", "Day", "text", session?.day)}
    <div class="row">
      <div class="col-md-6">${field("start", "Start time", "time", session?.start)}</div>
      <div class="col-md-6">${field("end", "End time", "time", session?.end)}</div>
    </div>
    ${field("slot", "Slot length (minutes)", "number", session?.slot)}
    ${field("capacity", "Capacity", "number", session?.capacity)}
    ${selectField("status", "Status", ["Open", "Draft"], session?.status)}
  `;

  modalSubmitHandler = (event) => {
    event.preventDefault();
    clearErrors();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      showToast("Please complete all required fields.", "error");
      return;
    }

    const values = Object.fromEntries(new FormData(form).entries());
    const capacity = Number(values.capacity);
    if (values.end <= values.start) {
      setError("end", "End time must be after start time.");
      showToast("End time must be after start time.", "error");
      return;
    }
    if (capacity < 1 || capacity > 100) {
      setError("capacity", "Capacity must be from 1 to 100.");
      showToast("Capacity must be from 1 to 100.", "error");
      return;
    }

    const sessionValues = {
      department: values.department,
      doctor: values.doctor,
      day: values.day,
      start: values.start,
      end: values.end,
      slot: Number(values.slot),
      capacity,
      status: values.status
    };

    if (editingId) {
      const item = data.sessions.find((entry) => entry.id === editingId);
      Object.assign(item, sessionValues);
      showToast("Session updated.");
    } else {
      data.sessions.unshift({ id: Date.now(), ...sessionValues });
      showToast("Session added.");
    }
    modal.hide();
    renderSessions();
  };
  modal.show();
}

modalForm.onsubmit = (event) => {
  if (modalSubmitHandler) modalSubmitHandler(event);
};

function renderListSection(type, title) {
  const searchId = `${type}Search`;
  const itemLabels = {
    hospitals: "Demo data - ",
    departments: "",
    doctors: "",
    users: ""
  };

  sectionContent.innerHTML = `
    <div class="page-header">
      <div><h1 class="page-title">${title}</h1><p class="page-subtitle">Manage ${title.toLowerCase()} records.</p></div>
      <button class="primary-btn" type="button" id="addListBtn">Add ${title === "Hospitals" ? "hospital" : title.slice(0, -1).toLowerCase()}</button>
    </div>
    <section class="card-panel" aria-label="${title}">
      <div class="toolbar">
        <input class="search-box" id="${searchId}" type="search" placeholder="Search ${title.toLowerCase()}" aria-label="Search ${title.toLowerCase()}">
      </div>
      <div id="${type}Rows"></div>
    </section>
  `;

  document.getElementById("addListBtn").addEventListener("click", () => openListModal(type, title));
  document.getElementById(searchId).addEventListener("input", (event) => renderListRows(type, event.target.value));
  renderListRows(type, "");
}

function renderListRows(type, search) {
  const container = document.getElementById(`${type}Rows`);
  if (!container) return;
  const term = search.trim().toLowerCase();
  const items = data[type].filter((item) =>
    Object.values(item).some((value) => String(value).toLowerCase().includes(term))
  );

  if (!items.length) {
    container.innerHTML = `<div class="empty-state"><p class="empty-title">No results</p><p class="empty-copy">Try a different search or add a record.</p></div>`;
    return;
  }

  const headers = {
    hospitals: ["Name", "City"],
    departments: ["Name", "Hospital"],
    doctors: ["Name", "Department", "Email"],
    users: ["Name", "Role", "Email"]
  };
  const keys = {
    hospitals: ["name", "city"],
    departments: ["name", "hospital"],
    doctors: ["name", "department", "email"],
    users: ["name", "role", "email"]
  };

  container.innerHTML = `
    <div class="table-wrap"><table class="admin-table">
      <thead><tr>${headers[type].map((header) => `<th>${header}</th>`).join("")}<th></th></tr></thead>
      <tbody>${items.map((item) => `
        <tr>
          ${keys[type].map((key) => `<td>${escapeHtml(item[key])}${type === "hospitals" && key === "name" ? ' <span class="demo-chip">Demo data</span>' : ""}</td>`).join("")}
          <td><div class="row-actions">
            <button class="secondary-btn" type="button" data-list-edit="${item.id}">Edit</button>
            <button class="danger-btn" type="button" data-list-delete="${item.id}">Delete</button>
          </div></td>
        </tr>`).join("")}
      </tbody>
    </table></div>
  `;

  container.querySelectorAll("[data-list-edit]").forEach((button) => {
    button.addEventListener("click", () => openListModal(type, titleFor(type),
      data[type].find((item) => item.id === Number(button.dataset.listEdit))
    ));
  });
  container.querySelectorAll("[data-list-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.listDelete);
      const item = data[type].find((entry) => entry.id === id);
      if (confirm(`Delete ${item.name}?`)) {
        data[type] = data[type].filter((entry) => entry.id !== id);
        renderListRows(type, document.getElementById(`${type}Search`)?.value || "");
        showToast(`${titleFor(type).slice(0, -1)} deleted.`);
      }
    });
  });
}

function titleFor(type) {
  return { hospitals: "Hospitals", departments: "Departments", doctors: "Doctors", users: "Users" }[type];
}

function openListModal(type, title, item = null) {
  editingId = item ? item.id : null;
  document.getElementById("adminModalTitle").textContent = item ? `Edit ${title.slice(0, -1).toLowerCase()}` : `Add ${title.slice(0, -1).toLowerCase()}`;

  const fields = {
    hospitals: [field("name", "Name", "text", item?.name), field("city", "City", "text", item?.city)],
    departments: [field("name", "Department name", "text", item?.name), field("hospital", "Hospital", "text", item?.hospital)],
    doctors: [field("name", "Doctor name", "text", item?.name), field("department", "Department", "text", item?.department), field("email", "Email", "email", item?.email)],
    users: [field("name", "User name", "text", item?.name), field("role", "Role", "text", item?.role), field("email", "Email", "email", item?.email)]
  };
  document.getElementById("modalFields").innerHTML = fields[type].join("");

  modalSubmitHandler = (event) => {
    event.preventDefault();
    clearErrors();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      showToast("Please complete all required fields.", "error");
      return;
    }
    const values = Object.fromEntries(new FormData(form).entries());
    if (editingId) {
      Object.assign(data[type].find((entry) => entry.id === editingId), values);
      showToast(`${title.slice(0, -1)} updated.`);
    } else {
      data[type].unshift({ id: Date.now(), ...values });
      showToast(`${title.slice(0, -1)} added.`);
    }
    modal.hide();
    renderListSection(type, title);
  };
  modal.show();
}

function renderUsers() {
  sectionContent.innerHTML = `
    <div class="page-header">
      <div><h1 class="page-title">Users</h1><p class="page-subtitle">Manage assistant accounts and access records.</p></div>
    </div>
    <div class="users-grid">
      <section class="card-panel assistant-form-card" aria-labelledby="assistantFormTitle">
        <div class="card-heading"><h2 id="assistantFormTitle" class="monitor-title mb-0">Create assistant account</h2></div>
        <form id="assistantForm" class="assistant-form" novalidate>
          ${field("assistantName", "Name", "text")}
          ${field("assistantEmail", "Email", "email")}
          ${selectField("assistantHospital", "Hospital", data.hospitals.map((hospital) => hospital.name))}
          ${selectField("assistantDoctor", "Doctor", data.doctors.map((doctor) => doctor.name))}
          ${field("assistantPassword", "Temporary password", "password")}
          <button class="btn btn-primary w-100" type="submit">Create assistant account</button>
        </form>
      </section>
      <section class="card-panel" aria-label="Users">
        <div class="toolbar">
          <input class="search-box" id="usersSearch" type="search" placeholder="Search users" aria-label="Search users">
        </div>
        <div id="usersRows"></div>
      </section>
    </div>
  `;

  document.getElementById("usersSearch").addEventListener("input", (event) => renderUserRows(event.target.value));
  document.getElementById("assistantForm").addEventListener("submit", createAssistantAccount);
  renderUserRows("");
}

function renderUserRows(search = "") {
  const container = document.getElementById("usersRows");
  if (!container) return;
  const term = search.trim().toLowerCase();
  const users = data.users.filter((user) =>
    Object.values(user).some((value) => String(value).toLowerCase().includes(term))
  );

  if (!users.length) {
    container.innerHTML = `<div class="empty-state"><p class="empty-title">No users found</p><p class="empty-copy">Try a different search or create an assistant account.</p></div>`;
    return;
  }

  container.innerHTML = `
    <div class="table-wrap"><table class="admin-table">
      <thead><tr><th>Name</th><th>Role</th><th>Email</th><th></th></tr></thead>
      <tbody>${users.map((user) => `
        <tr>
          <td><div class="table-person"><span class="avatar avatar-sm">${escapeHtml(initials(user.name))}</span><strong>${escapeHtml(user.name)}</strong></div></td>
          <td><span class="status-chip ${user.role === "Assistant" ? "status-open" : "status-draft"}">${escapeHtml(user.role)}</span></td>
          <td>${escapeHtml(user.email)}</td>
          <td><div class="row-actions"><button class="danger-btn" type="button" data-user-delete="${user.id}">Delete</button></div></td>
        </tr>`).join("")}</tbody>
    </table></div>
  `;

  container.querySelectorAll("[data-user-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.userDelete);
      const user = data.users.find((entry) => entry.id === id);
      if (confirm(`Delete ${user.name}?`)) {
        data.users = data.users.filter((entry) => entry.id !== id);
        renderUserRows(document.getElementById("usersSearch").value);
        showToast("User deleted.");
      }
    });
  });
}

function initials(name) {
  return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

function createAssistantAccount(event) {
  event.preventDefault();
  const form = event.currentTarget;
  clearAssistantErrors(form);
  if (!form.checkValidity()) {
    form.classList.add("was-validated");
    showToast("Please complete all assistant account fields.", "error");
    return;
  }

  const values = Object.fromEntries(new FormData(form).entries());
  const password = values.assistantPassword;
  if (password.length < 8) {
    setAssistantError(form, "assistantPassword", "Use at least 8 characters.");
    showToast("Temporary password must have at least 8 characters.", "error");
    return;
  }

  data.users.unshift({
    id: Date.now(),
    name: values.assistantName.trim(),
    role: "Assistant",
    email: values.assistantEmail.trim(),
    hospital: values.assistantHospital,
    doctor: values.assistantDoctor
  });
  form.reset();
  form.classList.remove("was-validated");
  renderUserRows(document.getElementById("usersSearch").value);
  showToast("Assistant account created with sample data.");
}

function clearAssistantErrors(form) {
  form.querySelectorAll("input, select").forEach((control) => {
    control.setCustomValidity("");
    control.classList.remove("is-invalid");
  });
  form.classList.remove("was-validated");
}

function setAssistantError(form, name, message) {
  const input = form.elements[name];
  const error = document.getElementById(`${name}Error`);
  input.setCustomValidity(message);
  input.classList.add("is-invalid");
  if (error) error.textContent = message;
}

function renderReports() {
  sectionContent.innerHTML = `
    <div class="page-header">
      <div><h1 class="page-title">Reports</h1><p class="page-subtitle">Operational overview and sample ML monitoring.</p></div>
    </div>
    <section class="summary-grid" aria-label="Report summary">
      <article class="summary-card"><p class="summary-label">Sessions this week</p><p class="summary-value">18</p></article>
      <article class="summary-card"><p class="summary-label">Bookings</p><p class="summary-value">246</p></article>
      <article class="summary-card"><p class="summary-label">No-show rate</p><p class="summary-value">6.8%</p></article>
    </section>
    <section class="card-panel monitor-panel" aria-labelledby="monitorTitle">
      <div class="d-flex align-items-center justify-content-between mb-2">
        <h2 class="monitor-title mb-0" id="monitorTitle">ML monitor</h2>
        <span class="sample-badge">Sample data</span>
      </div>
      <div class="monitor-row"><strong>Session</strong><strong>Predicted wait</strong><strong>Actual wait</strong></div>
      <div class="monitor-row"><span>General Medicine - Mon</span><span>12 min</span><span>15 min</span></div>
      <div class="monitor-row"><span>Cardiology - Tue</span><span>18 min</span><span>16 min</span></div>
      <div class="monitor-row"><span>Pediatrics - Wed</span><span>9 min</span><span>11 min</span></div>
    </section>
  `;
}

function field(name, label, type, value = "") {
  return `
    <div class="mb-3">
      <label class="form-label" for="${name}">${label}</label>
      <input class="form-control" id="${name}" name="${name}" type="${type}" value="${escapeHtml(value ?? "")}" required>
      <div class="invalid-feedback" id="${name}Error">${label} is required.</div>
    </div>
  `;
}

function selectField(name, label, options, value = "") {
  return `
    <div class="mb-3">
      <label class="form-label" for="${name}">${label}</label>
      <select class="form-select" id="${name}" name="${name}" required>
        ${options.map((option) => `<option ${option === value ? "selected" : ""}>${option}</option>`).join("")}
      </select>
      <div class="invalid-feedback" id="${name}Error">${label} is required.</div>
    </div>
  `;
}

function setError(name, message) {
  const input = document.getElementById(name);
  const error = document.getElementById(`${name}Error`);
  if (input) input.setCustomValidity(message);
  if (error) error.textContent = message;
  input?.classList.add("is-invalid");
}

function clearErrors() {
  modalForm.querySelectorAll("input, select").forEach((control) => {
    control.setCustomValidity("");
    control.classList.remove("is-invalid");
  });
  modalForm.classList.remove("was-validated");
}

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `app-toast ${type === "error" ? "error" : ""}`;
  toast.textContent = message;
  document.getElementById("toastRegion").appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

const sidebar = document.getElementById("sidebar");
const backdrop = document.getElementById("sidebarBackdrop");
const menuButton = document.getElementById("menuButton");

function openMobileSidebar() {
  sidebar.classList.add("open");
  backdrop.classList.add("open");
  menuButton.setAttribute("aria-expanded", "true");
}

function closeMobileSidebar() {
  sidebar.classList.remove("open");
  backdrop.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}

menuButton.addEventListener("click", openMobileSidebar);
document.getElementById("sidebarClose").addEventListener("click", closeMobileSidebar);
backdrop.addEventListener("click", closeMobileSidebar);

renderSection();

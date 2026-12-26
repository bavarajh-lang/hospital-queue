const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const errorAlert = document.getElementById("errorAlert");
const togglePassword = document.getElementById("togglePassword");

togglePassword.addEventListener("click", () => {
  const showPassword = passwordInput.type === "password";
  passwordInput.type = showPassword ? "text" : "password";
  togglePassword.setAttribute("aria-pressed", String(showPassword));
  togglePassword.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
  togglePassword.innerHTML = `<i class="ti ${showPassword ? "ti-eye-off" : "ti-eye"}" aria-hidden="true"></i>`;
});

function setFieldError(input, errorElement, message) {
  input.classList.toggle("is-invalid", Boolean(message));
  errorElement.textContent = message;
}

function validate() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  setFieldError(emailInput, emailError, !emailValid ? "Enter a valid email address." : "");
  setFieldError(passwordInput, passwordError, !password ? "Enter your password." : "");

  return emailValid && Boolean(password);
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  errorAlert.hidden = true;

  if (!validate()) return;

  if (emailInput.value.trim() === "assistant@demo.lk" && passwordInput.value === "Demo@1234") {
    // TODO: Replace this fake authentication with a real API login.
    sessionStorage.setItem("authenticated", "true");
    sessionStorage.setItem("role", "assistant");
    window.location.href = "index.html";
    return;
  }

  errorAlert.textContent = "Incorrect email or password.";
  errorAlert.hidden = false;
  passwordInput.focus();
});

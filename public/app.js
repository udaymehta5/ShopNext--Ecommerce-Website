const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const registerMsg = document.getElementById("registerMsg");
const loginMsg = document.getElementById("loginMsg");
const googleSignInContainer = document.getElementById("googleSignInContainer");

function setMessage(element, text, type) {
  element.textContent = text;
  element.classList.remove("success", "error");
  if (type) {
    element.classList.add(type);
  }
}

async function parseApiResponse(response) {
  const raw = await response.text();
  try {
    return JSON.parse(raw);
  } catch (_error) {
    throw new Error(
      `API returned non-JSON response (status ${response.status}). Please restart server and try again.`
    );
  }
}

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    setMessage(registerMsg, "Creating account...", null);

  const formData = new FormData(registerForm);
  const payload = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  };

  try {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await parseApiResponse(response);
    if (!response.ok) {
      throw new Error(data.message || "Registration failed.");
    }

    setMessage(registerMsg, data.message, "success");
    registerForm.reset();
    setTimeout(() => {
      window.location.href = "/login.html";
    }, 700);
  } catch (error) {
    setMessage(registerMsg, error.message, "error");
  }
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    setMessage(loginMsg, "Logging in...", null);

  const formData = new FormData(loginForm);
  const payload = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await parseApiResponse(response);
    if (!response.ok) {
      throw new Error(data.message || "Login failed.");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setMessage(loginMsg, `Welcome ${data.user.name}! Login successful.`, "success");
    loginForm.reset();
    setTimeout(() => {
      window.location.href = "/shop.html";
    }, 500);
  } catch (error) {
    setMessage(loginMsg, error.message, "error");
  }
  });
}

async function handleGoogleCredentialResponse(response) {
  setMessage(loginMsg, "Checking Google account...", null);
  try {
    const apiResponse = await fetch("/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential: response.credential }),
    });
    const data = await parseApiResponse(apiResponse);
    if (!apiResponse.ok) {
      throw new Error(data.message || "Google login failed.");
    }
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setMessage(loginMsg, `Welcome ${data.user.name}! Login successful.`, "success");
    setTimeout(() => {
      window.location.href = "/shop.html";
    }, 500);
  } catch (error) {
    setMessage(loginMsg, error.message, "error");
  }
}

window.addEventListener("load", () => {
  if (!loginForm) return;
  const googleClientId = window.GOOGLE_CLIENT_ID || "";
  if (!window.google || !googleClientId) {
    setMessage(
      loginMsg,
      "Google login not configured yet. Add GOOGLE_CLIENT_ID in backend and frontend.",
      "error"
    );
    return;
  }

  window.google.accounts.id.initialize({
    client_id: googleClientId,
    callback: handleGoogleCredentialResponse,
  });

  window.google.accounts.id.renderButton(googleSignInContainer, {
    theme: "outline",
    size: "large",
    width: 250,
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const errorBox = document.getElementById("login-error");
  const toggleButtons = document.querySelectorAll(".toggle-password");
  const submitBtn = loginForm?.querySelector('button[type="submit"]') || document.getElementById("btn-login");

  const MAX_INTENTOS = 3;
  const SEGUNDOS_BLOQUEO = 30;
  let intentosFallidos = 0;
  let bloqueoTimer = null;

  const usuariosDefault = [
    { email: "admin@sgg.com", password: "Password1!", nombre: "Administrador" },
    { email: "bauti@et26.edu.ar", password: "User2024#", nombre: "Bautista" }
  ];

  toggleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const input = document.getElementById(targetId);
      if (!input) return;

      const esOculta = input.type === "password";
      input.type = esOculta ? "text" : "password";
      btn.classList.toggle("is-visible", esOculta);
    });
  });

  function activarBloqueo() {
    if (submitBtn) submitBtn.disabled = true;
    if (errorBox) {
      errorBox.textContent = `Demasiados intentos fallidos. Botón bloqueado por ${SEGUNDOS_BLOQUEO} segundos.`;
    }

    if (bloqueoTimer) clearTimeout(bloqueoTimer);

    bloqueoTimer = setTimeout(() => {
      if (submitBtn) submitBtn.disabled = false;
      intentosFallidos = 0;
      if (errorBox) errorBox.textContent = "";
    }, SEGUNDOS_BLOQUEO * 1000);
  }

  if (!loginForm) return;

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (submitBtn && submitBtn.disabled) return;

    const email = (emailInput?.value || "").trim().toLowerCase();
    const password = passwordInput?.value || "";

    let usuariosGuardados = [];
    try {
      const raw = localStorage.getItem("sgg_usuarios");
      usuariosGuardados = raw ? JSON.parse(raw) : [];
    } catch {
      usuariosGuardados = [];
    }

    const todosLosUsuarios = [
      ...usuariosDefault,
      ...(Array.isArray(usuariosGuardados) ? usuariosGuardados : [])
    ];

    const usuarioValido = todosLosUsuarios.find(
      (u) => (u.email || "").trim().toLowerCase() === email && u.password === password
    );

    if (usuarioValido) {
      intentosFallidos = 0;
      if (bloqueoTimer) clearTimeout(bloqueoTimer);
      if (submitBtn) submitBtn.disabled = false;
      if (errorBox) errorBox.textContent = "";

      localStorage.setItem(
        "sgg_sesion",
        JSON.stringify({
          email: usuarioValido.email,
          nombre: usuarioValido.nombre || usuarioValido.email,
          loginAt: new Date().toISOString()
        })
      );
      window.location.replace("dashboard.html");
    } else {
      intentosFallidos += 1;
      if (intentosFallidos >= MAX_INTENTOS) {
        activarBloqueo();
      } else if (errorBox) {
        const restantes = MAX_INTENTOS - intentosFallidos;
        errorBox.textContent = `Email o contraseña incorrectos. (${restantes} intento${restantes === 1 ? "" : "s"} restante${restantes === 1 ? "" : "s"})`;
      }
    }
  });
});
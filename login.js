document.addEventListener('DOMContentLoaded', () => {
  // Usuarios predeterminados personalizados
  const defaultUsers = [
    { email: 'bauti@et26.edu.ar', password: 'Bauti2026!' },
    { email: 'profe@sgg.com', password: 'Profe123!' }
  ];

  // Si no hay usuarios guardados, carga los nuevos
  if (!localStorage.getItem('users')) {
    localStorage.setItem('users', JSON.stringify(defaultUsers));
  }

  const form = document.getElementById('form-login');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const btnTogglePass = document.getElementById('btn-toggle-pass');
  const themeToggle = document.getElementById('theme-toggle');
  const errorMsg = document.getElementById('error-msg');
  const btnSubmit = document.getElementById('btn-submit');

  let failedAttempts = 0;

  // Switch Tema (RF-02)
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.textContent = 'Modo Día ☀️';
  }

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeToggle.textContent = isDark ? 'Modo Día ☀️' : 'Modo Noche 🌙';
  });

  // Ver/Ocultar contraseña
  btnTogglePass.addEventListener('click', () => {
    const isPass = passwordInput.type === 'password';
    passwordInput.type = isPass ? 'text' : 'password';
  });

  // Validación de Login (RF-01)
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const users = JSON.parse(localStorage.getItem('users')) || [];

    const userMatch = users.find(u => u.email === email && u.password === password);

    if (userMatch) {
      alert('¡Inicio de sesión exitoso!');
      failedAttempts = 0;
      errorMsg.style.display = 'none';
    } else {
      failedAttempts++;
      errorMsg.textContent = 'Correo o contraseña incorrectos.';
      errorMsg.style.display = 'block';

      // Bloqueo de 30 segundos tras 3 fallos
      if (failedAttempts >= 3) {
        errorMsg.textContent = 'Demasiados intentos. Botón bloqueado por 30 segundos.';
        btnSubmit.disabled = true;

        setTimeout(() => {
          btnSubmit.disabled = false;
          failedAttempts = 0;
          errorMsg.style.display = 'none';
        }, 30000);
      }
    }
  });
});
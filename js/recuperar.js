document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_USERS = 'sgg_usuarios';

    const recForm = document.getElementById('rec-form');
    const emailInput = document.getElementById('rec-email');
    const newPassInput = document.getElementById('new-password');
    const confirmNewPassInput = document.getElementById('confirm-new-password');
    const recMsg = document.getElementById('rec-msg');

    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const input = document.getElementById(targetId);
            if (!input) return;
            const mostrar = input.type === 'password';
            input.type = mostrar ? 'text' : 'password';
            btn.classList.toggle('is-visible', mostrar);
        });
    });

    if (recForm) {
        recForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (recMsg) recMsg.textContent = '';

            const email = (emailInput.value || '').trim().toLowerCase();
            const nueva = newPassInput.value || '';
            const repetir = confirmNewPassInput.value || '';

            if (nueva.length < 8) {
                if (recMsg) recMsg.textContent = 'La nueva contraseña debe tener al menos 8 caracteres.';
                return;
            }

            if (nueva !== repetir) {
                if (recMsg) recMsg.textContent = 'Las contraseñas no coinciden.';
                return;
            }

            const usuarios = JSON.parse(localStorage.getItem(STORAGE_USERS) || '[]');
            const idx = usuarios.findIndex(u => u.email.toLowerCase() === email);

            if (idx === -1) {
                if (recMsg) recMsg.textContent = 'No se encontró una cuenta registrada con ese email.';
                return;
            }

            usuarios[idx].password = nueva;
            localStorage.setItem(STORAGE_USERS, JSON.stringify(usuarios));
            if (recMsg) recMsg.textContent = 'Contraseña actualizada correctamente.';
            recForm.reset();
        });
    }
});
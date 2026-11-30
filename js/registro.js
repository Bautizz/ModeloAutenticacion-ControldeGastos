document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_USERS = 'sgg_usuarios';

    const regForm = document.getElementById('reg-form');
    const nombreInput = document.getElementById('nombre');
    const apellidoInput = document.getElementById('apellido');
    const nacimientoInput = document.getElementById('nacimiento');
    const emailInput = document.getElementById('reg-email');
    const passInput = document.getElementById('reg-password');
    const confirmInput = document.getElementById('confirm-password');
    const btnReg = document.getElementById('btn-reg');
    const regMsg = document.getElementById('reg-msg');

    const requisitos = [
        { el: document.getElementById('r-len'), texto: 'Mínimo 8 caracteres' },
        { el: document.getElementById('r-may'), texto: 'Al menos 1 Mayúscula' },
        { el: document.getElementById('r-min'), texto: 'Al menos 1 Minúscula' },
        { el: document.getElementById('r-num'), texto: 'Al menos 1 Número' },
        { el: document.getElementById('r-spe'), texto: 'Al menos 1 Carácter especial' }
    ];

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

    function actualizarItem(item, cumple) {
        if (!item.el) return;
        item.el.classList.toggle('req-valid', cumple);
        item.el.classList.toggle('req-invalid', !cumple);
        const simbolo = cumple ? '✓' : '✗';
        item.el.innerHTML = `<span class="icono-req">${simbolo}</span> ${item.texto}`;
    }

    function validarPassword() {
        const val = passInput ? passInput.value : '';
        const estados = [
            val.length >= 8,
            /[A-Z]/.test(val),
            /[a-z]/.test(val),
            /[0-9]/.test(val),
            /[^A-Za-z0-9]/.test(val)
        ];

        requisitos.forEach((req, idx) => actualizarItem(req, estados[idx]));

        const todoOk = estados.every(Boolean);
        if (btnReg) btnReg.disabled = !todoOk;
        return todoOk;
    }

    if (passInput) passInput.addEventListener('input', validarPassword);

    validarPassword();

    if (regForm) {
        regForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (regMsg) regMsg.textContent = '';

            if (!validarPassword()) {
                if (regMsg) regMsg.textContent = 'La contraseña no cumple con todos los requisitos.';
                return;
            }

            if (passInput.value !== confirmInput.value) {
                if (regMsg) regMsg.textContent = 'Las contraseñas no coinciden.';
                return;
            }

            const usuarios = JSON.parse(localStorage.getItem(STORAGE_USERS) || '[]');
            const email = emailInput.value.trim().toLowerCase();

            if (usuarios.some(u => u.email.toLowerCase() === email)) {
                if (regMsg) regMsg.textContent = 'Ya existe una cuenta registrada con ese email.';
                return;
            }

            usuarios.push({
                nombre: nombreInput.value.trim(),
                apellido: apellidoInput.value.trim(),
                nacimiento: nacimientoInput.value,
                email,
                password: passInput.value
            });

            localStorage.setItem(STORAGE_USERS, JSON.stringify(usuarios));
            if (regMsg) regMsg.textContent = 'Cuenta creada con éxito. Ya podés iniciar sesión.';
            regForm.reset();
            validarPassword();
        });
    }
});
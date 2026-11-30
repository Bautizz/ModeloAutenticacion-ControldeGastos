document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.getElementById('theme-toggle');
    const STORAGE_KEY = 'sgg_theme';

    function aplicarTema(esOscuro) {
        document.body.classList.toggle('dark-mode', esOscuro);
        document.documentElement.setAttribute('data-theme', esOscuro ? 'dark' : 'light');
        localStorage.setItem(STORAGE_KEY, esOscuro ? 'dark' : 'light');

        if (toggleBtn) {
            toggleBtn.setAttribute('aria-pressed', esOscuro ? 'true' : 'false');
        }
    }

    const temaGuardado = localStorage.getItem(STORAGE_KEY);
    aplicarTema(temaGuardado === 'dark');

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const estaOscuro = document.body.classList.contains('dark-mode');
            aplicarTema(!estaOscuro);
        });
    }
});
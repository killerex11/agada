(function () {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
        document.documentElement.classList.add('dark');
    }
})();

document.addEventListener('DOMContentLoaded', () => {
    const headerInner = document.querySelector('header > div');
    if (!headerInner || document.getElementById('adm-theme-btn')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'theme-toggle';
    btn.setAttribute('aria-label', 'Переключить тему');
    btn.className = 'w-10 h-10 rounded-full border border-powder/40 text-graphite hover:bg-powder hover:text-white transition-all flex items-center justify-center text-base cursor-pointer shrink-0 ml-auto xl:ml-4 mr-2 xl:mr-0';

    btn.innerHTML = '<span class="theme-orbit"><span class="theme-celestial theme-moon">☾</span><span class="theme-celestial theme-sun">☀</span></span>';
    
    btn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });

    const burgerBtn = document.getElementById('mobile-menu-btn');
    if (burgerBtn) {
        headerInner.insertBefore(btn, burgerBtn);
    } else {
        headerInner.appendChild(btn);
    }
});
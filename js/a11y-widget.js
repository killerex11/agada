document.addEventListener('DOMContentLoaded', () => {
    const SCALE_KEY = 'a11y-scale';
    const CONTRAST_KEY = 'a11y-contrast';
    const scales = [
        { val: '100', label: 'А' },
        { val: '115', label: 'А+' },
        { val: '130', label: 'А++' }
    ];

    let currentScale = localStorage.getItem(SCALE_KEY) || '100';
    let isContrast = localStorage.getItem(CONTRAST_KEY) === '1';

    const applySettings = () => {
        document.documentElement.style.fontSize = currentScale === '100' ? '' : `${currentScale}%`;
        document.documentElement.classList.toggle('high-contrast', isContrast);

        widget.querySelectorAll('[data-a11y-scale]').forEach(btn => {
            const active = btn.dataset.a11yScale === currentScale;
            btn.className = active
                ? 'px-2.5 py-1 rounded-lg text-xs font-bold bg-powder text-white transition-colors'
                : 'px-2.5 py-1 rounded-lg text-xs font-semibold border border-powder/30 text-graphite hover:border-powder transition-colors';
        });

        const contrastBtn = widget.querySelector('#a11y-contrast-btn');
        if (contrastBtn) {
            contrastBtn.className = isContrast
                ? 'w-full py-2 px-3 rounded-xl text-xs font-bold bg-powder text-white transition-colors flex items-center justify-between'
                : 'w-full py-2 px-3 rounded-xl text-xs font-semibold border border-powder/30 text-graphite hover:border-powder transition-colors flex items-center justify-between';
            const stateEl = contrastBtn.querySelector('span:last-child');
            if (stateEl) stateEl.textContent = isContrast ? 'ВКЛ' : 'ВЫКЛ';
        }
    };

    const widget = document.createElement('div');
    widget.id = 'a11y-widget';
    widget.className = 'fixed bottom-6 left-4 sm:bottom-8 sm:left-8 z-40 transition-all duration-300';
    widget.innerHTML = `
        <div id="a11y-panel" class="hidden mb-2.5 w-60 rounded-2xl bg-beige-card border border-powder/30 shadow-xl p-3.5 text-graphite">
            <div class="flex items-center justify-between mb-2.5">
                <span class="text-xs font-bold uppercase tracking-wider text-powder">Доступность</span>
                <button type="button" id="a11y-reset-btn" class="text-[11px] text-graphite/70 hover:text-powder underline">Сбросить</button>
            </div>
            <div class="mb-2.5">
                <div class="text-[11px] text-graphite/70 mb-1.5">Размер шрифта</div>
                <div class="grid grid-cols-3 gap-1.5">
                    ${scales.map(s => `<button type="button" data-a11y-scale="${s.val}">${s.label}</button>`).join('')}
                </div>
            </div>
            <button type="button" id="a11y-contrast-btn">
                <span>Высокий контраст</span>
                <span>ВЫКЛ</span>
            </button>
        </div>
        <button type="button" id="a11y-toggle-btn" aria-label="Настройки доступности" title="Версия для слабовидящих"
            class="w-11 h-11 rounded-full bg-beige-card border border-powder/40 text-graphite shadow-lg hover:border-powder flex items-center justify-center font-heading font-bold text-base transition-transform active:scale-95">
            Аа
        </button>
    `;
    document.body.appendChild(widget);

    const panel = widget.querySelector('#a11y-panel');
    const toggleBtn = widget.querySelector('#a11y-toggle-btn');

    const setOpen = (open) => {
        panel.classList.toggle('hidden', !open);
        widget.classList.toggle('is-open', open);
    };

    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setOpen(panel.classList.contains('hidden'));
    });

    widget.querySelectorAll('[data-a11y-scale]').forEach(btn => {
        btn.addEventListener('click', () => {
            currentScale = btn.dataset.a11yScale;
            localStorage.setItem(SCALE_KEY, currentScale);
            applySettings();
        });
    });

    widget.querySelector('#a11y-contrast-btn')?.addEventListener('click', () => {
        isContrast = !isContrast;
        localStorage.setItem(CONTRAST_KEY, isContrast ? '1' : '0');
        applySettings();
    });

    widget.querySelector('#a11y-reset-btn')?.addEventListener('click', () => {
        currentScale = '100';
        isContrast = false;
        localStorage.removeItem(SCALE_KEY);
        localStorage.removeItem(CONTRAST_KEY);
        applySettings();
    });

    document.addEventListener('click', (e) => {
        if (!widget.contains(e.target)) setOpen(false);
    });

    let lastScrollY = window.scrollY;
    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        widget.classList.toggle('is-scrolled', y > 180);
        if (Math.abs(y - lastScrollY) > 25 && !panel.classList.contains('hidden')) {
            setOpen(false);
        }
        lastScrollY = y;
    }, { passive: true });

    applySettings();
});

function initPortfolioSliders() {
    const portfolioSection = document.getElementById('portfolio');
    if (!portfolioSection) return;

    // Находим все картинки внутри секции #portfolio и группируем их попарно
    const allImages = Array.from(portfolioSection.querySelectorAll('img'));

    for (let i = 0; i < allImages.length - 1; i += 2) {
        const imgBefore = allImages[i];
        const imgAfter = allImages[i + 1];

        const beforeSrc = imgBefore.getAttribute('src');
        const afterSrc = imgAfter.getAttribute('src');

        // Находим ближайшего общего родителя двух картинок
        let commonParent = imgBefore.parentElement;
        while (commonParent && !commonParent.contains(imgAfter)) {
            commonParent = commonParent.parentElement;
        }

        if (!commonParent || commonParent === portfolioSection) continue;

        const sliderEl = document.createElement('div');
        sliderEl.className = 'ba-slider relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden select-none cursor-ew-resize group shadow-inner bg-beige-card mb-4';
        sliderEl.innerHTML = `
            <img src="${afterSrc}" alt="После процедуры" class="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable="false">
            <span class="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-powder/90 text-white text-xs font-bold tracking-wide pointer-events-none">После</span>

            <div class="ba-before-layer absolute inset-0 overflow-hidden pointer-events-none" style="clip-path: inset(0 50% 0 0);">
                <img src="${beforeSrc}" alt="До процедуры" class="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable="false">
                <span class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-graphite/80 text-white text-xs font-bold tracking-wide pointer-events-none">До</span>
            </div>

            <div class="ba-handle absolute top-0 bottom-0 z-20 w-0.5 bg-white shadow-md pointer-events-none" style="left: 50%;">
                <div class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-graphite shadow-md border border-powder/40 flex items-center justify-center transition-transform group-hover:scale-110">
                    <span class="text-xs font-bold tracking-tighter select-none">◀▶</span>
                </div>
            </div>

            <button type="button" class="ba-zoom-btn absolute bottom-3 right-3 z-30 w-9 h-9 rounded-full bg-graphite/75 text-white hover:bg-powder transition-colors flex items-center justify-center shadow-md cursor-pointer" aria-label="Увеличить фото">⤢</button>
        `;

        commonParent.replaceWith(sliderEl);
    }

    // Управление мышкой и пальцем
    portfolioSection.querySelectorAll('.ba-slider').forEach((slider) => {
        const beforeLayer = slider.querySelector('.ba-before-layer');
        const handle = slider.querySelector('.ba-handle');
        let isDragging = false;

        function applySliderPercent(percent) {
            const clamped = Math.max(0, Math.min(100, percent));
            slider.dataset.percent = clamped;
            beforeLayer.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
            handle.style.left = `${clamped}%`;
        }

        function moveSlider(clientX) {
            const rect = slider.getBoundingClientRect();
            applySliderPercent(((clientX - rect.left) / rect.width) * 100);
        }

        const zoomBtn = slider.querySelector('.ba-zoom-btn');
        if (zoomBtn) {
            zoomBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const bSrc = slider.querySelector('.ba-before-layer img')?.getAttribute('src');
                const aSrc = slider.querySelector('img')?.getAttribute('src');
                const currentPercent = parseFloat(slider.dataset.percent ?? '50');
                if (window.openPortfolioLightbox) {
                    window.openPortfolioLightbox(bSrc, aSrc, currentPercent, applySliderPercent);
                }
            });
        }

        slider.addEventListener('mousedown', (e) => {
            if (e.target.closest('.ba-zoom-btn')) return;
            e.stopPropagation();
            isDragging = true;
            moveSlider(e.clientX);
        });

        window.addEventListener('mousemove', (e) => {
            if (isDragging) moveSlider(e.clientX);
        });

        window.addEventListener('mouseup', () => {
            isDragging = false;
        });

        slider.addEventListener('touchstart', (e) => {
            if (e.target.closest('.ba-zoom-btn')) return;
            e.preventDefault();
            e.stopPropagation();
            isDragging = true;
            moveSlider(e.touches[0].clientX);
        }, { passive: false });

        slider.addEventListener('touchmove', (e) => {
            if (isDragging) {
                e.preventDefault();
                moveSlider(e.touches[0].clientX);
            }
        }, { passive: false });

        slider.addEventListener('touchend', () => {
            isDragging = false;
        });
    });
}

window.openPortfolioLightbox = function(beforeSrc, afterSrc, initialPercent = 50, onSync = null) {
    let lb = document.getElementById('portfolio-lightbox');
    if (!lb) {
        lb = document.createElement('div');
        lb.id = 'portfolio-lightbox';
        lb.className = 'fixed inset-0 z-50 hidden items-center justify-center bg-graphite/90 backdrop-blur-xs p-4';
        lb.innerHTML = `
            <button type="button" id="lb-close" class="fixed top-5 right-5 z-50 w-11 h-11 rounded-full bg-white/15 text-white text-2xl hover:bg-powder transition-colors flex items-center justify-center cursor-pointer" aria-label="Закрыть">&times;</button>
            <div id="lb-slider" class="relative w-full max-w-5xl aspect-square sm:aspect-[4/3] max-h-[88vh] rounded-3xl overflow-hidden select-none cursor-ew-resize shadow-2xl border border-white/15 bg-beige-card animate-step">
                <img id="lb-after" src="" alt="После" class="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable="false">
                <span class="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-powder/90 text-white text-xs font-bold pointer-events-none">После</span>
                <div id="lb-before-layer" class="absolute inset-0 overflow-hidden pointer-events-none" style="clip-path: inset(0 50% 0 0);">
                    <img id="lb-before" src="" alt="До" class="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable="false">
                    <span class="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-graphite/80 text-white text-xs font-bold pointer-events-none">До</span>
                </div>
                <div id="lb-handle" class="absolute top-0 bottom-0 z-20 w-0.5 bg-white shadow-md pointer-events-none" style="left: 50%;">
                    <div class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white text-graphite shadow-lg flex items-center justify-center">
                        <span class="text-xs font-bold select-none">◀▶</span>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(lb);

        const closeLb = () => { lb.classList.add('hidden'); lb.classList.remove('flex'); document.body.style.overflow = ''; };
        lb.querySelector('#lb-close').addEventListener('click', closeLb);
        lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
        window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.classList.contains('hidden')) closeLb(); });

        const slider = lb.querySelector('#lb-slider');
        const bLayer = lb.querySelector('#lb-before-layer');
        const handle = lb.querySelector('#lb-handle');
        let dragging = false;
        const move = (x) => {
            const r = slider.getBoundingClientRect();
            const p = Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100));
            bLayer.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
            handle.style.left = `${p}%`;
        };
        slider.addEventListener('mousedown', (e) => { dragging = true; move(e.clientX); });
        window.addEventListener('mousemove', (e) => { if (dragging) move(e.clientX); });
        window.addEventListener('mouseup', () => { dragging = false; });
        slider.addEventListener('touchstart', (e) => { dragging = true; move(e.touches[0].clientX); }, { passive: true });
        slider.addEventListener('touchmove', (e) => { if (dragging) move(e.touches[0].clientX); }, { passive: true });
        window.addEventListener('touchend', () => { dragging = false; });
    }

    const loadHd = (imgEl, baseSrc, fullSrc) => {
        imgEl.src = baseSrc;
        if (!fullSrc || fullSrc === baseSrc) return;
        const loader = new Image();
        loader.onload = () => { imgEl.src = fullSrc; };
        loader.src = fullSrc;
    };

    lb._onSync = onSync;
    const slider = lb.querySelector('#lb-slider');
    if (!slider.dataset.syncBound) {
        slider.dataset.syncBound = 'true';
        const syncMove = (x) => {
            const r = slider.getBoundingClientRect();
            const p = Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100));
            if (lb._onSync) lb._onSync(p);
        };
        slider.addEventListener('mousedown', (e) => syncMove(e.clientX));
        window.addEventListener('mousemove', (e) => { if (!lb.classList.contains('hidden') && e.buttons === 1) syncMove(e.clientX); });
        slider.addEventListener('touchstart', (e) => syncMove(e.touches[0].clientX), { passive: true });
        slider.addEventListener('touchmove', (e) => syncMove(e.touches[0].clientX), { passive: true });
    }

    loadHd(lb.querySelector('#lb-before'), beforeSrc);
    loadHd(lb.querySelector('#lb-after'), afterSrc);
    lb.querySelector('#lb-before-layer').style.clipPath = `inset(0 ${100 - initialPercent}% 0 0)`;
    lb.querySelector('#lb-handle').style.left = `${initialPercent}%`;
    lb.classList.remove('hidden');
    lb.classList.add('flex');
    document.body.style.overflow = 'hidden';
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPortfolioSliders);
} else {
    initPortfolioSliders();
}

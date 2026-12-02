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
        `;

        commonParent.replaceWith(sliderEl);
    }

    // Управление мышкой и пальцем
    portfolioSection.querySelectorAll('.ba-slider').forEach((slider) => {
        const beforeLayer = slider.querySelector('.ba-before-layer');
        const handle = slider.querySelector('.ba-handle');
        let isDragging = false;

        function moveSlider(clientX) {
            const rect = slider.getBoundingClientRect();
            let percent = ((clientX - rect.left) / rect.width) * 100;
            percent = Math.max(0, Math.min(100, percent));

            beforeLayer.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
            handle.style.left = `${percent}%`;
        }

        slider.addEventListener('mousedown', (e) => {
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
            isDragging = true;
            moveSlider(e.touches[0].clientX);
        }, { passive: true });

        slider.addEventListener('touchmove', (e) => {
            if (isDragging) moveSlider(e.touches[0].clientX);
        }, { passive: true });

        slider.addEventListener('touchend', () => {
            isDragging = false;
        });
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPortfolioSliders);
} else {
    initPortfolioSliders();
}

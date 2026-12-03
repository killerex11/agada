document.addEventListener('DOMContentLoaded', () => {
    const modalHtml = `
        <div id="service-modal" class="fixed inset-0 z-50 hidden flex-col items-center justify-center bg-graphite/60 backdrop-blur-xs p-4">
            <div class="bg-milk max-w-2xl w-full rounded-3xl p-6 relative shadow-xl animate-step">
                <button id="modal-close-btn" class="absolute top-4 right-4 text-graphite font-bold text-2xl">&times;</button>
                <h2 id="modal-title" class="text-2xl font-heading font-bold text-graphite mb-4"></h2>
                <p id="modal-desc" class="text-graphite/80 mb-4 leading-relaxed"></p>
                <div id="modal-meta" class="mb-4 text-sm text-graphite font-medium"></div>
                <div id="modal-ba-slider" class="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden select-none cursor-ew-resize group border border-powder/20 bg-beige-card mb-6">
                    <img id="modal-after" src="" alt="После процедуры" class="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable="false">
                    <span class="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-powder/90 text-white text-xs font-bold tracking-wide pointer-events-none">После</span>

                    <div id="modal-before-layer" class="absolute inset-0 overflow-hidden pointer-events-none" style="clip-path: inset(0 50% 0 0);">
                        <img id="modal-before" src="" alt="До процедуры" class="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable="false">
                        <span class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-graphite/80 text-white text-xs font-bold tracking-wide pointer-events-none">До</span>
                    </div>
 
                    <div id="modal-ba-handle" class="absolute top-0 bottom-0 z-20 w-0.5 bg-white shadow-md pointer-events-none" style="left: 50%;">
                        <div class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-graphite shadow-md border border-powder/40 flex items-center justify-center transition-transform group-hover:scale-110">
                            <span class="text-xs font-bold tracking-tighter select-none">◀▶</span>
                        </div>
                    </div>
                </div>
                <a id="modal-book-btn" href="#" target="_blank" rel="noopener noreferrer" class="block w-full text-center py-3 bg-powder text-white rounded-full font-bold hover:bg-opacity-90 transition-all">Записаться на эту процедуру</a>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    const modal = document.getElementById('service-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const titleEl = document.getElementById('modal-title');
    const descEl = document.getElementById('modal-desc');
    const metaEl = document.getElementById('modal-meta');
    const beforeImg = document.getElementById('modal-before');
    const afterImg = document.getElementById('modal-after');

    const closeModal = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.style.overflow = '';
    };

    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            closeModal();
        }
    });

    window.openServiceModal = (title, duration, price) => {
        titleEl.textContent = title;
        descEl.textContent = (window.PROTOCOLS && window.PROTOCOLS[title]) || "Индивидуальный уход по протоколу.";
        metaEl.textContent = `Длительность: ${duration} | Стоимость: ${price}`;
        
        let beforeImgSrc, afterImgSrc;
        const lowerTitle = title.toLowerCase();
        
        if (lowerTitle.includes('чистка')) {
            beforeImgSrc = 'assets/images/3.jpg';
            afterImgSrc = 'assets/images/4.jpg';
        } else if (lowerTitle.includes('пилинг')) {
            beforeImgSrc = 'assets/images/8.jpg';
            afterImgSrc = 'assets/images/9.jpg';
        } else {
            beforeImgSrc = 'assets/images/7.jpg';
            afterImgSrc = 'assets/images/2.jpg';
        }

        beforeImg.src = beforeImgSrc;
        afterImg.src = afterImgSrc;
        setSliderPosition(50);
        
        const bookBtn = document.getElementById('modal-book-btn');
        bookBtn.href = `https://t.me?text=${encodeURIComponent('Здравствуйте! Хочу записаться на процедуру: ' + title)}`;
        
        const card = modal.firstElementChild;
        if (card) {
            card.classList.remove('animate-step');
            void card.offsetWidth;
            card.classList.add('animate-step');
        }
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.style.overflow = 'hidden';
    };

    const baSlider = document.getElementById('modal-ba-slider');
    const beforeLayer = document.getElementById('modal-before-layer');
    const baHandle = document.getElementById('modal-ba-handle');
    let isDragging = false;

    function setSliderPosition(percent) {
        const clamped = Math.max(0, Math.min(100, percent));
        if (beforeLayer) beforeLayer.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
        if (baHandle) baHandle.style.left = `${clamped}%`;
    }
 
    function updateSliderFromEvent(clientX) {
        if (!baSlider) return;
        const rect = baSlider.getBoundingClientRect();
        const percent = ((clientX - rect.left) / rect.width) * 100;
        setSliderPosition(percent);
    }
 
    if (baSlider) {
        baSlider.addEventListener('mousedown', (e) => { isDragging = true; updateSliderFromEvent(e.clientX); });
        window.addEventListener('mousemove', (e) => { if (isDragging) updateSliderFromEvent(e.clientX); });
        window.addEventListener('mouseup', () => { isDragging = false; });
        baSlider.addEventListener('touchstart', (e) => { isDragging = true; updateSliderFromEvent(e.touches[0].clientX); }, { passive: true });
        baSlider.addEventListener('touchmove', (e) => { if (isDragging) updateSliderFromEvent(e.touches[0].clientX); }, { passive: true });
        window.addEventListener('touchend', () => { isDragging = false; });
    }
});
document.addEventListener('DOMContentLoaded', () => {
    const modalHtml = `
        <div id="service-modal" class="fixed inset-0 z-50 hidden flex-col items-center justify-center bg-graphite/60 backdrop-blur-xs p-4">
            <div class="bg-milk max-w-2xl w-full rounded-3xl p-6 relative shadow-xl animate-step">
                <button id="modal-close-btn" class="absolute top-4 right-4 text-graphite font-bold text-2xl">&times;</button>
                <h2 id="modal-title" class="text-2xl font-heading font-bold text-graphite mb-4"></h2>
                <p id="modal-desc" class="text-graphite/80 mb-4 leading-relaxed"></p>
                <div id="modal-meta" class="mb-4 text-sm text-graphite font-medium"></div>
                <div id="modal-plan-box" class="hidden mb-5 p-4 rounded-2xl bg-beige-card border border-powder/30 text-sm text-graphite space-y-2"></div>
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
                    <div class="flex flex-col sm:flex-row gap-3">
                        <a id="modal-book-btn" href="#" target="_blank" rel="noopener noreferrer" class="flex-1 text-center py-3 px-6 bg-powder text-white rounded-full font-bold hover:bg-opacity-90 transition-all">Записаться на эту процедуру</a>
                        <button type="button" id="modal-copy-btn" class="py-3 px-5 border border-powder/50 text-graphite rounded-full font-semibold hover:bg-beige-card transition-all cursor-pointer">Скопировать</button>
                    </div>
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

    window.openServiceModal = (title, duration, price, extraInfo = null) => {
        titleEl.textContent = title;
        descEl.textContent = (extraInfo && extraInfo.description) || (window.PROTOCOLS && window.PROTOCOLS[title]) || "Индивидуальный уход по протоколу.";
        metaEl.textContent = duration ? `Длительность: ${duration} | Стоимость: ${price}` : `Стоимость программы: ${price}`;

        const planBox = document.getElementById('modal-plan-box');
        const sliderBox = document.getElementById('modal-ba-slider');
        if (planBox) {
            planBox.innerHTML = '';
            if (extraInfo && (extraInfo.planSteps || extraInfo.courseCount || extraInfo.maintenanceFreq)) {
                planBox.classList.remove('hidden');
                if (extraInfo.courseCount) {
                    const p = document.createElement('div');
                    p.innerHTML = `<strong class="text-powder">Курс для ощутимого результата:</strong> `;
                    p.appendChild(document.createTextNode(extraInfo.courseCount));
                    planBox.appendChild(p);
                }
                if (extraInfo.courseDuration) {
                    const p = document.createElement('div');
                    p.innerHTML = `<strong class="text-powder">Длительность курса:</strong> `;
                    p.appendChild(document.createTextNode(extraInfo.courseDuration));
                    planBox.appendChild(p);
                }
                if (extraInfo.maintenanceFreq) {
                    const p = document.createElement('div');
                    p.innerHTML = `<strong class="text-powder">Поддержание эффекта:</strong> `;
                    p.appendChild(document.createTextNode(extraInfo.maintenanceFreq));
                    planBox.appendChild(p);
                }
                if (extraInfo.planSteps) {
                    const h = document.createElement('div');
                    h.className = 'font-bold text-graphite pt-1';
                    h.textContent = 'Подробный план действий:';
                    planBox.appendChild(h);
                    const body = document.createElement('div');
                    body.className = 'whitespace-pre-line text-graphite/85 leading-relaxed';
                    body.textContent = extraInfo.planSteps;
                    planBox.appendChild(body);
                }
            } else {
                planBox.classList.add('hidden');
            }
        }
        if (sliderBox) sliderBox.classList.toggle('hidden', Boolean(extraInfo && extraInfo.hideSlider));
        
        const emptySvg = "data:image/svg+xml,<svg xmlns='" + "http://w3.org" + "' viewBox='0 0 400 300'><rect width='100%' height='100%' fill='%23F2EDE6'/></svg>";
        const lowerTitle = (title || '').toLowerCase();
        const portfolio = Array.isArray(window.SITE_DATA?.portfolio) ? window.SITE_DATA.portfolio : [];
        const matched = portfolio.find(p => {
            const proc = (p.procedure || '').toLowerCase();
            if (lowerTitle.includes('чистк')) return proc.includes('чистк');
            if (lowerTitle.includes('пилинг')) return proc.includes('пилинг');
            if (lowerTitle.includes('массаж')) return proc.includes('массаж');
            return false;
        }) || portfolio[0];

        beforeImg.src = matched?.beforeImg || emptySvg;
        afterImg.src = matched?.afterImg || emptySvg;
        setSliderPosition(50);
        
        const bookBtn = document.getElementById('modal-book-btn');
        const rawTg = (window.SITE_DATA?.contacts?.telegram || 'https://t.me').trim();
        const baseTg = rawTg.startsWith('http') ? rawTg : ('https://' + 't.me/' + rawTg.replace(/^@/, ''));
        const sep = baseTg.includes('?') ? '&' : '?';
        bookBtn.href = `${baseTg}${sep}text=${encodeURIComponent('Здравствуйте! Хочу записаться на процедуру: ' + title)}`;

        const copyBtn = document.getElementById('modal-copy-btn');
        if (copyBtn) {
            copyBtn.onclick = async () => {
                const shareUrl = `${window.location.origin}${window.location.pathname}#services`;
                const text = `${title} (${duration}, ${price}) — ${shareUrl}`;
                try {
                    await navigator.clipboard.writeText(text);
                } catch (_) {
                    const ta = document.createElement('textarea');
                    ta.value = text;
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand('copy');
                    ta.remove();
                }
                const prevText = copyBtn.textContent;
                copyBtn.textContent = '✓ Скопировано';
                setTimeout(() => { copyBtn.textContent = prevText; }, 2000);
            };
        }
        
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
document.addEventListener('DOMContentLoaded', () => {
    const modalHtml = `
        <div id="service-modal" class="fixed inset-0 z-50 hidden flex-col items-center justify-center bg-graphite/60 backdrop-blur-xs p-4">
            <div class="bg-milk max-w-2xl w-full rounded-3xl p-6 relative shadow-xl animate-step">
                <button id="modal-close-btn" class="absolute top-4 right-4 text-graphite font-bold text-2xl">&times;</button>
                <h2 id="modal-title" class="text-2xl font-heading font-bold text-graphite mb-4"></h2>
                <p id="modal-desc" class="text-graphite/80 mb-4 leading-relaxed"></p>
                <div id="modal-meta" class="mb-4 text-sm text-graphite font-medium"></div>
                <div class="grid grid-cols-2 gap-4 mb-6">
                    <img id="modal-before" src="" alt="До" class="rounded-2xl border border-powder/20">
                    <img id="modal-after" src="" alt="После" class="rounded-2xl border border-powder/20">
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
        beforeImg.className = "rounded-2xl border border-powder/20 w-full h-44 object-cover";
        afterImg.src = afterImgSrc;
        afterImg.className = "rounded-2xl border border-powder/20 w-full h-44 object-cover";
        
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
});
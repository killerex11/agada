document.addEventListener('DOMContentLoaded', () => {
    const modalHtml = `
        <div id="service-modal" class="fixed inset-0 z-50 hidden flex-col items-center justify-center bg-graphite/60 p-4">
            <div class="bg-milk max-w-2xl w-full rounded-3xl p-6 relative shadow-xl">
                <button id="modal-close-btn" class="absolute top-4 right-4 text-graphite font-bold text-2xl">&times;</button>
                <h2 id="modal-title" class="text-2xl font-heading font-bold text-graphite mb-4"></h2>
                <p id="modal-desc" class="text-graphite/80 mb-4 leading-relaxed"></p>
                <div id="modal-meta" class="mb-4 text-sm text-graphite font-medium"></div>
                <div class="grid grid-cols-2 gap-4 mb-6">
                    <img id="modal-before" src="" alt="До" class="rounded-2xl border border-powder/20">
                    <img id="modal-after" src="" alt="После" class="rounded-2xl border border-powder/20">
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
        descEl.textContent = "Здесь будет подробное описание процедуры.";
        metaEl.textContent = `Длительность: ${duration} | Стоимость: ${price}`;
        
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    };
});
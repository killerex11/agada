function initAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    function observeElements(elements, stagger = true) {
        elements.forEach((el, idx) => {
            if (el.dataset.animated) return;
            el.dataset.animated = 'true';
            el.classList.add('reveal');
            if (stagger) {
                el.style.transitionDelay = `${(idx % 3) * 100}ms`;
            }
            observer.observe(el);
        });
    }

    // Статичные секции и карточки
    const sections = document.querySelectorAll('#about, #quiz-consultant, #services, #portfolio, #reviews, #faq, #contacts');
    observeElements(sections, false);

    const staticCards = document.querySelectorAll('#portfolio .bg-white, #reviews .bg-beige-card');
    staticCards.forEach(card => card.classList.add('card-hover'));
    observeElements(staticCards, true);

    // Динамические карточки услуг при переключении вкладок
    const servicesGrid = document.getElementById('services-grid');
    if (servicesGrid) {
        const animateCards = () => {
            const cards = Array.from(servicesGrid.children);
            cards.forEach(card => card.classList.add('card-hover'));
            observeElements(cards, true);
        };
        new MutationObserver(animateCards).observe(servicesGrid, { childList: true });
        animateCards();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initAnimations, 80);
});
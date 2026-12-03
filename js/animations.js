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

    // Подсветка активного пункта меню при скролле
    const navSections = document.querySelectorAll('#about, #services, #portfolio, #reviews, #contacts');
    const navLinks = document.querySelectorAll('header nav a[href^="#"]:not(.bg-powder), #mobile-menu a[href^="#"]:not(.bg-powder)');

    const updateActiveNav = () => {
        let currentId = '';
        const scrollPos = window.scrollY + 140;

        navSections.forEach(sec => {
            if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
                currentId = sec.id;
            }
        });

        if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 40) {
            currentId = 'contacts';
        }

        navLinks.forEach(link => {
            const isActive = link.getAttribute('href') === `#${currentId}`;
            link.classList.toggle('text-powder', isActive);
            link.classList.toggle('font-bold', isActive);
        });
    };

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initAnimations, 80);
});
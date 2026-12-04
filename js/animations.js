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

    // Плавающая кнопка «Наверх»
    const scrollTopBtn = document.createElement('button');
    scrollTopBtn.type = 'button';
    scrollTopBtn.setAttribute('aria-label', 'Наверх');
    scrollTopBtn.className = 'fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40 w-11 h-11 sm:w-14 sm:h-14 text-lg sm:text-xl rounded-full bg-powder text-white shadow-lg flex items-center justify-center opacity-0 translate-y-4 pointer-events-none transition-all duration-300 hover:bg-graphite cursor-pointer';
    scrollTopBtn.innerHTML = '↑';
    scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(scrollTopBtn);

    // Подсветка активного пункта меню, тень шапки и кнопка «Наверх» при скролле
    const header = document.querySelector('header');
    const navSections = document.querySelectorAll('#about, #services, #portfolio, #reviews, #contacts');
    const navLinks = document.querySelectorAll('header nav a[href^="#"]:not(.bg-powder), #mobile-menu a[href^="#"]:not(.bg-powder)');

    const updateActiveNav = () => {
        const scrolled = window.scrollY > 40;
        if (header) {
            header.classList.toggle('shadow-sm', scrolled);
            header.classList.toggle('bg-milk/95', scrolled);
        }

        const showTopBtn = window.scrollY > 450;
        scrollTopBtn.classList.toggle('opacity-0', !showTopBtn);
        scrollTopBtn.classList.toggle('translate-y-4', !showTopBtn);
        scrollTopBtn.classList.toggle('pointer-events-none', !showTopBtn);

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

function hidePagePreloader() {
    const preloader = document.getElementById('page-preloader');
    if (!preloader || preloader.dataset.hidden) return;
    preloader.dataset.hidden = 'true';
    preloader.style.opacity = '0';
    preloader.style.visibility = 'hidden';
    setTimeout(() => preloader.remove(), 500);
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initAnimations, 80);
    setTimeout(hidePagePreloader, 250);
});

setTimeout(hidePagePreloader, 1500);
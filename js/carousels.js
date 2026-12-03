function setupCarousel(sectionId) {
const section = document.getElementById(sectionId);
if (!section) return;

const track = section.querySelector('.grid');
if (!track || track.children.length === 0) return;

const slides = Array.from(track.children);
track.className = 'carousel-track gap-6 pb-4';

slides.forEach(slide => {
slide.classList.add('carousel-slide', 'w-full', 'md:w-[calc(50%-12px)]', 'lg:w-[calc(33.333%-16px)]');
});

const controls = document.createElement('div');
controls.className = 'flex items-center justify-center gap-4 mt-8';
controls.innerHTML = `
<button type="button" class="carousel-prev w-11 h-11 rounded-full border border-powder/50 text-graphite hover:bg-powder hover:text-white transition-all flex items-center justify-center cursor-pointer" aria-label="Назад">←</button>
<div class="carousel-dots flex items-center gap-2"></div>
<button type="button" class="carousel-next w-11 h-11 rounded-full border border-powder/50 text-graphite hover:bg-powder hover:text-white transition-all flex items-center justify-center cursor-pointer" aria-label="Вперёд">→</button>
`;
track.after(controls);

const prevBtn = controls.querySelector('.carousel-prev');
const nextBtn = controls.querySelector('.carousel-next');
const dotsWrap = controls.querySelector('.carousel-dots');

const getStep = () => slides[0].offsetWidth + 24;

const renderDots = () => {
const visibleCount = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1;
const pages = Math.max(1, slides.length - visibleCount + 1);
const current = Math.min(pages - 1, Math.round(track.scrollLeft / getStep()));

dotsWrap.innerHTML = Array.from({ length: pages }, (_, i) => `
<button type="button" data-page="${i}" class="h-2 rounded-full transition-all cursor-pointer ${i === current ? 'w-6 bg-powder' : 'w-2 bg-powder/30'}" aria-label="Слайд ${i + 1}"></button>
`).join('');

dotsWrap.querySelectorAll('button').forEach(btn => {
btn.addEventListener('click', () => {
track.scrollTo({ left: Number(btn.dataset.page) * getStep(), behavior: 'smooth' });
});
});
};

prevBtn.addEventListener('click', () => {
const nextLeft = track.scrollLeft <= 10 ? track.scrollWidth : track.scrollLeft - getStep();
track.scrollTo({ left: nextLeft, behavior: 'smooth' });
});

nextBtn.addEventListener('click', () => {
const isEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 10;
track.scrollTo({ left: isEnd ? 0 : track.scrollLeft + getStep(), behavior: 'smooth' });
});

track.addEventListener('scroll', renderDots, { passive: true });
window.addEventListener('resize', renderDots);
renderDots();
}

document.addEventListener('DOMContentLoaded', () => {
setupCarousel('portfolio');
setupCarousel('reviews');
});
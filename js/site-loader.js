const esc = window.esc || (str => {
    return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
});

async function applySiteData() {
    try {
        const res = await fetch('data/site-data.json?v=' + Date.now());
        if (!res.ok) return;
        const data = await res.json();
        window.SITE_DATA = data;

        if (Array.isArray(data.services) && data.services.length) {
            window.PROTOCOLS = {};
            data.services.forEach(s => { if (s.protocol) window.PROTOCOLS[s.title] = s.protocol; });
            if (typeof services !== 'undefined') {
                services = data.services;
                if (typeof renderServices === 'function') renderServices();
            }
        }

        if (data.contacts) {
            const c = data.contacts;
            document.querySelectorAll('a[href*="t.me"]').forEach(a => {
                if (c.telegram && !a.href.includes('?text=')) a.href = c.telegram;
            });
            document.querySelectorAll('a[href*="wa.me"]').forEach(a => {
                if (c.whatsapp) a.href = c.whatsapp;
            });
            const addrEl = document.querySelector('#contacts p:last-of-type');
            if (addrEl && c.address && c.hours) {
                addrEl.textContent = `${c.address} • ${c.hours}`;
            }
        }

        if (data.contacts?.name) {
            const footerP = document.querySelector('footer p');
            if (footerP) footerP.textContent = `© 2026 ${data.contacts.name}. Все права защищены.`;
        }
        if (data.hero) {
            const sec = document.querySelector('main > section:first-child');
            if (sec) {
                const h1 = sec.querySelector('h1');
                const sub = sec.querySelector('p');
                const img = sec.querySelector('img');
                if (h1 && data.hero.title) h1.textContent = data.hero.title;
                if (sub && data.hero.subtitle) sub.textContent = data.hero.subtitle;
                if (img && data.hero.image) img.src = data.hero.image;
            }
        }
        if (data.about) {
            const about = document.getElementById('about');
            if (about) {
                const img = about.querySelector('img');
                const pBox = about.querySelector('.space-y-4');
                const ul = about.querySelector('ul');
                if (img && data.about.image) img.src = data.about.image;
                if (pBox && Array.isArray(data.about.paragraphs)) {
                    pBox.innerHTML = data.about.paragraphs.map(t => `<p class="text-lg text-graphite/80 leading-relaxed">${esc(t)}</p>`).join('');
                }
                if (ul && Array.isArray(data.about.bullets)) {
                    ul.innerHTML = data.about.bullets.map(b => `<li class="flex items-center gap-2"><span class="text-powder">✓</span> ${esc(b)}</li>`).join('');
                }
            }
        }

        if (Array.isArray(data.faq) && data.faq.length && typeof window.renderFaq === 'function') {
            window.renderFaq(data.faq);
        }

        if (data.quiz && Array.isArray(data.quiz.steps)) {
            window.QUIZ_DATA = data.quiz;
            if (typeof startCustomQuiz === 'function') startCustomQuiz();
        }

        if (Array.isArray(data.portfolio) && data.portfolio.length) {

            const track = document.querySelector('#portfolio .carousel-track, #portfolio .grid');
            if (track) {
                if (track.nextElementSibling?.querySelector('.carousel-dots')) track.nextElementSibling.remove();
                track.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8';
                track.innerHTML = data.portfolio.map(item => `
                    <div class="bg-white p-6 rounded-3xl shadow-lg group">
                    <div class="ba-slider relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden select-none cursor-ew-resize group shadow-inner bg-beige-card mb-6">
                        <img src="${item.afterImg}" alt="После" class="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable="false">
                        <span class="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-powder/90 text-white text-xs font-bold">После</span>
                        <div class="ba-before-layer absolute inset-0 overflow-hidden pointer-events-none" style="clip-path: inset(0 50% 0 0);">
                            <img src="${item.beforeImg}" alt="До" class="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable="false">
                            <span class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-graphite/80 text-white text-xs font-bold">До</span>
                    </div>
                        <div class="ba-handle absolute top-0 bottom-0 z-20 w-0.5 bg-white shadow-md pointer-events-none" style="left: 50%;">
                            <div class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-graphite shadow-md border border-powder/40 flex items-center justify-center"><span class="text-xs font-bold select-none">◀▶</span></div>
                        </div>
                    </div>
                    <div class="space-y-2">
                        <p class="text-xs uppercase tracking-widest text-powder font-bold">Запрос</p><p class="text-sm text-graphite">${esc(item.request)}</p>
                        <p class="text-xs uppercase tracking-widest text-powder font-bold mt-4">Процедура</p><p class="text-sm text-graphite">${esc(item.procedure)}</p>
                        <p class="text-xs uppercase tracking-widest text-powder font-bold mt-4">Результат</p><p class="text-sm text-graphite">${esc(item.result)}</p>
                    </div>
                        
                    </div>`).join('');
                if (typeof window.initPortfolioSliders === 'function') window.initPortfolioSliders();
                if (typeof window.setupCarousel === 'function') window.setupCarousel('portfolio');
            }
        }

        if (Array.isArray(data.reviews) && data.reviews.length) {
            const track = document.querySelector('#reviews .carousel-track, #reviews .grid');
            if (track) {
                if (track.nextElementSibling?.querySelector('.carousel-dots')) track.nextElementSibling.remove();
                track.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8';
                track.innerHTML = data.reviews.map(rev => `
                    <div class="bg-beige-card p-6 rounded-3xl border border-powder/20 shadow-sm flex flex-col">
                        <div class="mb-4 text-powder">★★★★★</div>
                        <p class="text-graphite/80 mb-6 italic">"${esc(rev.text)}"</p>
                        <div class="border-t border-powder/20 pt-4 mt-auto">
                            <p class="font-bold text-graphite">${esc(rev.name)}</p>
                            <p class="text-xs text-powder">${esc(rev.procedure)}</p>
                        </div>
                    </div>`).join('');
                if (typeof window.setupCarousel === 'function') window.setupCarousel('reviews');
            }
        }
    } catch (e) {
        console.warn('Используются встроенные данные сайта:', e);
    }
}


document.addEventListener('DOMContentLoaded', () => {
    setTimeout(applySiteData, 120);
});

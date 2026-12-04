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
            const preloader = document.getElementById('page-preloader');
            if (preloader) {
                const pName = preloader.querySelector('div:nth-child(1)');
                const pSub = preloader.querySelector('div:nth-child(2)');
                if (pName) pName.textContent = data.contacts.name;
                if (pSub && data.contacts.subtitle) pSub.textContent = data.contacts.subtitle;
            }
            const logoLink = document.querySelector('header a[href="#"]');
            if (logoLink) {
                const logoSub = logoLink.querySelector('div');
                if (logoLink.firstChild) logoLink.firstChild.textContent = data.contacts.name + '\n                ';
                if (logoSub && data.contacts.subtitle) logoSub.textContent = data.contacts.subtitle;
            }
        }
        if (data.sections) {
            const s = data.sections;
            if (s.metaTitle) document.title = s.metaTitle;
            const metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc && s.metaDescription) metaDesc.setAttribute('content', s.metaDescription);

            const setSecText = (sel, val) => {
                const el = document.querySelector(sel);
                if (el && val) el.textContent = val;
            };
            setSecText('#quiz-consultant h3', s.quizTitle);
            setSecText('#quiz-consultant p', s.quizSubtitle);
            setSecText('#services h2', s.servicesTitle);
            setSecText('#services > div > div:first-child p', s.servicesSubtitle);
            setSecText('#portfolio h2', s.portfolioTitle);
            setSecText('#portfolio > div > div:first-child p', s.portfolioSubtitle);
            setSecText('#reviews h2', s.reviewsTitle);
            setSecText('#reviews > div > div:first-child p', s.reviewsSubtitle);
            setSecText('#contacts h2', s.contactsTitle);
            setSecText('#contacts > div > div > p:first-of-type', s.contactsSubtitle);
        }
        if (data.hero) {
            const sec = document.querySelector('main > section:first-child');
            if (sec) {
                const badge = sec.querySelector('.rounded-full.uppercase');
                const h1 = sec.querySelector('h1');
                const sub = sec.querySelector('p');
                const img = sec.querySelector('img');
                if (badge && data.hero.badge) badge.textContent = data.hero.badge;
                if (h1 && data.hero.title) h1.textContent = data.hero.title;
                if (sub && data.hero.subtitle) sub.textContent = data.hero.subtitle;
                if (img && data.hero.image) img.src = data.hero.image;
                if (Array.isArray(data.hero.stats)) {
                    const statCards = sec.querySelectorAll('.grid-cols-3 > div');
                    data.hero.stats.forEach((st, idx) => {
                        const card = statCards[idx];
                        if (!card) return;
                        const valEl = card.querySelector('div:first-child');
                        const lblEl = card.querySelector('div:last-child');
                        if (valEl && st.value) valEl.textContent = st.value;
                        if (lblEl && st.label) lblEl.textContent = st.label;
                    });
                }
            }
        }
        if (data.about) {
            const about = document.getElementById('about');
            if (about) {
                const h2 = about.querySelector('h2');
                const img = about.querySelector('img');
                const pBox = about.querySelector('.space-y-4');
                const ul = about.querySelector('ul');
                if (h2 && data.about.title) h2.textContent = data.about.title;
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
            const fallbackImg = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><rect width='100%' height='100%' fill='%23F2EDE6'/></svg>";
            const track = document.querySelector('#portfolio .carousel-track, #portfolio .grid');
            if (track) {
                if (track.nextElementSibling?.querySelector('.carousel-dots')) track.nextElementSibling.remove();
                track.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8';
                track.innerHTML = data.portfolio.map(item => `
                    <div class="bg-white p-6 rounded-3xl shadow-lg group">
                    <div class="ba-slider relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden select-none cursor-ew-resize group shadow-inner bg-beige-card mb-6">
                        <img src="${esc(item.afterImg || fallbackImg)}" alt="После" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable="false">
                        <span class="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-powder/90 text-white text-xs font-bold pointer-events-none">После</span>
                        <div class="ba-before-layer absolute inset-0 overflow-hidden pointer-events-none" style="clip-path: inset(0 50% 0 0);">
                            <img src="${esc(item.beforeImg || fallbackImg)}" alt="До" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable="false">
                            <span class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-graphite/80 text-white text-xs font-bold pointer-events-none">До</span>
                        </div>
                        <div class="ba-handle absolute top-0 bottom-0 z-20 w-0.5 bg-white shadow-md pointer-events-none" style="left: 50%;">
                            <div class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-graphite shadow-md border border-powder/40 flex items-center justify-center"><span class="text-xs font-bold select-none">◀▶</span></div>
                        </div>
                        <button type="button" class="ba-zoom-btn absolute bottom-3 right-3 z-30 w-9 h-9 rounded-full bg-graphite/75 text-white hover:bg-powder transition-colors flex items-center justify-center shadow-md cursor-pointer" aria-label="Увеличить фото">⤢</button>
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

    let initialSiteDataHash = null;

function showSiteUpdateBanner() {
    if (document.getElementById('live-update-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'live-update-banner';
    banner.className = 'fixed bottom-5 right-5 z-[100] bg-graphite text-milk px-5 py-3.5 rounded-2xl shadow-2xl border border-powder/40 flex items-center gap-3 max-w-sm';
    banner.innerHTML = `
        <span class="text-xs sm:text-sm font-medium">На сайте обновились услуги и фото</span>
        <button type="button" onclick="window.location.reload()" class="shrink-0 bg-powder text-white text-xs font-bold px-3.5 py-2 rounded-full hover:opacity-90 transition-opacity cursor-pointer">Обновить</button>
        <button type="button" onclick="this.parentElement.remove()" aria-label="Закрыть" class="text-milk/60 hover:text-milk text-sm px-1 cursor-pointer">✕</button>
    `;
    document.body.appendChild(banner);
}

async function checkSiteDataUpdates() {
    try {
        const res = await fetch('data/site-data.json?v=' + Date.now());
        if (!res.ok) return;
        const fresh = await res.json();
        const freshHash = JSON.stringify(fresh);
        if (initialSiteDataHash && initialSiteDataHash !== freshHash) {
            showSiteUpdateBanner();
        }
    } catch (_) {}
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(async () => {
        await applySiteData();
        if (window.SITE_DATA) {
            initialSiteDataHash = JSON.stringify(window.SITE_DATA);
        }
        setInterval(checkSiteDataUpdates, 300000);
    }, 120);
});

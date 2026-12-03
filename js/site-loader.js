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

        if (Array.isArray(data.faq) && data.faq.length && typeof window.renderFaq === 'function') {
            window.renderFaq(data.faq);
        }

        if (Array.isArray(data.portfolio) && data.portfolio.length) {
            const track = document.querySelector('#portfolio .carousel-track, #portfolio .grid');
            if (track) {
                if (track.nextElementSibling?.querySelector('.carousel-dots')) track.nextElementSibling.remove();
                track.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8';
                track.innerHTML = data.portfolio.map(item => `
                    <div class="bg-white p-6 rounded-3xl shadow-lg group">
                        <div class="grid grid-cols-2 gap-2 mb-6">
                            <div class="relative"><img src="${item.beforeImg}" alt="До" class="w-full h-48 object-cover rounded-2xl"/><span class="absolute bottom-2 left-2 bg-black/50 text-white text-[10px] px-2 py-1 rounded">До</span></div>
                            <div class="relative"><img src="${item.afterImg}" alt="После" class="w-full h-48 object-cover rounded-2xl"/><span class="absolute bottom-2 left-2 bg-black/50 text-white text-[10px] px-2 py-1 rounded">После</span></div>
                        </div>
                        <div class="space-y-2">
                            <p class="text-xs uppercase tracking-widest text-powder font-bold">Запрос</p><p class="text-sm text-graphite">${item.request}</p>
                            <p class="text-xs uppercase tracking-widest text-powder font-bold mt-4">Процедура</p><p class="text-sm text-graphite">${item.procedure}</p>
                            <p class="text-xs uppercase tracking-widest text-powder font-bold mt-4">Результат</p><p class="text-sm text-graphite">${item.result}</p>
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
                        <p class="text-graphite/80 mb-6 italic">"${rev.text}"</p>
                        <div class="border-t border-powder/20 pt-4 mt-auto">
                            <p class="font-bold text-graphite">${rev.name}</p>
                            <p class="text-xs text-powder">${rev.procedure}</p>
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

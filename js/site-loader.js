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
    } catch (e) {
        console.warn('Используются встроенные данные сайта:', e);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(applySiteData, 120);
});

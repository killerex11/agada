window.PROTOCOLS = {
    'Ультразвуковая чистка': 'Включает глубокое очищение пор ультразвуковыми волнами, удаление комедонов, обновление верхнего слоя кожи и интенсивное увлажнение.',
    'Атравматичная чистка Holy Land': 'Деликатная процедура с использованием профессиональных средств Holy Land, направленная на глубокое очищение без повреждения защитного барьера кожи.',
    'Комбинированная чистка': 'Сочетает в себе механическое очищение, уход по протоколу и маски, обеспечивая комплексное обновление кожи и улучшение кровообращения.',
    'Миндальный пилинг': 'Мягкое обновление кожи с использованием натуральных экстрактов миндаля, выравнивающее тон кожи и сужающее поры.',
    'AHA-пилинг': 'Химический пилинг на основе кислот для эффективного отшелушивания омертвевших клеток, осветления кожи и создания ровного рельефа.',
    'Кератолизующий пилинг': 'Интенсивный пилинг для удаления ороговевших слоев кожи, особенно актуален для зон с выраженными закупорками и расширенными порами.',
    'Скульптурно-буккальный массаж': 'Техника моделирования контуров лица через работу с глубокими мышцами лица для лифтинга и коррекции овала.',
    'Лимфодренажный массаж лица': 'Массаж, направленный на вывод лишней жидкости и снятие отеков, улучшающий микроциркуляцию и тонус кожи.',
    'Массаж лица (классика)': 'Классический массаж для релаксации, улучшения кровоснабжения кожи и поддержания ее эластичности.',
    'Уход за лицом (базовый)': 'Основной протокол ухода, включающий очищение, тонизирование и питание кожи необходимыми компонентами.',
    'Экспресс-уход': 'Быстрая, но эффективная процедура для мгновенного обновления кожи и придания ей здорового сияния.',
    'Ритуал сияния кожи': 'Комплексный ритуал для глубокого увлажнения и придания кожи эффекта внутреннего свечения.'
};

function showCopyToast(message) {
    let toast = document.getElementById('service-copy-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'service-copy-toast';
        toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] px-5 py-3 rounded-full bg-graphite text-milk text-xs sm:text-sm font-semibold shadow-2xl border border-powder/40 transition-all duration-300 opacity-0 translate-y-4 pointer-events-none';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.remove('opacity-0', 'translate-y-4');
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-4');
    }, 2400);
}

window.copyServiceInfo = async function(title, duration, price) {
    const shareUrl = `${window.location.origin}${window.location.pathname}#services`;
    const text = `${title} (${duration}, ${price}) — ${shareUrl}`;
    try {
        await navigator.clipboard.writeText(text);
    } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
    }
    showCopyToast(`Скопировано: ${title}`);
};

function enhanceServiceCards() {
    const grid = document.getElementById('services-grid');
    if (!grid) return;

    grid.querySelectorAll('.bg-beige-card').forEach(card => {
        if (card.dataset.enhanced) return;
        card.dataset.enhanced = 'true';
        card.classList.add('flex', 'flex-col');

        const desc = card.querySelector('p');
        const priceRow = card.querySelector('div.flex');
        if (priceRow) priceRow.classList.add('mt-auto', 'pt-4');

        const titleEl = card.querySelector('h3');
        const protocolName = titleEl ? titleEl.textContent.trim() : '';
        const durationValue = priceRow ? (card.querySelector('span.text-powder')?.textContent.trim() || '') : '';
        const priceValue = priceRow ? (card.querySelector('span.font-bold')?.textContent.trim() || '') : '';

        if (desc) {
            desc.classList.add('line-clamp-2');

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'mt-2 mb-3 self-start text-xs font-semibold text-powder hover:underline cursor-pointer';
            btn.textContent = 'Подробнее';

            btn.addEventListener('click', () => {
                window.openServiceModal(protocolName, durationValue, priceValue);
            });

            desc.after(btn);
        }

        const bookLink = card.querySelector('a');
        if (bookLink && !card.querySelector('.service-copy-btn')) {
            const rawTg = (window.SITE_DATA?.contacts?.telegram || '').trim();
            if (rawTg) {
                const baseTg = rawTg.startsWith('http') ? rawTg : ('https://' + 't.me/' + rawTg.replace(/^@/, ''));
                const sep = baseTg.includes('?') ? '&' : '?';
                bookLink.href = `${baseTg}${sep}text=${encodeURIComponent('Здравствуйте! Хочу записаться на процедуру: ' + protocolName)}`;
            }

            const actionsWrap = document.createElement('div');
            actionsWrap.className = 'mt-4 flex items-center gap-2';

            bookLink.classList.remove('mt-4', 'block');
            bookLink.classList.add('w-full', 'text-center', 'py-2.5');

            const copyBtn = document.createElement('button');
            copyBtn.type = 'button';
            copyBtn.className = 'service-copy-btn w-10 h-10 rounded-full border border-powder/40 text-graphite hover:bg-powder hover:text-white transition-all flex items-center justify-center cursor-pointer shrink-0';
            copyBtn.title = 'Скопировать описание и цену';
            copyBtn.setAttribute('aria-label', 'Скопировать услугу');
            copyBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
            copyBtn.addEventListener('click', () => {
                window.copyServiceInfo(protocolName, durationValue, priceValue);
            });

            bookLink.replaceWith(actionsWrap);
            actionsWrap.appendChild(bookLink);
            actionsWrap.appendChild(copyBtn);
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('services-grid');
    if (!grid) return;
    new MutationObserver(enhanceServiceCards).observe(grid, { childList: true });
    enhanceServiceCards();
});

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

        if (desc) {
            desc.classList.add('line-clamp-2');

            const details = document.createElement('div');
            details.className = 'hidden mt-2 pt-2 border-t border-powder/20 text-xs text-graphite/80 leading-relaxed';
            
            const title = card.querySelector('h3');
            const protocolName = title ? title.textContent.trim() : '';
            const priceRow = card.querySelector('div.flex');
            const durationValue = priceRow ? card.querySelector('span.text-powder').textContent.trim() : '';
            const priceValue = priceRow ? card.querySelector('span.font-bold').textContent.trim() : '';

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'mt-2 mb-3 self-start text-xs font-semibold text-powder hover:underline cursor-pointer';
            btn.textContent = 'Подробнее';

            btn.addEventListener('click', () => {
                window.openServiceModal(protocolName, durationValue, priceValue);
            });

            desc.after(btn);
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('services-grid');
    if (!grid) return;
    new MutationObserver(enhanceServiceCards).observe(grid, { childList: true });
    enhanceServiceCards();
});

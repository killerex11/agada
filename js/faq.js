const FAQ_ITEMS = [
    {
        question: "Будет ли лицо красным после чистки или пилинга? Можно ли идти на работу на следующий день?",
        answer: "Я работаю на мягких профессиональных составах без агрессивной травматизации. После ультразвуковой или атравматичной чистки и миндального пилинга кожа выглядит свежей и спокойной уже через 1–2 часа. Если мы делаем глубокую комбинированную чистку, легкое локальное покраснение может сохраняться до вечера, поэтому её лучше планировать во второй половине дня."
    },
    {
        question: "Нужно ли как-то специально готовиться к первому визиту?",
        answer: "Никакой сложной подготовки не требуется. За 2–3 дня до визита желательно исключить домашние скрабы, жесткие щетки и средства с высоким содержанием кислот или ретинола. На приеме я сначала проведу диагностику кожи и подберу протокол именно под её текущее состояние."
    },
    {
        question: "Я не знаю, какая процедура мне нужна. Можно просто записаться на консультацию?",
        answer: "Конечно! Вы можете выбрать любой базовый уход или написать мне в Telegram перед визитом. Мы начнем встречу с осмотра и разбора вашего домашнего ухода, а затем сразу проведем процедуру, которая даст лучший результат именно для вашей кожи."
    },
    {
        question: "Какие есть основные противопоказания к процедурам?",
        answer: "Процедуры стоит отложить при острых воспалительных процессах и герпесе в активной стадии, повышенной температуре, свежем загаре (менее 5–7 дней), а также при нарушении целостности кожи в зоне воздействия. Для некоторых кислотных пилингов ограничением являются беременность и период лактации — в этом случае я подбираю полностью безопасные уходовые альтернативы."
    },
    {
        question: "Как часто нужно делать массаж лица, чтобы увидеть эффект лифтинга?",
        answer: "Первый заметный результат (снятие отечности, свежесть и более четкий контур) виден уже после первого сеанса. Для стойкого накопительного эффекта и глубокой проработки мышц я рекомендую курс из 5–8 процедур с периодичностью 1 раз в неделю, а затем — поддерживающий визит 1–2 раза в месяц."
    }
];
window.esc = window.esc || (s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));

window.renderFaq = function(items) {
    document.getElementById('faq')?.remove();
    const contactsSection = document.getElementById('contacts');
    if (!contactsSection) return;

    const faqSection = document.createElement('section');
    faqSection.id = 'faq';
    faqSection.className = 'py-20 bg-milk scroll-mt-24';

    const secTexts = window.SITE_DATA?.sections || {};
    faqSection.innerHTML = `
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12">
                <span class="text-powder text-sm uppercase tracking-widest font-semibold">${esc(secTexts.faqBadge || 'Важно знать')}</span>
                <h2 class="text-4xl md:text-5xl font-heading font-bold text-graphite mt-2">${esc(secTexts.faqTitle || 'Частые вопросы')}</h2>
                <p class="text-graphite/70 mt-3 max-w-xl mx-auto">${esc(secTexts.faqSubtitle || 'Ответила на самые популярные вопросы о подготовке, комфорте и восстановлении после процедур')}</p>
            </div>
            <div class="space-y-4" id="faq-list">
                ${items.map((item, idx) => `
                    <div class="faq-item bg-beige-card rounded-2xl border border-powder/20 overflow-hidden transition-all">
                        <button type="button" data-idx="${idx}" class="faq-toggle w-full px-6 py-5 text-left flex justify-between items-center gap-4 cursor-pointer hover:bg-powder/5 transition-colors">
                            <span class="font-heading text-xl md:text-2xl font-bold text-graphite">${esc(item.question)}</span>
                            <span class="faq-icon text-powder text-2xl font-light shrink-0 transition-transform duration-300">+</span>
                        </button>
                        <div class="faq-collapse">
                            <div class="faq-collapse-inner">
                                <div class="px-6 pb-5 text-graphite/80 text-sm md:text-base leading-relaxed border-t border-powder/10 pt-4">
                                    ${esc(item.answer)}
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    contactsSection.parentNode.insertBefore(faqSection, contactsSection);

    faqSection.querySelectorAll('.faq-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq-item');
            const wasOpen = item.classList.contains('is-open');

            faqSection.querySelectorAll('.faq-item').forEach(el => el.classList.remove('is-open'));

            if (!wasOpen) {
                item.classList.add('is-open');
            }
        });
    });
};

function initFaqSection() {
    window.renderFaq(FAQ_ITEMS);
}

document.addEventListener('DOMContentLoaded', initFaqSection);

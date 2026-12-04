const QUIZ_SERVICES = {
    s1: { title: "Ультразвуковая чистка", duration: "60 мин", price: "4 500 ₽" },
    s2: { title: "Атравматичная чистка Holy Land", duration: "60 мин", price: "5 200 ₽" },
    s3: { title: "Комбинированная чистка", duration: "90 мин", price: "7 000 ₽" },
    s4: { title: "Миндальный пилинг", duration: "60 мин", price: "6 000 ₽" },
    s5: { title: "AHA-пилинг", duration: "90 мин", price: "8 500 ₽" },
    s6: { title: "Кератолизующий пилинг", duration: "90 мин", price: "9 000 ₽" },
    s7: { title: "Скульптурно-буккальный массаж", duration: "75 мин", price: "6 500 ₽" },
    s8: { title: "Лимфодренажный массаж лица", duration: "90 мин", price: "8 000 ₽" },
    s9: { title: "Массаж лица (классика)", duration: "45 мин", price: "4 000 ₽" },
    s10: { title: "Уход за лицом (базовый)", duration: "45 мин", price: "3 500 ₽" },
    s11: { title: "Экспресс-уход", duration: "60 мин", price: "5 500 ₽" },
    s12: { title: "Ритуал сияния кожи", duration: "75 мин", price: "7 500 ₽" }
};

const QUIZ_STEPS = [
    {
        title: "На какой бюджет и формат визита вы ориентируетесь?",
        options: [
            { label: "До 5 000 ₽ — базовый поддерживающий уход", value: "budget_low" },
            { label: "5 000 – 7 500 ₽ — оптимальное решение задачи", value: "budget_mid" },
            { label: "От 7 500 ₽ — глубокая проработка или курс", value: "budget_high" },
            { label: "Главное — результат, подберём по показаниям", value: "budget_any" }
        ]
    },
    {
        title: "Какая задача сейчас в приоритете?",
        options: [
            { label: "Чёрные точки, комедоны и расширенные поры", value: "pores" },
            { label: "Тусклый тон, пигментация или следы постакне", value: "tone" },
            { label: "Отёчность, усталый вид и потеря чёткости овала", value: "lifting" },
            { label: "Сухость, стянутость и шелушения", value: "hydration" },
            { label: "Просто освежить кожу / нужна диагностика", value: "basic" }
        ]
    },
    {
        title: "Какой у вас тип кожи?",
        options: [
            { label: "Сухая и обезвоженная", value: "dry" },
            { label: "Жирная (блеск и расширенные поры)", value: "oily" },
            { label: "Комбинированная (Т-зона + сухие щёки)", value: "combined" },
            { label: "Чувствительная (склонна к покраснениям)", value: "sensitive" },
            { label: "Не знаю свой тип кожи", value: "unknown_skin" }
        ]
    },
    {
        title: "Есть ли особые пожелания или ограничения перед визитом?",
        options: [
            { label: "Я впервые у косметолога — хочу максимально бережно", value: "first_time" },
            { label: "Важно без шелушения и покраснений (скоро событие)", value: "no_downtime" },
            { label: "Ограничений нет, важен выраженный результат", value: "intensive" }
        ]
    },
    {
        title: "Сколько времени готовы уделить визиту?",
        options: [
            { label: "45–60 минут (экспресс-формат)", value: "short" },
            { label: "75–90 минут (глубокий протокол и релакс)", value: "long" }
        ]
    }
];

function parsePriceNumber(priceStr) {
    const digits = String(priceStr || '').replace(/[^\d]/g, '');
    return digits ? parseInt(digits, 10) : 0;
}

function formatRubles(num) {
    return num > 0 ? num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽' : '';
}

function updateQuizIntroRange(steps, routes) {
    const subEl = document.querySelector('#quiz-consultant p');
    if (!subEl || !Array.isArray(steps) || !steps.length) return;
    let min = Infinity, max = 0;
    const walk = (si, pref, cnt) => {
        if (si >= steps.length || !(steps[si]?.options?.length)) { min = Math.min(min, cnt); max = Math.max(max, cnt); return; }
        steps[si].options.forEach((_, i) => {
            const p = pref ? `${pref}-${i}` : String(i);
            const r = routes?.[p];
            const hasSrv = (Array.isArray(r?.serviceIds) && r.serviceIds.length > 0) || Boolean(r?.serviceId);
            if (r?.action === 'result' && hasSrv) { min = Math.min(min, cnt + 1); max = Math.max(max, cnt + 1); }
            else if (r?.action === 'jump' && Number.isInteger(r.nextStep) && r.nextStep > si && r.nextStep < steps.length) walk(r.nextStep, p, cnt + 1);
            else walk(si + 1, p, cnt + 1);
        });
    };
    walk(0, '', 0);
    if (!Number.isFinite(min) || !max) { min = steps.length; max = steps.length; }
    const word = max === 1 ? 'короткий вопрос' : (max >= 2 && max <= 4 ? 'коротких вопроса' : 'коротких вопросов');
    const range = min === max ? `${max} ${word}` : `${min}–${max} ${word}`;
    subEl.textContent = (subEl.textContent || '').replace(/\d+(?:\s*[–-]\s*\d+)?\s+коротк(?:ий|их)\s+вопрос(?:а|ов)?/i, range);
}

function startCustomQuiz() {
    const qData = window.QUIZ_DATA || {};
    const activeSteps = (Array.isArray(qData.steps) && qData.steps.length) ? qData.steps : QUIZ_STEPS;
    const routes = (qData.routes && typeof qData.routes === 'object') ? qData.routes : {};
    updateQuizIntroRange(activeSteps, routes);

    const container = document.getElementById('quiz-container');
    const oldResult = document.getElementById('quiz-result');
    if (oldResult) oldResult.classList.add('hidden');
    if (!container) return;

    const safeEsc = window.esc || (s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));
    const history = new Array();
    let currentStep = 0;
    let forcedResult = null;

    function fallbackService() {
        if (qData.fallback && (qData.fallback.serviceIds?.length || qData.fallback.serviceId)) {
            return {
                serviceIds: qData.fallback.serviceIds || new Array(qData.fallback.serviceId),
                reason: qData.fallback.reason || 'Персонально подобранный уход по вашим ответам.',
                courseCount: qData.fallback.courseCount || '',
                courseDuration: qData.fallback.courseDuration || '',
                maintenanceFreq: qData.fallback.maintenanceFreq || '',
                planSteps: qData.fallback.planSteps || ''
            };
        }
        const vals = history.map(h => h.option?.value).filter(Boolean);
        const has = v => vals.includes(v);
        const isLow = has('budget_low'), isHigh = has('budget_high'), isShort = has('short');
        const isGentle = has('sensitive') || has('first_time') || has('no_downtime');

        if (has('pores')) {
            if (isLow) return { serviceIds: new Array('s1'), reason: 'Бережное ультразвуковое очищение пор в комфортном бюджете.', courseCount: '1–2 процедуры', courseDuration: '2–3 недели', maintenanceFreq: '1 раз в 1–1,5 месяца' };
            if (isGentle) return { serviceIds: new Array('s2'), reason: 'Атравматичная чистка Holy Land деликатно очистит поры без покраснений.', courseCount: '1–3 процедуры', courseDuration: '3–4 недели', maintenanceFreq: '1 раз в месяц' };
            if (isHigh && !isShort) return { serviceIds: new Array('s3', 's4'), comboTitle: 'Глубокое очищение и обновление рельефа', reason: 'Комплекс из комбинированной чистки и миндального пилинга для чистоты пор и ровного тона.', courseCount: '2–4 визита', courseDuration: '1–1,5 месяца', maintenanceFreq: '1 раз в 1,5 месяца' };
            return { serviceIds: new Array('s3'), reason: 'Глубоко проработает сложные загрязнения и комедоны.', courseCount: '1–2 процедуры', courseDuration: '3–4 недели', maintenanceFreq: '1 раз в 1,5 месяца' };
        }
        if (has('tone')) {
            if (has('no_downtime')) return { serviceIds: new Array('s11'), reason: 'Мгновенно освежит и выровняет цвет лица без шелушения перед событием.', courseCount: '1 процедура (или курс 3–4)', courseDuration: '1–3 недели', maintenanceFreq: '1 раз в месяц' };
            if (isGentle || isShort || isLow) return { serviceIds: new Array('s4'), reason: 'Мягкая миндальная кислота выровняет тон и осветлит постакне без стресса.', courseCount: '4–6 процедур', courseDuration: '1–1,5 месяца', maintenanceFreq: '1 раз в месяц' };
            return { serviceIds: new Array(isHigh ? 's6' : 's5'), reason: 'Активно обновит рельеф, сузит поры и осветлит пигментацию.', courseCount: '4–6 процедур', courseDuration: '1,5–2 месяца', maintenanceFreq: '1 раз в 1,5 месяца' };
        }
        if (has('lifting')) {
            if (isShort || isLow) return { serviceIds: new Array('s9'), reason: 'Снимет мышечные зажимы, освежит лицо и вернёт тонус за 45 минут.', courseCount: '5–8 сеансов', courseDuration: '1,5–2 месяца', maintenanceFreq: '1–2 раза в месяц' };
            if (has('oily') || has('combined')) return { serviceIds: new Array('s8'), reason: 'Уберёт лишнюю жидкость, отёчность и подчеркнёт овал лица.', courseCount: '5–8 сеансов', courseDuration: '1,5 месяца', maintenanceFreq: '1 раз в 2–3 недели' };
            return { serviceIds: new Array('s7'), reason: 'Глубоко проработает мышечный каркас лица для выраженного лифтинга.', courseCount: '6–8 сеансов', courseDuration: '1,5–2 месяца', maintenanceFreq: '1–2 раза в месяц' };
        }
        if (has('hydration')) {
            return (isShort || isLow)
                ? { serviceIds: new Array('s11'), reason: 'Быстро восполнит влагу и уберёт чувство стянутости.', courseCount: '1–3 процедуры', courseDuration: '2–3 недели', maintenanceFreq: '1 раз в месяц' }
                : { serviceIds: new Array('s12'), reason: 'Глубоко напитает кожу и вернёт здоровое внутреннее сияние.', courseCount: '3–5 процедур', courseDuration: '1 месяц', maintenanceFreq: '1 раз в месяц' };
        }
        return { serviceIds: new Array('s10'), reason: 'Идеальный базовый ритуал для первичной диагностики кожи и мягкого восстановления.', courseCount: '1 процедура + план ухода', courseDuration: '1 визит', maintenanceFreq: '1 раз в месяц' };
    }

    function resolveServices(pick) {
        const siteServices = Array.isArray(window.SITE_DATA?.services) ? window.SITE_DATA.services : new Array();
        const rawIds = Array.isArray(pick.serviceIds) && pick.serviceIds.length ? pick.serviceIds : (pick.serviceId ? new Array(pick.serviceId) : new Array('s10'));
        const list = rawIds.map(id => siteServices.find(s => s.id === id) || QUIZ_SERVICES[id]).filter(Boolean);
        return list.length ? list : new Array(siteServices[0] || QUIZ_SERVICES.s10);
    }

        function renderResult(pick) {
        const services = resolveServices(pick);
        const isCombo = services.length > 1;
        const mainTitle = isCombo ? (pick.comboTitle || 'Комплексная программа ухода') : services[0].title;
        const totalNum = services.reduce((sum, s) => sum + parsePriceNumber(s.price), 0);
        const totalPriceStr = formatRubles(totalNum) || services[0].price;

        const summary = history.map(h => h.option?.label).filter(Boolean).join('; ');
        const namesList = services.map(s => s.title).join(' + ');
        const tgText = encodeURIComponent(`Здравствуйте! Прошла подбор на сайте (${summary}). Хочу записаться на: ${namesList}`);
        const rawTg = (window.SITE_DATA?.contacts?.telegram || ('https://' + 't.me')).trim();
        const baseTg = rawTg.startsWith('http') ? rawTg : ('https://' + 't.me/' + rawTg.replace(/^@/, ''));
        const sep = baseTg.includes('?') ? '&' : '?';

        const comboHtml = isCombo ? `
            <div class="max-w-xl mx-auto text-left space-y-2 pt-2">
                <div class="text-xs uppercase tracking-wider text-powder font-bold text-center mb-2">Рекомендуемая серия процедур (${services.length})</div>
                ${services.map((srv, idx) => `
                    <div class="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-white/70 border border-powder/25">
                        <div>
                            <div class="font-bold text-graphite text-sm">${idx + 1}. ${safeEsc(srv.title)}</div>
                            <div class="text-xs text-graphite/60">${safeEsc(srv.duration)} • ${safeEsc(srv.price)}</div>
                        </div>
                        <button type="button" data-combo-srv="${idx}" class="text-xs font-semibold text-powder hover:underline cursor-pointer">О процедуре</button>
                    </div>
                `).join('')}
            </div>
        ` : '';

        const planBadges = [];
        if (pick.courseCount) planBadges.push(`<span>Курс для результата: <strong class="text-graphite">${safeEsc(pick.courseCount)}</strong></span>`);
        if (pick.courseDuration) planBadges.push(`<span>Длительность курса: <strong class="text-graphite">${safeEsc(pick.courseDuration)}</strong></span>`);
        if (pick.maintenanceFreq) planBadges.push(`<span>Поддержание: <strong class="text-graphite">${safeEsc(pick.maintenanceFreq)}</strong></span>`);
        const hasExtraDetails = Boolean(pick.planSteps || pick.courseCount || pick.courseDuration || pick.maintenanceFreq || isCombo);
                container.innerHTML = `
            <div class="text-center space-y-4 quiz-result-card">
                <span class="inline-block px-4 py-1 rounded-full bg-powder/20 text-powder text-xs font-bold uppercase tracking-wider">Персональная рекомендация</span>
                <h4 class="text-3xl font-heading font-bold text-graphite">${safeEsc(mainTitle)}</h4>
                ${pick.reason ? `<p class="text-graphite/80 max-w-lg mx-auto">${safeEsc(pick.reason)}</p>` : ''}
                ${comboHtml}
                <div class="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-sm font-medium text-graphite/70 pt-2">
                    ${!isCombo ? `<span>Длительность: <strong class="text-graphite">${safeEsc(services[0].duration)}</strong></span>` : ''}
                    <span>${isCombo ? 'Общая стоимость серии:' : 'Стоимость:'} <strong class="text-graphite text-base">${safeEsc(totalPriceStr)}</strong></span>
                    ${planBadges.join('')}
                    <button type="button" id="quiz-details-btn" class="w-full sm:w-auto text-xs font-semibold text-powder hover:underline cursor-pointer">
                        ${hasExtraDetails ? 'Подробнее о курсе и плане действий' : 'Подробнее о процедуре'}
                    </button>
                </div>
                <div class="pt-4 flex flex-col md:flex-row flex-wrap justify-center gap-3">
                    <a href="${baseTg}${sep}text=${tgText}" target="_blank" rel="noopener noreferrer" class="px-8 py-3.5 bg-powder text-white rounded-full font-bold hover:bg-opacity-90 transition-all">
                        Записаться в Telegram
                    </a>
                    <button type="button" id="quiz-copy-btn" class="px-6 py-3.5 border border-powder/40 text-graphite rounded-full text-sm font-medium hover:border-powder inline-flex items-center justify-center gap-2 cursor-pointer">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                        <span>Скопировать</span>
                    </button>
                    <button type="button" id="quiz-edit-last" class="px-6 py-3.5 border border-powder/40 text-graphite rounded-full text-sm font-medium hover:border-powder cursor-pointer">
                        ← Изменить ответ
                    </button>
                    <button type="button" id="quiz-restart" class="px-6 py-3.5 text-graphite/60 text-sm hover:text-graphite cursor-pointer">
                        Пройти заново
                    </button>
                </div>
            </div>
        `;

        document.getElementById('quiz-copy-btn')?.addEventListener('click', () => {
            if (typeof window.copyServiceInfo === 'function') {
                const dur = isCombo ? `${services.length} процедур(ы)` : services[0].duration;
                window.copyServiceInfo(namesList, dur, totalPriceStr);
            }
        });
        document.getElementById('quiz-edit-last')?.addEventListener('click', () => {
            forcedResult = null;
            const prev = history.pop();
            currentStep = prev ? prev.stepIdx : 0;
            render();
        });
        document.getElementById('quiz-restart')?.addEventListener('click', () => {
            forcedResult = null;
            history.length = 0;
            currentStep = 0;
            render();
        });
        document.getElementById('quiz-details-btn')?.addEventListener('click', () => {
            const extra = hasExtraDetails ? {
                description: isCombo ? `${pick.reason || ''}\nСостав программы: ${namesList}.` : (pick.reason || ''),
                planSteps: pick.planSteps || '',
                courseCount: pick.courseCount || '',
                courseDuration: pick.courseDuration || '',
                maintenanceFreq: pick.maintenanceFreq || '',
                hideSlider: isCombo && !pick.planSteps
            } : null;
            const dur = isCombo ? `${services.length} процедур(ы)` : services[0].duration;
            window.openServiceModal(mainTitle, dur, totalPriceStr, extra);
        });
        container.querySelectorAll('[data-combo-srv]').forEach(btn => {
            btn.addEventListener('click', () => {
                const srv = services[Number(btn.dataset.comboSrv)];
                if (srv) window.openServiceModal(srv.title, srv.duration, srv.price);
            });
        });
    }

    function render() {
        if (forcedResult) { renderResult(forcedResult); return; }
        if (currentStep >= activeSteps.length) { renderResult(fallbackService()); return; }

        const step = activeSteps[currentStep];
        const prevProgress = (currentStep / activeSteps.length) * 100;
        const progress = ((currentStep + 1) / activeSteps.length) * 100;

        container.innerHTML = `
            <div class="space-y-5 animate-step">
                <div class="flex justify-between items-center text-sm text-graphite/60">
                    <span>Вопрос ${history.length + 1} (шаг ${currentStep + 1} из ${activeSteps.length})</span>
                    ${history.length > 0 ? '<button type="button" id="quiz-back" class="text-powder font-medium hover:underline cursor-pointer">← Назад</button>' : ''}
                </div>
                <div class="w-full bg-powder/20 h-1.5 rounded-full overflow-hidden">
                    <div id="quiz-progress-fill" class="bg-powder h-full transition-all duration-500 ease-out" style="width: ${prevProgress}%"></div>
                </div>
                <h4 class="text-2xl font-heading font-bold text-graphite">${safeEsc(step.title)}</h4>
                <div class="grid grid-cols-1 gap-3">
                    ${(step.options || []).map((opt, idx) => `
                        <button type="button" data-idx="${idx}" style="animation-delay: ${idx * 65}ms" class="quiz-opt p-4 rounded-2xl border border-powder/30 bg-white/60 hover:border-powder hover:bg-powder/10 text-left text-graphite font-medium cursor-pointer">
                            ${safeEsc(opt.label)}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;

        requestAnimationFrame(() => {
            const bar = document.getElementById('quiz-progress-fill');
            if (bar) bar.style.width = `${progress}%`;
        });

        let locked = false;
        container.querySelectorAll('.quiz-opt').forEach(btn => {
            btn.addEventListener('click', () => {
                if (locked) return;
                locked = true;
                const optIdx = Number(btn.dataset.idx);
                btn.classList.remove('border-powder/30', 'bg-white/60');
                btn.classList.add('border-powder', 'bg-powder/20', 'shadow-sm');
                history.push({ stepIdx: currentStep, optIdx, option: step.options[optIdx] });
                const pathKey = history.map(h => h.optIdx).join('-');
                const rule = routes[pathKey];

                setTimeout(() => {
                    const hasSrv = (Array.isArray(rule?.serviceIds) && rule.serviceIds.length > 0) || Boolean(rule?.serviceId);
                    if (rule?.action === 'result' && hasSrv) { forcedResult = rule; render(); }
                    else if (rule?.action === 'jump' && Number.isInteger(rule.nextStep) && rule.nextStep > currentStep && rule.nextStep < activeSteps.length) { currentStep = rule.nextStep; render(); }
                    else { currentStep++; render(); }
                }, 180);
            });
        });

        document.getElementById('quiz-back')?.addEventListener('click', () => {
            const prev = history.pop();
            currentStep = prev ? prev.stepIdx : 0;
            render();
        });
    }

    render();
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(startCustomQuiz, 50);
});

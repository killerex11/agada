const QUIZ_SERVICES = {
    s1: { title: "Ультразвуковая чистка", duration: "60 мин", price: "4 500 ₽" },
    s2: { title: "Атравматичная чистка Holy Land", duration: "60 мин", price: "5 200 ₽" },
    s3: { title: "Комбинированная чистка", duration: "90 мин", price: "7 000 ₽" },
    s4: { title: "Миндальный пилинг", duration: "60 мин", price: "6 000 ₽" },
    s5: { title: "AHA-пилинг", duration: "90 мин", price: "8 500 ₽" },
    s7: { title: "Скульптурно-буккальный массаж", duration: "75 мин", price: "6 500 ₽" },
    s8: { title: "Лимфодренажный массаж лица", duration: "90 мин", price: "8 000 ₽" },
    s9: { title: "Массаж лица (классика)", duration: "45 мин", price: "4 000 ₽" },
    s10: { title: "Уход за лицом (базовый)", duration: "45 мин", price: "3 500 ₽" },
    s11: { title: "Экспресс-уход", duration: "60 мин", price: "5 500 ₽" },
    s12: { title: "Ритуал сияния кожи", duration: "75 мин", price: "7 500 ₽" }
};

const QUIZ_STEPS = [
    {
        title: "Какой у вас тип кожи?",
        options: [
            { label: "Сухая и обезвоженная", value: "dry" },
            { label: "Жирная (блеск и расширенные поры)", value: "oily" },
            { label: "Комбинированная", value: "combined" },
            { label: "Чувствительная (склонна к покраснениям)", value: "sensitive" },
            { label: "Не знаю свой тип кожи", value: "unknown_skin" }
        ]
    },
    {
        title: "Какая задача сейчас в приоритете?",
        options: [
            { label: "Черные точки, высыпания и забитые поры", value: "pores" },
            { label: "Тусклый тон, пигментация или постакне", value: "tone" },
            { label: "Отечность, потеря тонуса и четкости овала", value: "lifting" },
            { label: "Сухость, стянутость и шелушения", value: "hydration" },
            { label: "Хочу просто освежить кожу / Нужна диагностика", value: "basic" }
        ]
    },
    {
        title: "Насколько деликатный подход вам нужен?",
        options: [
            { label: "Максимально бережно (боюсь боли и покраснений)", value: "gentle" },
            { label: "Нормально переношу процедуры, важен результат", value: "intensive" },
            { label: "Я впервые у косметолога", value: "first_time" }
        ]
    },
    {
        title: "Сколько времени готовы уделить визиту?",
        options: [
            { label: "До 60 минут (быстрый формат)", value: "short" },
            { label: "75–90 минут (глубокая проработка и релакс)", value: "long" }
        ]
    }
];

function startCustomQuiz() {
    const activeSteps = (window.QUIZ_DATA?.steps?.length) ? window.QUIZ_DATA.steps : QUIZ_STEPS;
    const container = document.getElementById('quiz-container');
    const oldResult = document.getElementById('quiz-result');
    if (oldResult) oldResult.classList.add('hidden');
    if (!container) return;

    let currentStep = 0;
    const answers = [];

    function pickService() {
        const [skin, goal, comfort, time] = answers.map(a => a.value);
        const isGentle = skin === 'sensitive' || comfort === 'gentle' || comfort === 'first_time';

        if (goal === 'pores') {
            if (isGentle) return { id: 's2', reason: 'Деликатно очистит поры без механического давления и покраснений.' };
            if (time === 'short') return { id: 's1', reason: 'Быстро и бережно обновит кожу за 60 минут без реабилитации.' };
            return { id: 's3', reason: 'Глубоко проработает сложные загрязнения для идеальной чистоты кожи.' };
        }
        if (goal === 'tone') {
            if (isGentle || time === 'short') return { id: 's4', reason: 'Мягкая миндальная кислота выровняет тон без шелушения и стресса.' };
            return { id: 's5', reason: 'Активно обновит рельеф и осветлит следы постакне.' };
        }
        if (goal === 'lifting') {
            if (time === 'short') return { id: 's9', reason: 'Снимет мышечные зажимы и вернет тонус за 45 минут.' };
            if (skin === 'oily' || skin === 'combined') return { id: 's8', reason: 'Уберет лишнюю жидкость, отечность и освежит цвет лица.' };
            return { id: 's7', reason: 'Глубоко проработает каркас лица для четкого овала без инъекций.' };
        }
        if (goal === 'hydration') {
            return time === 'short'
                ? { id: 's11', reason: 'Быстро восполнит влагу и уберет чувство стянутости.' }
                : { id: 's12', reason: 'Глубоко напитает кожу и вернет здоровое сияние.' };
        }
        return { id: 's10', reason: 'Идеальный базовый ритуал для знакомства с кожей и мягкого восстановления.' };
    }

    function render() {
        if (currentStep < activeSteps.length) {
            const step = activeSteps[currentStep];
            const prevProgress = (currentStep / activeSteps.length) * 100;
            const progress = ((currentStep + 1) / activeSteps.length) * 100;


            container.innerHTML = `
                <div class="space-y-5 animate-step">
                    <div class="flex justify-between items-center text-sm text-graphite/60">
                        <span>Шаг ${currentStep + 1} из ${activeSteps.length}</span>
                        ${currentStep > 0 ? '<button id="quiz-back" class="text-powder font-medium hover:underline cursor-pointer">← Назад</button>' : ''}
                    </div>
                    <div class="w-full bg-powder/20 h-1.5 rounded-full overflow-hidden">
                        <div id="quiz-progress-fill" class="bg-powder h-full transition-all duration-500 ease-out" style="width: ${prevProgress}%"></div>
                    </div>
                    <h4 class="text-2xl font-heading font-bold text-graphite">${step.title}</h4>
                    <div class="grid grid-cols-1 gap-3">
                        ${step.options.map((opt, idx) => {
                            const isSelected = answers[currentStep]?.value === opt.value;
                            return `
                                <button data-idx="${idx}" style="animation-delay: ${idx * 65}ms" class="quiz-opt p-4 rounded-2xl border ${isSelected ? 'border-powder bg-powder/15' : 'border-powder/30 bg-white/60'} hover:border-powder hover:bg-powder/10 text-left text-graphite font-medium cursor-pointer">
                                    ${opt.label}
                                </button>
                            `;
                        }).join('')}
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
                    btn.classList.remove('border-powder/30', 'bg-white/60');
                    btn.classList.add('border-powder', 'bg-powder/20', 'shadow-sm');
                    answers[currentStep] = step.options[btn.dataset.idx];
                    setTimeout(() => {
                        currentStep++;
                        render();
                    }, 180);
                });
            });

            const backBtn = document.getElementById('quiz-back');
            if (backBtn) {
                backBtn.addEventListener('click', () => {
                    currentStep--;
                    render();
                });
            }
        } else {
            const pick = pickService();
            const service = (window.SITE_DATA?.services || []).find(s => s.id === pick.id) || QUIZ_SERVICES[pick.id];
            const summary = answers.map(a => a.label).join('; ');
            const tgText = encodeURIComponent(`Здравствуйте! Прошла подбор на сайте (${summary}). Хочу записаться на: ${service.title}`);


            container.innerHTML = `
                <div class="text-center space-y-4 quiz-result-card">
                    <span class="inline-block px-4 py-1 rounded-full bg-powder/20 text-powder text-xs font-bold uppercase tracking-wider">Персональная рекомендация</span>
                    <h4 class="text-3xl font-heading font-bold text-graphite">${service.title}</h4>
                    <p class="text-graphite/80 max-w-lg mx-auto">${pick.reason}</p>
                    <div class="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-sm font-medium text-graphite/70 pt-2">
                        <span>Длительность: <strong class="text-graphite">${service.duration}</strong></span>
                        <span>Стоимость: <strong class="text-graphite">${service.price}</strong></span>
                        <button type="button" id="quiz-details-btn" class="w-full sm:w-auto text-xs font-semibold text-powder hover:underline cursor-pointer">Подробнее о процедуре</button>
                    </div>
                    <div class="pt-4 flex flex-col md:flex-row flex-wrap justify-center gap-3">
                        <a href="${(window.SITE_DATA?.contacts?.telegram || 'https://t.me').replace(/\/$/, '')}?text=${tgText}" target="_blank" rel="noopener noreferrer" class="px-8 py-3.5 bg-powder text-white rounded-full font-bold hover:bg-opacity-90 transition-all">
                            Записаться в Telegram
                        </a>
                        <button id="quiz-edit-last" class="px-6 py-3.5 border border-powder/40 text-graphite rounded-full text-sm font-medium hover:border-powder cursor-pointer">
                            ← Изменить ответ
                        </button>
                        <button id="quiz-restart" class="px-6 py-3.5 text-graphite/60 text-sm hover:text-graphite cursor-pointer">
                            Пройти заново
                        </button>
                    </div>
                </div>
            `;

            document.getElementById('quiz-edit-last').addEventListener('click', () => {
                currentStep = activeSteps.length - 1;
                render();
            });
            document.getElementById('quiz-restart').addEventListener('click', () => {
                answers.length = 0;
                currentStep = 0;
        render();
    });
    const detailsBtn = document.getElementById('quiz-details-btn');
    if (detailsBtn) {
        detailsBtn.addEventListener('click', () => {
        window.openServiceModal(service.title, service.duration, service.price);
    });
    }
    }
    }
    render();
    }
    document.addEventListener('DOMContentLoaded', () => {
    setTimeout(startCustomQuiz, 50);
});
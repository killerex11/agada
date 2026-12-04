const FALLBACK_SERVICES = [
    {
        "id": "s1",
        "category": "Чистки лица",
        "title": "Ультразвуковая чистка",
        "description": "Глубокое очищение кожи с использованием ультразвуковых вибраций, позволяющих эффективно удалять загрязнения из пор без механического воздействия.",
        "duration": "60 мин",
        "price": "4 500 ₽"
    },
    {
        "id": "s2",
        "category": "Чистки лица",
        "title": "Атравматичная чистка Holy Land",
        "description": "Безопасная и бережная процедура очищения кожи, направленная на удаление загрязнений при минимальном воздействии на эпидермис.",
        "duration": "60 мин",
        "price": "5 200 ₽"
    },
    {
        "id": "s3",
        "category": "Чистки лица",
        "title": "Комбинированная чистка",
        "description": "Классическое сочетание механической и аппаратной очистки для достижения максимального результата в глубоких порах.",
        "duration": "90 мин",
        "price": "7 000 ₽"
    },
    {
        "id": "s4",
        "category": "Пилинги и обновление",
        "title": "Миндальный пилинг",
        "description": "Мягкий обновляющий пилинг, который выравнивает тон кожи, устраняет шелушение и улучшает цвет лица.",
        "duration": "60 мин",
        "price": "6 000 ₽"
    },
    {
        "id": "s5",
        "category": "Пилинги и обновление",
        "title": "AHA-пилинг",
        "description": "Интенсивное воздействие фруктовых кислот для борьбы с постакне, пигментацией и признаками возрастных изменений.",
        "duration": "90 мин",
        "price": "8 500 ₽"
    },
    {
        "id": "s6",
        "category": "Пилинги и обновление",
        "title": "Кератолизующий пилинг",
        "description": "Процедура глубокой ревитализации кожи, направленная на сужение пор и обновление поверхностного слоя эпидермиса.",
        "duration": "90 мин",
        "price": "9 000 ₽"
    },
    {
        "id": "s7",
        "category": "Массаж лица",
        "title": "Скульптурно-буккальный массаж",
        "description": "Инновационная техника работы с глубокими мышцами лица для создания выраженных контуров и лифтинга.",
        "duration": "75 мин",
        "price": "6 500 ₽"
    },
    {
        "id": "s8",
        "category": "Массаж лица",
        "title": "Лимфодренажный массаж лица",
        "description": "Стимулирует отток лимфы, эффективно Combat отечность, улучшает микроциркуляцию и снимает мышечное напряжение.",
        "duration": "90 мин",
        "price": "8 000 ₽"
    },
    {
        "id": "s9",
        "category": "Массаж лица",
        "title": "Массаж лица (классика)",
        "description": "Базовый классический массаж для общего улучшения тонуса кожи и глубокой релаксации.",
        "duration": "45 мин",
        "price": "4 000 ₽"
    },
    {
        "id": "s10",
        "category": "Уходовые ритуалы",
        "title": "Уход за лицом (базовый)",
        "description": "Интенсивное увлажнение, питание и защита кожи профессиональными косметическими средствами.",
        "duration": "45 мин",
        "price": "3 500 ₽"
    },
    {
        "id": "s11",
        "category": "Уходовые ритуалы",
        "title": "Экспресс-уход",
        "description": "Короткая комплексная процедура для быстрого восстановления свежести и сияния кожи.",
        "duration": "60 мин",
        "price": "5 500 ₽"
    },
    {
        "id": "s12",
        "category": "Уходовые ритуалы",
        "title": "Ритуал сияния кожи",
        "description": "Питательный ритуал с использованием активных компонентов для придания кожи здорового внутреннего свечения.",
        "duration": "75 мин",
        "price": "7 500 ₽"
    }
];

let services = [];

async function loadServices() {
    try {
        const response = await fetch('data/services.json');
        if (!response.ok) throw new Error('Network response was not ok');
        services = await response.json();
        renderServices();
    } catch (error) {
        console.error('Failed to fetch services, using fallback:', error);
        services = FALLBACK_SERVICES;
        renderServices();
    }
}

function renderServices() {
    const tabsContainer = document.getElementById('services-tabs');
    const gridContainer = document.getElementById('services-grid');
    
    if (!tabsContainer || !gridContainer) return;

    // Extract unique categories
    const categories = [...new Set(services.map(s => s.category))];

    // Render tabs
    tabsContainer.innerHTML = categories.map((cat, index) => `
        <button class="tab-btn ${index === 0 ? 'active' : ''}" data-category="${cat}">
            ${cat}
        </button>
    `).join('');

    // Render initial category
    renderCategory(categories[0]);

    // Tab click listeners
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderCategory(e.target.dataset.category);
        });
    });

}


function renderCategory(category) {
    const gridContainer = document.getElementById('services-grid');
    const filteredServices = services.filter(s => s.category === category);

    gridContainer.innerHTML = filteredServices.map(s => `
        <div class="bg-beige-card p-6 rounded-3xl border border-powder/20 hover:border-powder/50 transition-all shadow-sm">
            <h3 class="text-xl font-heading font-bold mb-2">${s.title}</h3>
            <p class="text-sm text-graphite/70 mb-4 leading-relaxed">${s.description}</p>
            <div class="flex justify-between items-center">
                <span class="text-sm font-medium text-powder">${s.duration}</span>
                <span class="text-lg font-bold">${s.price}</span>
            </div>
            <a href="https://t.me/+XXXXXXXXXX?text=${encodeURIComponent('Здравствуйте! Хочу записаться на процедуру: ' + s.title)}" 
               target="_blank" rel="noopener noreferrer"
               class="mt-4 block text-center py-2 bg-powder text-white rounded-full text-sm font-bold hover:bg-opacity-90 transition-all">
               Записаться
            </a>
        </div>
    `).join('');
}

function initQuiz() {
    const container = document.getElementById('quiz-container');
    const resultContainer = document.getElementById('quiz-result');
    
    let currentStep = 1;
    const userData = {
        skinType: '',
        concern: '',
        result: null
    };

    const steps = [
        {
            title: 'Шаг 1: Какой у вас тип кожи?',
            question: 'Выберите подходящий вариант:',
            options: [
                { label: 'Сухая (обволакивающая, часто стянута)', value: 'dry' },
                { label: 'Жирная (бликует, склонна к Enlargement)', value: 'oily' },
                { label: 'Комбинированная (жирная Т-зона, сухая вокруг)', value: 'combined' },
                { label: 'Нормальная (здоровая, ровная)', value: 'normal' }
            ]
        },
        {
            title: 'Шаг 2: Какую основную задачу вы хотите решить?',
            question: 'Выберите Вашу приоритетную цель:',
            options: [
                { label: 'Очищение и глубокое обновление', value: 'cleansing' },
                { label: 'Лифтинг и коррекция контуров', value: 'lifting' },
                { label: 'Увлажнение и сияние', value: 'hydration' },
                { label: 'Работа с постакне и текстурой', value: 'texture' }
            ]
        }
    ];

    function renderStep() {
        if (currentStep > 2) {
            calculateResult();
            return;
        }

        const step = steps[currentStep - 1];
        container.innerHTML = `
            <div class="space-y-4 animate-fade-in">
                <h4 class="text-2xl font-heading font-bold text-graphite">${step.title}</h4>
                <p class="text-graphite/70">${step.question}</p>
                <div class="grid grid-cols-1 gap-3">
                    ${step.options.map(opt => `
                        <button class="option-btn p-4 rounded-2xl border border-powder/30 hover:border-powder hover:bg-powder/5 transition-all text-left text-graphite font-medium shadow-sm" 
                                data-value="${opt.value}">
                            ${opt.label}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;

        container.querySelectorAll('.option-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                userData[currentStep === 1 ? 'skinType' : 'concern'] = btn.dataset.value;
                currentStep++;
                renderStep();
            });
        });
    }

    function calculateResult() {
        let resultId = '';
        
        // Simple logic mapping for the 4 target IDs
        if (userData.concern === 'cleansing') {
            resultId = 's3'; // Комбинированная чистка
        } else if (userData.concern === 'lifting') {
            resultId = 's7'; // Скульптурно-буккальный массаж
        } else if (userData.concern === 'hydration') {
            resultId = 's10'; // Уходза лицом (базовый)
        } else {
            resultId = 's4'; // Миндальный пилинг
        }

        const matchedService = services.find(s => s.id === resultId);

        if (matchedService) {
            resultContainer.classList.remove('hidden');
            resultContainer.innerHTML = `
                <h4 class="text-2xl font-heading font-bold text-graphite">Ваш идеальный выбор:</h4>
                <p class="text-xl text-powder font-bold">${matchedService.title}</p>
                <p class="text-graphite/70 max-w-md mx-auto">${matchedService.description}</p>
                <p class="text-lg font-medium">Продолжительность: ${matchedService.duration} | Цена: ${matchedService.price}</p>
                <a href="https://t.me/+XXXXXXXXXX?text=${encodeURIComponent('Здравствуйте! Хочу записаться на процедуру: ' + matchedService.title)}" 
                   class="inline-block mt-4 px-8 py-3 bg-powder text-white rounded-full font-bold hover:bg-opacity-90 transition-all">
                   Записаться сейчас
                </a>
            `;
            // Smooth scroll to result
            resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            resultContainer.classList.remove('hidden');
            resultContainer.innerHTML = `<p class="text-graphite">Мы подобрали для вас лучший базовый уход: <a href="#" class="text-powder underline">${services[0].title}</a></p>`;
        }
    }

    renderStep();
}


document.addEventListener('DOMContentLoaded', () => {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('#mobile-menu a');

    const closeMobileMenu = () => {
        if (mobileMenu) mobileMenu.classList.remove('menu-open');
        if (mobileMenuBtn) mobileMenuBtn.classList.remove('is-active');
    };

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('menu-open');
            mobileMenuBtn.classList.toggle('is-active');
        });
    }

    // Close menu when a link is clicked
    mobileLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('menu-open')) {
            closeMobileMenu();
        }
    });


    loadServices();
});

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
               class="mt-4 block text-center py-2 bg-powder text-white rounded-full text-sm font-bold hover:bg-opacity-90 transition-all">
               Записаться
            </a>
        </div>
    `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.querySelectorAll('nav a');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileMenu) {
                mobileMenu.classList.add('hidden');
            }
        });
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !mobileMenu.classList.contains('hidden')) {
            mobileMenu.classList.add('hidden');
        }
    });

    loadServices();
});

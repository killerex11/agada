(function () {
    const STEPS = [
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

    function buildRoutes(steps) {
        const routes = {};
        if (!Array.isArray(steps) || steps.length < 5) return routes;

        function pickRule(vals) {
            const [budget, goal, skin, limit, time] = vals;
            const isLow = budget === 'budget_low';
            const isHigh = budget === 'budget_high' || budget === 'budget_any';
            const isSensitive = skin === 'sensitive';
            const isFirst = limit === 'first_time';
            const isEvent = limit === 'no_downtime';
            const isShort = time === 'short';

            if (goal === 'pores') {
                if (isLow) return {
                    action: 'result', serviceIds: ['s1'],
                    courseCount: '1–2 процедуры', courseDuration: '2–3 недели', maintenanceFreq: '1 раз в 1–1,5 месяца',
                    reason: 'Ультразвуковая чистка деликатно очищает поры и убирает жирный блеск в рамках комфортного бюджета.',
                    planSteps: '1. Демакияж и энзимное размягчение комедонов.\n2. Бережное УЗ-очищение Т-зоны.\n3. Поросуживающая маска и защитный крем.'
                };
                if (isSensitive || isFirst || isEvent) return {
                    action: 'result', serviceIds: ['s2'],
                    courseCount: '1–3 процедуры', courseDuration: '3–4 недели', maintenanceFreq: '1 раз в месяц',
                    reason: 'Атравматичная чистка Holy Land растворяет загрязнения без распаривания и покраснений.',
                    planSteps: '1. Поэтапное нанесение размягчающих лосьонов Holy Land.\n2. Деликатное очищение пор без давления.\n3. Успокаивающая маска.'
                };
                if (isHigh && !isShort && (skin === 'oily' || skin === 'combined')) return {
                    action: 'result', serviceIds: ['s3', 's4'], comboTitle: 'Глубокое очищение пор и выравнивание рельефа',
                    courseCount: '2–4 визита', courseDuration: '1–1,5 месяца', maintenanceFreq: '1 раз в 1,5 месяца',
                    reason: 'Комбинированная чистка убирает глубокие комедоны, а миндальный пилинг сужает поры и осветляет постакне.',
                    planSteps: 'Визит 1: Комбинированная чистка.\nЧерез 10–14 дней (Визит 2): Миндальный пилинг для ровного тона.\nДома: SPF 30+ и некомедогенное увлажнение.'
                };
                return {
                    action: 'result', serviceIds: isShort ? ['s2'] : ['s3'],
                    courseCount: '1–2 процедуры', courseDuration: '3–4 недели', maintenanceFreq: '1 раз в 1,5 месяца',
                    reason: isShort ? 'Атравматичный протокол за 60 минут глубоко очистит поры без реабилитации.' : 'Комбинированная чистка сочетает ультразвук и ручную доработку для идеальной чистоты.',
                    planSteps: '1. Холодное гидрирование.\n2. Ультразвуковая и точечная мануальная чистка.\n3. Поросуживающая маска.'
                };
            }
                        if (goal === 'tone') {
                if (isEvent) return {
                    action: 'result', serviceIds: ['s11'],
                    courseCount: '1 процедура (или курс 3–4)', courseDuration: '1–3 недели', maintenanceFreq: 'Перед событиями / 1 раз в месяц',
                    reason: 'Экспресс-уход мгновенно выравнивает цвет лица и даёт эффект свежести без шелушения перед важным событием.',
                    planSteps: '1. Мягкое энзимное очищение.\n2. Витаминная антиоксидантная сыворотка.\n3. Альгинатная маска для мгновенного сияния.'
                };
                if (isSensitive || isFirst || isShort || isLow) return {
                    action: 'result', serviceIds: ['s4'],
                    courseCount: '4–6 процедур', courseDuration: '1–1,5 месяца', maintenanceFreq: '1 раз в месяц',
                    reason: 'Миндальный пилинг мягко обновляет роговой слой, осветляет постакне и выравнивает тон без стресса.',
                    planSteps: '1. Подготовка и обезжиривание кожи.\n2. Нанесение миндальной кислоты (40%).\n3. Нейтрализация и успокаивающий постпилинговый уход.'
                };
                return {
                    action: 'result', serviceIds: [budget === 'budget_high' ? 's6' : 's5'],
                    courseCount: '4–6 процедур', courseDuration: '1,5–2 месяца', maintenanceFreq: '1 раз в 1,5 месяца',
                    reason: 'Глубокий кислотный протокол активно обновляет рельеф, осветляет пигментацию и сужает поры.',
                    planSteps: '1. Предпилинговая подготовка.\n2. Контролируемая кислотная экспозиция.\n3. Восстановление барьера и обязательный SPF 50+.'
                };
            }

            if (goal === 'lifting') {
                if (isShort || isLow) return {
                    action: 'result', serviceIds: ['s9'],
                    courseCount: '5–8 сеансов', courseDuration: '1,5–2 месяца', maintenanceFreq: '1–2 раза в месяц',
                    reason: 'Классический массаж лица за 45 минут снимает мышечные зажимы, улучшает микроциркуляцию и освежает овал.',
                    planSteps: '1. Очищение и тонизация.\n2. Проработка мышц лица, шеи и зоны декольте.\n3. Увлажняющий финальный крем.'
                };
                if (isHigh && !isShort && (skin === 'dry' || skin === 'combined' || skin === 'unknown_skin')) return {
                    action: 'result', serviceIds: ['s7', 's8'], comboTitle: 'Интенсивный лифтинг и дренаж лица',
                    courseCount: '6–8 визитов', courseDuration: '1,5–2 месяца', maintenanceFreq: '1–2 раза в месяц',
                    reason: 'Сочетание лимфодренажа и скульптурно-буккального массажа убирает отёчность и формирует чёткий овал без инъекций.',
                    planSteps: 'Этап 1: Лимфодренажный массаж для снятия отёков.\nЭтап 2: Глубокая скульптурно-буккальная проработка мышечного каркаса.\nРекомендация: соблюдать питьевой режим после сеанса.'
                };
                return {
                    action: 'result', serviceIds: [(skin === 'oily' || skin === 'combined') ? 's8' : 's7'],
                    courseCount: '5–8 сеансов', courseDuration: '1,5–2 месяца', maintenanceFreq: '1–2 раза в месяц',
                    reason: (skin === 'oily' || skin === 'combined')
                        ? 'Лимфодренажный массаж выводит лишнюю жидкость, убирает пастозность и возвращает свежесть.'
                        : 'Скульптурно-буккальный массаж глубоко прорабатывает мышцы и подтягивает контур лица.',
                    planSteps: '1. Демакияж и разогрев тканей.\n2. Основной скульптурный / дренажный блок (50–60 мин).\n3. Успокаивающая сыворотка.'
                };
            }

            if (goal === 'hydration') {
                return (isShort || isLow) ? {
                    action: 'result', serviceIds: ['s11'],
                    courseCount: '1–3 процедуры', courseDuration: '2–3 недели', maintenanceFreq: '1 раз в месяц',
                    reason: 'Экспресс-уход быстро восполняет дефицит влаги и снимает ощущение стянутости.',
                    planSteps: '1. Деликатное очищение.\n2. Концентрат с гиалуроновой кислотой.\n3. Альгинатная маска.'
                } : {
                    action: 'result', serviceIds: ['s12'],
                    courseCount: '3–5 процедур', courseDuration: '1 месяц', maintenanceFreq: '1 раз в месяц',
                    reason: 'Ритуал сияния глубоко питает кожу, восстанавливает липидный барьер и возвращает здоровое сияние.',
                    planSteps: '1. Мягкое энзимное обновление.\n2. Релакс-массаж по питательной сыворотке.\n3. Моделирующая маска и финальный барьерный крем.'
                };
            }

            return {
                action: 'result', serviceIds: ['s10'],
                courseCount: '1 процедура + план ухода', courseDuration: '1 визит', maintenanceFreq: '1 раз в месяц',
                reason: 'Базовый уход идеально подходит для первичной диагностики кожи, знакомства с мастером и мягкого восстановления.',
                planSteps: '1. Визуальная диагностика и разбор текущего домашнего ухода.\n2. Деликатное очищение и тонизация по типу кожи.\n3. Увлажняющая маска и подбор индивидуального плана.'
            };
        }

        function walk(stepIdx, pathArr, valsArr) {
            const opts = steps[stepIdx]?.options || [];
            opts.forEach((opt, oi) => {
                const nextPath = [...pathArr, oi];
                const nextVals = [...valsArr, opt.value];
                const key = nextPath.join('-');

                if (stepIdx === 1 && opt.value === 'basic') {
                    routes[key] = pickRule(nextVals);
                    return;
                }
                if (stepIdx >= steps.length - 1) {
                    routes[key] = pickRule(nextVals);
                } else {
                    routes[key] = { action: 'next' };
                    walk(stepIdx + 1, nextPath, nextVals);
                }
            });
        }

        walk(0, [], []);
        return routes;
    }

    (window.QUIZ_PRESETS = window.QUIZ_PRESETS || []).push({
        id: 'cosmetology-5-budget',
        name: 'Косметология: 5 шагов с бюджетом (все ветки заполнены)',
        steps: STEPS,
        buildRoutes: buildRoutes
    });
})();


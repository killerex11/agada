window.renderQuizAdmin = function renderQuizAdmin(box) {
    const quiz = siteData.quiz || (siteData.quiz = { steps: [], routes: {}, fallback: {} });
    if (!Array.isArray(quiz.steps)) quiz.steps = [];
    if (!quiz.routes || typeof quiz.routes !== 'object') quiz.routes = {};
    if (!quiz.fallback || typeof quiz.fallback !== 'object') quiz.fallback = {};

    const DEFAULT_5_STEPS = [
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

    const services = Array.isArray(siteData.services) ? siteData.services : [];
    const escAttr = (v) => String(v ?? '').replace(/"/g, '&quot;');
    const parsePrice = (p) => {
        const d = String(p || '').replace(/[^\d]/g, '');
        return d ? parseInt(d, 10) : 0;
    };
    const fmtPrice = (n) => n > 0 ? n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽' : '0 ₽';

    const hasServices = (rule) => (Array.isArray(rule?.serviceIds) && rule.serviceIds.length > 0) || Boolean(rule?.serviceId);

    function evaluateNode(stepIdx, pathKey) {
        const rule = quiz.routes[pathKey];
        if (rule?.action === 'result' && hasServices(rule)) {
            return { ready: 1, total: 1, complete: true };
        }
        let nextIdx = stepIdx + 1;
        if (rule?.action === 'jump' && Number.isInteger(rule.nextStep) && rule.nextStep > stepIdx && rule.nextStep < quiz.steps.length) {
            nextIdx = rule.nextStep;
        }
        if (nextIdx >= quiz.steps.length) {
            return { ready: 0, total: 1, complete: false };
        }
        const nextOpts = quiz.steps[nextIdx]?.options || [];
        if (!nextOpts.length) {
            return { ready: 0, total: 1, complete: false };
        }
        let ready = 0, total = 0;
        nextOpts.forEach((_, oi) => {
            const childPath = pathKey ? `${pathKey}-${oi}` : String(oi);
            const sub = evaluateNode(nextIdx, childPath);
            ready += sub.ready;
            total += sub.total;
        });
        return { ready, total, complete: total > 0 && ready === total };
    }

    function collectRedPaths() {
        const reds = [];
        const walk = (stepIdx, pathArr, labelsArr) => {
            if (stepIdx >= quiz.steps.length) return;
            const st = quiz.steps[stepIdx];
            (st.options || []).forEach((opt, oi) => {
                const nextPath = [...pathArr, oi];
                const key = nextPath.join('-');
                const nextLabels = [...labelsArr, `Ш${stepIdx + 1}: ${opt.label}`];
                const rule = quiz.routes[key];
                if (rule?.action === 'result' && hasServices(rule)) return;

                let nextIdx = stepIdx + 1;
                if (rule?.action === 'jump' && Number.isInteger(rule.nextStep) && rule.nextStep > stepIdx && rule.nextStep < quiz.steps.length) {
                    nextIdx = rule.nextStep;
                }
                if (nextIdx >= quiz.steps.length) {
                    reds.push({ key, stepIdx, labels: nextLabels });
                } else {
                    walk(nextIdx, nextPath, nextLabels);
                }
            });
        };
        walk(0, [], []);
        return reds;
    }

    if (!window._quizNavStack) window._quizNavStack = [];
    if (typeof window._quizRedFilter !== 'boolean') window._quizRedFilter = false;
    let navStack = window._quizNavStack.filter(item => quiz.steps[item.stepIdx]?.options?.[item.optIdx]);
    window._quizNavStack = navStack;

    const curStepIdx = navStack.length
        ? (() => {
            const last = navStack[navStack.length - 1];
            const k = navStack.map(x => x.optIdx).join('-');
            const r = quiz.routes[k];
            if (r?.action === 'jump' && Number.isInteger(r.nextStep) && r.nextStep > last.stepIdx && r.nextStep < quiz.steps.length) return r.nextStep;
            return last.stepIdx + 1;
        })()
        : 0;

    const redPaths = collectRedPaths();

    function renderRouteEditor(pathKey, stepIdx, titleLabel) {
        const rule = quiz.routes[pathKey] || { action: stepIdx >= quiz.steps.length - 1 ? 'result' : 'next', serviceIds: [] };
        const selIds = Array.isArray(rule.serviceIds) ? rule.serviceIds : (rule.serviceId ? [rule.serviceId] : []);
        const totalSum = selIds.reduce((s, id) => {
            const srv = services.find(x => x.id === id);
            return s + (srv ? parsePrice(srv.price) : 0);
        }, 0);
        const isLastStep = stepIdx >= quiz.steps.length - 1;

        return `
            <div style="margin-top:12px;padding:14px;border-radius:16px;background:rgba(200,169,142,0.08);border:1px solid var(--adm-border);">
                <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
                    <div style="font-weight:700;font-size:14px;">Настройка ветки: ${escAttr(titleLabel)}</div>
                    ${quiz.routes[pathKey] ? `<button type="button" data-r-clear="${pathKey}" class="adm-btn adm-btn-danger" style="padding:4px 10px;font-size:12px;">Очистить ветку</button>` : ''}
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">

                    ${!isLastStep ? `<button type="button" data-r-act="${pathKey}:next" class="adm-btn ${rule.action === 'next' || !rule.action ? 'adm-btn-primary' : ''}">→ Следующий шаг (${stepIdx + 2})</button>` : ''}
                    ${stepIdx + 2 < quiz.steps.length ? `<button type="button" data-r-act="${pathKey}:jump" class="adm-btn ${rule.action === 'jump' ? 'adm-btn-primary' : ''}">⤵ Пробросить через шаги</button>` : ''}
                    <button type="button" data-r-act="${pathKey}:result" class="adm-btn ${rule.action === 'result' || isLastStep ? 'adm-btn-primary' : ''}">✓ Завершить и назначить результат</button>
                </div>

                ${rule.action === 'jump' ? `
                    <div style="margin-bottom:10px;">
                        <label class="adm-label">Перепрыгнуть сразу на вопрос:</label>
                        <select data-r-jump="${pathKey}" class="adm-input">
                            ${quiz.steps.map((st, idx) => idx > stepIdx + 1 ? `<option value="${idx}" ${rule.nextStep === idx ? 'selected' : ''}>Вопрос ${idx + 1}: ${escAttr(st.title)}</option>` : '').join('')}
                        </select>
                    </div>
                ` : ''}

                ${(rule.action === 'result' || isLastStep) ? `
                    <div style="space-y:10px;">
                        <label class="adm-label">Назначенные процедуры (можно выбрать 1 или серию из нескольких):</label>
                        <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:8px;">
                            ${selIds.map((id, sIdx) => `
                                <div style="display:flex;gap:6px;align-items:center;">
                                    <span style="font-size:12px;opacity:0.6;width:18px;">${sIdx + 1}.</span>
                                    <select data-r-srv="${pathKey}:${sIdx}" class="adm-input" style="flex:1;">
                                        <option value="">— Выберите услугу —</option>
                                        ${services.map(srv => `<option value="${srv.id}" ${srv.id === id ? 'selected' : ''}>${escAttr(srv.title)} (${escAttr(srv.price)})</option>`).join('')}
                                    </select>
                                    <button type="button" data-r-delsrv="${pathKey}:${sIdx}" class="adm-btn adm-btn-danger" style="padding:6px 10px;">✕</button>
                                </div>
                            `).join('')}
                        </div>
                        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
                            <button type="button" data-r-addsrv="${pathKey}" class="adm-btn">+ Добавить процедуру в серию</button>
                            <div style="font-size:13px;font-weight:700;color:var(--adm-accent);">Общая стоимость: ${fmtPrice(totalSum)}</div>
                        </div>

                        ${selIds.length > 1 ? `
                            <div style="margin-bottom:8px;">
                                <label class="adm-label">Название комплексной программы</label>
                                <input data-r-fld="${pathKey}:comboTitle" value="${escAttr(rule.comboTitle || '')}" placeholder="Например: Глубокое очищение и обновление тона" class="adm-input">
                            </div>
                        ` : ''}

                        <div class="adm-grid-2" style="margin-bottom:8px;">
                            <div>
                                <label class="adm-label">Сколько раз сходить для результата</label>
                                <input data-r-fld="${pathKey}:courseCount" value="${escAttr(rule.courseCount || '')}" placeholder="Например: 4–6 сеансов" class="adm-input">
                            </div>
                            <div>
                                <label class="adm-label">Длительность курса</label>
                                <input data-r-fld="${pathKey}:courseDuration" value="${escAttr(rule.courseDuration || '')}" placeholder="Например: 1–1,5 месяца" class="adm-input">
                            </div>
                        </div>
                        <div style="margin-bottom:8px;">
                            <label class="adm-label">Как часто ходить для поддержания эффекта</label>
                            <input data-r-fld="${pathKey}:maintenanceFreq" value="${escAttr(rule.maintenanceFreq || '')}" placeholder="Например: 1 раз в месяц" class="adm-input">
                        </div>
                        <div style="margin-bottom:8px;">
                            <label class="adm-label">Короткое обоснование (на карточке результата)</label>
                            <textarea data-r-fld="${pathKey}:reason" class="adm-textarea" placeholder="Почему именно эта процедура/серия подходит...">${rule.reason || ''}</textarea>
                        </div>
                        <div>
                            <label class="adm-label">Подробный план действий (в окне «Подробнее»)</label>
                            <textarea data-r-fld="${pathKey}:planSteps" class="adm-textarea" style="min-height:95px;" placeholder="1-й визит: ...\nЧерез 7–10 дней: ...\nДомашний уход: ...">${rule.planSteps || ''}</textarea>
                        </div>
                        <div style="display:flex;justify-content:flex-end;margin-top:10px;">
                            <button type="button" data-r-done="${pathKey}" class="adm-btn adm-btn-primary">✓ Готово (сохранить ветку)</button>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }
    const lastNav = navStack[navStack.length - 1];
    const lastPathKey = navStack.map(x => x.optIdx).join('-');
    const curStep = quiz.steps[curStepIdx];

    const breadcrumbsHtml = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:12px;">
            <button type="button" data-q-crumb="-1" class="adm-btn" style="padding:5px 10px;font-size:12px;">Начало</button>
            ${navStack.map((item, idx) => {
                const st = quiz.steps[item.stepIdx];
                const opt = st?.options?.[item.optIdx];
                return `<span style="opacity:0.5;">→</span><button type="button" data-q-crumb="${idx}" class="adm-btn" style="padding:5px 10px;font-size:12px;">Ш${item.stepIdx + 1}: ${escAttr(opt?.label || '')}</button>`;
            }).join('')}
        </div>
    `;

    const navigatorBodyHtml = window._quizRedFilter
        ? `
            <div style="margin-bottom:10px;font-size:13px;opacity:0.8;">Незаполненные комбинации (${redPaths.length}):</div>
            ${redPaths.length === 0
                ? '<div style="padding:14px;border-radius:14px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.4);font-weight:600;">Все ветки квиза заполнены (зелёные)!</div>'
                : redPaths.slice(0, 30).map(item => `
                    <div style="padding:12px;border-radius:14px;border:1px solid rgba(239,68,68,0.45);background:rgba(239,68,68,0.08);margin-bottom:10px;">
                        <div style="font-size:12px;font-weight:700;color:#dc2626;margin-bottom:4px;">🔴 ${escAttr(item.labels.join(' → '))}</div>
                        ${renderRouteEditor(item.key, item.stepIdx, item.labels[item.labels.length - 1] || '')}
                    </div>
                `).join('')}
        `
        : `
            ${breadcrumbsHtml}
            ${lastNav ? renderRouteEditor(lastPathKey, lastNav.stepIdx, `Ответ «${quiz.steps[lastNav.stepIdx]?.options?.[lastNav.optIdx]?.label || ''}»`) : ''}
            ${curStep && (!lastNav || (quiz.routes[lastPathKey]?.action !== 'result' && lastNav.stepIdx < quiz.steps.length - 1)) ? `
                <div style="margin-top:14px;">
                    <div style="font-weight:700;font-size:15px;margin-bottom:8px;">Вопрос ${curStepIdx + 1} из ${quiz.steps.length}: ${escAttr(curStep.title)}</div>
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
                        ${(curStep.options || []).map((opt, oi) => {
                            const childKey = lastPathKey ? `${lastPathKey}-${oi}` : String(oi);
                            const stat = evaluateNode(curStepIdx, childKey);
                            const isGreen = stat.complete;
                            const borderCol = isGreen ? 'rgba(34,197,94,0.55)' : 'rgba(239,68,68,0.55)';
                            const bgCol = isGreen ? 'rgba(34,197,94,0.09)' : 'rgba(239,68,68,0.08)';
                            const badgeText = isGreen ? `🟢 Готово (${stat.ready}/${stat.total})` : `🔴 Не заполнено (${stat.ready}/${stat.total})`;
                            return `
                                <button type="button" data-q-enter="${curStepIdx}:${oi}" style="text-align:left;padding:12px;border-radius:14px;border:1.5px solid ${borderCol};background:${bgCol};cursor:pointer;color:inherit;">
                                    <div style="font-size:11px;font-weight:700;margin-bottom:4px;">${badgeText}</div>
                                    <div style="font-weight:600;font-size:13px;">${escAttr(opt.label)}</div>
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>
            ` : ''}
        `;

    box.innerHTML = `
        <div class="adm-card" style="border-radius:24px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
                <div>
                    <h3 class="adm-title" style="font-size:22px;margin:0;">Матрица маршрутов и результатов квиза</h3>
                    <div style="font-size:12px;opacity:0.7;margin-top:2px;">Зелёные ветки настроены, красные ещё не имеют результата. На любом шаге можно завершить квиз или пробросить вопросы.</div>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                    <button type="button" id="q-toggle-red" class="adm-btn ${window._quizRedFilter ? 'adm-btn-primary' : ''}">
                        ${window._quizRedFilter ? '← Вернуться к пошаговому дереву' : `🔴 Показать пустые ветки (${redPaths.length})`}
                    </button>
                    ${(window.QUIZ_PRESETS && window.QUIZ_PRESETS.length) ? `
                        <select id="q-preset-select" class="adm-input" style="width:auto;min-width:220px;padding:7px 12px;font-size:13px;">
                            ${window.QUIZ_PRESETS.map((p, i) => `<option value="${i}">${escAttr(p.name)}</option>`).join('')}
                        </select>
                        <button type="button" id="q-load-preset" class="adm-btn">Применить шаблон</button>
                    ` : ''}
                </div>
            </div>
            ${navigatorBodyHtml}
        </div>

        <div class="adm-card" style="border-radius:24px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
                <h3 class="adm-title" style="font-size:21px;margin:0;">Вопросы и шаги квиза (${quiz.steps.length})</h3>
                <button type="button" id="q-add-step" class="adm-btn adm-btn-primary">+ Добавить вопрос</button>
            </div>
            ${quiz.steps.map((st, sIdx) => `
                <div style="padding:14px;border:1px solid var(--adm-border);border-radius:16px;margin-bottom:12px;">
                    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
                        <span style="font-weight:700;font-size:13px;color:var(--adm-accent);">Шаг ${sIdx + 1}</span>
                        <input data-q-stitle="${sIdx}" value="${escAttr(st.title || '')}" class="adm-input" style="flex:1;min-width:200px;">
                        <button type="button" data-q-smove="${sIdx}:-1" class="adm-btn" style="padding:6px 10px;" ${sIdx === 0 ? 'disabled' : ''}>↑</button>
                        <button type="button" data-q-smove="${sIdx}:1" class="adm-btn" style="padding:6px 10px;" ${sIdx === quiz.steps.length - 1 ? 'disabled' : ''}>↓</button>
                        <button type="button" data-q-sdel="${sIdx}" class="adm-btn adm-btn-danger" style="padding:6px 10px;">Удалить</button>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:6px;">
                        ${(st.options || []).map((opt, oIdx) => `
                            <div style="display:flex;gap:6px;align-items:center;">
                                <input data-q-opt="${sIdx}:${oIdx}" value="${escAttr(opt.label || '')}" class="adm-input" style="flex:1;">
                                <button type="button" data-q-odel="${sIdx}:${oIdx}" class="adm-btn adm-btn-danger" style="padding:6px 10px;">✕</button>
                            </div>
                        `).join('')}
                        <button type="button" data-q-oadd="${sIdx}" class="adm-btn" style="align-self:flex-start;margin-top:4px;">+ Вариант ответа</button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    const ensureRule = (pathKey, stepIdx) => {
        if (!quiz.routes[pathKey]) {
            quiz.routes[pathKey] = {
                action: stepIdx >= quiz.steps.length - 1 ? 'result' : 'next',
                serviceIds: []
            };
        }
        return quiz.routes[pathKey];
    };

    box.querySelectorAll('[data-q-enter]').forEach(btn => {
        btn.onclick = () => {
            const [stepIdx, optIdx] = btn.dataset.qEnter.split(':').map(Number);
            window._quizNavStack.push({ stepIdx, optIdx });
            renderEditor();
        };
    });

    box.querySelectorAll('[data-q-crumb]').forEach(btn => {
        btn.onclick = () => {
            const idx = Number(btn.dataset.qCrumb);
            window._quizNavStack = idx < 0 ? [] : window._quizNavStack.slice(0, idx + 1);
            renderEditor();
        };
    });

    document.getElementById('q-toggle-red')?.addEventListener('click', () => {
        window._quizRedFilter = !window._quizRedFilter;
        renderEditor();
    });

    document.getElementById('q-load-preset')?.addEventListener('click', () => {
        const idx = Number(document.getElementById('q-preset-select')?.value || 0);
        const preset = (window.QUIZ_PRESETS || [])[idx];
        if (!preset) return;
        if (!confirm(`Заменить текущие вопросы и маршруты на шаблон «${preset.name}»?`)) return;
        quiz.steps = JSON.parse(JSON.stringify(preset.steps || []));
        quiz.routes = typeof preset.buildRoutes === 'function' ? preset.buildRoutes(quiz.steps) : JSON.parse(JSON.stringify(preset.routes || {}));
        window._quizNavStack = [];
        isDirty = true;
        renderEditor();
    });

    box.querySelectorAll('[data-r-act]').forEach(btn => {
        btn.onclick = () => {
            const [pathKey, act] = btn.dataset.rAct.split(':');
            const sIdx = pathKey.split('-').length - 1;
            const r = ensureRule(pathKey, sIdx);
            r.action = act;
            if (act === 'jump' && !Number.isInteger(r.nextStep)) {
                r.nextStep = Math.min(quiz.steps.length - 1, sIdx + 2);
            }
            if (act === 'result' && (!Array.isArray(r.serviceIds) || !r.serviceIds.length)) {
                r.serviceIds = [services[0]?.id || 's10'];
            }
            isDirty = true;
            renderEditor();
        };
    });

    box.querySelectorAll('[data-r-jump]').forEach(sel => {
        sel.onchange = () => {
            const r = ensureRule(sel.dataset.rJump, 0);
            r.nextStep = Number(sel.value);
            isDirty = true;
            renderEditor();
        };
    });

    box.querySelectorAll('[data-r-addsrv]').forEach(btn => {
        btn.onclick = () => {
            const r = ensureRule(btn.dataset.rAddsrv, 0);
            if (!Array.isArray(r.serviceIds)) r.serviceIds = [];
            r.serviceIds.push(services[0]?.id || 's10');
            isDirty = true;
            renderEditor();
        };
    });

    box.querySelectorAll('[data-r-srv]').forEach(sel => {
        sel.onchange = () => {
            const [pathKey, sIdx] = sel.dataset.rSrv.split(':');
            const r = ensureRule(pathKey, 0);
            if (!Array.isArray(r.serviceIds)) r.serviceIds = [];
            r.serviceIds[Number(sIdx)] = sel.value;
            isDirty = true;
            renderEditor();
        };
    });

    box.querySelectorAll('[data-r-done]').forEach(btn => {
        btn.onclick = () => {
            const pathKey = btn.dataset.rDone;
            window.logAdminChange?.('Квиз', `Сохранена настройка ветки (${pathKey})`);
            window._quizNavStack = [];
            isDirty = true;
            renderEditor();
        };
    });

    box.querySelectorAll('[data-r-clear]').forEach(btn => {        btn.onclick = () => {
            const pathKey = btn.dataset.rClear;
            if (!confirm('Очистить настройки этой ветки и вложенных в неё ответов?')) return;
            delete quiz.routes[pathKey];
            Object.keys(quiz.routes).forEach(k => {
                if (k.startsWith(pathKey + '-')) delete quiz.routes[k];
            });
            window.logAdminChange?.('Квиз', `Очищена ветка маршрута (${pathKey})`);
            isDirty = true;
            renderEditor();
        };
    });

    box.querySelectorAll('[data-r-delsrv]').forEach(btn => {
        btn.onclick = () => {
            const [pathKey, sIdx] = btn.dataset.rDelsrv.split(':');
            const r = ensureRule(pathKey, 0);
            if (Array.isArray(r.serviceIds)) r.serviceIds.splice(Number(sIdx), 1);
            window.logAdminChange?.('Квиз', `Удалена процедура из серии (${pathKey})`);
            isDirty = true;
            renderEditor();
        };
    });

    box.querySelectorAll('[data-r-fld]').forEach(el => {
        el.oninput = () => {
            const idx = el.dataset.rFld.lastIndexOf(':');
            const pathKey = el.dataset.rFld.slice(0, idx);
            const field = el.dataset.rFld.slice(idx + 1);
            const r = ensureRule(pathKey, 0);
            r[field] = el.value;
            isDirty = true;
        };
    });

    document.getElementById('q-add-step')?.addEventListener('click', () => {
        quiz.steps.push({
            title: 'Новый вопрос',
            options: [{ label: 'Вариант 1', value: 'opt_' + Date.now() }]
        });
        isDirty = true;
        renderEditor();
    });

    box.querySelectorAll('[data-q-stitle]').forEach(inp => {
        inp.oninput = () => {
            quiz.steps[Number(inp.dataset.qStitle)].title = inp.value;
            isDirty = true;
        };
    });

    box.querySelectorAll('[data-q-smove]').forEach(btn => {
        btn.onclick = () => {
            const [i, d] = btn.dataset.qSmove.split(':').map(Number);
            moveArrayItem(quiz.steps, i, i + d);
        };
    });

    box.querySelectorAll('[data-q-sdel]').forEach(btn => {
        btn.onclick = () => {
            if (!confirm('Удалить этот вопрос?')) return;
            quiz.steps.splice(Number(btn.dataset.qSdel), 1);
            window._quizNavStack = [];
            isDirty = true;
            renderEditor();
        };
    });

    box.querySelectorAll('[data-q-opt]').forEach(inp => {
        inp.oninput = () => {
            const [sIdx, oIdx] = inp.dataset.qOpt.split(':').map(Number);
            quiz.steps[sIdx].options[oIdx].label = inp.value;
            isDirty = true;
        };
    });

    box.querySelectorAll('[data-q-oadd]').forEach(btn => {
        btn.onclick = () => {
            const sIdx = Number(btn.dataset.qOadd);
            quiz.steps[sIdx].options.push({ label: 'Новый вариант', value: 'opt_' + Date.now() });
            isDirty = true;
            renderEditor();
        };
    });

    box.querySelectorAll('[data-q-odel]').forEach(btn => {
        btn.onclick = () => {
            const [sIdx, oIdx] = btn.dataset.qOdel.split(':').map(Number);
            quiz.steps[sIdx].options.splice(oIdx, 1);
            isDirty = true;
            renderEditor();
        };
    });
};
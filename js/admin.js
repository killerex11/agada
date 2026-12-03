let isDirty = false;
let siteData = { contacts: {}, services: [], portfolio: [], reviews: [], faq: [] };
let activeTab = 'services';
let serviceCatFilter = 'Все';


function showStatus(msg, isError = false) {
    const el = document.getElementById('admin-status');
    if (!el) return;
    el.textContent = msg;
    el.style.borderColor = isError ? '#ef4444' : 'var(--adm-accent)';
    el.style.color = isError ? '#ef4444' : 'var(--adm-text)';
    el.classList.remove('hidden');
}

function uploadCompressedImage(file) {
    if (!file || !file.type.startsWith('image/')) {
        return Promise.reject(new Error('Выберите изображение'));
    }

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (e) => {
            const img = new Image();
            img.src = e.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                if (width > 1200) {
                    height *= 1200 / width;
                    width = 1200;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
                const base64Data = dataUrl.split(',')[1];
                const fileName = `assets/images/${Date.now()}.jpg`;

                const owner = localStorage.getItem('gh-owner') || 'killerex11';
                const repo = localStorage.getItem('gh-repo') || 'agada';
                const token = localStorage.getItem('gh-token');

                if (!owner || !repo || !token) {
                    reject(new Error('Не настроены параметры GitHub (owner, repo, token)'));
                    return;
                }

                fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${fileName}`, {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: 'application/vnd.github+json',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        message: `Upload ${fileName}`,
                        content: base64Data
                    })
                }).then(res => {
                    if (res.ok) resolve(fileName);
                    else reject(new Error(`Ошибка загрузки: ${res.status}`));
                }).catch(err => reject(err));
            };
        };
        reader.onerror = (e) => reject(new Error('Ошибка чтения файла'));
    });
}

function initAuthFields() {
    ['gh-owner', 'gh-repo', 'gh-token'].forEach(id => {
        const input = document.getElementById(id);
        if (!input) return;
        input.value = localStorage.getItem(id) || '';
        input.addEventListener('input', () => localStorage.setItem(id, input.value.trim()));
    });
}

function renderEditor() {
    const box = document.getElementById('admin-editor');
    if (!box) return;
    
    if (activeTab === 'about') {
        const h = siteData.hero || (siteData.hero = {});
        const a = siteData.about || (siteData.about = { paragraphs: [], bullets: [] });
        const pText = Array.isArray(a.paragraphs) ? a.paragraphs.join('\n\n') : (a.paragraphs || '');
        const bText = Array.isArray(a.bullets) ? a.bullets.join('\n') : (a.bullets || '');

        box.innerHTML = `
            <div class="adm-card" style="border-radius:24px;">
                <h3 class="adm-title" style="font-size:22px;margin-bottom:14px;">Главный экран (Hero)</h3>
                <div class="adm-grid-2">
                    <div><label class="adm-label">Главный заголовок</label><input data-hero="title" value="${(h.title || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                    <div>
                        <label class="adm-label">Главное фото</label>
                        <input data-hero="image" value="${(h.image || '').replace(/"/g, '&quot;')}" class="adm-input">
                        <input type="file" accept="image/*" data-up-section="hero" class="adm-input" style="margin-top:6px;">
                    </div>
                </div>
                <label class="adm-label" style="margin-top:10px;">Подзаголовок под заголовком</label>
                <textarea data-hero="subtitle" class="adm-textarea">${h.subtitle || ''}</textarea>
            </div>
            <div class="adm-card" style="border-radius:24px;">
                <h3 class="adm-title" style="font-size:22px;margin-bottom:14px;">Блок «Обо мне»</h3>
                <div class="adm-grid-2">
                    <div><label class="adm-label">Заголовок блока</label><input data-about="title" value="${(a.title || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                    <div>
                        <label class="adm-label">Фото специалиста</label>
                        <input data-about="image" value="${(a.image || '').replace(/"/g, '&quot;')}" class="adm-input">
                        <input type="file" accept="image/*" data-up-section="about" class="adm-input" style="margin-top:6px;">
                    </div>
                </div>
                <label class="adm-label" style="margin-top:10px;">Текст «Обо мне» (каждый абзац с новой строки)</label>
                <textarea data-about-arr="paragraphs" class="adm-textarea" style="min-height:150px;">${pText}</textarea>
                <label class="adm-label" style="margin-top:10px;">Преимущества с галочкой (каждый пункт с новой строки)</label>
                <textarea data-about-arr="bullets" class="adm-textarea">${bText}</textarea>
            </div>`;

        box.querySelectorAll('[data-hero]').forEach(el => el.oninput = () => { h[el.dataset.hero] = el.value; isDirty = true; });
        box.querySelectorAll('[data-about]').forEach(el => el.oninput = () => { a[el.dataset.about] = el.value; isDirty = true; });
        box.querySelectorAll('[data-about-arr]').forEach(el => el.oninput = () => {
            a[el.dataset.aboutArr] = el.value.split('\n').map(s => s.trim()).filter(Boolean);
            isDirty = true;
        });
        box.querySelectorAll('[data-up-section]').forEach(inp => {
            inp.onchange = async () => {
                const file = inp.files?.[0];
                if (!file) return;
                const sec = inp.dataset.upSection;
                showStatus('Сжимаем и загружаем фото...');
                try {
                    const path = await uploadCompressedImage(file);
                    siteData[sec].image = path;
                    isDirty = true;
                    renderEditor();
                    showStatus('Фото загружено! Нажмите «Сохранить на сайт».');
                } catch (err) { showStatus(err.message, true); }
            };
        });
        return;
    }

    if (activeTab === 'contacts') {
        const c = siteData.contacts || {};
        const fields = [
            ['name', 'Имя специалиста'], ['subtitle', 'Подпись под именем'],
            ['telegram', 'Ссылка Telegram'], ['whatsapp', 'Ссылка WhatsApp'],
            ['address', 'Адрес студии'], ['hours', 'Часы работы']
        ];
        box.innerHTML = `<div class="adm-card"><div class="adm-grid-2">
            ${fields.map(([key, label]) => `
                <div>
                    <label class="adm-label">${label}</label>
                    <input data-contact="${key}" value="${(c[key] || '').replace(/"/g, '&quot;')}" class="adm-input">
                </div>
            `).join('')}
        </div></div>`;
        box.querySelectorAll('[data-contact]').forEach(inp => {
            inp.addEventListener('input', () => {
                siteData.contacts[inp.dataset.contact] = inp.value;
                isDirty = true;
            });
        });
        return;
    }

    if (activeTab === 'services') {
        const openServiceForm = (idx) => {
            const s = siteData.services[idx];
            const html = `<div class="adm-grid-2">
                <div><label class="adm-label">Категория</label><input data-f="category" value="${(s.category || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                <div><label class="adm-label">Название</label><input data-f="title" value="${(s.title || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                <div><label class="adm-label">Длительность</label><input data-f="duration" value="${(s.duration || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                <div><label class="adm-label">Цена</label><input data-f="price" value="${(s.price || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
            </div>
            <label class="adm-label">Краткое описание</label><textarea data-f="description" class="adm-textarea">${s.description || ''}</textarea>
            <label class="adm-label">Подробный протокол</label><textarea data-f="protocol" class="adm-textarea">${s.protocol || ''}</textarea>`;
            openEditModal(s.title || `Услуга #${idx + 1}`, html, (b) => {
                b.querySelectorAll('[data-f]').forEach(el => {
                    el.oninput = () => {
                        s[el.dataset.f] = el.value;
                        isDirty = true;
                    };
                });
            });
        };

        const cats = ['Все', ...new Set(siteData.services.map(s => s.category).filter(Boolean))];
        if (!cats.includes(serviceCatFilter)) serviceCatFilter = 'Все';
        const items = siteData.services.map((s, idx) => ({ s, idx })).filter(({ s }) => serviceCatFilter === 'Все' || s.category === serviceCatFilter);

        box.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;align-items:center;">
            ${cats.map(c => `<button type="button" data-scat="${c}" class="adm-btn" style="${c === serviceCatFilter ? 'background:var(--adm-accent);color:#161413;border-color:var(--adm-accent);font-weight:700;' : ''}">${c}</button>`).join('')}
            <button type="button" id="add-service-btn" class="adm-btn adm-btn-primary" style="margin-left:auto;">+ Добавить услугу</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;">
            ${items.map(({ s, idx }) => `<div class="adm-card" style="margin:0;border-radius:24px;padding:22px;display:flex;flex-direction:column;">
                <span class="adm-sub" style="margin-bottom:6px;">${s.category || ''}</span>
                <div class="font-heading" style="font-size:21px;font-weight:700;margin-bottom:8px;">${s.title || 'Без названия'}</div>
                <p style="font-size:13px;color:var(--adm-muted);margin:0 0 14px;">${s.description || '—'}</p>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;margin-bottom:14px;"><span style="font-size:13px;color:var(--adm-accent);font-weight:600;">${s.duration || ''}</span><span style="font-weight:700;font-size:16px;">${s.price || ''}</span></div>
                <div style="display:flex;gap:8px;"><button type="button" data-edit-srv="${idx}" class="adm-btn" style="flex:1;">Редактировать</button><button type="button" data-del-srv="${idx}" class="adm-btn adm-btn-danger">Удалить</button></div>
            </div>`).join('')}
        </div>`;

        box.querySelectorAll('[data-scat]').forEach(b => b.onclick = () => { serviceCatFilter = b.dataset.scat; renderEditor(); });
        box.querySelectorAll('[data-edit-srv]').forEach(b => b.onclick = () => openServiceForm(Number(b.dataset.editSrv)));
        box.querySelectorAll('[data-del-srv]').forEach(b => b.onclick = () => {
            siteData.services.splice(Number(b.dataset.delSrv), 1);
            isDirty = true;
            renderEditor();
        });
        document.getElementById('add-service-btn')?.addEventListener('click', () => {
            const cat = serviceCatFilter === 'Все' ? 'Чистки лица' : serviceCatFilter;
            siteData.services.push({ id: 's' + Date.now(), category: cat, title: 'Новая процедура', description: '', duration: '60 мин', price: '5 000 ₽', protocol: '' });
            isDirty = true;
            renderEditor();
            openServiceForm(siteData.services.length - 1);
        });
        return;
    }

    if (activeTab === 'portfolio') {
        const list = siteData.portfolio || (siteData.portfolio = []);
        const openPortfolioForm = (idx) => {
            const item = list[idx];
            const fields = [['beforeImg', 'Фото До', 'file'], ['afterImg', 'Фото После', 'file'], ['request', 'Запрос клиента'], ['procedure', 'Проведённая процедура'], ['result', 'Результат']];
            const html = fields.map(([k, label, type]) => `
                <div style="margin-bottom:10px;">
                    <label class="adm-label">${label}</label>
                    <input data-f="${k}" value="${(item[k] || '').replace(/"/g, '&quot;')}" class="adm-input">
                    ${type === 'file' ? `<input type="file" accept="image/*" data-up="${k}" class="adm-input" style="margin-top:6px;">` : ''}
                </div>
            `).join('');
            openEditModal(`Работа #${idx + 1}`, html, (body) => {
                body.querySelectorAll('[data-f]').forEach(el => { el.oninput = () => { item[el.dataset.f] = el.value; isDirty = true; }; });
                body.querySelectorAll('[data-up]').forEach(inp => {
                    inp.onchange = async () => {
                        const file = inp.files?.[0];
                        if (!file) return;
                        showStatus('Сжимаем и загружаем фото...');
                        try {
                            const path = await uploadCompressedImage(file);
                            item[inp.dataset.up] = path;
                            const txt = body.querySelector(`[data-f="${inp.dataset.up}"]`);
                            if (txt) txt.value = path;
                            showStatus('Фото загружено! Нажмите «Сохранить на сайт».');
                        } catch (err) { showStatus(err.message, true); }
                    };
                });
            });
        };

        box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;">
            ${list.map((item, idx) => `
                <div class="adm-card" style="margin:0;display:flex;flex-direction:column;border-radius:24px;padding:22px;">
                    <div class="ba-slider relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden select-none cursor-ew-resize group shadow-inner bg-beige-card mb-4">
                        <img src="${item.afterImg || ''}" alt="После процедуры" class="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable="false">
                        <span class="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-powder/90 text-white text-xs font-bold tracking-wide pointer-events-none">После</span>

                        <div class="ba-before-layer absolute inset-0 overflow-hidden pointer-events-none" style="clip-path: inset(0 50% 0 0);">
                            <img src="${item.beforeImg || ''}" alt="До процедуры" class="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable="false">
                            <span class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-graphite/80 text-white text-xs font-bold tracking-wide pointer-events-none">До</span>
                        </div>

                        <div class="ba-handle absolute top-0 bottom-0 z-20 w-0.5 bg-white shadow-md pointer-events-none" style="left: 50%;">
                            <div class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-graphite shadow-md border border-powder/40 flex items-center justify-center transition-transform group-hover:scale-110">
                                <span class="text-xs font-bold tracking-tighter select-none">◀▶</span>
                            </div>
                        </div>
                    </div>

                    <div style="font-size:13px;margin-bottom:14px;">
                        <div class="adm-label">Запрос</div><div style="margin-bottom:8px;">${item.request || '—'}</div>
                        <div class="adm-label">Процедура</div><div style="margin-bottom:8px;">${item.procedure || '—'}</div>
                        <div class="adm-label">Результат</div><div>${item.result || '—'}</div>
                    </div>
                    <div style="margin-top:auto;display:flex;gap:8px;">
                        <button type="button" data-edit-pf="${idx}" class="adm-btn" style="flex:1;">Редактировать</button>
                        <button type="button" data-del-pf="${idx}" class="adm-btn adm-btn-danger">Удалить</button>
                    </div>
                </div>
            `).join('')}
            <button type="button" id="add-pf-btn" class="adm-card" style="margin:0;min-height:420px;border-radius:24px;border:2px dashed var(--adm-border);background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer;color:var(--adm-accent);font-weight:700;font-size:15px;">
                <span style="font-size:32px;line-height:1;">+</span>
                <span>Добавить работу</span>
            </button>
        </div>`;
    
        box.querySelectorAll('[data-edit-pf]').forEach(b => { b.onclick = () => openPortfolioForm(Number(b.dataset.editPf)); });
        box.querySelectorAll('[data-del-pf]').forEach(b => { b.onclick = () => { list.splice(Number(b.dataset.delPf), 1); isDirty = true; renderEditor(); }; });
        document.getElementById('add-pf-btn')?.addEventListener('click', () => {
            list.push({ beforeImg: 'assets/images/3.jpg', afterImg: 'assets/images/4.jpg', request: '', procedure: '', result: '' });
            isDirty = true;
            renderEditor();
            openPortfolioForm(list.length - 1);
        });
        box.querySelectorAll('.ba-slider').forEach(slider => {
            const before = slider.querySelector('.ba-before-layer');
            const line = slider.querySelector('.ba-handle');
            let drag = false;
            const move = (x) => {
                const r = slider.getBoundingClientRect();
                const p = Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100));
                before.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
                line.style.left = `${p}%`;
            };
            slider.onmousedown = (e) => { drag = true; move(e.clientX); };
            window.addEventListener('mousemove', (e) => { if (drag) move(e.clientX); });
            window.addEventListener('mouseup', () => { drag = false; });
            slider.ontouchstart = (e) => { drag = true; move(e.touches[0].clientX); };
            slider.ontouchmove = (e) => { if (drag) move(e.touches[0].clientX); };
            window.addEventListener('touchend', () => { drag = false; });
        });
        return;
    }

    if (activeTab === 'quiz') {
        const quiz = siteData.quiz || (siteData.quiz = { steps: [] });
        const steps = quiz.steps || (quiz.steps = []);
        const openStepForm = (idx) => {
            const st = steps[idx];
            const optsHtml = (st.options || []).map((o, oi) => `<div style="margin-bottom:8px;"><input data-opt="${oi}" value="${(o.label || '').replace(/"/g, '&quot;')}" class="adm-input"></div>`).join('');
            openEditModal(`Шаг квиза #${idx + 1}`, `<div style="margin-bottom:12px;"><label class="adm-label">Вопрос</label><input data-qtitle value="${(st.title || '').replace(/"/g, '&quot;')}" class="adm-input"></div><label class="adm-label">Варианты ответов</label>${optsHtml}`, (b) => {
                b.querySelector('[data-qtitle]').oninput = (e) => { st.title = e.target.value; isDirty = true; };
                b.querySelectorAll('[data-opt]').forEach(el => { el.oninput = () => { st.options[Number(el.dataset.opt)].label = el.value; isDirty = true; }; });
            });
        };
        box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px;">${steps.map((st, idx) => `<div class="adm-card" style="margin:0;border-radius:24px;padding:22px;display:flex;flex-direction:column;"><span class="adm-sub" style="margin-bottom:6px;">ШАГ ${idx + 1}</span><div class="font-heading" style="font-size:21px;font-weight:700;margin-bottom:10px;">${st.title}</div><ul style="font-size:13px;color:var(--adm-muted);padding-left:18px;margin:0 0 16px;">${(st.options || []).map(o => `<li style="margin-bottom:4px;">${o.label}</li>`).join('')}</ul><button type="button" data-edit-q="${idx}" class="adm-btn" style="margin-top:auto;">Редактировать</button></div>`).join('')}</div>`;
        box.querySelectorAll('[data-edit-q]').forEach(b => { b.onclick = () => openStepForm(Number(b.dataset.editQ)); });
        return;
    }

    const configs = {
        reviews: { label: 'Отзыв', addText: 'Добавить отзыв', def: { name: '', procedure: '', text: '' }, fields: [['name', 'Имя клиента'], ['procedure', 'Процедура'], ['text', 'Текст отзыва']] },
        faq: { label: 'Вопрос', addText: 'Добавить вопрос', def: { question: '', answer: '' }, fields: [['question', 'Вопрос'], ['answer', 'Ответ']] }
    };
    const cfg = configs[activeTab];
    if (!cfg) return;
    const list = siteData[activeTab] || (siteData[activeTab] = []);

    const openItemForm = (idx) => {
        const item = list[idx];
        const html = cfg.fields.map(([k, label]) => `<div style="margin-bottom:12px;"><label class="adm-label">${label}</label>${k === 'text' || k === 'answer' ? `<textarea data-f="${k}" class="adm-textarea">${item[k] || ''}</textarea>` : `<input data-f="${k}" value="${(item[k] || '').replace(/"/g, '&quot;')}" class="adm-input">`}</div>`).join('');
        openEditModal(`${cfg.label} #${idx + 1}`, html, (body) => { body.querySelectorAll('[data-f]').forEach(el => { el.oninput = () => { item[el.dataset.f] = el.value; isDirty = true; }; }); });
    };

    const isFaq = activeTab === 'faq';
    box.innerHTML = `<div style="display:grid;grid-template-columns:${isFaq ? 'repeat(auto-fill,minmax(360px,1fr))' : 'repeat(auto-fill,minmax(260px,1fr))'};gap:16px;">
        ${list.map((item, idx) => `<div class="adm-card" style="margin:0;border-radius:24px;padding:22px;display:flex;flex-direction:column;">
            ${isFaq ? `<div class="font-heading" style="font-size:22px;font-weight:700;margin-bottom:8px;">${item.question || 'Без вопроса'}</div><div style="font-size:14px;color:var(--adm-muted);margin-bottom:16px;">${item.answer || '—'}</div>` : `<div style="color:var(--adm-accent);margin-bottom:10px;">★★★★★</div><p style="font-size:14px;font-style:italic;color:var(--adm-muted);margin:0 0 16px;">"${item.text || '—'}"</p><div style="border-top:1px solid var(--adm-border);padding-top:12px;margin-bottom:16px;margin-top:auto;"><div style="font-weight:700;font-size:14px;">${item.name || 'Имя'}</div><div style="font-size:12px;color:var(--adm-accent);">${item.procedure || 'Процедура'}</div></div>`}
            <div style="margin-top:auto;display:flex;gap:8px;"><button type="button" data-edit-item="${idx}" class="adm-btn" style="flex:1;">Редактировать</button><button type="button" data-del-item="${idx}" class="adm-btn adm-btn-danger">Удалить</button></div>
        </div>`).join('')}
        <button type="button" id="add-item-btn" class="adm-card" style="margin:0;min-height:${isFaq ? '96px' : '260px'};border-radius:24px;border:2px dashed var(--adm-border);background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;color:var(--adm-accent);font-weight:700;"><span style="font-size:28px;">+</span><span>${cfg.addText}</span></button>
    </div>`;

    box.querySelectorAll('[data-edit-item]').forEach(el => el.addEventListener('click', () => openItemForm(Number(el.dataset.editItem))));
    box.querySelectorAll('[data-del-item]').forEach(el => el.addEventListener('click', () => { list.splice(Number(el.dataset.delItem), 1); isDirty = true; renderEditor(); }));
    document.getElementById('add-item-btn')?.addEventListener('click', () => { list.push({ ...cfg.def }); isDirty = true; renderEditor(); openItemForm(list.length - 1); });
}
// Единый адаптер сохранения (сейчас GitHub API; при переезде на VPS заменить на fetch('/api/save'))
async function saveSiteData(data) {
    const owner = localStorage.getItem('gh-owner') || 'killerex11';
    const repo = localStorage.getItem('gh-repo') || 'agada';
    const token = localStorage.getItem('gh-token');
    if (!token) throw new Error('Укажите ключ доступа (Token) в настройках публикации.');

    const apiUrl = 'https://' + 'api.' + 'github' + '.com/repos/' + owner + '/' + repo + '/contents/data/site-data.json';
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' };

    const getRes = await fetch(apiUrl, { headers });
    const sha = getRes.ok ? (await getRes.json()).sha : undefined;
    const jsonStr = JSON.stringify(data, null, 2);
    const content = btoa(unescape(encodeURIComponent(jsonStr)));

    const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ message: 'Update site-data.json via admin', content, ...(sha ? { sha } : {}) })
    });
    if (!putRes.ok) throw new Error(`Ошибка GitHub API (${putRes.status})`);
}

document.addEventListener('DOMContentLoaded', async () => {
    window.addEventListener('beforeunload', (e) => { if (isDirty) { e.preventDefault(); e.returnValue = ''; } });
    initAuthFields();
    const rawName = localStorage.getItem('admin-user');
    if (rawName) {
        const niceName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
        showStatus(`Добро пожаловать, ${niceName}!`);
    }

    document.getElementById('adm-theme-btn')?.addEventListener('click', () => {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });

    document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
        localStorage.removeItem('gh-token');
        localStorage.removeItem('admin-user');
        sessionStorage.removeItem('admin_auth');
        window.location.href = 'index.html';
    });

    try {
        const res = await fetch('data/site-data.json?v=' + Date.now());
        if (res.ok) siteData = await res.json();
    } catch (e) {
        showStatus('Не удалось загрузить data/site-data.json.', true);
    }

    document.querySelectorAll('#admin-tabs .tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#admin-tabs .tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeTab = btn.dataset.tab;
            renderEditor();
        });
    });

    document.getElementById('admin-save-btn')?.addEventListener('click', async () => {
        showStatus('Публикуем изменения...');
        try {
            await saveSiteData(siteData);
            isDirty = false;
            showStatus('Готово! Изменения сохранены в data/site-data.json и появятся на сайте через 20–30 сек.');
        } catch (err) {
            showStatus(err.message, true);
        }
    });

    renderEditor();
});

function openEditModal(title, fieldsHtml, onBind) {
    document.getElementById('adm-modal')?.remove();
    const overlay = document.createElement('div');
    overlay.id = 'adm-modal';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:60;background:rgba(22,20,19,0.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;';
    overlay.innerHTML = `
        <div class="adm-card" style="width:100%;max-width:560px;max-height:90vh;overflow-y:auto;margin:0;box-shadow:0 20px 50px rgba(0,0,0,0.35);">
            <div class="adm-card-head">
                <h3 class="adm-title" style="font-size:22px;">${title}</h3>
                <button type="button" id="adm-modal-close" class="adm-btn">✕</button>
            </div>
            <div id="adm-modal-body">${fieldsHtml}</div>
            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
                <button type="button" id="adm-modal-done" class="adm-btn adm-btn-primary">Готово</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
    const close = () => { overlay.remove(); renderEditor(); };
    overlay.querySelector('#adm-modal-close').onclick = close;
    overlay.querySelector('#adm-modal-done').onclick = close;
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    if (onBind) onBind(overlay.querySelector('#adm-modal-body'));
}
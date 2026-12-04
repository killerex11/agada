let isDirty = false;
let siteData = { contacts: {}, services: [], portfolio: [], reviews: [], faq: [] };
let activeTab = 'services';
let serviceCatFilter = 'Все';
let initialImages = new Set();
const sessionUploads = new Set();

function collectImagePaths(obj) {
    const matches = JSON.stringify(obj || {}).match(/assets\/images\/[^"\\]+/g) || [];
    return new Set(matches);
}

function moveArrayItem(arr, fromIdx, toIdx) {
    if (!Array.isArray(arr) || toIdx < 0 || toIdx >= arr.length) return;
    const [moved] = arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, moved);
    isDirty = true;
    renderEditor();
}


function showStatus(msg, isError = false) {
    const el = document.getElementById('admin-status');
    if (!el) return;
    el.textContent = msg;
    el.style.borderColor = isError ? '#ef4444' : 'var(--adm-accent)';
    el.style.color = isError ? '#ef4444' : 'var(--adm-text)';
    el.classList.remove('hidden');
}

const CROP_PRESETS = {
    hero: { title: 'Главное фото (Hero)', stageW: 270, stageH: 360, outW: 720, outH: 960 },
    about: { title: 'Фото специалиста', stageW: 280, stageH: 350, outW: 720, outH: 900 },
    portfolio: { title: 'Карточка До/После', stageW: 340, stageH: 255, outW: 800, outH: 600 }
};

function openImageCropper(file, presetKey = 'portfolio') {
    if (!file || !file.type.startsWith('image/')) {
        return Promise.reject(new Error('Выберите изображение'));
    }
    const preset = CROP_PRESETS[presetKey] || CROP_PRESETS.portfolio;

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Ошибка чтения файла'));
        reader.onload = (e) => {
            const img = new Image();
            img.onerror = () => reject(new Error('Не удалось открыть изображение'));
            img.onload = () => {
                const modal = document.getElementById('adm-crop-modal');
                const stage = document.getElementById('adm-crop-stage');
                const preview = document.getElementById('adm-crop-img');
                const zoomInput = document.getElementById('adm-crop-zoom');
                const zoomVal = document.getElementById('adm-crop-zoom-val');
                const titleEl = document.getElementById('adm-crop-title');

                titleEl.textContent = preset.title;
                stage.style.width = preset.stageW + 'px';
                stage.style.height = preset.stageH + 'px';
                preview.src = e.target.result;

                const baseScale = Math.max(preset.stageW / img.width, preset.stageH / img.height);
                let zoom = 1;
                let offsetX = (preset.stageW - img.width * baseScale) / 2;
                let offsetY = (preset.stageH - img.height * baseScale) / 2;
                let dragging = false;
                let startX = 0;
                let startY = 0;

                const clampOffsets = () => {
                    const w = img.width * baseScale * zoom;
                    const h = img.height * baseScale * zoom;
                    offsetX = Math.min(0, Math.max(preset.stageW - w, offsetX));
                    offsetY = Math.min(0, Math.max(preset.stageH - h, offsetY));
                };

                const renderTransform = () => {
                    clampOffsets();
                    const s = baseScale * zoom;
                    preview.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${s})`;
                    zoomVal.textContent = Math.round(zoom * 100) + '%';
                };

                zoomInput.value = '1';
                renderTransform();
                modal.classList.remove('hidden');

                zoomInput.oninput = () => {
                    const prevScale = baseScale * zoom;
                    zoom = parseFloat(zoomInput.value) || 1;
                    const nextScale = baseScale * zoom;
                    const cx = preset.stageW / 2;
                    const cy = preset.stageH / 2;
                    offsetX = cx - ((cx - offsetX) / prevScale) * nextScale;
                    offsetY = cy - ((cy - offsetY) / prevScale) * nextScale;
                    renderTransform();
                };

                const onDown = (clientX, clientY) => {
                    dragging = true;
                    startX = clientX - offsetX;
                    startY = clientY - offsetY;
                };
                const onMove = (clientX, clientY) => {
                    if (!dragging) return;
                    offsetX = clientX - startX;
                    offsetY = clientY - startY;
                    renderTransform();
                };
                const onUp = () => { dragging = false; };

                stage.onmousedown = (ev) => { ev.preventDefault(); onDown(ev.clientX, ev.clientY); };
                stage.ontouchstart = (ev) => { if (ev.touches && ev.touches[0]) onDown(ev.touches[0].clientX, ev.touches[0].clientY); };
                const winMove = (ev) => onMove(ev.clientX, ev.clientY);
                const winTouchMove = (ev) => { if (dragging && ev.touches && ev.touches[0]) { ev.preventDefault(); onMove(ev.touches[0].clientX, ev.touches[0].clientY); } };
                window.addEventListener('mousemove', winMove);
                window.addEventListener('mouseup', onUp);
                window.addEventListener('touchmove', winTouchMove, { passive: false });
                window.addEventListener('touchend', onUp);

                const cleanup = () => {
                    modal.classList.add('hidden');
                    window.removeEventListener('mousemove', winMove);
                    window.removeEventListener('mouseup', onUp);
                    window.removeEventListener('touchmove', winTouchMove);
                    window.removeEventListener('touchend', onUp);
                };

                const cancel = () => {
                    cleanup();
                    reject(new Error('Кадрирование отменено'));
                };
                document.getElementById('adm-crop-cancel').onclick = cancel;
                document.getElementById('adm-crop-cancel-x').onclick = cancel;

                document.getElementById('adm-crop-apply').onclick = () => {
                    const s = baseScale * zoom;
                    const sx = Math.max(0, -offsetX / s);
                    const sy = Math.max(0, -offsetY / s);
                    const sw = Math.min(img.width - sx, preset.stageW / s);
                    const sh = Math.min(img.height - sy, preset.stageH / s);

                    const canvas = document.createElement('canvas');
                    canvas.width = preset.outW;
                    canvas.height = preset.outH;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, preset.outW, preset.outH);

                    cleanup();
                    resolve(canvas.toDataURL('image/webp', 0.84));
                };
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

async function uploadCompressedImage(file, presetKey = 'portfolio') {
    const dataUrl = await openImageCropper(file, presetKey);
    const base64Data = dataUrl.split(',')[1];
    const fileName = `assets/images/${Date.now()}.webp`;

    const owner = localStorage.getItem('gh-owner') || 'killerex11';
    const repo = localStorage.getItem('gh-repo') || 'agada';
    const token = localStorage.getItem('gh-token');

    if (!owner || !repo || !token) {
        throw new Error('Не настроены параметры GitHub (owner, repo, token)');
    }

    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${fileName}`, {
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
    });
    if (!res.ok) throw new Error(`Ошибка загрузки: ${res.status}`);
    sessionUploads.add(fileName);
    return fileName;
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
            if (!Array.isArray(h.stats) || h.stats.length < 3) {
                h.stats = [
                    { value: '10+', label: 'лет опыта' },
                    { value: '500+', label: 'довольных лиц' },
                    { value: '100%', label: 'безопасно' }
                ];
            }
            const a = siteData.about || (siteData.about = { paragraphs: [], bullets: [] });
            const pText = Array.isArray(a.paragraphs) ? a.paragraphs.join('\n\n') : (a.paragraphs || '');
            const bText = Array.isArray(a.bullets) ? a.bullets.join('\n') : (a.bullets || '');

            box.innerHTML = `
                <div class="adm-card" style="border-radius:24px;">
                    <h3 class="adm-title" style="font-size:22px;margin-bottom:14px;">Главный экран (Hero)</h3>
                    <div style="margin-bottom:12px;"><label class="adm-label">Бейдж над заголовком</label><input data-hero="badge" value="${(h.badge || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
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
                    <label class="adm-label" style="margin-top:10px;">Карточки статистики (3 блока)</label>
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
                        ${h.stats.slice(0, 3).map((st, idx) => `
                            <div style="padding:10px;border:1px solid var(--adm-border);border-radius:14px;">
                                <input data-stat-val="${idx}" value="${(st.value || '').replace(/"/g, '&quot;')}" placeholder="10+" class="adm-input" style="margin-bottom:6px;font-weight:700;">
                                <input data-stat-lbl="${idx}" value="${(st.label || '').replace(/"/g, '&quot;')}" placeholder="лет опыта" class="adm-input">
                            </div>
                        `).join('')}
                    </div>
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
            box.querySelectorAll('[data-stat-val]').forEach(el => el.oninput = () => { h.stats[Number(el.dataset.statVal)].value = el.value; isDirty = true; });
            box.querySelectorAll('[data-stat-lbl]').forEach(el => el.oninput = () => { h.stats[Number(el.dataset.statLbl)].label = el.value; isDirty = true; });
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
                    showStatus('Настройте кадр и загрузите фото...');
                    try {
                        const path = await uploadCompressedImage(file, sec);
                        siteData[sec].image = path;
                        isDirty = true;
                        renderEditor();
                        showStatus('Фото загружено! Нажмите «Сохранить на сайт».');
                    } catch (err) { showStatus(err.message, true); }
                };
            });
            return;
        }

        if (activeTab === 'sections') {
            const s = siteData.sections || (siteData.sections = {
                metaTitle: '',
                metaDescription: '',
                quizTitle: '',
                quizSubtitle: '',
                servicesTitle: '',
                servicesSubtitle: '',
                portfolioTitle: '',
                portfolioSubtitle: '',
                reviewsTitle: '',
                reviewsSubtitle: '',
                contactsTitle: '',
                contactsSubtitle: ''
            });

            box.innerHTML = `
                <div class="adm-card" style="border-radius:24px;">
                    <h3 class="adm-title" style="font-size:22px;margin-bottom:14px;">SEO-теги</h3>
                    <div class="adm-grid-2">
                        <div><label class="adm-label">Meta Title</label><input data-sec="metaTitle" value="${(s.metaTitle || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                        <div><label class="adm-label">Meta Description</label><textarea data-sec="metaDescription" class="adm-textarea">${s.metaDescription || ''}</textarea></div>
                    </div>
                </div>
                <div class="adm-card" style="border-radius:24px;">
                    <h3 class="adm-title" style="font-size:22px;margin-bottom:14px;">Заголовки секций</h3>
                    <div class="adm-grid-2">
                        <div><label class="adm-label">Заголовок Квиза</label><input data-sec="quizTitle" value="${(s.quizTitle || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                        <div><label class="adm-label">Подзаголовок Квиза</label><textarea data-sec="quizSubtitle" class="adm-textarea">${s.quizSubtitle || ''}</textarea></div>
                    </div>
                    <div class="adm-grid-2" style="margin-top:10px;">
                        <div><label class="adm-label">Заголовок Услуг</label><input data-sec="servicesTitle" value="${(s.servicesTitle || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                        <div><label class="adm-label">Подзаголовок Услуг</label><textarea data-sec="servicesSubtitle" class="adm-textarea">${s.servicesSubtitle || ''}</textarea></div>
                    </div>
                    <div class="adm-grid-2" style="margin-top:10px;">
                        <div><label class="adm-label">Заголовок Портфолио</label><input data-sec="portfolioTitle" value="${(s.portfolioTitle || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                        <div><label class="adm-label">Подзаголовок Портфолио</label><textarea data-sec="portfolioSubtitle" class="adm-textarea">${s.portfolioSubtitle || ''}</textarea></div>
                    </div>
                    <div class="adm-grid-2" style="margin-top:10px;">
                        <div><label class="adm-label">Заголовок Отзывов</label><input data-sec="reviewsTitle" value="${(s.reviewsTitle || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                        <div><label class="adm-label">Подзаголовок Отзывов</label><textarea data-sec="reviewsSubtitle" class="adm-textarea">${s.reviewsSubtitle || ''}</textarea></div>
                    </div>
                    <div class="adm-grid-2" style="margin-top:10px;">
                        <div><label class="adm-label">Бейдж над FAQ</label><input data-sec="faqBadge" value="${(s.faqBadge || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                        <div><label class="adm-label">Заголовок FAQ</label><input data-sec="faqTitle" value="${(s.faqTitle || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                    </div>
                    <div style="margin-top:10px;"><label class="adm-label">Подзаголовок FAQ</label><textarea data-sec="faqSubtitle" class="adm-textarea">${s.faqSubtitle || ''}</textarea></div>
                    <div class="adm-grid-2" style="margin-top:10px;">
                        <div><label class="adm-label">Заголовок Контактов</label><input data-sec="contactsTitle" value="${(s.contactsTitle || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                        <div><label class="adm-label">Подзаголовок Контактов</label><textarea data-sec="contactsSubtitle" class="adm-textarea">${s.contactsSubtitle || ''}</textarea></div>
                    </div>
                </div>`;

            box.querySelectorAll('[data-sec]').forEach(el => el.oninput = () => { s[el.dataset.sec] = el.value; isDirty = true; });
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
        const parseSrvPrice = (p) => parseInt(String(p || '').replace(/[^\d]/g, ''), 10) || 0;

        box.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;align-items:center;">
            ${cats.map(c => `<button type="button" data-scat="${c}" class="adm-btn" style="${c === serviceCatFilter ? 'background:var(--adm-accent);color:#161413;border-color:var(--adm-accent);font-weight:700;' : ''}">${c}</button>`).join('')}
            <button type="button" id="sort-price-btn" class="adm-btn" title="Упорядочить по стоимости">Цена ${window._srvPriceAsc ? '↑' : '↓'}</button>
            <button type="button" id="add-service-btn" class="adm-btn adm-btn-primary" style="margin-left:auto;">+ Добавить услугу</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;">
            ${items.map(({ s, idx }, pos) => {
                const prevIdx = pos > 0 ? items[pos - 1].idx : -1;
                const nextIdx = pos < items.length - 1 ? items[pos + 1].idx : -1;
                return `<div class="adm-card" style="margin:0;border-radius:24px;padding:22px;display:flex;flex-direction:column;">
                    <span class="adm-sub" style="margin-bottom:6px;">${s.category || ''}</span>
                    <div class="font-heading" style="font-size:21px;font-weight:700;margin-bottom:8px;">${s.title || 'Без названия'}</div>
                    <p style="font-size:13px;color:var(--adm-muted);margin:0 0 14px;">${s.description || '—'}</p>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;margin-bottom:14px;"><span style="font-size:13px;color:var(--adm-accent);font-weight:600;">${s.duration || ''}</span><span style="font-weight:700;font-size:16px;">${s.price || ''}</span></div>
                    <div style="display:flex;gap:6px;align-items:center;">
                        <button type="button" data-swap-srv="${idx}:${prevIdx}" class="adm-btn" style="padding:6px 10px;" title="Выше" ${prevIdx < 0 ? 'disabled style="padding:6px 10px;opacity:0.35;"' : ''}>←</button>
                        <button type="button" data-swap-srv="${idx}:${nextIdx}" class="adm-btn" style="padding:6px 10px;" title="Ниже" ${nextIdx < 0 ? 'disabled style="padding:6px 10px;opacity:0.35;"' : ''}>→</button>
                        <button type="button" data-edit-srv="${idx}" class="adm-btn" style="flex:1;">Редактировать</button>
                        <button type="button" data-del-srv="${idx}" class="adm-btn adm-btn-danger">Удалить</button>
                    </div>
                </div>`;
            }).join('')}
        </div>`;
        box.querySelectorAll('[data-swap-srv]').forEach(b => b.onclick = () => {
            const [a, c] = b.dataset.swapSrv.split(':').map(Number);
            if (a < 0 || c < 0) return;
            [siteData.services[a], siteData.services[c]] = [siteData.services[c], siteData.services[a]];
            isDirty = true;
            renderEditor();
        });
        document.getElementById('sort-price-btn')?.addEventListener('click', () => {
            window._srvPriceAsc = !window._srvPriceAsc;
            const dir = window._srvPriceAsc ? 1 : -1;
            const targetIndices = items.map(x => x.idx);
            const sorted = [...items].sort((a, b) => (parseSrvPrice(a.s.price) - parseSrvPrice(b.s.price)) * dir).map(x => x.s);
            targetIndices.forEach((origIdx, i) => { siteData.services[origIdx] = sorted[i]; });
            isDirty = true;
            renderEditor();
        });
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
                    <div style="margin-top:auto;display:flex;gap:6px;align-items:center;">
                        <button type="button" data-move-pf="${idx}:-1" class="adm-btn" style="padding:6px 10px;" title="Влево" ${idx === 0 ? 'disabled style="padding:6px 10px;opacity:0.35;"' : ''}>←</button>
                        <button type="button" data-move-pf="${idx}:1" class="adm-btn" style="padding:6px 10px;" title="Вправо" ${idx === list.length - 1 ? 'disabled style="padding:6px 10px;opacity:0.35;"' : ''}>→</button>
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
    
        box.querySelectorAll('[data-move-pf]').forEach(b => { b.onclick = () => { const [i, d] = b.dataset.movePf.split(':').map(Number); moveArrayItem(list, i, i + d); }; });
        box.querySelectorAll('[data-edit-pf]').forEach(b => { b.onclick = () => openPortfolioForm(Number(b.dataset.editPf)); });
        box.querySelectorAll('[data-del-pf]').forEach(b => { b.onclick = () => { list.splice(Number(b.dataset.delPf), 1); isDirty = true; renderEditor(); }; });
        document.getElementById('add-pf-btn')?.addEventListener('click', () => {
            const defaultImg = list.length > 0 ? { beforeImg: list[0].beforeImg, afterImg: list[0].afterImg } : { beforeImg: 'assets/images/3.jpg', afterImg: 'assets/images/4.jpg' };
            list.push({ ...defaultImg, request: '', procedure: '', result: '' });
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
        if (typeof window.renderQuizAdmin === 'function') {
            window.renderQuizAdmin(box);
            return;
        }
        const steps = siteData.quiz?.steps || (siteData.quiz = { steps: [] }).steps;
        const quiz = siteData.quiz || (siteData.quiz = { steps: [] });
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
            <div style="margin-top:auto;display:flex;gap:6px;align-items:center;">
                <button type="button" data-move-item="${idx}:-1" class="adm-btn" style="padding:6px 10px;" title="Выше" ${idx === 0 ? 'disabled style="padding:6px 10px;opacity:0.35;"' : ''}>←</button>
                <button type="button" data-move-item="${idx}:1" class="adm-btn" style="padding:6px 10px;" title="Ниже" ${idx === list.length - 1 ? 'disabled style="padding:6px 10px;opacity:0.35;"' : ''}>→</button>
                <button type="button" data-edit-item="${idx}" class="adm-btn" style="flex:1;">Редактировать</button>
                <button type="button" data-del-item="${idx}" class="adm-btn adm-btn-danger">Удалить</button>
            </div>
        </div>`).join('')}
        <button type="button" id="add-item-btn" class="adm-card" style="margin:0;min-height:${isFaq ? '96px' : '260px'};border-radius:24px;border:2px dashed var(--adm-border);background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;color:var(--adm-accent);font-weight:700;"><span style="font-size:28px;">+</span><span>${cfg.addText}</span></button>
    </div>`;

    box.querySelectorAll('[data-move-item]').forEach(el => el.addEventListener('click', () => { const [i, d] = el.dataset.moveItem.split(':').map(Number); moveArrayItem(list, i, i + d); }));
    box.querySelectorAll('[data-edit-item]').forEach(el => el.addEventListener('click', () => openItemForm(Number(el.dataset.editItem))));
    box.querySelectorAll('[data-del-item]').forEach(el => el.addEventListener('click', () => { list.splice(Number(el.dataset.delItem), 1); isDirty = true; renderEditor(); }));
    document.getElementById('add-item-btn')?.addEventListener('click', () => { list.push({ ...cfg.def }); isDirty = true; renderEditor(); openItemForm(list.length - 1); });
}
// Единый адаптер сохранения (сейчас GitHub API; при переезде на VPS заменить на fetch('/api/save'))
async function deleteRepoFile(path, owner, repo, headers) {
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
    const getRes = await fetch(url, { headers });
    if (!getRes.ok) return;
    const { sha } = await getRes.json();
    if (!sha) return;
    await fetch(url, {
        method: 'DELETE',
        headers,
        body: JSON.stringify({ message: `Remove replaced ${path}`, sha })
    });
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

    const currentPaths = collectImagePaths(data);
    for (const path of initialImages) {
        if (!currentPaths.has(path)) {
            await deleteRepoFile(path, owner, repo, headers);
        }
    }
    for (const path of sessionUploads) {
        if (!currentPaths.has(path)) {
            await deleteRepoFile(path, owner, repo, headers);
        }
    }
    initialImages = currentPaths;
    sessionUploads.clear();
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
        if (res.ok) {
            siteData = await res.json();
            initialImages = collectImagePaths(siteData);
        }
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
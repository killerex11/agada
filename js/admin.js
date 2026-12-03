let siteData = { contacts: {}, services: [], portfolio: [], reviews: [], faq: [] };
let activeTab = 'services';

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
            inp.addEventListener('input', () => { siteData.contacts[inp.dataset.contact] = inp.value; });
        });
        return;
    }

    if (activeTab === 'services') {
        box.innerHTML = siteData.services.map((s, idx) => `
            <div class="adm-card">
                <div class="adm-card-head">
                    <span class="adm-sub">УСЛУГА #${idx + 1}</span>
                    <button type="button" data-del-service="${idx}" class="adm-btn adm-btn-danger">Удалить</button>
                </div>
                <div class="adm-grid-2">
                    <div><label class="adm-label">Категория</label><input data-s="${idx}:category" value="${(s.category || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                    <div><label class="adm-label">Название процедуры</label><input data-s="${idx}:title" value="${(s.title || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                    <div><label class="adm-label">Длительность</label><input data-s="${idx}:duration" value="${(s.duration || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                    <div><label class="adm-label">Цена</label><input data-s="${idx}:price" value="${(s.price || '').replace(/"/g, '&quot;')}" class="adm-input"></div>
                </div>
                <label class="adm-label">Краткое описание в карточке</label>
                <textarea data-s="${idx}:description" class="adm-textarea">${s.description || ''}</textarea>
                <label class="adm-label">Подробный протокол (в модальном окне)</label>
                <textarea data-s="${idx}:protocol" class="adm-textarea">${s.protocol || ''}</textarea>
            </div>
        `).join('') + `<button type="button" id="add-service-btn" class="adm-btn">+ Добавить услугу</button>`;

        box.querySelectorAll('[data-s]').forEach(el => {
            el.addEventListener('input', () => {
                const [i, key] = el.dataset.s.split(':');
                siteData.services[Number(i)][key] = el.value;
            });
        });
        box.querySelectorAll('[data-del-service]').forEach(btn => {
            btn.addEventListener('click', () => { siteData.services.splice(Number(btn.dataset.delService), 1); renderEditor(); });
        });
        document.getElementById('add-service-btn')?.addEventListener('click', () => {
            siteData.services.push({ id: 's' + Date.now(), category: 'Чистки лица', title: 'Новая процедура', description: '', duration: '60 мин', price: '5 000 ₽', protocol: '' });
            renderEditor();
        });
        return;
    }

    const configs = {
        portfolio: { label: 'Работа', def: { beforeImg: 'assets/images/3.jpg', afterImg: 'assets/images/4.jpg', request: '', procedure: '', result: '' }, fields: [['beforeImg', 'Фото До (путь)', 'file'], ['afterImg', 'Фото После (путь)', 'file'], ['request', 'Запрос клиента'], ['procedure', 'Проведённая процедура'], ['result', 'Результат']] },
        reviews: { label: 'Отзыв', def: { name: '', procedure: '', text: '' }, fields: [['name', 'Имя клиента'], ['procedure', 'Процедура'], ['text', 'Текст отзыва']] },
        faq: { label: 'Вопрос', def: { question: '', answer: '' }, fields: [['question', 'Вопрос'], ['answer', 'Ответ']] }
    };

    const cfg = configs[activeTab];
    if (!cfg) return;
    const list = siteData[activeTab] || (siteData[activeTab] = []);
    box.innerHTML = list.map((item, idx) => `
        <div class="adm-card">
            <div class="adm-card-head">
                <span class="adm-sub">${cfg.label.toUpperCase()} #${idx + 1}</span>
                <button type="button" data-del-item="${idx}" class="adm-btn adm-btn-danger">Удалить</button>
            </div>
            ${cfg.fields.map(([k, label, type]) => `
                <div style="margin-bottom:10px;">
                    <label class="adm-label">${label}</label>
                    <input data-item="${idx}:${k}" value="${(item[k] || '').replace(/"/g, '&quot;')}" class="adm-input">
                    ${type === 'file' ? `<input type="file" accept="image/*" data-upload="${idx}:${k}" class="adm-input" style="margin-top:6px;">` : ''}
                </div>
            `).join('')}
        </div>
    `).join('') + `<button type="button" id="add-item-btn" class="adm-btn">+ Добавить (${cfg.label.toLowerCase()})</button>`;


    box.querySelectorAll('[data-item]').forEach(el => {
        el.addEventListener('input', () => { const [i, k] = el.dataset.item.split(':'); list[Number(i)][k] = el.value; });
    });
    box.querySelectorAll('[data-del-item]').forEach(btn => {
        btn.addEventListener('click', () => { list.splice(Number(btn.dataset.delItem), 1); renderEditor(); });
    });
    document.getElementById('add-item-btn')?.addEventListener('click', () => { list.push({ ...cfg.def }); renderEditor(); });
    box.querySelectorAll('[data-upload]').forEach(inp => {
        inp.addEventListener('change', async () => {
            const file = inp.files?.[0];
            if (!file) return;
            const [i, k] = inp.dataset.upload.split(':');
            showStatus('Сжимаем и загружаем фото...');
            try {
                const path = await uploadCompressedImage(file);
                list[Number(i)][k] = path;
                const textInp = box.querySelector(`[data-item="${i}:${k}"]`);
                if (textInp) textInp.value = path;
                showStatus('Фото загружено! Нажмите «Сохранить на сайт».');
            } catch (err) { showStatus(err.message, true); }
        });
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
}

document.addEventListener('DOMContentLoaded', async () => {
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
            showStatus('Готово! Изменения сохранены в data/site-data.json и появятся на сайте через 20–30 сек.');
        } catch (err) {
            showStatus(err.message, true);
        }
    });

    renderEditor();
});
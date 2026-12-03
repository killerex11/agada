let siteData = { contacts: {}, services: [], portfolio: [], reviews: [], faq: [] };
let activeTab = 'services';

function showStatus(msg, isError = false) {
const el = document.getElementById('admin-status');
if (!el) return;
el.textContent = msg;
el.classList.remove('hidden');
el.style.borderColor = isError ? '#dc2626' : '#C8A98E';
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
box.innerHTML = `<div class="bg-beige-card p-6 rounded-3xl border border-powder/20 grid grid-cols-1 sm:grid-cols-2 gap-4">
${fields.map(([key, label]) => `
<label class="block text-xs font-semibold text-graphite/70">${label}
<input data-contact="${key}" value="${c[key] || ''}" class="mt-1 w-full px-4 py-2.5 rounded-xl bg-milk border border-powder/30 text-sm">
</label>
`).join('')}
</div>`;
box.querySelectorAll('[data-contact]').forEach(inp => {
inp.addEventListener('input', () => { siteData.contacts[inp.dataset.contact] = inp.value; });
});
return;
}

if (activeTab === 'services') {
box.innerHTML = siteData.services.map((s, idx) => `
<div class="bg-beige-card p-5 rounded-3xl border border-powder/20 space-y-3">
<div class="flex justify-between items-center gap-2">
<span class="text-xs font-bold text-powder uppercase">Услуга #${idx + 1}</span>
<button type="button" data-del-service="${idx}" class="text-xs text-red-500 hover:underline cursor-pointer">Удалить</button>
</div>
<div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
<input data-s="${idx}:category" value="${s.category || ''}" placeholder="Категория" class="px-3 py-2 rounded-xl bg-milk border border-powder/30 text-sm">
<input data-s="${idx}:title" value="${s.title || ''}" placeholder="Название" class="sm:col-span-2 px-3 py-2 rounded-xl bg-milk border border-powder/30 text-sm font-semibold">
<div class="grid grid-cols-2 gap-2">
<input data-s="${idx}:duration" value="${s.duration || ''}" placeholder="60 мин" class="px-3 py-2 rounded-xl bg-milk border border-powder/30 text-sm">
<input data-s="${idx}:price" value="${s.price || ''}" placeholder="4 500 ₽" class="px-3 py-2 rounded-xl bg-milk border border-powder/30 text-sm">
</div>
</div>
<textarea data-s="${idx}:description" rows="2" placeholder="Краткое описание" class="w-full px-3 py-2 rounded-xl bg-milk border border-powder/30 text-sm">${s.description || ''}</textarea>
<textarea data-s="${idx}:protocol" rows="2" placeholder="Протокол процедуры (в модалке)" class="w-full px-3 py-2 rounded-xl bg-milk border border-powder/30 text-xs">${s.protocol || ''}</textarea>
</div>
`).join('') + `<button type="button" id="add-service-btn" class="px-5 py-2.5 rounded-full border border-powder text-sm font-bold hover:bg-powder hover:text-white transition-all cursor-pointer">+ Добавить услугу</button>`;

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
        portfolio: { label: 'Работа', def: { beforeImg: 'assets/images/3.jpg', afterImg: 'assets/images/4.jpg', request: '', procedure: '', result: '' }, fields: [['beforeImg', 'Путь фото До'], ['afterImg', 'Путь фото После'], ['request', 'Запрос клиента'], ['procedure', 'Процедура'], ['result', 'Результат']] },
        reviews: { label: 'Отзыв', def: { name: '', procedure: '', text: '' }, fields: [['name', 'Имя клиента'], ['procedure', 'Процедура'], ['text', 'Текст отзыва']] },
        faq: { label: 'Вопрос', def: { question: '', answer: '' }, fields: [['question', 'Вопрос'], ['answer', 'Ответ']] }
    };
    const cfg = configs[activeTab];
    if (!cfg) return;
    const list = siteData[activeTab] || (siteData[activeTab] = []);
    box.innerHTML = list.map((item, idx) => `
        <div class="bg-beige-card p-5 rounded-3xl border border-powder/20 space-y-2.5">
            <div class="flex justify-between items-center">
                <span class="text-xs font-bold text-powder uppercase">${cfg.label} #${idx + 1}</span>
                <button type="button" data-del-item="${idx}" class="text-xs text-red-500 hover:underline cursor-pointer">Удалить</button>
            </div>
            ${cfg.fields.map(([k, ph]) => `<input data-item="${idx}:${k}" value="${(item[k] || '').replace(/"/g, '&quot;')}" placeholder="${ph}" class="w-full px-3 py-2 rounded-xl bg-milk border border-powder/30 text-sm">`).join('')}
        </div>
    `).join('') + `<button type="button" id="add-item-btn" class="px-5 py-2.5 rounded-full border border-powder text-sm font-bold hover:bg-powder hover:text-white transition-all cursor-pointer">+ Добавить (${cfg.label.toLowerCase()})</button>`;

    box.querySelectorAll('[data-item]').forEach(el => {
        el.addEventListener('input', () => { const [i, k] = el.dataset.item.split(':'); list[Number(i)][k] = el.value; });
    });
    box.querySelectorAll('[data-del-item]').forEach(btn => {
        btn.addEventListener('click', () => { list.splice(Number(btn.dataset.delItem), 1); renderEditor(); });
    });
    document.getElementById('add-item-btn')?.addEventListener('click', () => { list.push({ ...cfg.def }); renderEditor(); });
}

// Единый адаптер сохранения (сейчас GitHub API; при переезде на VPS заменить на fetch('/api/save'))
async function saveSiteData(data) {
    const owner = localStorage.getItem('gh-owner');
    const repo = localStorage.getItem('gh-repo');
    const token = localStorage.getItem('gh-token');
    if (!owner || !repo || !token) throw new Error('Укажите GitHub логин, репозиторий и токен в настройках публикации.');

    const apiUrl = 'https://api.github.com/repos/killerex11/agada/contents/data/site-data.json';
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
    const userName = localStorage.getItem('admin-user');
    if (userName) showStatus(`Добро пожаловать, ${userName}!`);
    try {
        const res = await fetch('data/site-data.json?v=' + Date.now());
        if (res.ok) siteData = await res.json();
    } catch (e) {
        showStatus('Не удалось загрузить data/site-data.json (откройте через Live Server или GitHub Pages).', true);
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
document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;

    const openAdminLogin = () => {
        document.getElementById('admin-login-modal')?.remove();
        const modal = document.createElement('div');
        modal.id = 'admin-login-modal';
        modal.className = 'fixed inset-0 z-50 bg-graphite/60 backdrop-blur-sm flex items-center justify-center p-4';

        const savedToken = localStorage.getItem('gh-token');
        const savedName = localStorage.getItem('admin-user');

        if (savedToken && savedName) {
            const displayName = savedName.charAt(0).toUpperCase() + savedName.slice(1);
            modal.innerHTML = `
                <div class="bg-milk text-graphite border border-powder/30 rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-xl text-center">
                    <div class="flex justify-end">
                        <button type="button" id="close-admin-login" class="text-graphite/60 hover:text-graphite text-2xl leading-none cursor-pointer">&times;</button>
                    </div>
                    <h3 class="font-heading text-2xl font-bold">Добро пожаловать, ${displayName}!</h3>
                    <p class="text-xs text-graphite/70">Вы уже авторизованы в системе</p>
                    <button type="button" id="go-admin-btn" class="w-full py-3 rounded-full bg-powder text-white font-bold text-sm hover:opacity-90 cursor-pointer">Войти в панель</button>
                    <button type="button" id="logout-admin-btn" class="w-full py-2.5 rounded-full border border-powder/40 text-xs font-medium hover:border-powder cursor-pointer">Выйти из аккаунта</button>
                </div>
            `;
            document.body.appendChild(modal);
            modal.querySelector('#close-admin-login').onclick = () => modal.remove();
            modal.querySelector('#go-admin-btn').onclick = () => {
                sessionStorage.setItem('admin_auth', '1');
                window.location.href = 'admin.html';
            };
            modal.querySelector('#logout-admin-btn').onclick = () => {
                localStorage.removeItem('gh-token');
                localStorage.removeItem('admin-user');
                sessionStorage.removeItem('admin_auth');
                openAdminLogin();
            };
            return;
        }

        modal.innerHTML = `
            <form id="admin-login-form" class="bg-milk text-graphite border border-powder/30 rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-xl">
                <div class="flex justify-between items-center">
                    <h3 class="font-heading text-2xl font-bold">Вход в панель</h3>
                    <button type="button" id="close-admin-login" class="text-graphite/60 hover:text-graphite text-2xl leading-none cursor-pointer">&times;</button>
                </div>
                <input id="admin-login-name" type="text" required placeholder="Имя пользователя" class="w-full px-4 py-3 rounded-xl bg-beige-card border border-powder/30 text-sm">
                <input id="admin-login-token" type="password" required placeholder="Пароль (API-ключ)" class="w-full px-4 py-3 rounded-xl bg-beige-card border border-powder/30 text-sm">
                <p id="admin-login-err" class="hidden text-xs text-red-500 font-medium">Неверный пароль</p>
                <button type="submit" id="admin-login-submit" class="w-full py-3 rounded-full bg-powder text-white font-bold text-sm hover:opacity-90 cursor-pointer">Войти</button>
            </form>
        `;
        document.body.appendChild(modal);
        modal.querySelector('#close-admin-login').onclick = () => modal.remove();
        modal.querySelector('#admin-login-form').onsubmit = async (e) => {
            e.preventDefault();
            const name = modal.querySelector('#admin-login-name').value.trim();
            const token = modal.querySelector('#admin-login-token').value.trim();
            const errEl = modal.querySelector('#admin-login-err');
            const submitBtn = modal.querySelector('#admin-login-submit');
            errEl.classList.add('hidden');
            submitBtn.textContent = 'Проверка...';
            try {
                const check = await fetch('https://api.' + 'github' + '.com/repos/killerex11/agada', { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' } });
                const repoData = check.ok ? await check.json() : null;
                if (!repoData || !repoData.permissions?.push) throw new Error('bad');
                localStorage.setItem('admin-user', name);
                localStorage.setItem('gh-token', token);
                sessionStorage.setItem('admin_auth', '1');
                window.location.href = 'admin.html';
            } catch {
                errEl.classList.remove('hidden');
                submitBtn.textContent = 'Войти';
            }
        };
    };

    let holdTimer = null;
    const startHold = () => { holdTimer = setTimeout(openAdminLogin, 1200); };
    const cancelHold = () => { if (holdTimer) clearTimeout(holdTimer); };

    btn.addEventListener('mousedown', startHold);
    btn.addEventListener('touchstart', startHold, { passive: true });
    btn.addEventListener('mouseup', cancelHold);
    btn.addEventListener('mouseleave', cancelHold);
    btn.addEventListener('touchend', cancelHold);
});

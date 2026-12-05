
Agada — Serverless CMS & Landing Engine

Легковесный лендинг-движок со встроенной админ-панелью без бэкенда и баз данных. Работает полностью на статике поверх GitHub Pages и GitHub REST API (все изменения контента и фото сохраняются напрямую в репозиторий).

Реализованные блоки и функционал


Публичная часть (index.html)

• Шапка и прелоадер: логотип/имя специалиста, навигация по разделам, переключатель светлой/тёмной темы (js/theme.js) и скрытая точка входа в админку.
• Первый экран (Hero): бейдж, главный заголовок, подзаголовок, кнопки целевого действия, главное фото и 3 карточки со статистикой.
• О специалисте (About): заголовок, описание, блок преимуществ/образования.
• Услуги и цены (Services): фильтрация по категориям, карточки услуг с ценой и длительностью, кнопка быстрого шеринга/копирования (js/services-details.js) и модальное окно с подробным протоколом процедуры и записью (js/service-modal.js).
• Интерактивный квиз-подборщик (js/quiz.js): 5-шаговый тест с фильтрацией по бюджету в первом шаге, ветвлением маршрутов, пробросом вопросов, досрочным выводом результата и авторасчётом стоимости курса процедур.
• Портфолио «До / После» (js/portfolio-slider.js + js/carousels.js): интерактивный ползунок сравнения фотографий внутри карусели с защитой от конфликта свайпов на телефонах.
• Отзывы и Частые вопросы (js/carousels.js + js/faq.js): карусель отзывов клиентов и аккордеон вопросов-ответов.
• Запись и контакты (Modal + Footer): единая форма записи с автоподстановкой выбранной услуги или программы из квиза и переходом в мессенджер.
• Виджет доступности (js/a11y-widget.js): плавающая кнопка с увеличением шрифта (А / А+ / А++), режимом повышенного контраста (html.high-contrast) и автосворачиванием при скролле.

Встроенная админ-панель (admin.html)

• Управление всеми текстами и SEO: редактирование <title>, <meta description>, заголовков, подзаголовков, бейджей и статистики всех секций из единого интерфейса.
• Редактор услуг, портфолио, отзывов и FAQ: добавление, редактирование, удаление карточек, перемещение услуг стрелками внутри категорий и автоматическая сортировка по цене.
• Встроенный WYSIWYG-кроппер фото в WebP (js/admin.js): обрезка и сжатие загружаемых картинок прямо в браузере через <canvas> перед отправкой в репозиторий + автоматическое удаление старых неиспользуемых файлов.
• Визуальный конструктор маршрутов квиза (js/admin-quiz.js): таблица-матрица всех веток с зелёной/красной подсветкой статусов, настройкой переходов (jump), досрочных финалов (result), комбо-услуг и поддержкой готовых отраслевых пресетов (js/quiz-preset-*.js).

Структура проекта
<svg class="dark " xmlns="http://www.w3.org/2000/svg" viewBox="0 0 697.65 644" width="697.65" height="644" id="ma89bc0__root" data-diagram-type="ascii">
  <style data-mercat-style="universal">.mercat text{font-family:'Google Sans',Roboto,Arial,sans-serif;fill:var(--m-text);dominant-baseline:central}.mercat .m-edge .m-path{fill:none;stroke:var(--m-line);stroke-width:1.5px}.mercat .m-note .m-label{fill:var(--m-note-text)}.mercat .t-label{font-size:13px;font-weight:500}</style>
  <style data-mercat-style="theme-light">#ma89bc0__root{--m-text:#1f1f1f;--m-line:#545454;--m-note-text:#1f1f1f}</style>
  <style data-mercat-style="theme-dark">#ma89bc0__root.dark{--m-text:#e3e3e3;--m-line:#bfbfbf;--m-note-text:#e3e3e3}</style>
  <style data-mercat-style="type">#ma89bc0__root .bus-line{fill:none;stroke:var(--m-line);stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round}#ma89bc0__root .annotation-text{fill:var(--m-text);font-size:13px;font-weight:500;white-space:pre}</style>
  <style data-mercat-style="diagram">#ma89bc0__root text{font-family:Google Sans Mono, Roboto Mono, monospace}</style>
  <g class="mercat mercat-ascii">
    <g class="m-edge" id="ma89bc0__edge__pt__a0__0" data-role="connector">
      <line x1="15" y1="25" x2="32" y2="25" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a2__0" data-role="connector">
      <line x1="15" y1="47" x2="32" y2="47" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a4__0" data-role="connector">
      <line x1="15" y1="69" x2="32" y2="69" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a6__0" data-role="connector">
      <line x1="15" y1="91" x2="32" y2="91" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a7__0" data-role="connector">
      <line x1="49" y1="113" x2="66" y2="113" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a9__0" data-role="connector">
      <line x1="49" y1="135" x2="66" y2="135" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a11__0" data-role="connector">
      <line x1="49" y1="157" x2="66" y2="157" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a13__0" data-role="connector">
      <line x1="15" y1="179" x2="32" y2="179" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a14__0" data-role="connector">
      <line x1="49" y1="201" x2="66" y2="201" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a16__0" data-role="connector">
      <line x1="49" y1="223" x2="66" y2="223" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a18__0" data-role="connector">
      <line x1="15" y1="245" x2="32" y2="245" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a20__0" data-role="connector">
      <line x1="15" y1="267" x2="32" y2="267" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a21__0" data-role="connector">
      <line x1="49" y1="289" x2="66" y2="289" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a23__0" data-role="connector">
      <line x1="49" y1="311" x2="66" y2="311" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a25__0" data-role="connector">
      <line x1="49" y1="333" x2="66" y2="333" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a27__0" data-role="connector">
      <line x1="49" y1="355" x2="66" y2="355" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a28__0" data-role="connector">
      <line x1="49" y1="377" x2="66" y2="377" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a30__0" data-role="connector">
      <line x1="49" y1="399" x2="66" y2="399" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a32__0" data-role="connector">
      <line x1="49" y1="421" x2="66" y2="421" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a34__0" data-role="connector">
      <line x1="49" y1="443" x2="66" y2="443" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a36__0" data-role="connector">
      <line x1="49" y1="465" x2="66" y2="465" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a38__0" data-role="connector">
      <line x1="49" y1="487" x2="66" y2="487" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a40__0" data-role="connector">
      <line x1="49" y1="509" x2="66" y2="509" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a42__0" data-role="connector">
      <line x1="49" y1="531" x2="66" y2="531" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a44__0" data-role="connector">
      <line x1="49" y1="553" x2="66" y2="553" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a46__0" data-role="connector">
      <line x1="49" y1="575" x2="66" y2="575" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a48__0" data-role="connector">
      <line x1="49" y1="597" x2="66" y2="597" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__a50__0" data-role="connector">
      <line x1="49" y1="619" x2="66" y2="619" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__pt__0" data-role="connector">
      <line x1="15" y1="25" x2="15" y2="267" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__pt__1" data-role="connector">
      <line x1="49" y1="113" x2="49" y2="157" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__pt__2" data-role="connector">
      <line x1="49" y1="201" x2="49" y2="223" class="m-path bus-line"/>
    </g>
    <g class="m-edge" id="ma89bc0__edge__pt__pt__3" data-role="connector">
      <line x1="49" y1="289" x2="49" y2="619" class="m-path bus-line"/>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a0" data-role="annotation">
      <text x="44.75" y="25" class="m-label t-label annotation-text" text-anchor="start">index.html</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a1" data-role="annotation">
      <text x="308.25" y="25" class="m-label t-label annotation-text" text-anchor="start"># Главная страница сайта</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a2" data-role="annotation">
      <text x="44.75" y="47" class="m-label t-label annotation-text" text-anchor="start">admin.html</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a3" data-role="annotation">
      <text x="308.25" y="47" class="m-label t-label annotation-text" text-anchor="start"># Панель управления контентом</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a4" data-role="annotation">
      <text x="44.75" y="69" class="m-label t-label annotation-text" text-anchor="start">AGENTS.md</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a5" data-role="annotation">
      <text x="308.25" y="69" class="m-label t-label annotation-text" text-anchor="start"># Правила и ограничения для локальных LLM</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a6" data-role="annotation">
      <text x="44.75" y="91" class="m-label t-label annotation-text" text-anchor="start">css/</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a7" data-role="annotation">
      <text x="78.75" y="113" class="m-label t-label annotation-text" text-anchor="start">tailwind.min.css</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a8" data-role="annotation">
      <text x="308.25" y="113" class="m-label t-label annotation-text" text-anchor="start"># Локальная сборка Tailwind CSS (без CDN)</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a9" data-role="annotation">
      <text x="78.75" y="135" class="m-label t-label annotation-text" text-anchor="start">custom.css</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a10" data-role="annotation">
      <text x="308.25" y="135" class="m-label t-label annotation-text" text-anchor="start"># Кастомные стили, темы, контраст, анимации</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a11" data-role="annotation">
      <text x="78.75" y="157" class="m-label t-label annotation-text" text-anchor="start">admin.css</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a12" data-role="annotation">
      <text x="308.25" y="157" class="m-label t-label annotation-text" text-anchor="start"># Стили админ-панели</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a13" data-role="annotation">
      <text x="44.75" y="179" class="m-label t-label annotation-text" text-anchor="start">data/</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a14" data-role="annotation">
      <text x="78.75" y="201" class="m-label t-label annotation-text" text-anchor="start">site-data.json</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a15" data-role="annotation">
      <text x="308.25" y="201" class="m-label t-label annotation-text" text-anchor="start"># Единая база контента, квиза и словаря</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a16" data-role="annotation">
      <text x="78.75" y="223" class="m-label t-label annotation-text" text-anchor="start">services.json</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a17" data-role="annotation">
      <text x="308.25" y="223" class="m-label t-label annotation-text" text-anchor="start"># Резервные / справочные данные услуг</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a18" data-role="annotation">
      <text x="44.75" y="245" class="m-label t-label annotation-text" text-anchor="start">images/</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a19" data-role="annotation">
      <text x="308.25" y="245" class="m-label t-label annotation-text" text-anchor="start"># Оптимизированные изображения (.webp)</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a20" data-role="annotation">
      <text x="44.75" y="267" class="m-label t-label annotation-text" text-anchor="start">js/</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a21" data-role="annotation">
      <text x="78.75" y="289" class="m-label t-label annotation-text" text-anchor="start">theme.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a22" data-role="annotation">
      <text x="308.25" y="289" class="m-label t-label annotation-text" text-anchor="start"># Инициализация светлой/тёмной темы без мерцания</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a23" data-role="annotation">
      <text x="78.75" y="311" class="m-label t-label annotation-text" text-anchor="start">site-loader.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a24" data-role="annotation">
      <text x="308.25" y="311" class="m-label t-label annotation-text" text-anchor="start"># Загрузка и отрисовка данных из site-data.json</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a25" data-role="annotation">
      <text x="78.75" y="333" class="m-label t-label annotation-text" text-anchor="start">quiz.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a26" data-role="annotation">
      <text x="308.25" y="333" class="m-label t-label annotation-text" text-anchor="start"># Клиентский движок квиза</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a27" data-role="annotation">
      <text x="78.75" y="355" class="m-label t-label annotation-text" text-anchor="start">quiz-preset-cosmetology.js # Пресет маршрутов квиза для косметологии</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a28" data-role="annotation">
      <text x="78.75" y="377" class="m-label t-label annotation-text" text-anchor="start">portfolio-slider.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a29" data-role="annotation">
      <text x="308.25" y="377" class="m-label t-label annotation-text" text-anchor="start"># Слайдер сравнения фото «До / После»</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a30" data-role="annotation">
      <text x="78.75" y="399" class="m-label t-label annotation-text" text-anchor="start">carousels.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a31" data-role="annotation">
      <text x="308.25" y="399" class="m-label t-label annotation-text" text-anchor="start"># Карусели отзывов и работ</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a32" data-role="annotation">
      <text x="78.75" y="421" class="m-label t-label annotation-text" text-anchor="start">services-details.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a33" data-role="annotation">
      <text x="308.25" y="421" class="m-label t-label annotation-text" text-anchor="start"># Карточки услуг и кнопка копирования</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a34" data-role="annotation">
      <text x="78.75" y="443" class="m-label t-label annotation-text" text-anchor="start">service-modal.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a35" data-role="annotation">
      <text x="308.25" y="443" class="m-label t-label annotation-text" text-anchor="start"># Модальное окно подробностей услуги</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a36" data-role="annotation">
      <text x="78.75" y="465" class="m-label t-label annotation-text" text-anchor="start">faq.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a37" data-role="annotation">
      <text x="308.25" y="465" class="m-label t-label annotation-text" text-anchor="start"># Аккордеон FAQ</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a38" data-role="annotation">
      <text x="78.75" y="487" class="m-label t-label annotation-text" text-anchor="start">a11y-widget.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a39" data-role="annotation">
      <text x="308.25" y="487" class="m-label t-label annotation-text" text-anchor="start"># Виджет доступности для слабовидящих</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a40" data-role="annotation">
      <text x="78.75" y="509" class="m-label t-label annotation-text" text-anchor="start">progressive-images.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a41" data-role="annotation">
      <text x="308.25" y="509" class="m-label t-label annotation-text" text-anchor="start"># Плавная загрузка изображений</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a42" data-role="annotation">
      <text x="78.75" y="531" class="m-label t-label annotation-text" text-anchor="start">animations.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a43" data-role="annotation">
      <text x="308.25" y="531" class="m-label t-label annotation-text" text-anchor="start"># Анимации появления блоков при скролле</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a44" data-role="annotation">
      <text x="78.75" y="553" class="m-label t-label annotation-text" text-anchor="start">main.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a45" data-role="annotation">
      <text x="308.25" y="553" class="m-label t-label annotation-text" text-anchor="start"># Навигация, модалки и общие обработчики</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a46" data-role="annotation">
      <text x="78.75" y="575" class="m-label t-label annotation-text" text-anchor="start">admin-auth.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a47" data-role="annotation">
      <text x="308.25" y="575" class="m-label t-label annotation-text" text-anchor="start"># Скрытый вход в админку</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a48" data-role="annotation">
      <text x="78.75" y="597" class="m-label t-label annotation-text" text-anchor="start">admin-quiz.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a49" data-role="annotation">
      <text x="308.25" y="597" class="m-label t-label annotation-text" text-anchor="start"># Визуальный конструктор квиза в админке</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a50" data-role="annotation">
      <text x="78.75" y="619" class="m-label t-label annotation-text" text-anchor="start">admin.js</text>
    </g>
    <g class="m-node m-note" id="ma89bc0__note__a51" data-role="annotation">
      <text x="308.25" y="619" class="m-label t-label annotation-text" text-anchor="start"># Ядро админ-панели и работа с GitHub API</text>
    </g>
  </g>
</svg>




Инструкция по использованию админ-панели (простыми словами)

Никаких программ устанавливать не нужно — всё работает прямо в браузере с телефона или компьютера.

Шаг 1. Как зайти в админку

1. Откройте ваш сайт в браузере.
2. Найдите в правом верхнем углу кнопку переключения темы (значок солнца или луны).
3. Нажмите на неё и удерживайте палец (или кнопку мыши) 1.5 секунды, пока не появится окно входа.
4. Введите имя (любое, для красоты) и вставьте ваш секретный ключ доступа (токен), который вам выдал разработчик. Нажмите «Войти».
	• Примечание: браузер запомнит вход, каждый раз вводить ключ заново не придётся.

Шаг 2. Как менять тексты и цены

1. Внутри админки выберите нужный раздел (например, «Услуги», «Обо мне», «Контакты» или «Вопросы и ответы»).
2. Просто нажмите на нужный текст или цифру цены и исправьте как в обычном текстовом редакторе.
3. Чтобы поменять услуги местами, нажимайте стрелки вверх/вниз на карточке услуги.

Шаг 3. Как загрузить или заменить фотографию

1. Нажмите кнопку «Выбрать фото» (или «Заменить фото») в нужной карточке.
2. Выберите картинку из галереи телефона или с компьютера.
3. Откроется окно обрезки: подвиньте фото пальцем/мышкой и отрегулируйте масштаб ползунком так, чтобы всё выглядело красиво в рамке.
4. Нажмите «Применить» — сайт сам сожмёт фото в лёгкий формат и удалит старую картинку, чтобы не засорять память.

Шаг 4. Как сохранить изменения на сайт (САМОЕ ВАЖНОЕ)

Пока вы редактируете поля, изменения видны только вам. Чтобы они появились у всех посетителей сайта:
1. Нажмите большую кнопку «Сохранить на сайт» (вверху или внизу экрана).
2. Дождитесь надписи «Сохранено!».
3. Подождите 1–2 минуты — за это время сервер автоматически обновит страницы. После этого просто обновите вкладку с вашим сайтом, и все правки появятся.

Что делать, если что-то пошло не так

• Если вы случайно удалили текст или передумали сохранять правки — просто обновите страницу браузера до нажатия кнопки «Сохранить на сайт», и всё вернётся как было.
<img width="698" height="644" alt="diagram" src="https://github.com/user-attachments/assets/947b5ebe-19f8-4ab2-9855-700b1870b941" />

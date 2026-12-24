# KSU Aesthetics

Авторский учебный концепт сайта вымышленной клиники эстетической косметологии в Киеве. Не предоставляет медицинских услуг.

## Запуск

1. Распаковать архив и открыть папку в VS Code.
2. Открыть `index.html` через расширение **Live Server** (правой кнопкой → Open with Live Server).
3. Для GitHub Pages: загрузить содержимое папки в корень репозитория, затем Settings → Pages → Deploy from a branch → main → / (root).

Node.js, npm, сборка, Bootstrap, React и сторонние JS-библиотеки не нужны. Для стабильного localStorage используйте Live Server или GitHub Pages (а не file://).

## Структура

- `index.html` — главная.
- `services.html` и 11 отдельных HTML-страниц процедур.
- `prices.html`, `about.html`, `team.html`, `gallery.html`, `blog.html`, `contacts.html`.
- `booking.html`, `account.html` — запись, перенос и отмена.
- `assets/style.css` — стили и адаптивные media queries.
- `assets/data.js` — массивы процедур и специалистов, словарь переводов.
- `assets/script.js` — DOM, обработчики событий, фильтрация, галерея, демо-запись и localStorage.
- `assets/images/` — локальные фотографии.

В демонстрационной форме следует использовать вымышленные контактные данные. Записи сохраняются в одном браузере. Это не настоящая авторизация, не сервер, нет синхронизации между устройствами, реальной оплаты, подтверждения клиникой или админ-панели. Примерные слоты 10:00–17:30, понедельник–суббота, по времени Киева. Занятые и прошедшие слоты недоступны в этом браузере.

## Цены

Демонстрационные округлённые USD-цены. При проектировании использованы опубликованные киевские прайсы как ориентиры; это не точная конвертация и не коммерческое предложение.
- https://avicennamed.com.ua/price/
- https://a-esthetic.com.ua/botulinoterapiia/
- https://family-clinic.com.ua/prajs/
- https://nuovoskin.clinic/tsiny
- https://www.galatska.com.ua/posluga/konturna-plastyka/
- https://aura-clinic.com/ua/ceni/
- https://perlyna.beauty/

## Фотографии

Стоковые изображения Pexels; они не изображают пациентов или результаты процедур KSU Aesthetics. Профили специалистов вымышлены.
- hero.jpg — https://www.pexels.com/photo/6567969/
- lips.jpg — https://www.pexels.com/photo/7290083/
- chin.jpg — https://www.pexels.com/photo/3762756/
- cheek.jpg — https://www.pexels.com/photo/32017036/
- jaw.jpg — https://www.pexels.com/photo/5588065/
- nose.jpg — https://www.pexels.com/photo/7290081/
- botox.jpg — https://www.pexels.com/photo/9775218/
- lipolytic.jpg — https://www.pexels.com/photo/9774777/
- bio.jpg — https://www.pexels.com/photo/6417954/
- meso.jpg — https://www.pexels.com/photo/4586753/
- care.jpg — https://www.pexels.com/photo/7446659/
- studio.jpg — https://www.pexels.com/photo/3985332/
- routine.jpg — https://www.pexels.com/photo/7446658/

Pexels: https://www.pexels.com/license/  
Manrope и Playfair Display (SIL Open Font License), локальные WOFF2 из Fontsource. Лицензии в assets/fonts/.

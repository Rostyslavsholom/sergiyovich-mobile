# Аудит вебпроєкту

Перевірено 2026-12-08. Джерело: [Rostyslavsholom/Sergiyovitch](https://github.com/Rostyslavsholom/Sergiyovitch), `main`, commit [`a34b1b974b820fd4777e7f7677261445fcc9e1d8`](https://github.com/Rostyslavsholom/Sergiyovitch/commit/a34b1b974b820fd4777e7f7677261445fcc9e1d8). Read-only clone; вебфайли, конфігурацію хостингу та production не змінювали. Збірку й тести вебпроєкту в цьому спринті не запускали: це аудит коду, метаданих і публічних GET-відповідей.

## Перевірені факти

| Область | Фактичний стан | Підстава у перевіреному commit |
| --- | --- | --- |
| Стек | Astro `7.4.14`, MDX, TypeScript, Node `>=24.16.0 <25` | `package.json`, lockfile, `astro.config.mjs` |
| Статті | 62 канонічні Markdown-файли: 60 published, 2 draft; усі 62 ID та slug унікальні | `src/content/articles/`, [інвентаризація](docs/evidence/site-inventory.json) |
| Collections | `glob` із `src/content/articles/**/*.{md,mdx}`; спільна strict-схема | `src/content.config.ts`, `src/lib/content-schema.ts` |
| Категорії | science 11, technology 12, human 10, transport 9, everyday 8, history 9, culture 1 published | Схема, `src/data/topics.ts`, інвентаризація |
| Метадані | stableId, slug, title, description, category, tags, coverImage/Alt/Width/Height, дати, status, factCheckStatus, editorApproved, sourceReferences, assetCredits | `src/lib/content-schema.ts`; author вже optional |
| Публікація | Для published схема вимагає editorApproved, verified, дату, джерела, розміри обкладинки та approved image credits | `src/lib/content-schema.ts` |
| Видимість | Production показує published; demo та спеціальні draft доступні лише в окремому preview-режимі | `src/lib/content-visibility.ts`, `scripts/astro.mjs` |
| Ілюстрації | Опубліковані ресурси у `public/media/articles/{stableId}/`; WebP різних розмірів та SVG; походження в assetCredits/images.json | `content-inbox/`, `public/media/articles/`, імпортер |
| Тіло статті | У всіх 62 файлах є HTML-вставки; зокрема figure, списки-схеми, картинки. Це не готовий нативний mobile body | Прямий перегляд файлів, `ocean-blue.md`, інвентаризація |
| Добірки | 5 редакційних колекцій зі списками slug, не навчальні маршрути з цілями та перевіркою | `src/data/collections.ts` |
| Пошук і закладки | Pagefind після build; історія й закладки локальні у браузері | `scripts/index-search.mjs`, `src/lib/discovery.ts`, `src/scripts/discovery.ts` |
| Рейтинг | Node HTTP + SQLite; `/api/ratings` і `/api/health`, cookie/CSRF/Origin | `server/app.mjs`, `server/ratings-store.mjs`, `RATINGS.md` |
| Mobile Content API | `/api/v1/*` у коді не знайдено; GET `/api/v1/manifest.json` на публічному домені повернув 404 | `src/pages/`, `server/app.mjs`, [журнал GET](docs/evidence/source-checks.json) |
| Редакційний імпорт | check/apply, явний вибір пакета, збереження ID; 60 активних пакетів і архів редакцій | `scripts/content-import.mjs`, `EDITORIAL.md` |
| Регулярна автоматична редакція | Є скрипти підготовки й контрольований імпорт; підтвердженого щоденного автоматичного випуску немає | `EDITORIAL.md`, `PROJECT_STATUS.md`, `.github/workflows/ci.yml` |
| CI | npm ci, tests, check, demo/build, verify-build, content-pipeline; це перевірки, не deployment | `.github/workflows/ci.yml` |

## Production: що підтверджено, а що ні

[Публічна головна](https://assured-coral-deer-16.hostingersite.com/) і [health](https://assured-coral-deer-16.hostingersite.com/api/health) відповіли HTTP 200. Health повідомляє `status=ok`, `articles=60`, `storage=sqlite`. Записів, тестових голосів або змін серверної конфігурації не робили.

`DEPLOYMENT.md` і `PROJECT_STATUS.md` описують Hostinger Node 24, `build:hosting`, `server/start.cjs`, `main` та auto-deployment. Усередині цих документів залишилися старі абзаци про ще не підключений runtime й попередні релізи. Реальний health підтверджує працюючий Node/SQLite API, але не UUID останньої збірки, стан резервування, налаштування auto-deployment чи SHA production. Доступ до Hostinger для такого аудиту не використовували. Старі звіти про проходження тестів — історичні докази, не новий результат цього Sprint 0.

## Наслідки для мобільної інтеграції

1. Використовувати `stableId` як `Article.id`; slug залишити змінною адресною метаданою. Не використовувати Astro collection entry ID замість канонічного ID.
2. Розширити канонічне редакційне сховище окремими learning-sidecar файлами, а не копіювати тексти у mobile repository.
3. Додати build-time exporter: strict allowlist → нативні блоки → версійований immutable release. Заборонити виконання MDX, HTML/JS і довільних SVG із мережі в клієнті.
4. Права на зображення позначені схваленими для поточного випуску; можливість повторного використання в мобільному продукті потрібно окремо звірити. Прапорець не замінює ліцензію.
5. Поточні колекції можна використати як редакційні підказки, але не оголошувати готовими уроками або маршрутами.
6. Не підключати mobile до рейтингової БД, приватних inbox, GitHub API чи механізму пожертв сайту.

## Прогалини до Sprint 2

- Погодити публічний стабільний origin API та право mobile reuse.
- Затвердити схему нативних блоків; інвентаризувати HTML-патерни та явно відхиляти непідтримувані.
- Підготувати й окремо погодити уроки/питання, зв'язки джерел і версії.
- Перевірити заголовки cache/CORS, atomic deployment і збереження старих releases на Hostinger у staging.
- З'ясувати частоту контентного поповнення: 60 історій по 3 нові на день — лише 20 днів без повторів, а не необмежений запас.

Зміни для exporter та learning collections тут тільки спроєктовані; їх не внесено у вебрепозиторій.

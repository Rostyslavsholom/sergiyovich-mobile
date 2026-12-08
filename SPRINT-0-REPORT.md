# Sprint 0 — пакет для затвердження

**Підготовлено 2026-12-08; після цього власник затвердив концепцію й MVP відповіддю «погоджую».** Поточний стан — [Sprint 1](SPRINT-1-REPORT.md). Решта документа зберігає результати початкового дослідження.

## Рекомендація

Безкоштовний українськомовний нативний застосунок на React Native/Expo. Три історії та шість запитань за замовчуванням, 5–15 хвилин на сесію, пояснення відповідей, окреме повторення, локальний прогрес. П'ять розділів: Сьогодні, Цікаве, Ігри, Знання, Прогрес. Без обов'язкової реєстрації, платежів, рекламних SDK, платних життів чи штрафів за пропуск дня.

Стартові маршрути: **Прихована інженерія** та **Як працює твій мозок**. Beta content proposal: 12 уроків і щонайменше 36 запитань, із людським фактчеком. Це лише близько чотирьох днів нових добірок; для публічного запуску потрібні більший запас і стабільний редакційний процес.

## Результати за всіма 14 пунктами завдання

| № | Результат | Де переглянути |
| --- | --- | --- |
| 1 | Аудит наявного вебпроєкту | [WEB-AUDIT.md](WEB-AUDIT.md): commit, 60 published + 2 draft, реальні метадані, API/deployment gaps |
| 2 | Дослідження конкурентів | [MARKET-RESEARCH.md](MARKET-RESEARCH.md), [матриця](COMPETITOR-MATRIX.md): 13 продуктів, ціни, мови, відгуки, обмеження |
| 3 | Продуктова концепція | [PRODUCT.md](PRODUCT.md): аудиторія, потреба, цінність і гіпотези |
| 4 | Рекомендований MVP | [PRODUCT.md](PRODUCT.md): Must/Should/Later, acceptance criteria |
| 5 | User flow | [USER-JOURNEYS.md](USER-JOURNEYS.md): схема, сценарії та крайові стани |
| 6 | Перелік екранів | [USER-JOURNEYS.md](USER-JOURNEYS.md): повний реєстр маршрутів і states |
| 7 | Архітектура | [ARCHITECTURE.md](ARCHITECTURE.md): SDK matrix, модулі, SQLite, atomic sync |
| 8 | Інтеграція із сайтом | [CONTENT-API.md](CONTENT-API.md): canonical source, exporter, release JSON endpoints |
| 9 | Модель даних | [CONTENT-API.md](CONTENT-API.md), [spec/content-model.d.ts](spec/content-model.d.ts): дев'ять основних сутностей та допоміжні типи |
| 10 | Редакційна автоматизація | [EDITORIAL-PIPELINE.md](EDITORIAL-PIPELINE.md): draft→factcheck→approval→export, без автопублікації |
| 11 | Roadmap | [ROADMAP.md](ROADMAP.md): Sprint 0–5, залежності, gates, оцінка днів |
| 12 | Технічні ризики | [ROADMAP.md](ROADMAP.md): ризик, вплив, mitigation та етап; edge cases у learning engine |
| 13 | Акаунти та витрати | [ROADMAP.md](ROADMAP.md): Expo Free, Apple $99/рік, Google $25 одноразово, праця/пристрої окремо |
| 14 | Дизайн | [DESIGN.md](DESIGN.md), [HTML-концепція](docs/design-concept.html), [PNG](docs/design-concept.png): шість макетів, dark/light |

Додатково: [LEARNING-ENGINE.md](LEARNING-ENGINE.md), [PRIVACY.md](PRIVACY.md), [ANALYTICS.md](ANALYTICS.md), [AGENTS.md](AGENTS.md), [SOURCES.md](SOURCES.md).

## Що встановлено фактично

- Вебрепозиторій доступний, перевірений commit `a34b1b974b820fd4777e7f7677261445fcc9e1d8`. У статей є stableId, strict schema та редакційні flags; є Node/SQLite рейтинг, але mobile Content API відсутній.
- Публічні GET головної й health дали HTTP 200; manifest v1 — 404. Production SHA і конфігурацію Hostinger не встановлювали через адміністративний доступ.
- Expo stable `58.1.1`; шаблон SDK використовує RN `0.88.1`, React `19.3.0`, TS `~6.0.3`. Це публічна compatibility matrix, не вже перевірений native build.
- Є 101 запис перевірки HTTP-джерел: 100 успішних і один очікуваний 404 manifest; окремо машинозчитувані store/technology/article snapshots.
- Проведено desk research listings/сайтів/відгуків. Застосунки конкурентів не встановлювали; exact onboarding, Android pricing та незалежні downloads/revenue не підтверджені.

## Виконані перевірки цього пакета

JSON evidence читається стандартним parser; внутрішні файлові посилання перевірені; готовий HTML-концепт відрендерено headless Chromium та переглянуто як PNG. Шість екранів, усі п'ять image elements завантажені, у перевіреному desktop contact sheet немає перекриття основного контенту нижньою навігацією/межею телефона; [знімок перевірки](docs/evidence/design-check.json).

Це не device QA, accessibility certification або тестування застосунку: runnable app ще немає. Вебcheckout після аудиту без змін. Не запускали web deployment, не створювали голосів/акаунтів/платежів і не змінювали production.

## Потрібне рішення власника

Затвердити або скоригувати MVP, візуальний напрям, основну аудиторію та два стартові маршрути. Відкриті питання: mobile reuse rights, стабільний API origin, відповідальний за щоденну редакцію, launch content reserve й доступні тестові пристрої.

Це передбачена завданням зупинка: **«Після виконання Sprint 0 зупинись для затвердження концепції та дизайну»**. Наступний дозволений крок після такого рішення — Sprint 1; production/API/платежі/публікація не запускаються автоматично.

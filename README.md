# Сергійович знає — мобільний застосунок

**Продовження 13 грудня 2026:** [навчальний цикл](docs/learning-cycle/README.md) у `codex/learning-cycle`: три мінілабораторії загалом, візуальна й текстова вправа уваги та локальне інтервальне пригадування зі збереженням старого прогресу.

**Оновлення 13 грудня 2026:** власник затвердив **A «Піксельний атлас»** для 13–17 років і дорослих. [Реалізований редизайн](docs/pixel-atlas/README.md): обсерваторія, карта трьох світів, ліхтарик, коротке/поглиблене читання та дослід зі світлом. [Окреме ТЗ для сайту](website-handoff/WEBSITE-REDESIGN-TZ.md) і готові активи — для передачі в інший чат. Гілка: `codex/pixel-atlas`.

**MVP і дизайн затверджені 8 грудня 2026 року. Sprint 1: інтерактивний Expo-прототип готовий до перевірки; перший пристрій — Android.** [Звіт Sprint 1](SPRINT-1-REPORT.md) · [Як перевірити на Android](ANDROID-TESTING.md).

«Дізнавайся щось нове про світ щодня». Окремий українськомовний продукт для інтерактивного мікронавчання на iOS та Android: короткі історії, запитання з поясненнями, маршрути та особистий прогрес. Перша версія пропонується безкоштовною, без обов'язкової реєстрації.

У гілці `codex/learning-cycle` є застосунок: 5 вкладок, onboarding, 4 формати запитань, пояснення, локальний прогрес, закладки та дві теми. Локальні навчальні приклади позначені як демонстраційні. Реальний Content API, повні маршрути та редакційний beta-пакет — наступні етапи. [Візуальна концепція Sprint 0](docs/design-concept.html) збережена як історичний макет.

## Запуск прототипу

Node.js 24, npm; для телефона — Expo Go з підтримкою SDK 58.

```sh
npm ci
npm start
```

Для Android див. [покрокову інструкцію](ANDROID-TESTING.md). Native-код підготовлено на React Native; browser preview — React Native Web. Браузер не підтверджує поведінку реальної Android SQLite/Back/TalkBack.

```sh
npm run typecheck
npm test
npm run format:check
npx expo install --check
npx expo-doctor
npm run export:web
npm run preview:web
```

UI-перевірки після web export: `npx playwright install chromium`, потім `npm run test:ui`. Для системного Chromium можна задати `PLAYWRIGHT_CHROMIUM_PATH`. Порт preview — 3000; E2E використовує окремий 3901. Жодна команда не публікує застосунок у магазині.

Повний стислий звіт за 14 пунктами завдання: [SPRINT-0-REPORT.md](SPRINT-0-REPORT.md).

## Як розглянути результат

1. [Продукт і рекомендований MVP](PRODUCT.md).
2. [Дизайн, палітра та макети](DESIGN.md), [контактний аркуш](docs/design-concept.png).
3. [User journeys і всі екрани](USER-JOURNEYS.md).
4. [Roadmap, витрати, ризики та рішення для затвердження](ROADMAP.md).

## Документація Sprint 0

| Результат | Документ |
| --- | --- |
| Аудит фактичного вебпроєкту, 60 published + 2 draft | [WEB-AUDIT.md](WEB-AUDIT.md) |
| Дослідження 13 конкурентів і межі перевірки | [MARKET-RESEARCH.md](MARKET-RESEARCH.md) |
| Порівняння можливостей, цін та відгуків | [COMPETITOR-MATRIX.md](COMPETITOR-MATRIX.md) |
| Продуктова концепція й обсяг MVP | [PRODUCT.md](PRODUCT.md) |
| Навігація, user flow, перелік екранів | [USER-JOURNEYS.md](USER-JOURNEYS.md) |
| Minimal Liquid Glass, доступність, концепт | [DESIGN.md](DESIGN.md) |
| Стек, модулі, офлайн, ADR | [ARCHITECTURE.md](ARCHITECTURE.md) |
| API, джерело контенту, модель даних | [CONTENT-API.md](CONTENT-API.md), [типи специфікації](spec/content-model.d.ts) |
| Сесії, оцінювання, XP, повторення, маршрути | [LEARNING-ENGINE.md](LEARNING-ENGINE.md) |
| Редакційна автоматизація | [EDITORIAL-PIPELINE.md](EDITORIAL-PIPELINE.md) |
| Дані, вікова аудиторія та політики платежів | [PRIVACY.md](PRIVACY.md) |
| Події, метрики та обмеження локальної аналітики | [ANALYTICS.md](ANALYTICS.md) |
| Спринти, залежності, ризики, акаунти та бюджет | [ROADMAP.md](ROADMAP.md) |
| Джерела й машинозчитувані знімки | [SOURCES.md](SOURCES.md), [evidence](docs/evidence/source-checks.json) |
| Інструкції для наступної роботи | [AGENTS.md](AGENTS.md) |

## Головні висновки

Сайт уже має канонічний контент і стабільні `stableId`. Вебрепозиторій перевірено на commit `a34b1b974b820fd4777e7f7677261445fcc9e1d8`. Публічний health endpoint відповів і повідомив 60 статей; це не доводить, що на сервері розгорнутий саме цей commit. Content API v1, мобільні уроки та редакційне погодження запитань ще потрібно створити окремим погодженим етапом.

Рекомендація: 3 короткі історії та 6 запитань на день за замовчуванням; 4 формати завдань; окреме повторення; локальна SQLite; п'ять розділів. Повний контент сайту не слід просто перенести у стрічку.

Production-сайт не змінено. Платні сервіси не активовано. Мобільний прототип реалізовано; магазинного релізу немає.

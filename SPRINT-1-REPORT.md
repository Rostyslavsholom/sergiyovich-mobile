# Sprint 1 — інтерактивний прототип

2026-12-08: власник відповів «погоджую» на MVP/дизайн і обрав Android для першої перевірки. Реалізація підготовлена в `codex/sprint-1-prototype`. **Прототип готовий до розгляду; нативний device test ще очікує виконання на телефоні.**

## Що працює

- React Native + Expo SDK 58 + Expo Router, п'ять основних вкладок.
- Onboarding із необов'язковими інтересами; 4 локальні демоуроки, 8 запитань; щоденна добірка з 3 уроків/6 запитань.
- Multiple choice, true/false, numeric guess з UA decimal parsing та inclusive range, image identification із текстовою альтернативою.
- Пояснення правильної/неправильної відповіді й skip; без штрафу, життів і блокування.
- Продовження сесії після restart; незавершена сесія не замінюється іншим уроком непомітно.
- Реальні локальні XP/рівень/дні; unique awards не дублюються при повторному tap/replay. У прогресі немає вигаданих цифр.
- Каталог, категорії, пошук, стаття, bookmarks, демо двох маршрутів, дострокове тренування, solo «Правда чи міф», досягнення.
- Settings, dark/light/system, явне двокрокове очищення, privacy, звіт контенту через системний share без автонадсилання.
- Manrope/Inter як локальні font assets, SVG-схема, Reanimated progress із reduce-motion; Android solid surfaces, iOS blur із reduce-transparency fallback.
- Native persistence — Expo SQLite KV store; web — localStorage adapter. Відсутні storage permissions, акаунти, платні API, ads/analytics SDK.

## Межі прототипу

Learning fixtures — окремо позначені короткі приклади для UX, не нова canonical база вебстатей і не редакційно затверджений mobile release. Немає Content API sync, versioned bundle migrations, повного interval-review engine, фінальних перевірок маршрутів, 12 beta lessons чи cloud sync. Ці частини залишаються за roadmap Sprint 2/3.

Типи fixture спрощені для прототипу; вони не видаються за runtime-реалізацію всього API-контракту Sprint 0. Повний текст вебстатей не дубльовано. Використано наявні approved web illustrations лише в рамках затвердженої демонстраційної концепції; mobile release rights gate залишається перед shipping. Шрифти мають [Inter OFL](licenses/Inter-OFL.txt) і [Manrope OFL](licenses/Manrope-OFL.txt).

## Виконані перевірки

| Перевірка | Результат |
| --- | --- |
| TypeScript | `npm run typecheck` — успішно |
| Domain/state tests | 12/12: number parsing/bounds, stable IDs, duplicate XP, double submit, serialized resume, game isolation, corrupted records, levels |
| Expo dependency alignment | `npx expo install --check` — dependencies up to date |
| Expo Doctor | 20/20 після використання налаштованого network proxy Node |
| Web export | Успішно; локальні images і 4 потрібні font faces, без підвантаження всіх шрифтових накреслень |
| Android JS/Hermes export | Успішно; це **не APK і не native-device запуск** |
| Browser E2E | 3/3: daily 4 formats + reload/replay; bookmarks/search/theme/game/reset; 320/390/430 px overflow check |
| Візуальний перегляд | Переглянуто [Today dark](docs/sprint-1/today-dark.png) і [Discover light](docs/sprint-1/discover-light.png) |

Під час QA виправлено передачу checked state для web accessibility, автоматичний вибір image alternative в браузері та розміщення головної CTA над floating tabs на стандартному 390×844 viewport. Урок/запитання/пояснення відкриваються з початку прокрутки кожного нового кроку.

Реальний Android, TalkBack, системний Back, native SQLite write/restart та масштабований системний шрифт ще не перевірено. Не називаємо браузерні тести нативними. Інструкція: [ANDROID-TESTING.md](ANDROID-TESTING.md).

## Доступ

Браузерний варіант можна переглянути через owner-authenticated Cloud HTTP preview на порту 3000, доки середовище активне; актуальне посилання — у чаті. Preview не є App Store/Google Play публікацією.

Для Expo Go стандартний signed tunnel у цьому середовищі вимагає власний Expo login; fallback ngrok завершився timeout. Працюючий native QR не обіцяно. Підготовлено відтворюваний LAN-запуск із гілки та сценарій перевірки на Android. Платні акаунти не створювали.

Production-сайт і вебрепозиторій не змінено. Наступний крок — перевірка на телефоні та правки UX; exporter/production інтеграцію не розпочато.

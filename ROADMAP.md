# Roadmap, ризики, акаунти та витрати

**Стан 2026-12-13:** напрям A затверджений і реалізований. [Навчальний цикл](docs/learning-cycle/README.md) додає дві нові лабораторії та локальне повторення до демопрототипу. Це частина запланованої навчальної логіки Sprint 3, виконана до інтеграції даних; не закриває gates Sprint 2 або перевірку на реальному Android. [Наступний етап](docs/learning-cycle/NEXT-CONTENT-STAGE.md) — погоджений контент, API та надійний offline snapshot. Дозвіл власника продовжувати mobile не змінює production сайту в іншому чаті.

2026-12-08. Власник затвердив MVP/дизайн і перехід до Sprint 1 2026-12-08. [Звіт прототипу](SPRINT-1-REPORT.md); перевірка реального Android ще очікує виконання. Наступні етапи нижче — план, без дозволу на production зміни чи витрати. Оцінки не є обіцянкою строку чи кошторисом підрядника.

## Спринти та критерії переходу

| Етап | Обсяг | Готовність / gate | Оцінка інженерних днів |
| --- | --- | --- | ---: |
| Sprint 0 | Аудит, 13 конкурентів, концепція, потоки, схема API/даних, дизайн і ризики | Документи й контактний аркуш; **стоп для рішення власника** | Поточний пакет |
| Sprint 1 | Детальні макети й перший Expo Go prototype на fixture content | Погоджені MVP/design; 4 question formats на реальних iOS/Android, accessibility baseline | 5–8 |
| Sprint 2 | Погоджений exporter у web branch, immutable release, native blocks, SQLite/cache | Немає draft leakage; offline cold start, migration, atomic update й pinned session перевірені | 8–12 |
| Sprint 3 | Daily selection, review, XP/achievements, 2 paths, solo game, progress | Немає повторних awards/втрати прогресу; QA навчальних цілей і всіх питань | 12–18 |
| Sprint 4 | Закрита beta, device/OS/accessibility/network matrix, виправлення | Нуль відомих data-loss/blocking defects; privacy audit; результати pilot, рішення go/no-go | 7–10 |
| Sprint 5 | Store assets, forms, signed builds, review/submit | Окремий дозвіл на акаунти/витрати/публікацію; policy recheck; support/privacy ready | 3–5 + зовнішній review |

Разом після погодження: **35–53 інженерні робочі дні**, приблизно 7–11 тижнів для одного досвідченого RN-розробника за повної зайнятості. Календарний план із погодженнями/редакцією/резервом: орієнтовно 9–13+ тижнів. Припущення: дизайнер та редактор доступні паралельно, без cloud sync/платежів/family/нових ігор. Якщо одна людина виконує всі ролі або HTML export виявиться складнішим, строк довший.

Контент — окремий ресурс: орієнтовно 6–18 редакційних днів для 12 уроків, 36+ питань і перевірки медіа; це попередня оцінка 0,5–1,5 дня/тему, яку треба уточнити pilot із 3 тем. Подальші 42 launch lessons і регулярне поповнення не входять автоматично в цей малий beta-пакет.

Для нових personal Play accounts, створених після 2023-11-13, офіційне правило на дату перевірки: closed test **мінімум 12 opted-in testers безперервно 14 днів**, потім application for production access. Час залучення тестерів/review не стискається інженерною оцінкою. Перевірити тип і дату фактичного акаунта до календарного плану.

## Послідовність залежностей

Затвердження MVP/design → spike Expo/renderer → контракт exporter і пілот 3 тем → 12 beta lessons → offline/data-loss QA → learning mechanics → beta → поповнення launch library, privacy і store readiness → окремий дозвіл на submit. Web exporter потребує нового дозволу на зміну вебрепозиторію; дозвіл на mobile docs його не замінює. Для staging можна підготувати гілку, але production не змінювати в цьому спринті.

## Реєстр ризиків

| Ризик | Ймовірність / вплив | Як зменшити / перевірити | Відповідальний етап |
| --- | --- | --- | --- |
| HTML/MDX не переноситься в native без втрати змісту | Висока / високий | AST inventory, 3 різні pilot articles, reject unknown blocks | Architect + Sprint 1/2 |
| Не вистачає нових готових уроків | Висока / високий | 12 beta ≈4 дні; launch target 42 ≈14 днів; редакційна спроможність і honest empty state | Product/editor |
| Змішані revisions/часткове оновлення | Середня / високий | Immutable release, hash validation, SQL pointer commit, retained assets | Sprint 2 |
| Втрата прогресу або duplicate XP | Середня / високий | Separate content/progress, migrations, unique ledger key, crash recovery cases | Sprint 2/3 |
| Неточні питання/схеми | Середня / високий | Окреме питання approval, sources, distractor review, image factcheck, correction policy | Editor |
| Web hosting не зберігає старі release URLs | Середня / високий | Перевірити deployment retention, включати retained bundles; staging test | Sprint 2 |
| Mobile reuse rights не покривають актив | Невідома / високий | Rights inventory, явний mobile approval до binary | Editor/owner |
| Expo Go/нові пакети несумісні на телефоні | Середня / середній | SDK matrix, doctor, real device spike, development build якщо потрібен native config | Sprint 1 |
| Glass performance/контраст | Середня / середній | Opaque fallback, large-text QA, low-end Android, composited contrast | Designer/Sprint 1/4 |
| Вікові/privacy/store декларації неточні | Середня / високий | Фактична audience/content inventory, SDK/network audit, policy recheck | Sprint 4/5 |
| Немає достовірних global retention даних | Висока / середній | Volunteer pilot; окреме рішення про telemetry, не вигадувати dashboard | Product |
| Втрата телефона/перевстановлення стирає local progress | Висока для окремого випадку / середній | Чесний опис; portable export/cloud sync дослідити пізніше | Product/Sprint 4 |
| Stale offline content після correction | Неминуча межа / середній | Tombstones при sync, last-updated info, emergency correction procedure | Sprint 2/editor |
| Контрольний аудит сайту відстає від production | Середня / середній | Повторити SHA/source audit перед exporter; health не доводить production commit | Sprint 2 |

## Акаунти, обладнання та зовнішні витрати

Перевірені тарифи — 2026-12-08; податки/конвертація/доступність за регіоном можуть відрізнятися. **Жодного нового акаунта, платного тарифу чи платежу не створено.**

| Потреба | Коли | Орієнтир | Коментар |
| --- | --- | --- | --- |
| GitHub | Уже є | Для цього репозиторію додаткові витрати не потрібні | Використовувати наявний account; Actions quotas не безмежні |
| Expo account + Expo Go | Sprint 1 | Free tier | Окремий paid plan не потрібен для першого prototype |
| EAS Build/Submit | Development/beta/store | Free на дату перевірки: 15 Android + 15 iOS builds/month, low-priority queue | Не гарантувати чергу/безліміт; overage не активувати |
| EAS Starter (не потрібний зараз) | Лише якщо quota заважає і є погодження | $19/month + usage; $45 build credit | Не оформлювати автоматично |
| Apple Developer Program | Підписаний iOS beta/TestFlight/App Store | $99/рік; регіональна ціна може відрізнятися | Не потрібний для першого Expo Go preview; owner enrollment/2FA |
| Google Play Console | Play beta/публікація | $25 одноразово | Identity/device verification, можлива вимога 12/14 |
| Hostinger/site content origin | Sprint 2 | Наявний тариф, додаткова ціна невідома | Перевірити storage/traffic/retained releases без зміни тарифу |
| iPhone та Android | Sprint 1/4 | Наявні пристрої або окрема погоджена закупівля | Emulator не замінює реальні accessibility/performance checks |
| Mac/Xcode | Локальний iOS native build за потреби | Наявний Mac або окремі витрати | EAS cloud build зменшує потребу у власному Mac, не замінює device QA |
| Дизайн/редакція/QA | Протягом етапів | Людино-дні вище, ставки не задані | Не змішувати безплатний software tier із нульовою вартістю продукту |
| Paid API/CMS/analytics | Не потрібні у запропонованому MVP | $0 нових підписок | Якщо вимоги зміняться — новий вибір/погодження |

Базові store fees першого року за стандартними USD-тарифами: **$124 = $99 + $25**, без податків, праці, обладнання й можливого hosting overage. Наступний рік Apple — $99 за незмінного тарифу. У Sprint 0 витрати на такі покупки не здійснювали. Це не повний бюджет розробки.

Publisher choice важливий: індивідуальний Apple account показує legal name видавця; організаційний enrollment має окремі перевірки. Не створювати account від випадкового технічного імені. Приватні дані й платіжні форми власник заповнює без додавання в Git.

Офіційні джерела: [Expo pricing](https://expo.dev/pricing), [Apple enrollment](https://developer.apple.com/programs/enroll/), [Google registration](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en), [Google testing](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en).

## Майбутня монетизація

MVP безплатний. Після перевірки користі дослідити готовність платити за додаткові тематичні маршрути, premium бібліотеку/аудіо або добровільну підтримку. Спершу прозорий user research без списань; потім unit economics (редакційна собівартість, store fees, retention, refunds). Не прогнозувати revenue із download claims конкурентів. Перед реалізацією — storefront policy matrix у [PRIVACY.md](PRIVACY.md).

## Рішення для затвердження

| Рішення | Пропозиція | Стан |
| --- | --- | --- |
| Продукт | Українське коротке навчання для дорослих і 16+ як гіпотеза | Затверджено 2026-12-08 |
| MVP | 5 вкладок, 4 types, 3 історії/6 питань, review, offline, local progress; без login/payment | Затверджено 2026-12-08 |
| Контент beta | 12 lessons/36+ Q, 2 маршрути; окремий план launch library | Затверджено 2026-12-08 |
| Перші маршрути | Прихована інженерія; Як працює твій мозок | Затверджено 2026-12-08 |
| Дизайн | [Minimal Liquid Glass concept](docs/design-concept.html), 2 теми, opaque fallback | Затверджено 2026-12-08 |
| Архітектура | Expo SDK 58 + SQLite + версійований public JSON | Затверджено 2026-12-08 |
| Наступний крок | Sprint 1 після явного затвердження; зміни веба/API окремо погодити до реалізації | Sprint 1 підготовлено, device test очікується |

Sprint 0 завершується на цьому gate. Повноцінна розробка, зміни production, нові платні сервіси й публікація не дозволені цим планом.

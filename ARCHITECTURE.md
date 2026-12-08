# Технічна архітектура

Статус: проєктне рішення Sprint 0, не реалізація. Перевірено 2026-12-08; [знімок версій](docs/evidence/technology-snapshot.json), [джерела](SOURCES.md).

## Рекомендований стек і сумісність

| Компонент | Перевірений стан | Рішення для першого прототипу |
| --- | --- | --- |
| Expo | npm latest `58.1.1`, canary `59.0.0-…` | SDK 58, stable, без canary |
| React Native | npm latest `0.88.2`; Expo bundled/template `0.88.1` | `0.88.1` за матрицею SDK, не незалежний latest |
| React | Expo bundled/template `19.3.0` | `19.3.0` |
| Expo Router | bundled `~58.0.34` | File-based routing і stable stack/tabs, без experimental API |
| Expo SQLite | bundled `~58.0.18`, included in Expo Go | Персистентний SQL для content/progress |
| Reanimated / Worklets | bundled `4.7.1` / `0.13.0` | Плавні короткі transitions, Hermes; reduce motion |
| react-native-svg | bundled `15.16.0`, included in Expo Go | Локальні перевірені схеми; не довільний remote SVG |
| expo-blur | bundled `~58.0.6` | Необов'язкове оздоблення; opaque fallback |
| TypeScript | npm latest `7.0.2`; Expo template devDependency `~6.0.3` | Почати з template `~6.0.3`; TS 7 оцінити окремо, не змішувати автоматично |
| Node | Expo engine `^22.13.0 || ^24.3.0 || ^26.0.0 || >=27.0.0` | Node 24 LTS; у середовищі аудиту `24.22.3` |
| Build/Submit | EAS має free tier | Без покупки тарифу; free limits перевіряти перед запуском |

Це сумісна **опублікована матриця**, а не підтверджений результат компіляції. У Sprint 1 створити чистий проєкт із актуального шаблону SDK 58, виконати `npx expo install` для native packages, зафіксувати lockfile, перевірити `npx expo install --check` та `npx expo-doctor`, потім запустити на двох реальних платформах. Не виконували ці команди у Sprint 0.

Expo Go підходить для базового прототипу Router/SQLite/Reanimated/SVG; це підтверджує документація пакетів. Перевірити сумісний Expo Go на конкретному телефоні до демонстрації: changelog SDK 58 містить історичне зауваження про відкладений вихід store build. SQLCipher/custom native build flags і store integrations потребують development build; у MVP їх не плануємо. Версії мінімальних ОС і target SDK остаточно визначити за SDK 58 build configuration та правилами магазинів у Sprint 1/5, не вигадувати діапазон підтримки зараз.

## Контури системи

```mermaid
flowchart LR
  A[Вебрепозиторій: статті + learning sidecars] --> B[Редактор і фактчек]
  B --> C[Build exporter: allowlist, schema, hashes]
  C --> D[Публічні immutable JSON releases + media]
  D --> E[Mobile sync: download, validate, stage]
  E --> F[(SQLite: content, sessions, progress)]
  G[Вбудований погоджений seed] --> F
  F --> H[Навчальний рушій]
  H --> I[Нативні екрани Expo Router]
  I --> H
  H --> F
  F --> J[Локальний кеш ілюстрацій]
```

Mobile repository не має GitHub credentials. Усі відповіді та правильні варіанти публічні: клієнтське оцінювання призначене для навчання, не захищеного іспиту.

## Модулі та відповідальність

| Модуль | Відповідальність | Не робить |
| --- | --- | --- |
| `app/` | Tabs, stacks, deep links, safe exit | Не визначає правильність відповіді |
| `features/onboarding` | Інтереси, ціль сесії, перший старт | Не збирає дату народження |
| `features/learning` | Представлення блоків і 4 форматів | Не виконує HTML/MDX |
| `domain/learning` | Чисті функції selection/scoring/review/XP | Не fetch і не рендерить |
| `data/content` | Маніфест, validation, staged releases | Не переписує progress |
| `data/storage` | SQLite repositories і migrations | Не викликає UI callbacks у транзакції |
| `data/media` | Hash-адресований кеш, eviction | Не видаляє pinned session assets |
| `features/progress` | Локальні агрегати | Не показує рейтинги інших людей |
| `design-system` | Tokens, glass/solid surfaces, controls | Не містить доменної логіки |

Структура запропонована, директорій app/domain ще немає. React context для services/settings і локальні screen hooks достатні; Redux, GraphQL, backend auth, Firebase чи платний API у MVP не потрібні. Runtime JSON validation обов'язкова: TypeScript declaration сама не перевіряє мережеві дані. Вибір конкретної validator library — Sprint 1 після перевірки розміру та RN-сумісності.

## SQLite і файли

Одна локальна SQLite database, логічно розділені таблиці:

- `content_releases`, `articles`, `lessons`, `questions`, `categories`, `learning_paths`: ключі `(release_id, stable_id, content_version)`; активний release окремим pointer.
- `daily_sessions`, `session_steps`, `attempts`, `lesson_completions`, `review_schedule`, `achievements`, `bookmarks`, `settings`.
- `xp_ledger`: unique `award_key`; агрегат XP — сума ledger, не довільне mutable число.
- `media_assets`: hash, локальний шлях, bytes, state; bytes зображень — у файловому сховищі, не BLOB у SQLite.
- `local_events`: мінімальний локальний журнал за [ANALYTICS.md](ANALYTICS.md).

Параметризовані SQL statements, foreign keys, транзакції; розглянути WAL на реальних пристроях. Schema migrations нумеруються через `PRAGMA user_version`, виконуються до читання UI, мають recovery/backup для незворотних змін. Збій migration не повинен тихо створювати порожній прогрес. SQLite тут не шифрована окремим ключем: покладаємося на sandbox/захист ОС, не називаємо її зашифрованим сховищем.

Content tables можна відновити з публічного API; progress tables не очищати при sync. Видалення offline media — окрема дія від повного reset. На iOS/Android перевірити OS backup rules: content cache виключити, а cloud backup прогресу не обіцяти й не залишати неусвідомлено активним. Повна deletion діє локально; копії ОС контролюються налаштуваннями пристрою.

## Синхронізація та офлайн

1. При старті одразу показати SQLite/seed. Refresh при foreground і після повернення мережі; background execution не гарантується мобільною ОС.
2. Отримати mutable manifest з revalidation. Timeout/retry із backoff та jitter; одна sync-операція одночасно; ручне «Повторити». HTTP cache/ETag — оптимізація, не умова правильності.
3. Перевірити schema/API compatibility й manifest limits; завантажити release у staging, не в active tables. Відхилити unknown required block/question type, broken FK/duplicate IDs, invalid answer range та недозволені asset URL.
4. Перевірити SHA-256, розміри й повноту required assets. Hash захищає від змішаного/пошкодженого пакета, не від скомпрометованого origin: довіра базується на HTTPS і контролі публікації.
5. Однією транзакцією позначити release активним. Завантаження файлів — до SQL commit; при crash залишаються orphan staging files для garbage collection, старий active придатний.
6. Поточні сесії й review attempts зберігають pinned revision. Retain попередній release, доки він потрібен сесії; не читати «останнє» питання посеред тесту.
7. Progress зі stable IDs переживає release update. Retired content зберігає історію, але не пропонується як новий. Tombstone/revocation обробляється після успішного sync; offline-клієнт не може миттєво знати про відкликання.

Початкові обмеження для spike, які треба заміряти: manifest ≤256 KiB; сумарний JSON release ≤10 MiB; один asset ≤5 MiB; auto-cache ≤50 MiB, user-managed cache до 150 MiB. При перевищенні не стирати active cache/progress, показати причину й дозволити ручне завантаження. Обов'язковий image question не запускається без image bytes; немає підміни питання іншим типом.

Пошук у MVP локальний по title/description/tags з нормалізацією українських апострофів і регістру. 60–кількасот статей не потребують окремого пошукового сервера. FTS5 — опція після перевірки native support, не залежність першого прототипу; Pagefind web index не переносимо в RN.

## ADR — головні рішення

| Рішення | Чому | Альтернатива / наслідок |
| --- | --- | --- |
| RN + Expo | Спільна продуктова логіка й нативний інтерфейс | Native Swift/Kotlin дорожче підтримувати двома реалізаціями |
| SQLite | Транзакції, міграції, зв'язки attempts/content | KV лише для дрібних settings; складно гарантувати атомарність сесії |
| Статичні release JSON | Працює з фактичною Astro-бібліотекою, без нового paid backend | Live CMS/API можливий при масштабуванні |
| Нативні блоки | Контроль доступності, offline і security | HTML/WebView не відповідає продукту й потребує іншого renderer |
| Локальна персоналізація | Без акаунта та серверного профілю | Немає cloud sync і server-level retention metrics |
| Seed bundle | Перша користь офлайн | Оновлюється з binary; це збірочний артефакт, не другий master article store |
| Без OTA на старті | Спочатку перевірити store/native lifecycle | Контент оновлюється JSON; код — через перевірений app release |

## Перевірки під час реалізації

Unit — numeric boundaries/locale, answer ID, selection без повторів, review dates, idempotent XP. Integration — kill/restart у staging і commit, міграція з попередньої схеми, low disk, network timeout, revoked/removed material, sessions pinned to old release. Device — Expo Go prototype, далі development/release build, VoiceOver/TalkBack, large text, reduce motion/transparency, theme, hardware Back, keyboard та airplane mode. Перевіряти 320–430 dp і landscape/resize, бо сучасний iOS може змінювати розмір вікна. Performance budget визначити за виміряним baseline, не обіцяти неперевірених fps/часів старту.

# Контентний API та модель даних

Пропозиція Sprint 0. Endpoints **ще не створені**; чинний `/api/v1/manifest.json` повертає 404. Чинний API рейтингу — окремий сервіс, не джерело mobile content.

## Єдине джерело істини

Залишити canonical Article у вебрепозиторії `src/content/articles/`. Запропоноване розширення: `src/content/learning/{articleStableId}/lesson.json` і `questions.json`, `src/content/learning-paths/*.json`, `src/content/achievements/*.json`. Це пов'язані редакційні сутності, не незалежна база статей. Додати окремі collection schemas/validators після погодження; поточна article schema `.strict()` не дозволяє просто дописати довільні learning fields у frontmatter.

Публікація сайту та mobile content мають спільний source commit, але окремі readiness gates: стаття може бути published без готового уроку. Наявність нового контенту не має самостійно запускати непогоджений production deployment.

## Endpoints

`{origin}` — майбутній погоджений публічний HTTPS origin; поки не зашивати тимчасовий домен у застосунок. `{release}` — незмінний release ID з content hash.

| Endpoint | Призначення |
| --- | --- |
| `/api/v1/manifest.json` | Mutable pointer: schema/API version, active release, resource hashes/sizes, tombstones |
| `/api/v1/releases/{release}/articles.json` | Індекс статей: id, version, slug, title, description, categoryId, tags, cover; детальний resource descriptor |
| `/api/v1/releases/{release}/articles/{id}.json` | Нативні блоки повної статті, assets, джерела, редакційне погодження |
| `/api/v1/releases/{release}/lessons.json` | Короткі уроки; endpoint додано до початкового ТЗ, бо Article і Lesson різні |
| `/api/v1/releases/{release}/categories.json` | Категорії зі стабільними ID |
| `/api/v1/releases/{release}/questions.json` | 4 типи питань з відповідями, поясненнями та джерелами |
| `/api/v1/releases/{release}/learning-paths.json` | Упорядковані уроки, checkpoints, final |
| `/api/v1/releases/{release}/daily.json` | Загальні правила та редакційний priority pool, **не персональна добірка** |
| `/api/v1/releases/{release}/achievements.json` | Локально оцінювані declarative правила досягнень |

`articles.json` — масив summary records + URL/hash/bytes кожного detail. Descriptor `manifest.resources.articles` хешує сам індекс, а не всю бібліотеку. Клієнт перевіряє кожен detail за descriptor з індексу. У manifest `itemCount` — кількість сутностей, для `daily` — 1. Формат інших resources: `{apiVersion:1,schemaVersion:1,releaseId,items:[...]}`; daily має `items:[DailyPolicy]`.

Короткі невірсійовані `/api/v1/articles.json`, `/categories.json` тощо можливі лише як aliases для ручного перегляду. Застосунок **не** змішує їх із release URLs: він завжди проходить через manifest. Необхідні ресурси й медіа публікуються до переключення manifest. Якщо Hostinger deployment замінює весь dist, build має включати retained immutable releases або їх зберігання треба погодити окремо; це не можна вважати автоматично вирішеним.

## Версії та кеш

- `apiVersion`: шлях/велика версія контракту; несумісні зміни → `/api/v2/`.
- `schemaVersion`: формат payload у межах API; непідтримувана required schema → залишити старий кеш і запропонувати оновлення app.
- `releaseId`: immutable snapshot узгоджених зв'язків; source commit + hash без приватних даних.
- `contentVersion`: hash редакції сутності; `id` при редагуванні не змінюється.
- `assessmentVersion`: зміна правильності/сенсу питання; технічна зміна caption не зобов'язує обнулювати recall history.
- `algorithmVersion`: добірка та review policy; активна сесія не змінює алгоритм посеред проходження.

Manifest: `Cache-Control: no-cache`, ETag або Last-Modified за можливості сервера. Immutable JSON/media: `public, max-age=31536000, immutable`, content-type JSON/відповідний image. Native HTTP не залежить від browser CORS; web preview, якщо знадобиться, потребує явної перевірки CORS. `GET` без cookie/auth, HTTPS; HTTP 404/410 не перетворювати на порожній успішний каталог. При 5xx/timeout — старий кеш; при 304 — попередній body. Підтримку заголовків у реальному Hostinger server треба додати й перевірити окремо.

## Модель даних

Повний нормативний draft: [spec/content-model.d.ts](spec/content-model.d.ts). Це declaration для обговорення, не runtime schema або готовий SDK.

| Сутність | Ключ і зв'язки | Що зберігає |
| --- | --- | --- |
| Article | `id = stableId`, `contentVersion`, categoryId | Нативні блоки, approved assets, джерела, published/updated dates; автора не вимагає |
| Lesson | Власний stable id; pinned `article{id,contentVersion}` | Цілі, difficulty, орієнтовний час, короткі блоки, question IDs, власне погодження |
| Question | Власний stable id; pinned article/lesson, assessmentVersion | Discriminated union 4 типів, правильна відповідь, explanation, sourceIds |
| LearningPath | Stable id/version; впорядковані ContentRef уроків | Опис, складність, цілі, checkpoints, finalAssessment |
| Category | Стабільний website category slug як id | Українська назва, опис, локальний iconKey, порядок |
| DailySession | Локальний UUID, localDate/timezone, releaseId | Вибрані pinned уроки/питання, порядок, cursor, attempts, статус і дати |
| UserProgress | Локальний random id, schemaVersion | Читання, bookmarks, completed lessons/path progress, XP ledger, days, awards/settings |
| ReviewSchedule | `(questionId, assessmentVersion)` | Стадія, dueLocalDate, lapses, active/suspended/retired |
| Achievement | Stable id/version + локальний award | Назва, опис, icon, allowlisted rule; не виконуваний код |

Додаткові Asset/Source/Attempt/Manifest/DailyPolicy — частини контракту, а не окремі облікові записи. У декларації навмисно немає email, справжнього імені, дати народження та author.

## Нормативні інваріанти

1. У межах release кожен ID сутності унікальний. Усі FK, ContentRef, sourceId і assetId розв'язуються на точну версію. Question.lesson має містити те саме article ref, що й Question.article. Видалені сутності не залишають dangling references.
2. Для Article допускається тільки `published + editorApproved + verified + джерела + права`. Урок і кожне питання мають **окремі** approvedAt/fact-check gates; flags статті не успадковуються як дозвіл.
3. MCQ/image — 2–4 варіанти, рівно одна правильна відповідь, options IDs унікальні. True/false — boolean. Numeric — скінченні `min ≤ reference ≤ max`, явна unit, decimalPlaces 0–6; діапазон включно. `NaN`, Infinity, порожній prompt/explanation і невідомий type відхиляються.
4. Image question потребує approved asset і погодженого альтернативного не-візуального питання. Alt не повинен видавати правильну відповідь; для навчальних зображень поза тестом alt має бути повним.
5. Explanation є для правильного, неправильного та skip шляху. SourceReferences містять публічні HTTPS URL і перевірену дату; клієнт не fetch-ить їх автоматично.
6. Block renderer підтримує явний allowlist; немає raw HTML, JS, MDX components, remote scripts чи remote executable SVG. Local `diagramId` має дозволену схему data та textAlternative. Невідома required схема відхиляє release, не показується частково.
7. Нативні image assets — WebP/PNG/JPEG. Наявні SVG статей конвертувати у перевірений растровий ресурс або у відомий локальний diagram component. Не підмінювати якісну схему реальними вимірюваннями.
8. URL медіа/JSON лише з погоджених origins; перевіряти redirects, mime, bytes та SHA-256. Жодних private GitHub, inbox paths, локальних filesystem paths чи secrets.
9. Path не має циклів/повторних уроків; checkpoint/final питають лише вивчені цілі. Path progress обчислюється по IDs і pinned version, не відсотком позиції в останньому масиві.
10. Стабільний ID не перепризначати іншому змісту. Major rewrite потребує revision policy. Відкликання доступне через tombstones; historical XP не стирається, але помилкове питання виключається з нової accuracy/review після sync.

## Перетворення вебконтенту

Поточні файли містять Markdown плюс HTML/figure/custom class diagrams. Майбутній exporter працює на AST, а не регулярних виразах для очищення HTML. Mapping: prose → paragraph/heading/list, approved figure/img → asset/image, custom explainer → registered diagram або редакційно погоджені native blocks. Непідтримуваний вузол блокує mobile export конкретного матеріалу; CI не повинен тихо викидати зміст. Web release при цьому може бути окремо готовим, якщо так погоджено редактором.

Наявний `src/lib/content-visibility.ts` орієнтований на web published visibility. Mobile exporter повторно перевіряє strict schema та approvals, запускається тільки в production export mode й ніколи не використовує DEMO_MODE чи localPreview. Тести мають спеціально підкладати draft/demo і перевіряти їх відсутність у JSON та asset manifest.

## Приклад зв'язку

`Article.id = article-ocean-blue` → `Lesson.id = lesson-ocean-blue` → `Question.id = question-ocean-blue-absorption`. Reference article version має точно відповідати схваленій редакції. Це приклад ID з існуючої теми, не готовий опублікований урок. Створення фактичного короткого тексту й питань — наступний редакційний етап.

## Оновлення та відкликання

Поточна сесія читає свій release; новий активується для наступних сесій. Для виправлення, що впливає на правильність, increment assessmentVersion, suspend стару review schedule, створити нову після вивчення виправлення. Завершення стабільного lesson ID та XP зберегти. Для правового/небезпечного відкликання після sync заблокувати матеріал у поточній сесії, запропонувати інший або чесне завершення без втраченого прогресу. На повністю офлайн-пристрої миттєве відкликання технічно неможливе.

Питання й відповіді відкриті в JSON. API не має обіцяти захист від cheating або бути основою змагань/сертифікації без іншої архітектури.

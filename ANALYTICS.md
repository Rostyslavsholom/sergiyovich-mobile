# Аналітика та вимірювання

Пропозиція Sprint 0. **У MVP немає стороннього SDK чи автоматичного відправлення аналітики.** Локальний прогрес і добровільні beta-дослідження можуть перевірити базові гіпотези, але не дають достовірних глобальних DAU/retention.

## Контракт подій

Спільні поля: eventId (UUID), name, occurredAt (UTC), localDate/timezone, appVersion, schemaVersion, contentReleaseId. Локальний sessionId потрібний лише для пов'язаних навчальних кроків. Не додавати email, рекламні ID, вільний текст пошуку/звіту, IP у payload чи raw numeric/option answers до аналітики. Відповіді для learning engine зберігаються окремо локально.

| Подія | Точний тригер | Мінімальні властивості / dedup |
| --- | --- | --- |
| `onboarding_complete` | Завершення/явний пропуск із переходом на Today | skippedInterests, targetMinutes; один event на local onboarding revision |
| `lesson_started` | Перший показ контенту нового attempt | lessonId/version, entry=today/path/discover; один на attempt |
| `lesson_completed` | Успішний commit completion | lessonId/version, durationActiveSec, answeredCount/skippedCount; completion ID |
| `question_answered` | Підтверджений non-skip attempt | questionId, assessmentVersion, type, correct, source; unique attempt ID |
| `daily_session_completed` | Commit усіх steps | sessionId, lessonsCount, questionsCount, reduced, activeDurationSec; один на session |
| `learning_path_started` | Перша свідома дія «Почати маршрут» | pathId/version; один на path enrollment |
| `learning_path_completed` | Усі уроки + final ≥70% | pathId/version, finalScore; один на pinned path completion |
| `article_saved` | Перехід bookmark false→true | articleId; кожне свідоме додавання, не rerender |
| `article_read` | Користувач натиснув «Прочитано» в кінці | articleId/version; один на revision, не прирівнювати open до read |
| `review_completed` | Завершення вибраного review set | reviewSessionId, nonSkipCount, correctCount; один на set |

Додаткові службові локальні події `app_opened`, `app_foregrounded`, `session_paused` потрібні для майбутніх retention/duration визначень; у UI не показуються. Skip не надсилає `question_answered`, але рахується в session summary. Усі durable learning events записуються транзакційно разом із відповідною зміною стану, UI повторно не генерує їх після crash.

## Метрики й формули

| Метрика | Визначення | Обмеження |
| --- | --- | --- |
| Activation Rate | Install/onboarding cohort, який завершив перший lesson у перші 24h / усі first opens cohort | Спочатку немає server install denominator; у pilot брати лише відомих учасників |
| D1/D7/D30 retention | Частка first-open cohort з активним днем рівно на local day 1/7/30 | Не «повернувся будь-коли до дня N»; звітувати лише зрілі cohorts |
| DAU | Унікальні installs із ≥1 meaningful action за календарний день | Без server telemetry глобальна величина невідома |
| WAU/MAU | Унікальні active installs за останні 7/30 календарних днів | Не сума DAU; перевстановлення без account може подвоїти install |
| Завершення уроків | Unique first stable lesson completions окремо від total attempts | Оновлення версії не є новим уроком |
| Тривалість | Сума foreground learning intervals, pause у background; idle >60s виключається після останньої дії | Не різниця wall-clock початок/кінець; звітувати median/p75 |
| Точність | Correct / усі submitted non-skip answers | Окремо first attempt, review, game/final; не змішувати типи |
| Частота повернень | Кількість distinct meaningful learning days на install за 7/30 днів | Локально лише індивідуальна статистика |
| Daily completion | Completed sessions / started sessions | Окремо reduced і full добірки |

Meaningful action = завершений урок, submitted answer/review або явно позначена прочитана стаття. Саме відкриття app не робить active learner, але «return app-open retention» можна показувати окремою чітко названою метрикою. «Дні навчання» в продукті мають вужче визначення з [LEARNING-ENGINE.md](LEARNING-ENGINE.md): завершений урок або non-skip due review.

Для точності не враховувати invalidated/revoked questions у нових агрегатах після correction; історичний XP зберігається. Показувати знаменник: «7 із 10», а не 100% за одну відповідь без контексту. Нуль відповідей → «Ще немає даних», не 0% знань.

## Як вимірювати першу beta без SDK

Набрати добровільну дорослу pilot-групу, отримати згоду на дослідження, вести відомий знаменник учасників і дати старту. Локальний summary можна показати на екрані або вручну передати через явний preview/export; автонадсилання відсутнє. Якщо pilot передає файли, визначити отримувача й строк видалення до збору, не просити всю SQLite. Публікувати лише агреговані висновки з кількістю учасників, датами, OS, запасом контенту й методологією.

При майбутньому telemetry етапі окремо погодити purpose/legal basis/consent, privacy notices, provider/DPA, retention, deletion, offline outbox і dedup server-side. Дані consenting subset не представляти як точний retention усіх installs. Можливість вимкнути upload і видалити чергу — обов'язкова. Тільки після цього можлива загальна панель DAU/WAU/MAU.

## Рішення за результатами

Слабка activation → перевірити ясність першого уроку та onboarding; виходи на numeric → usability/units; висока completion при слабкому delayed recall → якість цілей/питань; падіння D7 після вичерпання контенту → редакційна місткість, не обов'язково проблема мотивації. Не оптимізувати кількість taps, час у застосунку чи XP ціною корисності та спокійного завершення.

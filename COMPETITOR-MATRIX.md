# Конкурентна матриця

Перевірено 2026-12-08. Метод, обмеження й розбір — [MARKET-RESEARCH.md](MARKET-RESEARCH.md). Джерела кожного рядка ідентифіковані ключем продукту в [store snapshot](docs/evidence/store-snapshot.json) та [SOURCES.md](SOURCES.md). «Заявлено» не означає, що ми перевірили роботу функції на телефоні.

## Навчання, навігація та retention

| Продукт / key | Аудиторія й позиціонування | Функціональні зони / entry | Завдання та навчання | Гейміфікація / повернення | Візуальна подача |
| --- | --- | --- | --- | --- | --- |
| Kinnu / kinnu | Допитливі дорослі, general knowledge | Карта pathways, Knowledge Bank; точний onboarding невідомий | Короткі блоки, adaptive questions/games, audio, Memory Shield | Зростання карти й повторення | Чистий map-based підхід у публічному описі |
| Imprint / imprint | Візуальне розуміння складних ідей | Courses, quick reads, book guides, saved/review; onboarding не тестували | Ілюстровані глави ≤2 хв, daily quizzes | Щоденна практика, збережені ідеї | Великі прості схеми й пояснювальна графіка |
| Nibble / nibble | Загальна ерудиція замість scrolling | Теми й різні формати; перший урок free заявлений | Interactive lessons, quizzes/games/video/audio/chats | Коротка регулярна порція, новий контент | Яскраві тематичні картки й змішані формати |
| Brilliant / brilliant | Персональний math/coding tutor | Level assessment → learning plan, homework/practice; tabs невідомі | Koji canvas, code environment, hints, assessments | Mastery, targeted review | Інтерактивне візуальне поле й розв'язування |
| Deepstash / deepstash | Ідеї з nonfiction замість стрічки | Topics, discovery, personal library; exact onboarding невідомий | Короткі idea cards, курація, збереження; quiz не підтверджено | Персональна бібліотека й добірки | Картки думок з ілюстраціями |
| Headway / headway | Self-growth зайнятого дорослого | Learning plan, summaries, challenges, flashcards | Read/audio summaries, spaced repetition | Daily sessions, streak, widgets | Книжкові обкладинки та виділені ключові ідеї |
| Duolingo / duolingo | Мови та інші короткі навички | Курс/навчальний шлях, review, progress; exact entry невідомий | Переклад, вибір, слухання, мовлення; math/music/chess | XP, streak, leaderboards, Energy | Персонажі, ігрова візуальна мова |
| Trivia Crack / trivia | Соціальна вікторина | Матчі, категорії, режими, Question Factory | MCQ у 6 категоріях, UGC | Crowns, coins, packs, ranking | Яскраве колесо й багато ігрових rewards |
| Prometheus / prometheus | Українські довші курси | Реєстрація, каталог, власні курси | Відео, тести залежать від курсу, offline lectures | Прогрес курсу, сертифікат | Навчальний каталог і відеоплеєр |
| Mova / mova | Українська грамотність | Без login для читання/вправ; email для прогресу, бібліотека/вправи | MCQ з поясненнями, диктанти, true/false, text checking | Серія днів, закладки, практика помилок | Правила в картинках із Лепетуном |
| Просте ЗНО / proste | НМТ/ЗНО для підлітків | Предмети/режими, daily Smart; onboarding не тестували | MCQ, matching, numeric/open, робота над помилками | План, бали, smart practice | Предметні схеми й тестовий інтерфейс |
| DailyArt / dailyart | Щоденна історія мистецтва; є UK | Daily artwork, archive, collections, favorites | Коротке читання; quiz не підтверджено | Daily dose, widgets, notifications | Картина як центр; dark/light |
| QuizzLand / quizzland | General knowledge quiz; є UK | Trivia maze, solo і battles; exact onboarding невідомий | 4-option MCQ, explanations, mini-games | Levels, lives, hints, daily tasks, stickers | Ігровий лабіринт і колекції |

Для всіх рядків точний нативний tab layout і реальний порядок onboarding/paywall потребують hands-on перевірки. Публічні назви функціональних зон не видаються за назви вкладок.

## Бізнес-модель і ціни

**Усі 13 listings мають ціну завантаження 0 USD.** Нижче наведено видимі IAP SKU, а не обіцянку доступної кожному користувачу пропозиції. Не можна виводити період із ціни, коли SKU не містить періоду. Податки, trial, Android, web prices, персональні знижки та checkout не перевіряли. Жодної покупки не робили.

| Продукт | Модель | Приклади SKU у UA App Store, USD |
| --- | --- | --- |
| Kinnu | Free pathways, optional subscription/certificates | Monthly 1,99; certificate 9,99 / 17,99 / 22,99 |
| Imprint | Monthly/yearly subscription | Monthly 15,99; Yearly 89,99 / 99,99 |
| Nibble | Trial/first lesson, subscription + add-ons | Monthly 23,99; Annual 14,99–99,99 серед показаних SKU; 3 months 47,99 |
| Brilliant | Premium і Premium with Tutor | Premium 9,99–149,99; with Tutor 30,00 / 239,99; період із назв не встановлено |
| Deepstash | Free/Pro; subscription, на сайті також lifetime пропозиція | Pro Monthly 9,99; Yearly 14,99–39,99; 3 months 12,99 / 29,99 / 99,99 |
| Headway | Trial/subscription, різні plans | Premium 12,99–89,99 серед названих Premium; trial SKU 4,99 / 6,99 / 89,99; період не визначено |
| Duolingo | Ads + Super та інші premium options | Super 39,99 / 47,99 / 59,99 / 79,99; період не вказаний у цих назвах |
| Trivia Crack | Ads, consumables, Prime/no-ads | Prime Subscription 5,99; Prime Silver 9,99; no ads 365 days 6,99; coins від 0,99 |
| Prometheus | Free courses + платні web courses | IAP list не показано; єдиної ціни платного курсу не встановлено |
| Mova | Free basic + Мова Плюс | Місяць 2,99; рік 28,99; family SKU 34,99 (опис каже рік на 5 людей) |
| Просте ЗНО | Freemium subscription | Місяць 8,99; рік 69,99; річна зі знижкою 49,99 |
| DailyArt | Free daily + Premium/Patron/tips | Monthly 5,99; Annual 34,99; Patron 149,99; tips від 1,99 |
| QuizzLand | Ads + lives/hints/attempts/no-ads | No ads 1,29–2,99 серед показаних SKU; lives 3h 1,99; 5 battle attempts 0,99 |

## Сигнали відгуків та можливість диференціації

US RSS, перші 5 записів; числа sample не є статистикою всього продукту. UA listing використаний лише для Просте ЗНО. Старі відгуки Mova/Prometheus окремо позначені.

| Продукт | Позитивний сигнал | Ризик/негативний сигнал | Що перевіряти у своєму продукті |
| --- | --- | --- | --- |
| Kinnu | Дизайн, цікаві теми, заміна scrolling | Відгук 2026-12-03 про неточну generated diagram | Людська перевірка ілюстрацій і джерел |
| Imprint | Короткі кроки, зрозумілі теми | Subscription gate; користувач повідомляє про відсутність dark mode | Перша користь без оплати; дві теми |
| Nibble | Короткі факти, різні теми | Претензії щодо cancellation/charges | Без subscription у MVP, прозорий flow у майбутньому |
| Brilliant | Якість interactive learning | Auto-renew; незручне блокування тем після update | Вільне дослідження, пояснений порядок маршруту |
| Deepstash | Краще за mindless Facebook | Trial→annual charge; доступ після покупки | Навчальне завершення і відсутність purchase friction |
| Headway | Цінність microlearning | Неочікуваний add-on у відгуку | Не вставляти продажі в навчальний шлях |
| Duolingo | Щоденна практика роками | Ads/Energy і надлишок екранів rewards | Один спокійний підсумок, без життів |
| Trivia Crack | Розважальна цінність | Забагато реклами у 5 свіжих записах | Solo-гра без рекламних перерв |
| Prometheus | Доступна освіта | Старі 2018–2021 відгуки про player/crash | Реальний device QA, не трактувати старе як поточні баги |
| Mova | Корисна українська | Старі 2019–2022 проблеми login/images | Без login, кеш усього уроку |
| Просте ЗНО | UA-відгук 2025 радить тести в дорозі | US sample відсутній; надійних негативних висновків немає | Короткі сесії, окрема перевірка на широкій аудиторії |
| DailyArt | Щоденний маленький ритуал, читабельність | У перших 5 немає змістовної скарги; слабкість для нас — немає заявленого recall | Поєднати історію з активним пригадуванням |
| QuizzLand | Цікаві питання і дуелі | Ticket timeout і реклама | Вільні спроби й пояснення без покарання |

Висновки про сильні та слабкі сторони — аналітичні оцінки придатності під нашу концепцію. Відсутність функції в описі не доводить її відсутності в застосунку.

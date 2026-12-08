# Конфіденційність, вікова аудиторія та платежі

Документ рішень Sprint 0, не остаточна privacy policy. Перевірено 2026-12-08 за офіційними джерелами [Apple](https://developer.apple.com/app-store/review/guidelines/) і [Google](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en). Остаточні декларації мають описувати фактичну release binary, а не цей план.

## Мінімізація даних MVP

| Дані | Де і навіщо | Зберігання / видалення |
| --- | --- | --- |
| Інтереси, ціль, тема | Локальна SQLite для добірки/UI | До reset або видалення app; не відправляти |
| Відповіді, завершені уроки, review, XP | Локально для навчання/прогресу | До reset; видалення кешу не стирає їх |
| Bookmarks та прочитане | Локально для бібліотеки | Прибрати окремий bookmark або reset |
| Локальні аналітичні події | Лише мінімальний журнал для UI/добровільної beta-діагностики | Максимум 30 днів, без автоматичного upload |
| HTTP IP/час/User-Agent | Сервер контенту/хостинг під час звичайного GET | Політику логів Hostinger ще треба встановити; не обіцяти «жодні дані не виходять із пристрою» |
| Звіт про помилку | Preview з ID/version/reason, copy/share за дією користувача | Не додаємо email, відповіді, усю БД або приховані логи; отримувача обирає користувач |

Не збирати ім'я, телефон, email, точну геолокацію, контакти, camera/microphone, advertising ID, дитячі дані чи профілі. Random localProfileId лишається локальним і не є tracking identifier. Для read-only API не потрібні cookies. Зовнішнє джерело відкривається лише після натискання; не вбудовувати tracking previews.

MVP не має сторонніх analytics/ads SDK, remote crash-reporting, login/cloud sync. Development tools Expo Go можуть мати власні data practices, тому «development prototype» не тотожний фінальному release app. Перед beta перевірити dependency/native-permission inventory, privacy manifests і мережевий трафік release build.

Дія «Очистити всі дані» пояснює втрату локального прогресу й потребує явного підтвердження. Вона видаляє database, файли, cached media та local events; не надсилає запит на неіснуючий серверний профіль. OS/device backups — окремий ризик: у реалізації налаштувати backup exclusions і чесно описати межі видалення. Без account sync перевстановлення/втрата телефона може втратити прогрес.

## Діти, підлітки та family mode

Пропонуємо тестувати MVP із дорослими й 16+; це не остаточний rating та не гарантія, що продукт не привабить молодших. Apple age-rating questionnaire і Google IARC/Target Audience слід заповнити за реальним контентом і маркетингом. Не заявляти «для дітей усіх вікових груп» до окремого аналізу.

Apple §1.3 Kids Category обмежує зовнішні links/purchases і сторонні analytics/ads, вимагає parental gate для визначених дій. Google Families застосовується, якщо діти входять у цільову аудиторію, й оцінює також образи/формулювання listing, а не лише self-declaration. Потрібні коректні target audience/data practices, обмеження identifiers та вимоги до SDK/реклами. Age gate сам по собі не усуває обов'язки.

Для family/kids discovery окремо визначити країни, вік цифрової згоди, parental consent, спільний пристрій/профілі, retention/deletion, COPPA/GDPR/українські вимоги, moderation та store constraints. У цьому MVP немає family profiles, chat, UGC, child-targeted ads чи платежів, адресованих дитині. Автоматичне перенесення соціальних функцій Trivia Crack або family SKU Mova недоречне.

## Декларації магазинів

- [Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/): перевірити data collection усіма SDK/отримувачами, purpose, linkage/tracking. Локальні дані й передані на сервер дані розрізняються, але content-host logs потребують перевірки. Не заповнювати «Data Not Collected» до фактичного аудиту binary та серверних practices.
- [Google Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en): описати реальне collection/sharing, encryption in transit, deletion і SDK practices; публічна privacy policy має бути доступна за стабільним URL.
- Перед релізом перевірити support/privacy URL, accessibility, permissions і мінімальні підтримувані ОС. Вебprivacy автоматично не описує мобільний продукт.

## Монетизація: MVP безкоштовний

Платежі/підписки/донати не реалізуються. Майбутні варіанти після доказу цінності: додаткові маршрути за IAP, прозора підписка на розширену бібліотеку, добровільний tip без винагороди, партнерська підтримка редакції без tracking. Не продавати відповіді, життя, child-targeted offers чи випадкові грошові rewards.

| Сценарій | Apple: перевірені правила | Google Play: перевірені правила | Рішення зараз |
| --- | --- | --- | --- |
| Digital content / premium features | §3.1.1 загалом вимагає IAP для unlock content/features | Payments policy загалом вимагає Play Billing, із описаними exceptions/programs | Відкласти |
| Підписка | §3.1.2: ongoing value, зрозумілі terms/renewal, restore | Чітка ціна/умови, applicable subscription rules/Billing | Без subscription у MVP |
| Добровільний tip автору | §3.1.1 дозволяє IAP tips; charity правила інші | Tax-exempt donations/P2P exceptions не можна автоматично застосувати до медіапроєкту | Окремо класифікувати юридичну модель |
| Зовнішній платіжний link | §3.1.1(a), §3.1.3: storefront-specific умови, зокрема US; entitlement/program умови залежать від випадку | Sections 8/9 та regional programs; US має окремі актуальні програми, reporting/fees | Не переносити кнопки сайту |
| Family/child purchases | Kids parental gate + вікова відповідність, family sharing залежить від SKU | Families/target audience та purchase protections | Окремий етап |

Важлива актуальність: [Google US update](https://support.google.com/googleplay/android-developer/answer/15582165?hl=en) описує чинні external links/alternative billing programs і reporting/service fees від 2026-10-01; це не універсальний дозвіл обійти Billing у всіх країнах. Apple також має storefront exceptions; узагальнення «будь-які зовнішні посилання заборонені» некоректне. До монетизації потрібна матриця країна × платформа × сценарій × програма/entitlement × комісія, повторно перевірена на дату релізу.

Наявні donation/USDT links сайту не включати у mobile UI без такої перевірки. Не вважати медіапроєкт approved nonprofit лише тому, що підтримка добровільна.

## До release gate

Власник визначає суб'єкт видавця і support contact; розробник фіксує всі dependencies/permissions/network recipients; редактор звіряє вікову доречність і rights; відповідальний за приватність перевіряє policy/forms та logs/retention. Ці ролі можуть поєднуватися однією людиною, але перевірки не зникають. Жоден новий paid service або SDK не додається автоматично.

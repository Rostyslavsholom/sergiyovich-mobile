# Джерела та журнал перевірки

Дата дослідження: **2026-12-08**, Europe/Kyiv. Точний час HTTP-перевірки збережено в [source-checks.json](docs/evidence/source-checks.json). HTTP 200 підтверджує отримання документа, а не правдивість усіх його маркетингових заяв. Snapshot — стан на момент запиту; офіційні сторінки можуть змінюватися.

## Як читати докази

- `page-*`: UA App Store listing; `lookup-*`: Apple API для точно ідентифікованого app ID; валюта USD повернена джерелом.
- `store-*-ua/us`: пошукові запити для discovery. Не всі результати пошуку є конкурентом; обрані app ID наведені в [store-snapshot.json](docs/evidence/store-snapshot.json).
- `reviews-*`: US RSS, не UA-вибірка. Збережено перші 5 користувацьких записів із доступного feed. Старі відгуки явно позначені в дослідженні.
- `expo-bundled`, `expo-template`, `expo-latest/tags`: підстави рекомендованої сумісної матриці; це не результат device build.
- Політики Apple/Google звірено для discovery; перед релізом повторити за storefront і реальною бізнес-моделлю.
- Не архівували повні чужі статті, screenshots конкурентів або весь HTML. Збережено короткі metadata/excerpts.

## Першоджерело вебаудиту

[Дерево перевіреного commit](https://github.com/Rostyslavsholom/Sergiyovitch/tree/a34b1b974b820fd4777e7f7677261445fcc9e1d8). Підстави: `src/content.config.ts`, `src/lib/content-schema.ts`, `src/lib/content-visibility.ts`, `src/content/articles/`, `src/data/topics.ts`, `src/data/collections.ts`, `src/styles/global.css`, `scripts/content-import.mjs`, `scripts/astro.mjs`, `server/app.mjs`, `.github/workflows/ci.yml`, `EDITORIAL.md`, `DEPLOYMENT.md`, `PROJECT_STATUS.md`.

Окремий [реєстр статей](docs/evidence/site-inventory.json) містить ID, slug, category/status та метадані перевірки. Повторний аудит проводити на явно визначеному commit.

## HTTP-джерела

| ID | URL | Отримано |
| --- | --- | --- |
| kinnu | [Джерело](https://kinnu.xyz/) | 200 |
| imprint | [Джерело](https://imprintapp.com/) | 200 |
| nibble | [Джерело](https://nibble-app.com/) | 200 |
| brilliant | [Джерело](https://brilliant.org/) | 200 |
| deepstash | [Джерело](https://deepstash.com/) | 200 |
| headway | [Джерело](https://makeheadway.com/) | 200 |
| duolingo | [Джерело](https://www.duolingo.com/) | 200 |
| trivia | [Джерело](https://www.triviacrack.com/) | 200 |
| prometheus | [Джерело](https://prometheus.org.ua/) | 200 |
| mova | [Джерело](https://ukr-mova.in.ua/) | 200 |
| learningapps | [Джерело](https://learningapps.org/) | 200 |
| expo-latest | [Джерело](https://registry.npmjs.org/expo/latest) | 200 |
| expo-tags | [Джерело](https://registry.npmjs.org/-/package/expo/dist-tags) | 200 |
| expo-matrix | [Джерело](https://docs.expo.dev/versions/latest/) | 200 |
| expo-go | [Джерело](https://docs.expo.dev/get-started/start-developing/) | 200 |
| expo-sqlite | [Джерело](https://docs.expo.dev/versions/latest/sdk/sqlite/) | 200 |
| expo-reanimated | [Джерело](https://docs.expo.dev/versions/latest/sdk/reanimated/) | 200 |
| expo-svg | [Джерело](https://docs.expo.dev/versions/latest/sdk/svg/) | 200 |
| expo-router | [Джерело](https://docs.expo.dev/router/introduction/) | 200 |
| expo-pricing | [Джерело](https://expo.dev/pricing) | 200 |
| apple-review | [Джерело](https://developer.apple.com/app-store/review/guidelines/) | 200 |
| apple-privacy | [Джерело](https://developer.apple.com/app-store/app-privacy-details/) | 200 |
| apple-enroll | [Джерело](https://developer.apple.com/programs/enroll/) | 200 |
| google-pay | [Джерело](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en) | 200 |
| google-families | [Джерело](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en) | 200 |
| google-data | [Джерело](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) | 200 |
| google-enroll | [Джерело](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) | 200 |
| google-testing | [Джерело](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) | 200 |
| google-links | [Джерело](https://support.google.com/googleplay/android-developer/answer/15582165?hl=en) | 200 |
| site-home | [Джерело](https://assured-coral-deer-16.hostingersite.com/) | 200 |
| site-health | [Джерело](https://assured-coral-deer-16.hostingersite.com/api/health) | 200 |
| site-manifest | [Джерело](https://assured-coral-deer-16.hostingersite.com/api/v1/manifest.json) | HTTP Error 404: Not Found |
| store-kinnu-ua | [Джерело](https://itunes.apple.com/search?term=Kinnu&country=ua&entity=software&limit=5) | 200 |
| store-kinnu-us | [Джерело](https://itunes.apple.com/search?term=Kinnu&country=us&entity=software&limit=5) | 200 |
| store-imprint-ua | [Джерело](https://itunes.apple.com/search?term=Imprint+Learn+Visually&country=ua&entity=software&limit=5) | 200 |
| store-imprint-us | [Джерело](https://itunes.apple.com/search?term=Imprint+Learn+Visually&country=us&entity=software&limit=5) | 200 |
| store-nibble-ua | [Джерело](https://itunes.apple.com/search?term=Nibble+knowledge&country=ua&entity=software&limit=5) | 200 |
| store-nibble-us | [Джерело](https://itunes.apple.com/search?term=Nibble+knowledge&country=us&entity=software&limit=5) | 200 |
| store-brilliant-ua | [Джерело](https://itunes.apple.com/search?term=Brilliant&country=ua&entity=software&limit=5) | 200 |
| store-brilliant-us | [Джерело](https://itunes.apple.com/search?term=Brilliant&country=us&entity=software&limit=5) | 200 |
| store-deepstash-ua | [Джерело](https://itunes.apple.com/search?term=Deepstash&country=ua&entity=software&limit=5) | 200 |
| store-deepstash-us | [Джерело](https://itunes.apple.com/search?term=Deepstash&country=us&entity=software&limit=5) | 200 |
| store-headway-ua | [Джерело](https://itunes.apple.com/search?term=Headway+book+summaries&country=ua&entity=software&limit=5) | 200 |
| store-headway-us | [Джерело](https://itunes.apple.com/search?term=Headway+book+summaries&country=us&entity=software&limit=5) | 200 |
| store-duolingo-ua | [Джерело](https://itunes.apple.com/search?term=Duolingo&country=ua&entity=software&limit=5) | 200 |
| store-duolingo-us | [Джерело](https://itunes.apple.com/search?term=Duolingo&country=us&entity=software&limit=5) | 200 |
| store-trivia-ua | [Джерело](https://itunes.apple.com/search?term=Trivia+Crack&country=ua&entity=software&limit=5) | 200 |
| store-trivia-us | [Джерело](https://itunes.apple.com/search?term=Trivia+Crack&country=us&entity=software&limit=5) | 200 |
| store-prometheus-ua | [Джерело](https://itunes.apple.com/search?term=Prometheus&country=ua&entity=software&limit=5) | 200 |
| store-prometheus-us | [Джерело](https://itunes.apple.com/search?term=Prometheus&country=us&entity=software&limit=5) | 200 |
| store-mova-ua | [Джерело](https://itunes.apple.com/search?term=%D0%9C%D0%BE%D0%B2%D0%B0+%D0%94%D0%9D%D0%9A+%D0%BD%D0%B0%D1%86%D1%96%D1%97&country=ua&entity=software&limit=5) | 200 |
| store-mova-us | [Джерело](https://itunes.apple.com/search?term=%D0%9C%D0%BE%D0%B2%D0%B0+%D0%94%D0%9D%D0%9A+%D0%BD%D0%B0%D1%86%D1%96%D1%97&country=us&entity=software&limit=5) | 200 |
| store-zno-ua | [Джерело](https://itunes.apple.com/search?term=%D0%97%D0%9D%D0%9E+%D0%BD%D0%B0+200&country=ua&entity=software&limit=5) | 200 |
| store-zno-us | [Джерело](https://itunes.apple.com/search?term=%D0%97%D0%9D%D0%9E+%D0%BD%D0%B0+200&country=us&entity=software&limit=5) | 200 |
| store-mentalmind-ua | [Джерело](https://itunes.apple.com/search?term=Mental+Mind&country=ua&entity=software&limit=5) | 200 |
| store-mentalmind-us | [Джерело](https://itunes.apple.com/search?term=Mental+Mind&country=us&entity=software&limit=5) | 200 |
| page-kinnu | [Джерело](https://apps.apple.com/ua/app/id1625333066) | 200 |
| reviews-kinnu | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=1625333066/sortBy=mostRecent/json) | 200 |
| lookup-kinnu | [Джерело](https://itunes.apple.com/lookup?id=1625333066&country=ua) | 200 |
| page-imprint | [Джерело](https://apps.apple.com/ua/app/id1482780647) | 200 |
| reviews-imprint | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=1482780647/sortBy=mostRecent/json) | 200 |
| lookup-imprint | [Джерело](https://itunes.apple.com/lookup?id=1482780647&country=ua) | 200 |
| page-nibble | [Джерело](https://apps.apple.com/ua/app/id6444046612) | 200 |
| reviews-nibble | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=6444046612/sortBy=mostRecent/json) | 200 |
| lookup-nibble | [Джерело](https://itunes.apple.com/lookup?id=6444046612&country=ua) | 200 |
| page-brilliant | [Джерело](https://apps.apple.com/ua/app/id913335252) | 200 |
| reviews-brilliant | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=913335252/sortBy=mostRecent/json) | 200 |
| lookup-brilliant | [Джерело](https://itunes.apple.com/lookup?id=913335252&country=ua) | 200 |
| page-deepstash | [Джерело](https://apps.apple.com/ua/app/id1445023295) | 200 |
| reviews-deepstash | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=1445023295/sortBy=mostRecent/json) | 200 |
| lookup-deepstash | [Джерело](https://itunes.apple.com/lookup?id=1445023295&country=ua) | 200 |
| page-headway | [Джерело](https://apps.apple.com/ua/app/id1457185832) | 200 |
| reviews-headway | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=1457185832/sortBy=mostRecent/json) | 200 |
| lookup-headway | [Джерело](https://itunes.apple.com/lookup?id=1457185832&country=ua) | 200 |
| page-duolingo | [Джерело](https://apps.apple.com/ua/app/id570060128) | 200 |
| reviews-duolingo | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=570060128/sortBy=mostRecent/json) | 200 |
| lookup-duolingo | [Джерело](https://itunes.apple.com/lookup?id=570060128&country=ua) | 200 |
| page-trivia | [Джерело](https://apps.apple.com/ua/app/id651510680) | 200 |
| reviews-trivia | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=651510680/sortBy=mostRecent/json) | 200 |
| lookup-trivia | [Джерело](https://itunes.apple.com/lookup?id=651510680&country=ua) | 200 |
| page-prometheus | [Джерело](https://apps.apple.com/ua/app/id1213523151) | 200 |
| reviews-prometheus | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=1213523151/sortBy=mostRecent/json) | 200 |
| lookup-prometheus | [Джерело](https://itunes.apple.com/lookup?id=1213523151&country=ua) | 200 |
| page-mova | [Джерело](https://apps.apple.com/ua/app/id1061415385) | 200 |
| reviews-mova | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=1061415385/sortBy=mostRecent/json) | 200 |
| lookup-mova | [Джерело](https://itunes.apple.com/lookup?id=1061415385&country=ua) | 200 |
| page-proste | [Джерело](https://apps.apple.com/ua/app/id1533304985) | 200 |
| reviews-proste | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=1533304985/sortBy=mostRecent/json) | 200 |
| lookup-proste | [Джерело](https://itunes.apple.com/lookup?id=1533304985&country=ua) | 200 |
| page-dailyart | [Джерело](https://apps.apple.com/ua/app/id547982045) | 200 |
| reviews-dailyart | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=547982045/sortBy=mostRecent/json) | 200 |
| lookup-dailyart | [Джерело](https://itunes.apple.com/lookup?id=547982045&country=ua) | 200 |
| page-quizzland | [Джерело](https://apps.apple.com/ua/app/id1275023828) | 200 |
| reviews-quizzland | [Джерело](https://itunes.apple.com/us/rss/customerreviews/id=1275023828/sortBy=mostRecent/json) | 200 |
| lookup-quizzland | [Джерело](https://itunes.apple.com/lookup?id=1275023828&country=ua) | 200 |
| expo-template | [Джерело](https://registry.npmjs.org/expo-template-default/latest) | 200 |
| react-native | [Джерело](https://registry.npmjs.org/react-native/latest) | 200 |
| typescript | [Джерело](https://registry.npmjs.org/typescript/latest) | 200 |
| expo-bundled | [Джерело](https://unpkg.com/expo@58.1.1/bundledNativeModules.json) | 200 |
| expo-sdk58 | [Джерело](https://expo.dev/changelog/sdk-58) | 200 |
| evidence-learning | [Джерело](https://www.psychologicalscience.org/publications/journals/pspi/learning-techniques.html) | 200 |

## Надійність і незакриті питання

Реальний onboarding конкурентів, Android pricing/behavior, незалежні downloads/revenue, оплачений checkout, якість усіх перекладів і фактична навчальна ефективність не перевірені. Їх не підмінено припущеннями. Стандартне HTTP-читання не створювало акаунтів і не проводило платежів.

Дослідження learning techniques використовується лише як загальна підстава для practice testing/distributed practice, не як доказ ефективності конкретного інтервалу нашого алгоритму.

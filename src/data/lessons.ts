import type { Lesson } from "../domain/model";
// Hand-authored fixtures for Sprint 1. Not a second canonical article database.
export const lessons: Lesson[] = [
  {
    id: "lesson-ocean-blue",
    articleId: "article-ocean-blue",
    title: "Чому море насправді синє?",
    subtitle: "У кольору моря є глибина.",
    category: "Наука та природа",
    minutes: 2,
    cover: "ocean",
    short: [
      "У довгому шляху крізь воду червоне світло поглинається сильніше за синє. Тому до наших очей повертається більше синього світла.",
      "Небо, дно, водорості й частинки теж впливають на відтінок. Синій колір не гарантує чистоту чи безпечність води.",
    ],
    paragraphs: [
      "Вода в склянці здається майже безбарвною. За бортом корабля вона може бути насичено-синьою. Різниця починається з відстані, яку проходить світло.",
      "Вода сильніше поглинає червону частину видимого спектра. У товстому шарі цей ефект накопичується. Синього світла зберігається більше, а розсіювання допомагає частині світла повернутися до наших очей.",
      "Небо теж відбивається у воді. А ще на колір впливають дно, водорості й частинки. Тому синій колір сам по собі не підтверджує чистоту або безпечність води.",
    ],
    takeaway:
      "Колір моря — результат подорожі світла, а не лише відбиття неба.",
    source: "https://oceanservice.noaa.gov/facts/oceanblue.html",
    questions: [
      {
        id: "q-ocean-absorption",
        assessmentVersion: "demo-v1",
        type: "choice",
        prompt: "Яку частину видимого світла вода поглинає сильніше?",
        options: [
          { id: "red", text: "Червону" },
          { id: "blue", text: "Синю" },
          { id: "equal", text: "Усі однаково" },
        ],
        answer: "red",
        explanation:
          "У товстому шарі води червоне світло поглинається сильніше. Саме тому важлива відстань, яку воно проходить.",
        source: "https://oceanservice.noaa.gov/facts/oceanblue.html",
      },
      {
        id: "q-ocean-clean",
        assessmentVersion: "demo-v1",
        type: "boolean",
        prompt: "Насичено-синій колір моря гарантує, що вода чиста й безпечна.",
        answer: false,
        explanation:
          "На колір впливають освітлення, дно та частинки. За самим відтінком не можна визначити безпечність води.",
        source: "https://oceanservice.noaa.gov/facts/oceanblue.html",
      },
    ],
  },
  {
    id: "lesson-fuel-nozzle",
    articleId: "article-fuel-nozzle-shutoff",
    title: "Як пістолет на АЗС відчуває повний бак?",
    subtitle: "Маленький отвір. Велика роль.",
    category: "Прихована інженерія",
    minutes: 2,
    cover: "fuel",
    short: [
      "Коли паливо перекриває маленький отвір на носику пістолета, змінюється доступ повітря й тиск у механізмі. Це звільняє засувку та зупиняє подачу.",
      "Механізм реагує на зміну тиску, а не вимірює точну кількість літрів у баку.",
    ],
    paragraphs: [
      "У паливному пістолеті є маленький отвір біля кінця носика. Поки паливо не досягло отвору, через нього може надходити повітря.",
      "Потік палива створює перепад тиску. Коли паливо перекриває отвір і доступ повітря змінюється, механізм реагує на зміну тиску та відпускає засувку. Подача припиняється.",
      "Це механічний зворотний зв’язок. Пістолет не вимірює кількість літрів у баку — він реагує на умови біля свого носика.",
    ],
    takeaway:
      "Автоматичне відсікання реагує на зміну тиску, коли паливо перекриває отвір.",
    source:
      "https://www.opwglobal.com/docs/libraries/retail-fueling/retail-fueling/above-ground/conventional_nozzles_troubleshooting_guide.pdf",
    questions: [
      {
        id: "q-fuel-image",
        assessmentVersion: "demo-v1",
        type: "image",
        image: "fuel",
        prompt: "Який пристрій показано на ілюстрації?",
        alternative:
          "Який пристрій подає пальне в автомобільний бак і може автоматично припинити подачу?",
        options: [
          { id: "nozzle", text: "Паливний пістолет" },
          { id: "compressor", text: "Компресор для шин" },
          { id: "thermostat", text: "Термостат" },
        ],
        answer: "nozzle",
        explanation:
          "Це паливний пістолет. Його механізм може відсікати подачу після зміни тиску, коли паливо перекриває отвір біля кінця носика.",
        source:
          "https://www.opwglobal.com/docs/libraries/retail-fueling/retail-fueling/above-ground/conventional_nozzles_troubleshooting_guide.pdf",
      },
      {
        id: "q-fuel-sensor",
        assessmentVersion: "demo-v1",
        type: "choice",
        prompt: "На що реагує механізм автоматичного відсікання?",
        options: [
          { id: "pressure", text: "На зміну тиску в механізмі" },
          { id: "litres", text: "На точну кількість літрів у баку" },
          { id: "colour", text: "На колір пального" },
        ],
        answer: "pressure",
        explanation:
          "Коли паливо перекриває отвір, змінюється доступ повітря і тиск у механізмі. Це відпускає засувку. Лічильник літрів працює окремо.",
        source:
          "https://www.opwglobal.com/docs/libraries/retail-fueling/retail-fueling/above-ground/conventional_nozzles_troubleshooting_guide.pdf",
      },
    ],
  },
  {
    id: "lesson-light",
    articleId: "article-speed-of-light-limit",
    title: "Чому світло теж має межу?",
    subtitle: "Навіть найшвидше не є миттєвим.",
    category: "Всесвіт",
    minutes: 2,
    cover: "space",
    short: [
      "У вакуумі світло долає приблизно 300 000 кілометрів за секунду. Воно дуже швидке, але не миттєве: дивлячись на далекі зорі, ми бачимо їхнє минуле.",
      "У воді чи склі світло поширюється повільніше, ніж у вакуумі.",
    ],
    paragraphs: [
      "У вакуумі світло поширюється зі швидкістю приблизно 300 тисяч кілометрів за секунду. Це надзвичайно швидко, проте не миттєво.",
      "Світлу від далеких об’єктів потрібен час, щоб дістатися до нас. Спостерігаючи космос, ми бачимо світло, яке було випромінене раніше.",
      "У воді чи склі світло поширюється повільніше, ніж у вакуумі. Коли говоримо про граничну швидкість передачі сигналу, маємо на увазі швидкість світла саме у вакуумі.",
    ],
    takeaway: "Швидкість світла у вакуумі — приблизно 300 000 км/с.",
    source: "https://www.bipm.org/en/measurement-units/si-defining-constants",
    questions: [
      {
        id: "q-light-speed",
        assessmentVersion: "demo-v1",
        type: "number",
        prompt: "Яка приблизна швидкість світла у вакуумі?",
        unit: "км/с",
        min: 290000,
        max: 310000,
        explanation:
          "Приблизно 300 000 км/с. Точне значення — 299 792,458 км/с, але тут важливий масштаб. У цьому завданні приймаємо 290 000–310 000 км/с.",
        source:
          "https://www.bipm.org/en/measurement-units/si-defining-constants",
      },
      {
        id: "q-light-water",
        assessmentVersion: "demo-v1",
        type: "boolean",
        prompt: "У воді світло поширюється так само швидко, як у вакуумі.",
        answer: false,
        explanation:
          "У воді світло поширюється повільніше. Гранична швидкість, про яку йдеться в уроці, стосується вакууму.",
        source:
          "https://www.bipm.org/en/measurement-units/si-defining-constants",
      },
    ],
  },
  {
    id: "lesson-attention",
    articleId: "article-inattentional-blindness",
    title: "Чого ми не бачимо, коли уважні?",
    subtitle: "Увага допомагає — і відсікає зайве.",
    category: "Людина та психологія",
    minutes: 2,
    cover: "brain",
    short: [
      "Зосередившись на завданні, можна не помітити несподівану подію перед очима. Це називають неуважною сліпотою.",
      "Увага відбирає частину інформації. Дивитися й усвідомлено помічати — різні речі. Це явище уваги, а не діагноз чи порушення зору.",
    ],
    paragraphs: [
      "Коли зосереджуємося на одному завданні, можемо не помітити іншу несподівану подію просто перед очима. Це називають неуважною сліпотою.",
      "Увага відбирає інформацію, важливу для поточної задачі. Помітний об’єкт не обов’язково стане усвідомленим, якщо увага зайнята іншим.",
      "Тому «я дивився» не завжди означає «я помітив». Це межа роботи уваги, а не діагноз чи доказ поганого зору.",
    ],
    takeaway: "Дивитися й усвідомлено помічати — різні речі.",
    source: "https://www.chabris.com/Simons1999.pdf",
    questions: [
      {
        id: "q-attention-notice",
        assessmentVersion: "demo-v1",
        type: "boolean",
        prompt:
          "Якщо людина дивиться в певний бік, вона обов’язково помітить усі події там.",
        answer: false,
        explanation:
          "Увага вибіркова. Коли вона зайнята завданням, людина може не усвідомити несподівану подію в полі зору.",
        source: "https://www.chabris.com/Simons1999.pdf",
      },
      {
        id: "q-attention-task",
        assessmentVersion: "demo-v1",
        type: "choice",
        prompt: "Що найточніше описує неуважну сліпоту?",
        options: [
          {
            id: "attention",
            text: "Пропуск несподіваної події через зайняту увагу",
          },
          { id: "eyes", text: "Нездатність очей розрізняти кольори" },
          { id: "memory", text: "Повна втрата пам’яті про минуле" },
        ],
        answer: "attention",
        explanation:
          "Це явище уваги: несподіваний об’єкт може лишитися непоміченим, поки ми виконуємо інше завдання.",
        source: "https://www.chabris.com/Simons1999.pdf",
      },
    ],
  },
];
export const lessonById = (id: string) =>
  lessons.find((lesson) => lesson.id === id);
export const categories = [
  "Усе",
  "Наука та природа",
  "Прихована інженерія",
  "Всесвіт",
  "Людина та психологія",
];
export const paths = [
  {
    id: "hidden-engineering",
    title: "Прихована інженерія",
    description: "Звичні речі. Неочевидні механізми.",
    icon: "gear" as const,
    lessonIds: ["lesson-fuel-nozzle"],
    objectives: [
      "Пояснити принцип зворотного зв’язку",
      "Помітити механізми у знайомих предметах",
    ],
  },
  {
    id: "your-brain",
    title: "Як працює твій мозок",
    description: "Увага, слух і пам’ять.",
    icon: "brain" as const,
    lessonIds: ["lesson-attention"],
    objectives: [
      "Розрізняти погляд та увагу",
      "Пояснити межі власного сприйняття",
    ],
  },
];

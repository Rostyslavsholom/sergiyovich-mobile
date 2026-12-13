import { activeReviews, dueReviews, selectReview } from "../domain/review";
import { displayDay } from "../domain/calendar";
import { useLocalDay } from "../ui/useLocalDay";
import { Companion } from "../ui/atlas";
import { AtlasScene } from "../ui/atlas";
import React, { useState } from "react";
import { Linking, Share, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { lessons, lessonById, paths, categories } from "../data/lessons";
import { useStore } from "../state/store";
import {
  Bar,
  Brand,
  Button,
  Card,
  Chip,
  Cover,
  DemoNote,
  Empty,
  Header,
  Icon,
  IconButton,
  Input,
  Screen,
  SourceLink,
  T,
  useTheme,
  questionCount,
} from "../ui";
import { DiscoverScreen, LessonCard, useLaunch } from "./home";

export function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = lessonById(id);
  const { progress, dispatch } = useStore();
  const launch = useLaunch();
  if (!lesson) return <Missing />;
  const saved = progress.saved.includes(lesson.articleId);
  return (
    <Screen>
      <Header
        back
        title="Історія"
        right={
          <IconButton
            name="bookmark"
            selected={saved}
            label={saved ? "Прибрати зі збереженого" : "Зберегти матеріал"}
            onPress={() => dispatch({ type: "save", id: lesson.articleId })}
          />
        }
      />
      <View style={{ gap: 10 }}>
        <T variant="eyebrow">
          {lesson.category} · {lesson.minutes} хв
        </T>
        <T variant="title">{lesson.title}</T>
        <DemoNote />
      </View>
      <Cover kind={lesson.cover} />
      {lesson.paragraphs.map((p, i) => (
        <T key={i}>{p}</T>
      ))}
      <Card>
        <Icon name="spark" />
        <T>{lesson.takeaway}</T>
      </Card>
      <SourceLink url={lesson.source} />
      <Button
        title={
          progress.read.includes(lesson.articleId)
            ? "Позначено як прочитане"
            : "Позначити як прочитане"
        }
        variant="secondary"
        disabled={progress.read.includes(lesson.articleId)}
        onPress={() => dispatch({ type: "read", id: lesson.articleId })}
      />
      <Button
        title={launch.label}
        icon="arrow"
        onPress={() => launch.launch([lesson.id])}
      />
      <Button
        title="Повідомити про помилку"
        variant="quiet"
        onPress={() =>
          router.push({
            pathname: "/report/[id]",
            params: { id: lesson.articleId },
          })
        }
      />
    </Screen>
  );
}
export function PathScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const path = paths.find((x) => x.id === id);
  const { progress } = useStore();
  const launch = useLaunch();
  if (!path) return <Missing />;
  const completed = path.lessonIds.filter((x) => progress.completed[x]).length;
  return (
    <Screen>
      <Header back title="Маршрут" />
      <Icon name={path.icon} size={65} />
      <T variant="eyebrow">Початковий рівень · демонстраційний маршрут</T>
      <T variant="title">{path.title}</T>
      <T>{path.description}</T>
      <Card>
        <T variant="heading">Що розберемо</T>
        {path.objectives.map((x) => (
          <T key={x}>• {x}</T>
        ))}
      </Card>
      <Bar
        value={completed / path.lessonIds.length}
        label={`${completed} із ${path.lessonIds.length} демоуроків пройдено`}
      />
      {path.lessonIds.map((id) => (
        <LessonCard key={id} lesson={lessonById(id)!} />
      ))}
      <Button
        title={launch.label}
        icon="arrow"
        onPress={() => launch.launch(path.lessonIds)}
      />
      <T variant="small">
        Це один приклад уроку майбутнього маршруту. Повний маршрут, проміжні
        завдання й фінальна перевірка заплановані на наступні етапи.
      </T>
    </Screen>
  );
}
export function ReviewScreen() {
  const { progress } = useStore();
  const launch = useLaunch();
  const day = useLocalDay();
  const ids = lessons.filter((x) => progress.completed[x.id]).map((x) => x.id);
  const due = dueReviews(progress, day);
  const scheduled = activeReviews(progress);
  const selected = selectReview(progress, day);
  const future = scheduled.filter((r) => r.due > day);
  const dates = [...new Set(future.map((r) => r.due))].slice(0, 4);
  return (
    <Screen>
      <Header back title="Пригадати знання" />
      <Icon name="spark" size={48} />
      <T variant="eyebrow">Пам’ять любить повертатися</T>
      <T variant="title">Знайоме.{"\n"}Але чи пам’ятаєш?</T>
      {ids.length ? (
        <>
          <Card>
            <T variant="heading">
              {due.length ? `Час пригадати: ${due.length}` : "На сьогодні все"}
            </T>
            <T>
              {due.length
                ? `У цьому раунді — ${questionCount(selected.length)} із пройдених уроків. Без таймера й штрафів.`
                : future.length
                  ? `Наступне пригадування — ${displayDay(future[0].due)}. Можна відпочити або потренуватися раніше.`
                  : "Розклад з’явиться після завершення уроку."}
            </T>
            {due.length > 0 && (
              <Button
                title={launch.pending ? launch.label : "Пригадати за розкладом"}
                icon="arrow"
                onPress={launch.launchReview}
              />
            )}
          </Card>
          <Companion>
            Коли відповідь пригадується легко, повернемося до неї пізніше. Якщо
            поки не знаєш — спробуємо завтра.
          </Companion>
          {dates.length > 0 && (
            <Card>
              <T variant="heading">Найближчі повернення</T>
              {dates.map((date) => (
                <View
                  key={date}
                  style={{
                    flexDirection: "row",
                    gap: 12,
                    justifyContent: "space-between",
                  }}
                >
                  <T style={{ flexShrink: 1 }}>{displayDay(date)}</T>
                  <T variant="small">
                    {questionCount(future.filter((r) => r.due === date).length)}
                  </T>
                </View>
              ))}
              <T variant="small">
                Дати змінюються після відповідей. Пропущений день нічого не
                стирає.
              </T>
            </Card>
          )}
          <Card>
            <T variant="heading">Хочеться раніше?</T>
            <T variant="small">
              Дострокове тренування не змінює розклад і не додає XP.
            </T>
            <Button
              title={launch.pending ? launch.label : "Потренуватися зараз"}
              variant="secondary"
              onPress={() => launch.launch(ids, "practice")}
            />
          </Card>
          <T variant="small">
            За підтверджене пригадування у строк — 5 XP, до 25 XP на день. «Поки
            не знаю» переносить запитання на завтра без XP. Розклад — початкова
            модель 1/3/7/14/30 днів; її ефективність для цього застосунку ще не
            перевірена.
          </T>
        </>
      ) : (
        <Empty
          title="Спершу — маленьке відкриття"
          description="Після першого завершеного уроку запитання заплануються на наступний день."
          action={
            <Button
              title="Обрати урок"
              onPress={() => router.replace("/discover")}
            />
          }
        />
      )}
    </Screen>
  );
}
export function SettingsScreen() {
  const { progress, dispatch } = useStore();
  const [confirm, setConfirm] = useState(false);
  return (
    <Screen>
      <Header back title="Налаштування" />
      <T variant="title">Так, як зручно тобі.</T>
      <Card>
        <T variant="heading">Оформлення</T>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          {(
            [
              { id: "system", label: "Як у системі" },
              { id: "dark", label: "Темна" },
              { id: "light", label: "Світла" },
            ] as const
          ).map((x) => (
            <Chip
              key={x.id}
              label={x.label}
              selected={progress.theme === x.id}
              onPress={() => dispatch({ type: "theme", theme: x.id })}
            />
          ))}
        </View>
      </Card>
      <Card>
        <T variant="heading">Ліхтарик-провідник</T>
        <T variant="small">
          Короткі підказки поряд із завданнями. Їх можна вимкнути.
        </T>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Chip
            label="Підказки увімкнено"
            selected={progress.guideEnabled !== false}
            onPress={() => dispatch({ type: "guide", enabled: true })}
          />
          <Chip
            label="Без підказок"
            selected={progress.guideEnabled === false}
            onPress={() => dispatch({ type: "guide", enabled: false })}
          />
        </View>
      </Card>
      <Card>
        <T variant="heading">Твої дані</T>
        <T variant="small">
          Прогрес зберігається на цьому пристрої. Облікового запису та хмарної
          синхронізації в прототипі немає.
        </T>
        <Button
          title="Конфіденційність"
          variant="secondary"
          onPress={() => router.push("/privacy")}
        />
        <Button
          title={
            confirm
              ? "Так, видалити весь локальний прогрес"
              : "Очистити дані прототипу"
          }
          variant="quiet"
          onPress={() => {
            if (confirm) {
              dispatch({ type: "reset" });
              router.replace("/onboarding");
            } else setConfirm(true);
          }}
        />
        {confirm && (
          <>
            <T accessibilityRole="alert" variant="small">
              Буде видалено відповіді, XP, закладки й незавершену сесію. Це
              неможливо скасувати.
            </T>
            <Button
              title="Скасувати видалення"
              variant="secondary"
              onPress={() => setConfirm(false)}
            />
          </>
        )}
      </Card>
      <T variant="small">
        Сергійович знає · Піксельний атлас{"\n"}4 демоуроки · без платежів і
        сторонньої аналітики
      </T>
    </Screen>
  );
}
export function PrivacyScreen() {
  return (
    <Screen>
      <Header back title="Конфіденційність" />
      <Icon name="shield" size={48} />
      <T variant="title">Твої знання.{"\n"}Твої дані.</T>
      <T>
        Прототип зберігає інтереси, відповіді, стан дослідів, розклад
        повторення, завершені уроки, XP, закладки й тему лише на цьому пристрої.
      </T>
      <Card>
        <T variant="heading">Без реєстрації й реклами</T>
        <T>
          Ми не запитуємо ім’я, email, геолокацію, контакти чи доступ до
          мікрофона. Сторонніх рекламних і аналітичних SDK немає.
        </T>
      </Card>
      <T>
        На Android прогрес зберігається локально через SQLite. У браузері — у
        сховищі цього браузера. Скидання даних доступне в налаштуваннях;
        синхронізації між пристроями немає.
      </T>
      <T>
        Якщо ти відкриєш зовнішнє джерело або поділишся звітом, відповідний
        сервіс отримає звичайний мережевий запит або текст, який ти самостійно
        надсилаєш. Expo Go та сервіс попереднього перегляду мають власні умови.
      </T>
      <T variant="small">
        Це опис прототипу, не фінальна політика для магазинів. Перед релізом
        буде окремий аудит фактичного застосунку, резервних копій ОС і всіх
        мережевих запитів.
      </T>
    </Screen>
  );
}
export function OnboardingScreen() {
  const { dispatch } = useStore();
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <Screen>
      <Brand />
      <AtlasScene height={210} />
      <View style={{ gap: 15 }}>
        <T variant="eyebrow">Піксельний атлас · 13+</T>
        <T variant="title">Твій атлас{"\n"}несподіваного.</T>
        <T>
          Зрозумій знайому річ за кілька хвилин. Перевір себе й дізнайся, чому
          саме так.
        </T>
      </View>
      <T variant="heading">Що тобі цікаво?</T>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        {categories.slice(1).map((x) => (
          <Chip
            multiple
            key={x}
            label={x}
            selected={selected.includes(x)}
            onPress={() =>
              setSelected(
                selected.includes(x)
                  ? selected.filter((y) => y !== x)
                  : [...selected, x],
              )
            }
          />
        ))}
      </View>
      <T variant="small">Можна нічого не обирати. Реєстрація не потрібна.</T>
      <Button
        title="До першого відкриття"
        icon="arrow"
        onPress={() => {
          dispatch({ type: "onboard", interests: selected });
          router.replace("/");
        }}
      />
      <DemoNote />
    </Screen>
  );
}
export function AchievementsScreen() {
  const { progress } = useStore();
  const c = useTheme();
  const n = Object.keys(progress.completed).length;
  const awards = [
    {
      title: "Перша іскра",
      description: "Завершити перший урок",
      earned: n >= 1,
    },
    {
      title: "10 відкриттів",
      description: "Пройти 10 різних уроків",
      earned: n >= 10,
    },
    {
      title: "Цікавість повертається",
      description: "Навчатися у 7 різних днів — не обов’язково поспіль",
      earned: progress.days.length >= 7,
    },
  ];
  return (
    <Screen>
      <Header back title="Досягнення" />
      <T variant="title">Кроки, що{"\n"}залишаються з тобою.</T>
      {awards.map((x) => (
        <Card key={x.title}>
          <View style={{ flexDirection: "row", gap: 15, alignItems: "center" }}>
            <Icon
              name={x.earned ? "spark" : "shield"}
              size={35}
              color={x.earned ? c.gold : c.muted}
            />
            <View style={{ flex: 1, gap: 5 }}>
              <T variant="heading">{x.title}</T>
              <T variant="small">{x.description}</T>
              <T variant="eyebrow">{x.earned ? "Отримано" : "Ще попереду"}</T>
            </View>
          </View>
        </Card>
      ))}
      <T variant="small">Досягнення не згорають і нічого не блокують.</T>
    </Screen>
  );
}
export function ReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [reason, setReason] = useState("Неточність у поясненні");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");
  const text = `Сергійович знає — звіт про контент\nПрототип 0.1.0 / fixture v1\nID: ${id}\nПричина: ${reason}\nКоментар: ${note.trim() || "Без коментаря"}`;
  return (
    <Screen>
      <Header back title="Помилка в матеріалі" />
      <T variant="title">Допоможи зробити{"\n"}пояснення точнішим.</T>
      <View style={{ gap: 8 }}>
        {[
          "Неточність у поясненні",
          "Помилка у відповіді",
          "Проблема із зображенням",
          "Інше",
        ].map((x) => (
          <Chip
            key={x}
            label={x}
            selected={reason === x}
            onPress={() => setReason(x)}
          />
        ))}
      </View>
      <Input
        label="Коментар до помилки"
        placeholder="Що варто перевірити?"
        value={note}
        onChangeText={setNote}
      />
      <Card>
        <T variant="heading">Що буде у звіті</T>
        <T variant="small" selectable>
          {text}
        </T>
      </Card>
      <T variant="small">
        Нічого не надсилається автоматично. Обери застосунок та отримувача
        самостійно. Історія відповідей і дані пристрою не додаються.
      </T>
      <Button
        title="Поділитися звітом"
        icon="arrow"
        onPress={async () => {
          try {
            const result = await Share.share({ message: text });
            setStatus(
              result.action === Share.sharedAction
                ? "Відкрито системне надсилання."
                : "Надсилання скасовано.",
            );
          } catch {
            setStatus(
              "Не вдалося відкрити надсилання. Можна виділити й скопіювати текст звіту вище.",
            );
          }
        }}
      />
      {status && (
        <T accessibilityLiveRegion="polite" variant="small">
          {status}
        </T>
      )}
    </Screen>
  );
}
export function SavedScreen() {
  return <DiscoverScreen savedOnly />;
}
export function SearchScreen() {
  return <DiscoverScreen searchOnly />;
}
function Missing() {
  return (
    <Screen>
      <Header back />
      <Empty
        title="Матеріал не знайдено"
        description="Повернись до бібліотеки й обери іншу історію."
        action={
          <Button
            title="До бібліотеки"
            onPress={() => router.replace("/discover")}
          />
        }
      />
    </Screen>
  );
}

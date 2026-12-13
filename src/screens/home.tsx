import { activeReviews, dueReviews } from "../domain/review";
import { displayDay } from "../domain/calendar";
import { useLocalDay } from "../ui/useLocalDay";
import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { lessons, categories, paths } from "../data/lessons";
import { worlds, worldFor } from "../data/worlds";
import { AtlasScene, Companion, WorldMap, WorldBadge } from "../ui/atlas";
import type { Lesson, Session } from "../domain/model";
import { levelFor, localDay, newLessonIds, totalXp } from "../domain/engine";
import { useStore } from "../state/store";
import {
  Bar,
  Button,
  Card,
  Chip,
  DemoNote,
  Empty,
  Header,
  Icon,
  IconButton,
  Input,
  Screen,
  T,
  useTheme,
  questionCount,
} from "../ui";

export function useLaunch() {
  const { progress, dispatch } = useStore();
  const pending = !!progress.session && progress.session.phase !== "done";
  return {
    pending,
    label: pending ? "Продовжити поточну сесію" : "Почати урок",
    launchReview: () => {
      if (!pending) dispatch({ type: "start_review" });
      router.push("/learn");
    },
    launch: (
      ids: string[],
      kind: Exclude<Session["kind"], "review"> = "single",
    ) => {
      if (!pending) dispatch({ type: "start", ids, kind });
      router.push("/learn");
    },
  };
}
export function LessonCard({ lesson }: { lesson: Lesson }) {
  const { progress, dispatch } = useStore();
  const c = useTheme();
  const saved = progress.saved.includes(lesson.articleId);
  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Відкрити: ${lesson.title}`}
        onPress={() =>
          router.push({ pathname: "/article/[id]", params: { id: lesson.id } })
        }
      >
        <View style={{ padding: 18, paddingRight: 67, gap: 9 }}>
          <WorldBadge category={lesson.category} />
          <T variant="eyebrow">{lesson.category}</T>
          <T variant="heading">{lesson.title}</T>
          <T variant="small">
            {lesson.minutes} хв ·{" "}
            {progress.completed[lesson.id]
              ? "Урок пройдено"
              : "Є короткий урок"}
          </T>
        </View>
      </Pressable>
      <View style={{ position: "absolute", top: 12, right: 12 }}>
        <IconButton
          name="bookmark"
          label={saved ? "Прибрати зі збереженого" : "Зберегти матеріал"}
          selected={saved}
          onPress={() => dispatch({ type: "save", id: lesson.articleId })}
        />
      </View>
    </Card>
  );
}
export function TodayScreen() {
  const { progress } = useStore();
  const launch = useLaunch();
  const day = useLocalDay();
  const due = dueReviews(progress, day);
  const upcoming = activeReviews(progress).find((r) => r.due > day);
  const c = useTheme();
  const ordered = [...lessons].sort(
    (a, b) =>
      Number(progress.interests.includes(b.category)) -
      Number(progress.interests.includes(a.category)),
  );
  const ids = newLessonIds(
    ordered.map((x) => x.id),
    progress,
  );
  const first = lessons.find((x) => x.id === ids[0]);
  const finished = `daily:${localDay()}` in progress.awards;
  return (
    <Screen tabs>
      <Header
        right={
          <IconButton
            name="gear"
            label="Налаштування"
            onPress={() => router.push("/settings")}
          />
        }
      />
      <View style={{ gap: 6 }}>
        <T variant="eyebrow" style={{ color: c.gold }}>
          Піксельний атлас
        </T>
        <T variant="title">Що відкриємо сьогодні?</T>
        <T variant="small">Зазирни за звичне. Там завжди є щось цікаве.</T>
      </View>
      <AtlasScene height={195} />
      {launch.pending ? (
        <Card>
          <Icon name="book" size={30} />
          <T variant="heading">Твоє відкриття чекає</T>
          <T variant="small">Продовжимо з того місця, де ти зупинився.</T>
          <Button
            title="Продовжити добірку"
            icon="arrow"
            onPress={() => launch.launch([])}
          />
        </Card>
      ) : finished ? (
        <Empty
          title="На сьогодні — нові відкриття є!"
          description="Добірку завершено. Можна відпочити або знайти ще одну цікаву історію."
          action={
            <Button
              title="Дослідити бібліотеку"
              variant="secondary"
              onPress={() => router.push("/discover")}
            />
          }
        />
      ) : first ? (
        <View style={{ gap: 16 }}>
          <Card style={{ padding: 0, overflow: "hidden" }}>
            <View style={{ padding: 18, gap: 8 }}>
              <T variant="eyebrow">
                Сьогодні · {ids.length}{" "}
                {ids.length === 1 ? "історія" : "історії"}
              </T>
              <T variant="heading" style={{ fontSize: 24, lineHeight: 31 }}>
                {first.title}
              </T>
              <T variant="small">
                {ids.length === 3
                  ? "І ще два відкриття про звичні речі."
                  : "Зменшена добірка: лише нові для тебе уроки."}
              </T>
            </View>
          </Card>
          <Button
            title="Почати добірку"
            icon="arrow"
            onPress={() => launch.launch(ids, "daily")}
          />
          <T variant="small" style={{ textAlign: "center" }}>
            Без поспіху. Можна продовжити пізніше.
          </T>
        </View>
      ) : (
        <Empty
          title="Ти пройшов усі демоуроки"
          description="Старі матеріали не видаємо за нові. Можна потренуватися або повернутися до улюбленої історії."
          action={
            <Button
              title="Повторити знання"
              onPress={() => router.push("/review")}
            />
          }
        />
      )}
      <Companion>
        Можна помилятися й повертатися пізніше. Цікавість не має дедлайну.
      </Companion>
      <Card onPress={() => router.push("/review")} label="Час пригадати">
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <Icon name="spark" color={c.gold} />
          <View style={{ flex: 1 }}>
            <T variant="heading">Час пригадати</T>
            <T variant="small">
              {due.length
                ? `${questionCount(due.length)} для пригадування`
                : upcoming
                  ? `Наступне — ${displayDay(upcoming.due)}`
                  : "Повернись до своїх відкриттів"}
            </T>
          </View>
          <Icon name="arrow" />
        </View>
      </Card>
      <DemoNote />
    </Screen>
  );
}
export function DiscoverScreen({
  savedOnly = false,
  searchOnly = false,
}: {
  savedOnly?: boolean;
  searchOnly?: boolean;
}) {
  const { progress } = useStore();
  const c = useTheme();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Усе");
  const [worldId, setWorldId] = useState("all");
  const [map, setMap] = useState(true);
  const showWorlds = !savedOnly && !searchOnly;
  const selectedWorld = worlds.find((x) => x.id === worldId);
  const normalized = query
    .toLocaleLowerCase("uk-UA")
    .replace(/[’ʼ`]/g, "'")
    .trim();
  const filtered = lessons.filter(
    (x) =>
      (!savedOnly || progress.saved.includes(x.articleId)) &&
      (category === "Усе" || x.category === category) &&
      (!selectedWorld || selectedWorld.categories.includes(x.category)) &&
      `${x.title} ${x.subtitle} ${x.category}`
        .toLocaleLowerCase("uk-UA")
        .replace(/[’ʼ`]/g, "'")
        .includes(normalized),
  );
  return (
    <Screen tabs={!savedOnly && !searchOnly}>
      <Header
        back={savedOnly || searchOnly}
        title={savedOnly ? "Збережене" : searchOnly ? "Пошук" : undefined}
        right={
          !savedOnly && !searchOnly ? (
            <IconButton
              name="bookmark"
              label="Збережені матеріали"
              onPress={() => router.push("/saved")}
            />
          ) : undefined
        }
      />
      <View style={{ gap: 10 }}>
        <T variant="eyebrow">Обери своє відкриття</T>
        <T variant="title">
          {savedOnly
            ? "Те, до чого хочеться повернутись."
            : searchOnly
              ? "Знайди своє відкриття."
              : "Три світи. Безліч запитань."}
        </T>
      </View>
      {showWorlds && (
        <>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Chip label="Карта" selected={map} onPress={() => setMap(true)} />
            <Chip
              label="Список"
              selected={!map}
              onPress={() => setMap(false)}
            />
            <Chip
              label="Усі світи"
              selected={worldId === "all"}
              onPress={() => {
                setWorldId("all");
                setCategory("Усе");
              }}
            />
          </View>
          {map ? (
            <WorldMap
              selected={worldId}
              onSelect={(id) => {
                setWorldId(id);
                setCategory("Усе");
              }}
            />
          ) : (
            <View style={{ gap: 10 }}>
              {worlds.map((w) => (
                <Card
                  key={w.id}
                  onPress={() => {
                    setWorldId(w.id);
                    setCategory("Усе");
                  }}
                  label={`Світ: ${w.title}`}
                  style={{ borderColor: worldId === w.id ? c.gold : c.border }}
                >
                  <T variant="heading">{w.title}</T>
                  <T variant="small">{w.description}</T>
                </Card>
              ))}
            </View>
          )}
          {selectedWorld && (
            <View style={{ gap: 4 }}>
              <T variant="heading">{selectedWorld.title}</T>
              <T variant="small">{selectedWorld.description}</T>
            </View>
          )}
        </>
      )}
      <Input
        label="Пошук у бібліотеці"
        placeholder="Шукати історію або тему"
        value={query}
        onChangeText={setQuery}
      />
      {!savedOnly && !showWorlds && (
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          {categories.map((x) => (
            <Chip
              key={x}
              label={x}
              selected={x === category}
              onPress={() => setCategory(x)}
            />
          ))}
        </View>
      )}
      <T variant="small">
        {filtered.length} {filtered.length === 1 ? "історія" : "історії"} ·
        доступно у прототипі
      </T>
      {filtered.map((x) => (
        <LessonCard key={x.id} lesson={x} />
      ))}
      {!filtered.length && (
        <Empty
          title={
            savedOnly ? "Тут будуть твої знахідки" : "Поки нічого не знайшлося"
          }
          description={
            savedOnly
              ? "Зберігай історії натисканням на закладку."
              : "Спробуй інше слово або категорію."
          }
          icon={savedOnly ? "bookmark" : "search"}
        />
      )}
      <DemoNote />
    </Screen>
  );
}
export function GamesScreen() {
  const launch = useLaunch();
  return (
    <Screen tabs>
      <Header title="Ігри" />
      <Companion>
        Спробуй здогадатися. Після кожної відповіді розберемо, чому саме так.
      </Companion>
      <View style={{ gap: 10 }}>
        <T variant="eyebrow">Коротка розминка для цікавості</T>
        <T variant="title">А що, як{"\n"}перевірити себе?</T>
        <T variant="small">Можна помилятись. Найцікавіше — дізнатись чому.</T>
      </View>
      <Card>
        <View
          style={{
            alignSelf: "flex-start",
            padding: 18,
            backgroundColor: "#8560C71A",
            borderRadius: 22,
          }}
        >
          <Icon name="game" size={54} />
        </View>
        <T variant="heading" style={{ fontSize: 27, lineHeight: 34 }}>
          Правда чи міф
        </T>
        <T>
          Два твердження про світло й море. Обери відповідь і розбери пояснення.
        </T>
        <T variant="small">
          Без таймера, життів і штрафів. Тренувальний раунд не нараховує XP.
        </T>
        <Button
          title={launch.pending ? launch.label : "Зіграти короткий раунд"}
          icon="arrow"
          onPress={() =>
            launch.launch(["lesson-light", "lesson-ocean-blue"], "game")
          }
        />
      </Card>
      <DemoNote />
    </Screen>
  );
}
export function KnowledgeScreen() {
  return (
    <Screen tabs>
      <Header title="Твої знання" />
      <View style={{ gap: 10 }}>
        <T variant="eyebrow">Повернутись і зрозуміти</T>
        <T variant="title">Крок за кроком —{"\n"}до цілої картини.</T>
      </View>
      <Card onPress={() => router.push("/review")} label="Час пригадати">
        <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
          <Icon name="spark" size={32} />
          <View style={{ flex: 1 }}>
            <T variant="heading">Час пригадати</T>
            <T variant="small">Пригадування за розкладом і тренування</T>
          </View>
          <Icon name="arrow" />
        </View>
      </Card>
      <T variant="heading">Твої маршрути</T>
      {paths.map((x) => (
        <Card
          key={x.id}
          onPress={() =>
            router.push({ pathname: "/path/[id]", params: { id: x.id } })
          }
          label={x.title}
        >
          <View style={{ flexDirection: "row", gap: 16 }}>
            <View
              style={{
                width: 70,
                height: 100,
                borderRadius: 20,
                backgroundColor: "#8560C71A",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name={x.icon} size={40} />
            </View>
            <View style={{ flex: 1, gap: 7 }}>
              <T variant="eyebrow">Демо · 1 урок</T>
              <T variant="heading">{x.title}</T>
              <T variant="small">{x.description}</T>
            </View>
          </View>
        </Card>
      ))}
      <DemoNote />
    </Screen>
  );
}
export function ProgressScreen() {
  const { progress } = useStore();
  const c = useTheme();
  const xp = totalXp(progress);
  const level = levelFor(xp);
  const completed = Object.keys(progress.completed).length;
  const answers = Object.values(progress.session?.answers || {}).filter(
    (x) => x.correct !== null,
  );
  const correct = answers.filter((x) => x.correct).length;
  return (
    <Screen tabs>
      <Header
        title="Твої відкриття"
        right={
          <IconButton
            name="gear"
            label="Налаштування"
            onPress={() => router.push("/settings")}
          />
        }
      />
      <View style={{ gap: 10 }}>
        <T variant="eyebrow">Кожна цікавість має значення</T>
        <T variant="title">Ти вже знаєш{"\n"}трохи більше.</T>
      </View>
      <Card style={{ alignItems: "center", paddingVertical: 28 }}>
        <Icon name="spark" size={62} color={c.gold} />
        <T variant="eyebrow">Твій рівень</T>
        <T variant="heading" style={{ fontSize: 28, lineHeight: 36 }}>
          {level.name}
        </T>
        <T variant="small">
          {xp} XP
          {level.next !== null
            ? ` · ще ${level.next - xp} до наступного рівня`
            : ""}
        </T>
        <View style={{ width: "100%" }}>
          <Bar value={level.fraction} />
        </View>
      </Card>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <Card style={{ flex: 1 }}>
          <T variant="title">{completed}</T>
          <T variant="small">уроків пройдено</T>
        </Card>
        <Card style={{ flex: 1 }}>
          <T variant="title">{progress.days.length}</T>
          <T variant="small">днів навчання</T>
        </Card>
      </View>
      {answers.length > 0 ? (
        <Card>
          <T variant="heading">У поточній сесії</T>
          <T>
            {correct} із {answers.length} відповідей правильні
          </T>
          <T variant="small">Пропущені запитання не враховано в точності.</T>
        </Card>
      ) : (
        <T variant="small">Точність з’явиться після перших відповідей.</T>
      )}
      <T variant="heading">Знахідки атласу</T>
      <T variant="small">
        З’являються після першого завершеного уроку у відповідному світі.
      </T>
      {worlds.map((world) => {
        const found = lessons.some(
          (lesson) =>
            worldFor(lesson.category).id === world.id &&
            progress.completed[lesson.id],
        );
        return (
          <Card key={world.id}>
            <View
              style={{ flexDirection: "row", gap: 12, alignItems: "center" }}
            >
              <Icon
                name={world.icon}
                color={found ? c.gold : c.muted}
                size={30}
              />
              <View style={{ flex: 1 }}>
                <T variant="heading">{world.find}</T>
                <T variant="small">
                  {world.title} ·{" "}
                  {found ? "У твоїй колекції" : "Ще не знайдено"}
                </T>
              </View>
              {found && <Icon name="check" color={c.success} />}
            </View>
          </Card>
        );
      })}
      <Button
        title="Твої досягнення"
        variant="secondary"
        icon="spark"
        onPress={() => router.push("/achievements")}
      />
      <T variant="small" style={{ textAlign: "center" }}>
        Пауза не стирає твоїх знань.
      </T>
    </Screen>
  );
}

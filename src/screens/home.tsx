import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { lessons, categories, paths } from "../data/lessons";
import type { Lesson, Session } from "../domain/model";
import { levelFor, localDay, newLessonIds, totalXp } from "../domain/engine";
import { useStore } from "../state/store";
import {
  Bar,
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
  T,
  useTheme,
} from "../ui";

export function useLaunch() {
  const { progress, dispatch } = useStore();
  const pending = !!progress.session && progress.session.phase !== "done";
  return {
    pending,
    label: pending ? "Продовжити поточну сесію" : "Почати урок",
    launch: (ids: string[], kind: Session["kind"] = "single") => {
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
        <Cover kind={lesson.cover} height={190} />
        <View style={{ padding: 19, gap: 9 }}>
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
      <View style={{ gap: 12 }}>
        <T variant="eyebrow">Твої маленькі відкриття</T>
        <T variant="title">Світ цікавіший,{"\n"}ніж здається.</T>
        <T variant="small" style={{ fontSize: 15, lineHeight: 24 }}>
          Три історії. Кілька нових думок.{"\n"}Десять хвилин для себе.
        </T>
      </View>
      {launch.pending ? (
        <Card>
          <Icon name="book" size={30} />
          <T variant="heading">Твоє відкриття чекає</T>
          <T variant="small">
            Продовжимо з того місця, де ти зупинився. Відповіді вже збережені.
          </T>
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
            <Cover kind={first.cover} height={190} />
            <View style={{ padding: 22, gap: 10 }}>
              <T variant="eyebrow">
                Сьогодні · {ids.length}{" "}
                {ids.length === 1 ? "історія" : "історії"}
              </T>
              <T variant="heading" style={{ fontSize: 27, lineHeight: 34 }}>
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
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          padding: 5,
        }}
      >
        <Icon name="spark" color={c.gold} />
        <T variant="small" style={{ flex: 1 }}>
          Кожне маленьке відкриття — вже крок уперед.
        </T>
      </View>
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
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Усе");
  const normalized = query
    .toLocaleLowerCase("uk-UA")
    .replace(/[’ʼ`]/g, "'")
    .trim();
  const filtered = lessons.filter(
    (x) =>
      (!savedOnly || progress.saved.includes(x.articleId)) &&
      (category === "Усе" || x.category === category) &&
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
            : "Куди веде твоя цікавість?"}
        </T>
      </View>
      <Input
        label="Пошук у бібліотеці"
        placeholder="Шукати історію або тему"
        value={query}
        onChangeText={setQuery}
      />
      {!savedOnly && (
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
            <T variant="small">Тренування пройдених історій</T>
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

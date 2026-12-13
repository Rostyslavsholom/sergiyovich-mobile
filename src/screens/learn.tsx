import React, { useEffect, useState } from "react";
import { AccessibilityInfo, Platform, Pressable, View } from "react-native";
import { router } from "expo-router";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";
import { lessonById } from "../data/lessons";
import { parseNumber, questionsFor } from "../domain/engine";
import { Companion } from "../ui/atlas";
import { LearningLab } from "./labs";
import { hasActivity } from "../domain/activities";
import type { Answer, Question } from "../domain/model";
import { useStore } from "../state/store";
import {
  Bar,
  Button,
  Card,
  Cover,
  Chip,
  DemoNote,
  Empty,
  Icon,
  Input,
  Screen,
  SourceLink,
  T,
  useTheme,
} from "../ui";

function Choices({
  question,
  onSubmit,
}: {
  question: Question;
  onSubmit: (a: Answer) => void;
}) {
  const c = useTheme();
  const [selected, setSelected] = useState<Answer>(null);
  const [number, setNumber] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [alternative, setAlternative] = useState(false);
  useEffect(() => {
    if (Platform.OS === "web") return;
    AccessibilityInfo.isScreenReaderEnabled().then(setAlternative);
    const subscription = AccessibilityInfo.addEventListener(
      "screenReaderChanged",
      setAlternative,
    );
    return () => subscription.remove();
  }, []);
  const options =
    question.type === "boolean"
      ? [
          { id: "true", text: "Правда", value: true },
          { id: "false", text: "Міф", value: false },
        ]
      : question.type === "choice" || question.type === "image"
        ? question.options.map((o) => ({ ...o, value: o.id }))
        : [];
  return (
    <View style={{ gap: 14 }}>
      <T variant="title" style={{ fontSize: 28, lineHeight: 36 }}>
        {question.type === "image" && alternative
          ? question.alternative
          : question.prompt}
      </T>
      {question.type === "image" && (
        <View style={{ gap: 10 }}>
          {!alternative && <Cover kind="fuel" height={205} neutral />}
          <Button
            title={
              alternative ? "Показати зображення" : "Запитання без зображення"
            }
            variant="quiet"
            onPress={() => setAlternative(!alternative)}
          />
        </View>
      )}
      {question.type === "number" ? (
        <View style={{ gap: 10 }}>
          <T variant="small">Введи число · одиниця: {question.unit}</T>
          <Input
            label={`Числова відповідь, ${question.unit}`}
            numeric
            value={number}
            onChangeText={(v) => {
              setNumber(v);
              setInvalid(false);
            }}
            placeholder="Введи свою оцінку"
          />
          {invalid && (
            <T
              accessibilityRole="alert"
              style={{ color: c.error, fontSize: 14 }}
            >
              Введи число без пробілів. Десятковий роздільник — кома або крапка.
            </T>
          )}
          <T variant="small">
            Тут важливий приблизний масштаб, а не точність до одиниці.
          </T>
        </View>
      ) : (
        options.map((option) => (
          <Pressable
            key={option.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected === option.value }}
            aria-checked={selected === option.value}
            accessibilityLabel={option.text}
            onPress={() => setSelected(option.value)}
            style={({ pressed }) => ({
              minHeight: 62,
              padding: 17,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: selected === option.value ? c.accent : c.border,
              backgroundColor: selected === option.value ? c.soft : c.surface,
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <View
              style={{
                width: 25,
                height: 25,
                borderRadius: 13,
                borderWidth: 1,
                borderColor: selected === option.value ? c.accent : c.border,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {selected === option.value && (
                <View
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: 6,
                    backgroundColor: c.accent,
                  }}
                />
              )}
            </View>
            <T style={{ flex: 1, fontSize: 16, lineHeight: 24 }}>
              {option.text}
            </T>
          </Pressable>
        ))
      )}
      <Button
        title="Перевірити відповідь"
        disabled={
          question.type === "number" ? !number.trim() : selected === null
        }
        onPress={() => {
          if (question.type === "number") {
            const value = parseNumber(number);
            if (value === undefined) {
              setInvalid(true);
              return;
            }
            onSubmit(value);
          } else onSubmit(selected);
        }}
      />
      <Button
        title="Поки не знаю — показати пояснення"
        variant="quiet"
        onPress={() => onSubmit(null)}
      />
    </View>
  );
}
export function WaterDiagram() {
  const c = useTheme();
  return (
    <Card>
      <T variant="small">Шлях світла у воді</T>
      <Svg width="100%" height={120} viewBox="0 0 320 120" accessible={false}>
        <Rect x={10} y={10} width={300} height={100} rx={15} fill={c.soft} />
        <Line
          x1={24}
          y1={35}
          x2={110}
          y2={35}
          stroke={c.isDark ? "#EDA0A8" : "#9F3447"}
          strokeWidth={4}
        />
        <Line
          x1={24}
          y1={72}
          x2={280}
          y2={72}
          stroke={c.isDark ? "#9FC6FF" : "#315BB5"}
          strokeWidth={4}
        />
        <SvgText x={24} y={102} fontSize={10} fill={c.muted}>
          Якісна схема, не вимірювання
        </SvgText>
      </Svg>
      <T variant="small">
        Червоне згасає швидше. Синього світла залишається більше.
      </T>
    </Card>
  );
}
export function LearnScreen() {
  const { progress, dispatch } = useStore();
  const c = useTheme();
  const [deep, setDeep] = useState(false);
  const session = progress.session;
  if (!session)
    return (
      <Screen>
        <Empty
          title="Обери перше відкриття"
          description="Почни добірку або відкрий будь-який урок у бібліотеці."
          action={
            <Button title="На головну" onPress={() => router.replace("/")} />
          }
        />
      </Screen>
    );
  const lesson = lessonById(session.lessonIds[session.lessonIndex]);
  if (!lesson)
    return (
      <Screen>
        <T variant="title">Цей урок недоступний</T>
        <Button title="На головну" onPress={() => router.replace("/")} />
      </Screen>
    );
  const questions = questionsFor(
    lesson,
    session.kind,
    session.reviewQuestionIds,
  );
  const question = questions[session.questionIndex];
  const feedback = question ? session.answers[question.id] : undefined;
  const review = session.kind === "review";
  const practice = ["practice", "game", "review"].includes(session.kind);
  const last = session.lessonIndex === session.lessonIds.length - 1;
  const answers = Object.values(session.answers);
  const submitted = answers.filter((x) => x.correct !== null);
  const right = submitted.filter((x) => x.correct).length;
  const label = review
    ? "Пригадування за розкладом"
    : session.kind === "game"
      ? "Правда чи міф"
      : session.kind === "practice"
        ? "Тренування"
        : `Історія ${session.lessonIndex + 1} з ${session.lessonIds.length}`;
  const leave = () => router.replace("/");
  return (
    <Screen key={`${lesson.id}-${session.phase}-${session.questionIndex}`}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Button title="Пізніше" variant="quiet" icon="back" onPress={leave} />
        <T variant="small" style={{ flexShrink: 1 }}>
          {label}
        </T>
      </View>
      {session.phase !== "done" && (
        <Bar
          value={
            (session.lessonIndex +
              (session.phase === "lesson" || session.phase === "experiment"
                ? 0
                : session.phase === "result"
                  ? 1
                  : (session.questionIndex + 0.5) / questions.length)) /
            session.lessonIds.length
          }
          label={
            session.phase === "question" || session.phase === "feedback"
              ? `Запитання ${session.questionIndex + 1} з ${questions.length}`
              : undefined
          }
        />
      )}
      {session.phase === "lesson" && (
        <>
          <View style={{ gap: 12 }}>
            <T variant="eyebrow">
              {lesson.category} · {lesson.minutes} хв
            </T>
            <T variant="title">{lesson.subtitle}</T>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Chip
              label="Коротко"
              selected={!deep}
              onPress={() => setDeep(false)}
            />
            <Chip
              label="Глибше"
              selected={deep}
              onPress={() => setDeep(true)}
            />
          </View>
          <Cover kind={lesson.cover} height={180} />
          {(deep ? lesson.paragraphs : lesson.short).map((p, i) => (
            <T key={i}>{p}</T>
          ))}
          {deep && lesson.cover === "ocean" && <WaterDiagram />}
          <Card>
            <Icon name="spark" color={c.gold} />
            <T>{lesson.takeaway}</T>
          </Card>
          <SourceLink url={lesson.source} />
          {hasActivity(lesson.id) && (
            <Button
              title="Спробувати самому"
              icon="spark"
              onPress={() => dispatch({ type: "experiment" })}
            />
          )}
          <Button
            variant={hasActivity(lesson.id) ? "secondary" : "primary"}
            title="Перевірити себе"
            icon="arrow"
            onPress={() => dispatch({ type: "questions" })}
          />
          <DemoNote />
        </>
      )}
      {session.phase === "experiment" && <LearningLab lessonId={lesson.id} />}
      {session.phase === "question" && question && (
        <>
          <T variant="eyebrow">Поміркуймо разом</T>
          <Choices
            key={question.id}
            question={question}
            onSubmit={(answer) => dispatch({ type: "answer", answer })}
          />
        </>
      )}
      {session.phase === "feedback" && question && feedback && (
        <>
          <T variant="eyebrow">Розібратись важливіше, ніж вгадати</T>
          <Card
            style={{
              backgroundColor:
                feedback.correct === true
                  ? c.successBg
                  : feedback.correct === false
                    ? c.errorBg
                    : c.soft,
            }}
          >
            <Icon
              name={feedback.correct === true ? "check" : "spark"}
              size={38}
              color={
                feedback.correct === true
                  ? c.success
                  : feedback.correct === false
                    ? c.error
                    : c.accent
              }
            />
            <T
              variant="title"
              style={{ fontSize: 28 }}
              accessibilityLiveRegion="polite"
            >
              {feedback.correct === true
                ? "Саме так!"
                : feedback.correct === false
                  ? "Розберімо разом"
                  : "Чудова нагода дізнатись"}
            </T>
            <T>{question.explanation}</T>
          </Card>
          <Companion>
            Пояснення допомагає більше за вгадування. Можеш повернутися до нього
            у будь-який момент цього кроку.
          </Companion>
          <SourceLink url={question.source} />
          <Button
            title="Далі"
            icon="arrow"
            onPress={() => dispatch({ type: "next" })}
          />
          <Button
            title="Повідомити про помилку"
            variant="quiet"
            onPress={() =>
              router.push({
                pathname: "/report/[id]",
                params: { id: question.id },
              })
            }
          />
        </>
      )}
      {session.phase === "result" && (
        <>
          <View style={{ alignItems: "center", gap: 18, paddingVertical: 20 }}>
            <Icon name="spark" size={75} color={c.gold} />
            <T variant="eyebrow">Ще одне маленьке відкриття</T>
            <T variant="title" style={{ textAlign: "center" }}>
              {review
                ? "Ще раз пригадали."
                : practice
                  ? "Тренування завершено"
                  : "Ця історія — вже твоя."}
            </T>
            <T style={{ textAlign: "center" }}>{lesson.takeaway}</T>
          </View>
          <Card>
            <T variant="heading">
              {review
                ? `У цій сесії +${session.reviewXp || 0} XP`
                : practice
                  ? "Без оцінок і поспіху"
                  : session.awardedLessonIds.includes(lesson.id)
                    ? "+20 XP за перше проходження"
                    : "Урок уже є у твоїх знаннях"}
            </T>
            <T variant="small">
              {review
                ? "Підтверджені відповіді враховано в розкладі. За «поки не знаю» XP не нараховується; повернемося завтра."
                : practice
                  ? "У тренувальному режимі XP не нараховується."
                  : "Повторне проходження цього уроку не додає XP знову."}
            </T>
          </Card>
          <Button
            title={
              last
                ? "Підсумок сесії"
                : session.kind === "game"
                  ? "Наступне твердження"
                  : "Наступна історія"
            }
            icon="arrow"
            onPress={() => dispatch({ type: "next" })}
          />
        </>
      )}
      {session.phase === "done" && (
        <>
          <View style={{ alignItems: "center", gap: 18, paddingVertical: 20 }}>
            <Icon name="check" size={70} color={c.success} />
            <T variant="title" style={{ textAlign: "center" }}>
              Трохи більше{"\n"}знань про світ.
            </T>
            <T variant="small" style={{ textAlign: "center" }}>
              Можна зупинитись. Усі твої відкриття залишаються з тобою.
            </T>
          </View>
          <Card>
            <T variant="heading">
              {right} із {submitted.length} відповідей правильні
            </T>
            <T variant="small">
              Пропущено: {answers.filter((x) => x.correct === null).length}.
              Помилки не зменшують твій прогрес.
            </T>
            {review && (
              <T>
                За пригадування: +{session.reviewXp || 0} XP. Наступні дати — у
                розділі «Знання».
              </T>
            )}
            {session.kind === "daily" && (
              <T style={{ color: c.accent }}>
                Бонус добірки: 10 XP · один раз за день
              </T>
            )}
          </Card>
          <Button
            title="Повернутись до сьогодні"
            icon="arrow"
            onPress={leave}
          />
          <Button
            title="Подивитися прогрес"
            variant="secondary"
            onPress={() => router.replace("/progress")}
          />
        </>
      )}
    </Screen>
  );
}

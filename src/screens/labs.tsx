import React from "react";
import { View } from "react-native";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";
import { useStore } from "../state/store";
import { Button, Card, Chip, SourceLink, T, useTheme } from "../ui";
import { Companion } from "../ui/atlas";
import { WaterExperiment } from "./experiment";
export function LearningLab({ lessonId }: { lessonId: string }) {
  return lessonId === "lesson-fuel-nozzle" ? (
    <FuelLab />
  ) : lessonId === "lesson-attention" ? (
    <AttentionLab />
  ) : (
    <WaterExperiment />
  );
}
function LabEnd({ source }: { source: string }) {
  const { dispatch } = useStore();
  return (
    <>
      <SourceLink url={source} />
      <T variant="small">Демонстраційна модель · без оцінки та XP</T>
      <Button
        title="Перейти до запитань"
        icon="arrow"
        onPress={() => dispatch({ type: "questions" })}
      />
    </>
  );
}
function FuelLab() {
  const { progress, dispatch } = useStore();
  const c = useTheme();
  const e = progress.session!.fuelExperiment!;
  const change = (patch: Partial<typeof e>) =>
    dispatch({ type: "fuel_change", ...e, ...patch });
  return (
    <>
      <T variant="eyebrow">Майстерня · якісна модель</T>
      <T variant="title">Що зупиняє подачу?</T>
      <T>
        Передбач: пістолет відраховує літри чи реагує на зміну тиску, коли
        паливо перекриває маленький отвір?
      </T>
      <View style={{ gap: 8 }}>
        <Chip
          label="Відраховує літри"
          selected={e.prediction === "litres"}
          onPress={() => change({ prediction: "litres" })}
        />
        <Chip
          label="Реагує на зміну тиску"
          selected={e.prediction === "pressure"}
          onPress={() => change({ prediction: "pressure" })}
        />
      </View>
      {e.prediction !== null && (
        <>
          <Companion>
            Зміни рівень палива й простеж, чи може повітря потрапляти в отвір.
          </Companion>
          <Card>
            <T variant="heading">
              {e.level === 0
                ? "Отвір відкритий для повітря"
                : "Паливо перекрило отвір"}
            </T>
            <View
              accessible
              accessibilityLabel={
                e.level === 0
                  ? "Схема: паливо нижче отвору, доступ повітря є, подача триває."
                  : "Схема: паливо на рівні отвору, доступ повітря перекрито, механізм зупиняє подачу."
              }
            >
              <Svg
                width="100%"
                height={180}
                viewBox="0 0 300 180"
                accessible={false}
              >
                <Rect
                  x={25}
                  y={48}
                  width={250}
                  height={118}
                  rx={12}
                  fill={c.secondary}
                  stroke={c.border}
                  strokeWidth={2}
                />
                <Rect
                  x={28}
                  y={e.level === 0 ? 128 : 89}
                  width={244}
                  height={e.level === 0 ? 35 : 74}
                  rx={6}
                  fill={c.isDark ? "#635333" : "#D9BC72"}
                />
                <Path
                  d="M75 15 H135 L176 76 V108"
                  stroke={c.gold}
                  strokeWidth={13}
                  fill="none"
                />
                <Circle
                  cx={175}
                  cy={101}
                  r={6}
                  fill={e.level === 0 ? c.cyan : c.error}
                  stroke={c.text}
                  strokeWidth={2}
                />
                {e.level === 0 && (
                  <>
                    <Line
                      x1={226}
                      y1={93}
                      x2={193}
                      y2={101}
                      stroke={c.cyan}
                      strokeWidth={3}
                    />
                    <Path
                      d="M200 93 L191 102 L203 106"
                      fill="none"
                      stroke={c.cyan}
                      strokeWidth={2}
                    />
                  </>
                )}
              </Svg>
            </View>
            <T variant="small" accessibilityLiveRegion="polite">
              {e.level === 0
                ? "Доступ повітря є → механізм дозволяє подачу."
                : "Доступ повітря змінюється → змінюється тиск → засувка відпускається → подача припиняється."}
            </T>
            <T variant="small">
              Умовний розріз, не креслення пристрою. Кольори позначають стани;
              шкали об’єму й часу немає.
            </T>
          </Card>
          <T variant="heading">Підніми рівень у моделі</T>
          <View style={{ gap: 8 }}>
            <Chip
              label="Нижче отвору"
              selected={e.level === 0}
              onPress={() => change({ level: 0 })}
            />
            <Chip
              label="На рівні отвору"
              selected={e.level === 1}
              onPress={() => change({ level: 1 })}
            />
          </View>
          {e.level === 1 && (
            <Card>
              <T variant="heading">
                {e.prediction === "pressure"
                  ? "Передбачення підтвердилося"
                  : "Лічильник працює окремо"}
              </T>
              <T>
                Автоматичне відсікання — механічний зворотний зв’язок. Важливі
                умови біля носика, а не точна кількість літрів у баку.
              </T>
            </Card>
          )}
        </>
      )}
      <LabEnd source="https://www.opwglobal.com/docs/libraries/retail-fueling/retail-fueling/above-ground/conventional_nozzles_troubleshooting_guide.pdf" />
    </>
  );
}
function AttentionScene({ reveal = false }: { reveal?: boolean }) {
  const c = useTheme();
  // Four gold squares; circles are distractors, cyan triangle is the extra detail.
  const shapes = [
    "square",
    "circle",
    "square",
    "circle",
    "circle",
    "triangle",
    "circle",
    "square",
    "square",
    "circle",
    "circle",
    "circle",
  ];
  return (
    <View
      accessible
      accessibilityLabel="Візуальна сцена з фігурами. Доступний окремий текстовий сценарій перед початком вправи."
    >
      <Svg width="100%" height={216} viewBox="0 0 300 216" accessible={false}>
        <Rect width={300} height={216} rx={14} fill={c.secondary} />
        {shapes.map((shape, i) => {
          const x = 37 + (i % 4) * 75,
            y = 35 + Math.floor(i / 4) * 72;
          return shape === "square" ? (
            <Rect
              key={i}
              x={x - 14}
              y={y - 14}
              width={28}
              height={28}
              rx={3}
              fill={c.gold}
            />
          ) : shape === "circle" ? (
            <Circle
              key={i}
              cx={x}
              cy={y}
              r={14}
              fill={c.accent}
              opacity={0.7}
            />
          ) : (
            <React.Fragment key={i}>
              <Path
                d={`M${x} ${y - 17} L${x + 18} ${y + 15} H${x - 18} Z`}
                fill={c.cyan}
              />
              {reveal && (
                <Circle
                  cx={x}
                  cy={y}
                  r={26}
                  stroke={c.text}
                  strokeWidth={2}
                  fill="none"
                />
              )}
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}
function AttentionLab() {
  const { progress, dispatch } = useStore();
  const e = progress.session!.attentionExperiment!;
  const visual = e.mode === "visual";
  const options = visual
    ? [
        { id: "3", label: "Три" },
        { id: "4", label: "Чотири" },
        { id: "5", label: "П’ять" },
        { id: "unsure", label: "Не пам’ятаю" },
      ]
    : [
        { id: "all", label: "Обов’язково помітить усе" },
        { id: "miss", label: "Може пропустити повідомлення" },
        { id: "unsure", label: "Поки не знаю" },
      ];
  return (
    <>
      <T variant="eyebrow">Бібліотека людини · вправа на спостереження</T>
      <T variant="title">На чому твій фокус?</T>
      <T variant="small">
        Ілюстрація вибіркової уваги. Без таймера, діагнозів та оцінки
        здібностей.
      </T>
      {e.stage === "ready" && (
        <>
          <T>
            На наступному екрані порахуй золоті квадрати. Коли будеш готовий,
            сховай сцену й дай відповідь. Час не обмежений.
          </T>
          <Button
            title="Показати сцену"
            icon="arrow"
            onPress={() =>
              dispatch({ type: "attention_start", mode: "visual" })
            }
          />
          <Button
            title="Текстовий сценарій"
            variant="secondary"
            onPress={() => dispatch({ type: "attention_start", mode: "text" })}
          />
        </>
      )}
      {e.stage === "observe" && (
        <>
          {visual ? (
            <>
              <T variant="heading">Порахуй золоті квадрати</T>
              <AttentionScene />
            </>
          ) : (
            <Card>
              <T>
                Людина уважно звіряє числа в таблиці. У цей час на екрані
                з’являється повідомлення. Вона дивиться в бік екрана.
              </T>
            </Card>
          )}
          <Button
            title={
              visual ? "Сховати сцену й відповісти" : "Поміркувати про ситуацію"
            }
            icon="arrow"
            onPress={() => dispatch({ type: "attention_hide" })}
          />
        </>
      )}
      {e.stage === "predict" && (
        <>
          <T variant="heading">
            {visual
              ? "Скільки було золотих квадратів?"
              : "Чи обов’язково людина помітить повідомлення?"}
          </T>
          <View style={{ gap: 8 }}>
            {options.map((option) => (
              <Chip
                key={option.id}
                label={option.label}
                selected={e.answer === option.id}
                onPress={() =>
                  dispatch({ type: "attention_answer", answer: option.id })
                }
              />
            ))}
          </View>
          <Button
            title="Розібрати сцену"
            disabled={e.answer === null}
            onPress={() => dispatch({ type: "attention_reveal" })}
          />
        </>
      )}
      {e.stage === "reveal" && (
        <>
          {visual && <AttentionScene reveal />}
          <Card>
            <T variant="heading">
              {visual
                ? "Чотири квадрати — і ще одна деталь"
                : "Дивитися — ще не означає помічати"}
            </T>
            <T>
              {visual
                ? "На сцені також був бірюзовий трикутник. Чи звернув ти на нього увагу, поки рахував квадрати? Обидві відповіді цілком можливі."
                : "Коли увага зайнята числами, несподіване повідомлення може лишитися непоміченим. Але це не обов’язково станеться з кожною людиною."}
            </T>
            <T>
              Увага відбирає інформацію відповідно до завдання. Ця коротка
              вправа лише ілюструє ідею; вона не вимірює увагу й не відтворює
              науковий експеримент.
            </T>
          </Card>
          <Companion>
            Помітив усе чи пропустив деталь — це не оцінка тебе. Важливіше
            зрозуміти, як завдання спрямовує увагу.
          </Companion>
        </>
      )}
      <LabEnd source="https://www.chabris.com/Simons1999.pdf" />
    </>
  );
}

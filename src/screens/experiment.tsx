import React from "react";
import { View } from "react-native";
import Svg, { Rect, Line } from "react-native-svg";
import { useStore } from "../state/store";
import { Button, Card, Chip, SourceLink, T, useTheme } from "../ui";
import { Companion } from "../ui/atlas";
export function WaterExperiment() {
  const { progress, dispatch } = useStore();
  const c = useTheme();
  const e = progress.session?.experiment || { depth: 0, prediction: null };
  const change = (patch: Partial<typeof e>) =>
    dispatch({ type: "experiment_change", ...e, ...patch });
  const red = [1, 0.62, 0.25, 0.07][e.depth];
  const blue = [1, 0.9, 0.77, 0.65][e.depth];
  const labels = [
    "На вході",
    "Короткий шлях",
    "Довший шлях",
    "Дуже довгий шлях",
  ];
  return (
    <>
      <T variant="eyebrow">Мінілабораторія · демонстраційна модель</T>
      <T variant="title">Куди зникає червоне?</T>
      <T>
        Спершу передбач: якого світла залишиться менше після довгого шляху крізь
        воду?
      </T>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        {(
          [
            { id: "red", title: "Червоного" },
            { id: "blue", title: "Синього" },
            { id: "equal", title: "Однаково" },
          ] as const
        ).map((x) => (
          <Chip
            key={x.id}
            label={x.title}
            selected={e.prediction === x.id}
            onPress={() => change({ prediction: x.id })}
          />
        ))}
      </View>
      {e.prediction !== null && (
        <>
          <Companion>
            Тепер подовжуй шлях світла й порівнюй дві смужки. Довша смужка
            означає, що цього світла залишилося більше.
          </Companion>
          <Card>
            <T variant="heading">{labels[e.depth]}</T>
            <T variant="small">Світло, що залишилося після проходження води</T>
            <Svg
              width="100%"
              height={112}
              viewBox="0 0 300 112"
              accessible={false}
            >
              <Rect
                x={0}
                y={6}
                width={300}
                height={100}
                rx={12}
                fill={c.secondary}
              />
              <Line
                x1={16}
                y1={18}
                x2={16}
                y2={95}
                stroke={c.muted}
                strokeWidth={1}
              />
              <Rect
                x={17}
                y={25}
                width={267 * red}
                height={18}
                rx={3}
                fill={c.isDark ? "#FFADAB" : "#AF334B"}
              />
              <Rect
                x={17}
                y={68}
                width={267 * blue}
                height={18}
                rx={3}
                fill={c.isDark ? "#7DD4FF" : "#295AA7"}
              />
            </Svg>
            <T
              variant="small"
              testID="experiment-description"
              accessibilityLiveRegion="polite"
            >
              {e.depth === 0
                ? "Зверху — червоне, знизу — синє. На вході порівнюємо однакові умовні кількості."
                : "Зверху — червоне, знизу — синє. Червоного залишилося менше, ніж синього; обидва послабилися."}
            </T>
            <T variant="small">
              Якісна схема, не вимірювання. Смужки показують напрям зміни, без
              метрів, відсотків і реальних коефіцієнтів поглинання.
            </T>
          </Card>
          <T variant="heading">Зміни шлях світла</T>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {labels.map((label, depth) => (
              <Chip
                key={depth}
                label={label}
                selected={depth === e.depth}
                onPress={() => change({ depth })}
              />
            ))}
          </View>
          {e.depth > 0 && (
            <Card>
              <T variant="heading">
                {e.prediction === "red"
                  ? "Передбачення підтвердилося"
                  : "Спостереження уточнює здогад"}
              </T>
              <T>
                Вода сильніше поглинає червоне світло. На довшому шляху різниця
                накопичується. У справжньому морі до цього додаються
                розсіювання, небо, дно й частинки.
              </T>
              <T variant="small">
                Тут немає оцінки чи XP. Перевірка знань — наступний крок.
              </T>
            </Card>
          )}
        </>
      )}
      <SourceLink url="https://oceanservice.noaa.gov/facts/oceanblue.html" />
      <Button
        title="Перейти до запитань"
        icon="arrow"
        onPress={() => dispatch({ type: "questions" })}
      />
    </>
  );
}

import React from "react";
import Svg, { Path, Circle, Rect, Ellipse } from "react-native-svg";
const paths = {
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  spark: "m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8Z",
  game: "M7 8h10c3 0 5 11 2 11l-4-3H9l-4 3C2 19 4 8 7 8ZM8 10v5m-2.5-2.5h5m5-1h.1m2 2h.1",
  book: "M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2ZM12 6v15",
  chart: "M4 21V11m8 10V4m8 17v-7",
  back: "m14 5-7 7 7 7",
  search: "m15 15 6 6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  check: "m5 12 4 4 10-10",
  bookmark: "M6 3h12v18l-6-4-6 4Z",
  close: "m6 6 12 12M6 18 18 6",
  gear: "M10 2h4l1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3L1 9l2-4 3 1 3-1Z",
  brain:
    "M12 4C5-2 1 9 6 11c-6 3-1 12 6 8 7 4 12-5 6-8 5-2 1-13-6-7Zm0 0v15M7 7l3 3m4 4 3 2",
  clock: "M12 6v6l4 2",
  globe: "M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20",
  shield: "M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6ZM8 12l3 3 5-6",
  heart: "M12 21S1 14 2 7c1-6 8-6 10-1 2-5 9-5 10 1 1 7-10 14-10 14Z",
} as const;
export type IconName = keyof typeof paths;
export function Icon({
  name,
  size = 22,
  color = "#B58AF4",
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
    >
      {["sun", "search", "clock", "globe"].includes(name) && (
        <Circle
          cx={name === "search" ? 10 : 12}
          cy={name === "search" ? 10 : 12}
          r={name === "sun" ? 4 : name === "search" ? 6 : 10}
        />
      )}
      {name === "gear" && <Circle cx={12} cy={12} r={3} />}
      <Path d={paths[name]} />
    </Svg>
  );
}

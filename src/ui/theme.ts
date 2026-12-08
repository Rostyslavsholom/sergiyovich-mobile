import { useColorScheme } from "react-native";
import { useStore } from "../state/store";
const dark = {
  bg: "#151121",
  secondary: "#20182F",
  surface: "#2C243D",
  glass: "rgba(44,36,61,0.87)",
  accent: "#D6C2FF",
  button: "#C9A6FF",
  buttonText: "#241336",
  text: "#F5F2FC",
  muted: "#B5ACC7",
  border: "#463952",
  soft: "#342744",
  success: "#A7E2CA",
  successBg: "#203B33",
  error: "#FFBCC7",
  errorBg: "#492C3A",
  gold: "#EAD3A0",
};
const light = {
  bg: "#F7F5FB",
  secondary: "#EDE8F5",
  surface: "#FFFFFF",
  glass: "rgba(255,255,255,0.93)",
  accent: "#7045D2",
  button: "#7045D2",
  buttonText: "#FFFFFF",
  text: "#20192D",
  muted: "#6B6278",
  border: "#DED6EA",
  soft: "#EDE4FA",
  success: "#24664E",
  successBg: "#E4F4EB",
  error: "#9A3049",
  errorBg: "#FCE9ED",
  gold: "#816029",
};
export function useTheme() {
  const { progress } = useStore();
  const system = useColorScheme();
  const isDark =
    progress.theme === "dark" ||
    (progress.theme === "system" && system === "dark");
  return { ...(isDark ? dark : light), isDark };
}

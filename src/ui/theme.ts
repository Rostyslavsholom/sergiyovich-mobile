import { useColorScheme } from "react-native";
import { useStore } from "../state/store";
const dark = {
  bg: "#080F24",
  secondary: "#101A33",
  surface: "#15213B",
  glass: "#15213B",
  accent: "#C2AEFF",
  button: "#784BCD",
  buttonText: "#FFFFFF",
  text: "#F6EBD7",
  muted: "#B8BDD3",
  border: "#384463",
  soft: "#282B4D",
  success: "#A7E2CA",
  successBg: "#203B33",
  error: "#FFBCC7",
  errorBg: "#492C3A",
  gold: "#F2BF63",
  cyan: "#7CD8E4",
};
const light = {
  bg: "#F6F0E3",
  secondary: "#EEE5D5",
  surface: "#FFFFFF",
  glass: "#FFFBF2",
  accent: "#6540B3",
  button: "#6540B3",
  buttonText: "#FFFFFF",
  text: "#23263D",
  muted: "#5F6074",
  border: "#D5C9B5",
  soft: "#ECE4F7",
  success: "#24664E",
  successBg: "#E4F4EB",
  error: "#9A3049",
  errorBg: "#FCE9ED",
  gold: "#79541C",
  cyan: "#196773",
};
export function useTheme() {
  const { progress } = useStore();
  const system = useColorScheme();
  const isDark =
    progress.theme === "dark" ||
    (progress.theme === "system" && system === "dark");
  return { ...(isDark ? dark : light), isDark };
}

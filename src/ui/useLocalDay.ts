import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { localDay } from "../domain/calendar";
export function useLocalDay() {
  const [day, setDay] = useState(localDay);
  useEffect(() => {
    const refresh = () => setDay(localDay());
    const timer = setInterval(refresh, 30000);
    const listener = AppState.addEventListener("change", refresh);
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);
  return day;
}
